import { FIRST_DAY, MEMBERS, PROBLEM_SITES, studyDay } from './records.js';

// 풀이 커밋이 올라오면 Cloudflare Workers AI(무료 한도: 하루 10,000 뉴런)로 코드 리뷰를 해서 점수와 피드백을 남겨요.
// 리뷰 한 번에 보통 200~350 뉴런이고, 첫 모델이 실패해 두 번째 모델까지 쓰는 최악의 경우에도
// 하루 15건 × 약 600뉴런 = 9,000뉴런이라 무료 한도 안이에요. (무료 플랜은 한도를 넘어도 요금이 나가지 않고 그날 리뷰만 멈춰요.)
// 첫 모델이 실패하면(용량 부족 등) 다음 모델로 넘어가요. 둘 다 무료 플랜에서 쓸 수 있는 모델이에요.
export const REVIEW_MODELS = [
  { id: '@cf/openai/gpt-oss-120b', options: { reasoning: { effort: 'medium' }, max_tokens: 4000 } },
  { id: '@cf/qwen/qwen2.5-coder-32b-instruct', options: { max_tokens: 900, temperature: 0 } },
];
// 채점 기준이 바뀌면 숫자를 올려요. 예전 기준의 리뷰는 새 풀이를 다 리뷰한 뒤에 차례로 다시 채점돼요.
export const REVIEW_VERSION = 2;
export const DAILY_LIMIT = 15;
// 예전 풀이·재채점은 하루 10건까지만 해서, 오늘·어제 올라온 새 풀이용으로 5건을 항상 남겨 둬요.
export const BACKLOG_LIMIT = 10;
const FRESH_DAYS = 2;
const MAX_CODE = 6000;
const MAX_PAST_CODE = 1500;
const PAST_SAMPLES = 3;
const MAX_ATTEMPTS = 3;
const RETRY_MS = 60 * 60 * 1000;
const STUCK_MS = 10 * 60 * 1000;
const HEADERS = { 'Cache-Control': 'no-store' };
const LANGUAGES = { java: 'Java', py: 'Python', js: 'JavaScript', cpp: 'C++', cc: 'C++', c: 'C', kt: 'Kotlin', swift: 'Swift', go: 'Go', rs: 'Rust', sql: 'SQL', ts: 'TypeScript' };
// 항목별 만점. 총점은 모델이 매긴 항목 점수를 서버에서 더해서 내요.
export const CRITERIA = [
  { key: 'approach', label: '풀이 방식', max: 40 },
  { key: 'efficiency', label: '효율', max: 30 },
  { key: 'readability', label: '가독성', max: 20 },
  { key: 'language', label: '언어 활용', max: 10 },
];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS code_review (
  key TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  status TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  score INTEGER,
  complexity TEXT,
  summary TEXT,
  good TEXT,
  improve TEXT,
  model TEXT,
  updated_at INTEGER NOT NULL
)`,
  'CREATE TABLE IF NOT EXISTS review_usage (day INTEGER PRIMARY KEY, calls INTEGER NOT NULL)',
];
// 처음 만든 표에 없던 열은 한 번씩 추가해요. 이미 있으면 무시해요.
const LATER_COLUMNS = ['version INTEGER NOT NULL DEFAULT 1', 'claimed_at INTEGER', 'breakdown TEXT', 'style TEXT'];
const readyDbs = new WeakSet();
async function ensureSchema(db) {
  if (readyDbs.has(db)) return;
  for (const sql of SCHEMA) await db.prepare(sql).run();
  for (const column of LATER_COLUMNS) {
    try { await db.prepare(`ALTER TABLE code_review ADD COLUMN ${column}`).run(); } catch {}
  }
  readyDbs.add(db);
}

// 공개된 문제(오늘 문제 포함) 중 풀이가 올라온 것만 리뷰해요. 최근 문제부터예요.
export function reviewTargets(snapshot, today) {
  const released = snapshot.catalog.slice(0, Math.max(0, today - FIRST_DAY + 1));
  const targets = [];
  for (let index = released.length - 1; index >= 0; index--) {
    const problem = released[index];
    for (const member of MEMBERS) {
      const key = `${member.account}/${problem.site}/${problem.id}`;
      const path = snapshot.solutions[key];
      if (path) targets.push({ key, path, member, problem, day: FIRST_DAY + index });
    }
  }
  return targets;
}

// 0: 아직 리뷰가 없음(먼저), 1: 예전 기준 리뷰라 다시 채점, null: 할 일 없음
function priority(row, target, now) {
  if (!row || row.path !== target.path) return 0;
  const touched = row.claimed_at ?? row.updated_at;
  if (row.status === 'pending') return now - touched > STUCK_MS ? 0 : null;
  if (row.status === 'failed') return row.attempts < MAX_ATTEMPTS && now - touched > RETRY_MS ? 0 : null;
  if ((row.version ?? 1) >= REVIEW_VERSION) return null;
  // 다시 채점이 실패했으면 1시간 뒤에, 여러 번 실패했으면 하루 뒤에 다시 해요.
  const wait = row.attempts > MAX_ATTEMPTS ? 24 * RETRY_MS : RETRY_MS;
  return now - touched > wait ? 1 : null;
}

const languageOf = path => LANGUAGES[path.split('.').pop().toLowerCase()] ?? '코드';
const fence = code => `\`\`\`\n${code}\n\`\`\``;

// 백준허브 README의 "메모리: 14216 KB, 시간: 128 ms" 줄이에요.
export function performanceOf(readme) {
  const match = String(readme ?? '').match(/메모리:\s*([^,\n]+),\s*시간:\s*([^,\n]+)/);
  return match ? `메모리 ${match[1].trim()}, 시간 ${match[2].trim()}` : null;
}

export function reviewPrompt(target, code, { performance = null, past = [] } = {}) {
  const site = PROBLEM_SITES[target.problem.site].label;
  const pastBlock = past.length
    ? `\n\n같은 사람(${target.member.name})이 예전에 푼 다른 문제 코드 ${past.length}개예요. style 항목에만 써:\n${past.map(item => `「${item.title}」\n${fence(item.code)}`).join('\n')}`
    : '';
  return [
    {
      role: 'system',
      content: '너는 알고리즘 스터디의 엄격하지만 공정한 코드 리뷰어야. 이 풀이는 이미 채점 사이트에서 정답 처리됐어. '
        + '채점 기준표의 구간을 그대로 따르고, 감점할 때는 코드의 실제 줄을 근거로 삼아. 근거 없는 감점이나 코드에 없는 내용은 쓰지 마. '
        + '피드백은 초보 개발자에게 도움이 되게 구체적으로, 한국어 해요체로 짧게 써. 반드시 JSON 객체 하나만 출력해.',
    },
    {
      role: 'user',
      content: `문제: ${site} ${target.problem.id}번 「${target.problem.title}」 (${target.problem.level})
문제 힌트: ${target.problem.hint}
언어: ${languageOf(target.path)}${performance ? `\n채점 사이트 실행 결과: ${performance}` : ''}

채점 기준표 (정답 처리된 풀이 기준):
- approach 풀이 방식 (0~40): 36~40 이 문제에 맞는 표준적인 풀이 / 28~35 동작하지만 돌아가거나 불필요한 단계가 있음 / 15~27 문제 의도와 다른 비효율적 접근, 하드코딩 / 0~14 우연히 통과한 수준
- efficiency 효율 (0~30): 27~30 입력 크기에 맞는 최적 복잡도이고 낭비 없음 / 20~26 복잡도는 괜찮지만 낭비가 있음(불필요한 반복·정렬·자료구조 복사, 대량 입출력에 느린 방식) / 10~19 더 낮은 복잡도의 방법이 분명히 있음 / 0~9 매우 비효율적
- readability 가독성 (0~20): 18~20 이름이 뜻을 잘 드러내고 구조가 깔끔함 / 13~17 대체로 읽기 쉽지만 의미 없는 이름, 실행되지 않는 코드, 매직 넘버, 들여쓰기 문제가 조금 있음 / 0~12 읽기 어려움
- language 언어 활용 (0~10): 9~10 표준 라이브러리와 언어 문법을 알맞게 씀 / 6~8 더 간단한 표준 기능이 있음 / 0~5 언어 기능을 거의 못 씀
문제가 쉬워도 흠이 없으면 만점을 줘. 쉬운 문제라고 감점하지 마.
오버플로, 경계값(0, 1, 최댓값) 처리처럼 숨은 위험이 보이면 꼭 improve에 써.

JSON 형식:
{"approach": 정수, "efficiency": 정수, "readability": 정수, "language": 정수, "complexity": "시간복잡도 예: O(n)", "summary": "한 줄 총평", "good": ["잘한 점", 최대 2개], "improve": ["감점 근거가 된 구체적인 개선점", 최대 3개, 없으면 빈 배열], "style": ${past.length ? '"예전 코드와 비교해 이름 짓기·구조·자주 쓰는 문법이 평소와 비슷한지, 새로 쓴 기법이 있는지 한 문장. AI가 짰다고 단정하거나 의심하는 말은 쓰지 마."' : '""'}}

이번 코드:
${fence(code)}${pastBlock}`,
    },
  ];
}

const clip = (text, max) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const list = (items, count) => (Array.isArray(items) ? items : [items]).map(item => clip(item, 160)).filter(Boolean).slice(0, count);

// 모델이 JSON 앞뒤에 말을 붙이거나 코드 블록으로 감싸도 JSON 부분만 꺼내요.
export function parseReview(output) {
  const value = typeof output === 'object' && output !== null ? output : (() => {
    const text = String(output ?? '');
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('리뷰 형식이 올바르지 않아요.');
    return JSON.parse(text.slice(start, end + 1));
  })();
  const breakdown = {};
  for (const { key, max } of CRITERIA) {
    const points = Math.round(Number(value[key]));
    if (!Number.isFinite(points) || points < 0 || points > max) throw new Error(`${key} 점수가 올바르지 않아요.`);
    breakdown[key] = points;
  }
  const summary = clip(value.summary, 200);
  if (!summary) throw new Error('총평이 비어 있어요.');
  return {
    score: Object.values(breakdown).reduce((sum, points) => sum + points, 0),
    breakdown,
    complexity: clip(value.complexity, 40),
    summary,
    good: list(value.good, 2),
    improve: list(value.improve, 3),
    style: clip(value.style, 220),
  };
}

async function askModel(ai, messages) {
  let lastError;
  for (const model of REVIEW_MODELS) {
    try {
      const result = await ai.run(model.id, { messages, ...model.options });
      // 모델마다 응답 모양이 달라요: { response } 또는 OpenAI 형식 { choices: [{ message }] }
      return { model: model.id, ...parseReview(result?.response ?? result?.choices?.[0]?.message?.content ?? result) };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const readmeOf = path => `${path.slice(0, path.lastIndexOf('/') + 1)}README.md`;

// 스타일 비교용으로 같은 사람이 같은 언어로 이전에 푼 풀이를 가까운 날짜부터 몇 개 읽어요.
async function pastSolutions(targets, target, readFile) {
  const earlier = targets.filter(item => item.member.account === target.member.account && item.day < target.day
    && languageOf(item.path) === languageOf(target.path)).slice(0, PAST_SAMPLES);
  const read = await Promise.all(earlier.map(async item => {
    try { return { title: item.problem.title, code: (await readFile(item.path)).slice(0, MAX_PAST_CODE) }; } catch { return null; }
  }));
  return read.filter(Boolean);
}

// 한 번 부를 때 리뷰 하나만 해요. 웹훅이나 사이트 새로고침 때마다 조금씩 처리해요.
export async function runReviews(env, snapshot, readFile, now = Date.now()) {
  const db = env.STUDY_DB;
  if (!db || !env.AI || !snapshot?.catalog) return null;
  await ensureSchema(db);
  const today = studyDay(now);
  const usage = await db.prepare('SELECT calls FROM review_usage WHERE day = ?').bind(today).first();
  const calls = usage?.calls ?? 0;
  if (calls >= DAILY_LIMIT) return null;

  const { results } = await db.prepare('SELECT key, path, status, attempts, version, claimed_at, updated_at FROM code_review').all();
  const rows = new Map((results ?? []).map(row => [row.key, row]));
  const targets = reviewTargets(snapshot, today);
  const isFresh = (item, rank) => rank === 0 && item.day > today - FRESH_DAYS;
  const ranked = targets.map(item => ({ item, rank: priority(rows.get(item.key), item, now) }))
    .filter(entry => entry.rank !== null && (calls < BACKLOG_LIMIT || isFresh(entry.item, entry.rank)));
  const target = (ranked.find(entry => entry.rank === 0) ?? ranked[0])?.item;
  if (!target) return null;

  // 다른 요청이 같은 풀이를 동시에 집으면 한쪽만 진행해요. 다시 채점하는 동안에도 예전 리뷰는 계속 보여줘요.
  const previous = rows.get(target.key);
  const claim = await db.prepare(`INSERT INTO code_review (key, path, status, attempts, claimed_at, updated_at, version) VALUES (?, ?, 'pending', 1, ?, ?, 0)
    ON CONFLICT (key) DO UPDATE SET
      status = CASE WHEN code_review.status = 'done' AND code_review.path = excluded.path THEN 'done' ELSE 'pending' END,
      attempts = CASE WHEN code_review.path = excluded.path THEN code_review.attempts + 1 ELSE 1 END,
      path = excluded.path, claimed_at = excluded.claimed_at
    WHERE COALESCE(code_review.claimed_at, code_review.updated_at) = ?`)
    .bind(target.key, target.path, now, now, previous ? (previous.claimed_at ?? previous.updated_at) : -1).run();
  if (claim?.meta && claim.meta.changes === 0) return null;
  await db.prepare(`INSERT INTO review_usage (day, calls) VALUES (?, 1)
    ON CONFLICT (day) DO UPDATE SET calls = review_usage.calls + 1`).bind(today).run();

  try {
    const [code, readme, past] = await Promise.all([
      readFile(target.path),
      readFile(readmeOf(target.path)).catch(() => null),
      pastSolutions(targets, target, readFile),
    ]);
    const review = await askModel(env.AI, reviewPrompt(target, code.slice(0, MAX_CODE), { performance: performanceOf(readme), past }));
    await db.prepare(`UPDATE code_review SET status = 'done', attempts = 0, version = ?, score = ?, breakdown = ?, complexity = ?, summary = ?,
      good = ?, improve = ?, style = ?, model = ?, updated_at = ? WHERE key = ?`)
      .bind(REVIEW_VERSION, review.score, JSON.stringify(review.breakdown), review.complexity, review.summary,
        JSON.stringify(review.good), JSON.stringify(review.improve), review.style || null, review.model, Date.now(), target.key).run();
    return { key: target.key, ...review };
  } catch {
    await db.prepare(`UPDATE code_review SET status = CASE WHEN status = 'done' THEN 'done' ELSE 'failed' END, claimed_at = ? WHERE key = ?`)
      .bind(Date.now(), target.key).run();
    return null;
  }
}

const parseList = text => { try { return JSON.parse(text ?? '[]'); } catch { return []; } };

export async function reviews(env) {
  const db = env.STUDY_DB;
  if (!db) return Response.json({ reviews: {} }, { headers: HEADERS });
  await ensureSchema(db);
  const { results } = await db.prepare(`SELECT key, status, score, breakdown, complexity, summary, good, improve, style, model, updated_at FROM code_review
    WHERE status IN ('done', 'pending')`).all();
  const items = {};
  for (const row of results ?? []) {
    if (row.status !== 'done') { items[row.key] = { status: 'pending' }; continue; }
    const breakdown = row.breakdown ? JSON.parse(row.breakdown) : null;
    items[row.key] = {
      status: 'done', score: row.score, complexity: row.complexity, summary: row.summary,
      good: parseList(row.good), improve: parseList(row.improve), style: row.style || null,
      breakdown: breakdown ? CRITERIA.map(({ key, label, max }) => ({ label, points: breakdown[key], max })) : null,
      model: row.model, reviewedAt: new Date(row.updated_at).toISOString(),
    };
  }
  return Response.json({ reviews: items }, { headers: HEADERS });
}
