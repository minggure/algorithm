import { FIRST_DAY, MEMBERS, PROBLEM_SITES, studyDay } from './records.js';

// 풀이 커밋이 올라오면 Cloudflare Workers AI(무료 한도: 하루 10,000 뉴런)로 코드 리뷰를 해서 점수와 피드백을 남겨요.
// 리뷰 한 번에 대략 150~250 뉴런이라, 하루 리뷰 수를 DAILY_LIMIT로 막아서 무료 한도의 절반도 안 쓰게 해요.
export const REVIEW_MODELS = ['@cf/qwen/qwen2.5-coder-32b-instruct', '@cf/google/gemma-4-26b-a4b-it'];
export const DAILY_LIMIT = 20;
const MAX_CODE = 6000;
const MAX_ATTEMPTS = 3;
const RETRY_MS = 60 * 60 * 1000;
const STUCK_MS = 10 * 60 * 1000;
const HEADERS = { 'Cache-Control': 'no-store' };
const LANGUAGES = { java: 'Java', py: 'Python', js: 'JavaScript', cpp: 'C++', cc: 'C++', c: 'C', kt: 'Kotlin', swift: 'Swift', go: 'Go', rs: 'Rust', sql: 'SQL', ts: 'TypeScript' };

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
const readyDbs = new WeakSet();
async function ensureSchema(db) {
  if (readyDbs.has(db)) return;
  for (const sql of SCHEMA) await db.prepare(sql).run();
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

function eligible(row, target, now) {
  if (!row) return true;
  if (row.path !== target.path) return true;
  if (row.status === 'pending') return now - row.updated_at > STUCK_MS;
  if (row.status === 'failed') return row.attempts < MAX_ATTEMPTS && now - row.updated_at > RETRY_MS;
  return false;
}

const languageOf = path => LANGUAGES[path.split('.').pop().toLowerCase()] ?? '코드';

export function reviewPrompt(target, code) {
  const site = PROBLEM_SITES[target.problem.site].label;
  return [
    {
      role: 'system',
      content: '너는 알고리즘 스터디의 코드 리뷰어야. 이 풀이는 이미 채점 사이트에서 정답 처리됐어. '
        + '초보 개발자에게 도움이 되게 구체적으로, 한국어 해요체로 짧게 써. 코드에 없는 내용을 지어내지 마. '
        + '반드시 JSON 객체 하나만 출력하고 다른 글은 쓰지 마.',
    },
    {
      role: 'user',
      content: `문제: ${site} ${target.problem.id}번 「${target.problem.title}」 (${target.problem.level})
문제 힌트: ${target.problem.hint}
언어: ${languageOf(target.path)}

채점 기준 (합계 100점):
- 풀이 방식이 문제에 알맞은가 40점
- 시간·공간 효율 30점
- 가독성(이름, 구조, 불필요한 코드) 20점
- 언어 기능을 잘 활용했는가 10점

아래 형식의 JSON으로 답해:
{"score": 0~100 정수, "complexity": "시간복잡도 예: O(n)", "summary": "한 줄 총평", "good": ["잘한 점", 최대 2개], "improve": ["구체적인 개선점", 최대 3개, 없으면 빈 배열]}

코드:
\`\`\`
${code}
\`\`\``,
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
  const score = Math.round(Number(value.score));
  if (!Number.isFinite(score) || score < 0 || score > 100) throw new Error('점수가 올바르지 않아요.');
  const summary = clip(value.summary, 200);
  if (!summary) throw new Error('총평이 비어 있어요.');
  return { score, complexity: clip(value.complexity, 40), summary, good: list(value.good, 2), improve: list(value.improve, 3) };
}

async function askModel(ai, messages) {
  let lastError;
  for (const model of REVIEW_MODELS) {
    try {
      const result = await ai.run(model, { messages, max_tokens: 700, temperature: 0.2 });
      // 모델마다 응답 모양이 달라요: { response } 또는 OpenAI 형식 { choices: [{ message }] }
      return { model, ...parseReview(result?.response ?? result?.choices?.[0]?.message?.content ?? result) };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

// 한 번 부를 때 리뷰 하나만 해요. 웹훅이나 사이트 새로고침 때마다 조금씩 처리해요.
export async function runReviews(env, snapshot, readFile, now = Date.now()) {
  const db = env.STUDY_DB;
  if (!db || !env.AI || !snapshot?.catalog) return null;
  await ensureSchema(db);
  const today = studyDay(now);
  const usage = await db.prepare('SELECT calls FROM review_usage WHERE day = ?').bind(today).first();
  if ((usage?.calls ?? 0) >= DAILY_LIMIT) return null;

  const { results } = await db.prepare('SELECT key, path, status, attempts, updated_at FROM code_review').all();
  const rows = new Map((results ?? []).map(row => [row.key, row]));
  const target = reviewTargets(snapshot, today).find(item => eligible(rows.get(item.key), item, now));
  if (!target) return null;

  // 다른 요청이 같은 풀이를 동시에 집으면 한쪽만 진행해요.
  const previous = rows.get(target.key);
  const claim = await db.prepare(`INSERT INTO code_review (key, path, status, attempts, updated_at) VALUES (?, ?, 'pending', 1, ?)
    ON CONFLICT (key) DO UPDATE SET path = excluded.path, status = 'pending',
      attempts = CASE WHEN code_review.path = excluded.path THEN code_review.attempts + 1 ELSE 1 END, updated_at = excluded.updated_at
    WHERE code_review.updated_at = ?`).bind(target.key, target.path, now, previous?.updated_at ?? -1).run();
  if (claim?.meta && claim.meta.changes === 0) return null;
  await db.prepare(`INSERT INTO review_usage (day, calls) VALUES (?, 1)
    ON CONFLICT (day) DO UPDATE SET calls = review_usage.calls + 1`).bind(today).run();

  try {
    const code = (await readFile(target.path)).slice(0, MAX_CODE);
    const review = await askModel(env.AI, reviewPrompt(target, code));
    await db.prepare(`UPDATE code_review SET status = 'done', score = ?, complexity = ?, summary = ?, good = ?, improve = ?, model = ?, updated_at = ?
      WHERE key = ?`).bind(review.score, review.complexity, review.summary, JSON.stringify(review.good), JSON.stringify(review.improve), review.model, Date.now(), target.key).run();
    return { key: target.key, ...review };
  } catch {
    await db.prepare(`UPDATE code_review SET status = 'failed', updated_at = ? WHERE key = ?`).bind(Date.now(), target.key).run();
    return null;
  }
}

const parseList = text => { try { return JSON.parse(text ?? '[]'); } catch { return []; } };

export async function reviews(env) {
  const db = env.STUDY_DB;
  if (!db) return Response.json({ reviews: {} }, { headers: HEADERS });
  await ensureSchema(db);
  const { results } = await db.prepare(`SELECT key, status, score, complexity, summary, good, improve, updated_at FROM code_review
    WHERE status IN ('done', 'pending')`).all();
  const items = {};
  for (const row of results ?? []) {
    items[row.key] = row.status === 'done'
      ? { status: 'done', score: row.score, complexity: row.complexity, summary: row.summary, good: parseList(row.good), improve: parseList(row.improve), reviewedAt: new Date(row.updated_at).toISOString() }
      : { status: 'pending' };
  }
  return Response.json({ reviews: items }, { headers: HEADERS });
}
