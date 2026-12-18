import { CERT_QUESTIONS } from './cert-bank.js';
import { DAY_MS, studyDay } from './records.js';

// 정처기 실기 하루 한 문제는 2026-12-18(KST)에 시작해요.
export const CERT_START = Date.UTC(2026, 11, 18) / DAY_MS;
const MAX_ANSWER = 300;
const MAX_WRONG_PER_DAY = 30;
const HEADERS = { 'Cache-Control': 'no-store' };
const SCHEMA = `CREATE TABLE IF NOT EXISTS cert_attempt (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day INTEGER NOT NULL,
  result TEXT NOT NULL,
  answer TEXT,
  created_at INTEGER NOT NULL
)`;

const dateLabel = day => new Date(day * DAY_MS).toISOString().slice(0, 10);

export function questionFor(day) {
  const index = ((day - CERT_START) % CERT_QUESTIONS.length + CERT_QUESTIONS.length) % CERT_QUESTIONS.length;
  return CERT_QUESTIONS[index];
}

// 공백·대소문자·문장부호 차이는 정답으로 인정해요.
export function normalizeAnswer(text) {
  return String(text).normalize('NFKC').toLowerCase().replace(/[\s'".,;:!?|()[\]{}<>`·]/g, '');
}

export function isCorrect(question, answer) {
  const given = normalizeAnswer(answer);
  return given.length > 0 && question.answers.some(candidate => normalizeAnswer(candidate) === given);
}

function dayStates(rows) {
  const states = new Map();
  for (const row of rows) {
    const state = states.get(row.day) ?? { solved: false, revealed: false, wrongs: [] };
    if (!state.solved && !state.revealed) {
      if (row.result === 'correct') state.solved = true;
      else if (row.result === 'reveal') state.revealed = true;
      else if (row.result === 'wrong') state.wrongs.push(row.answer ?? '');
    }
    states.set(row.day, state);
  }
  return states;
}

function statusOf(state, day, today) {
  if (state?.solved) return 'solved';
  if (state?.revealed) return 'revealed';
  return day < today ? 'missed' : 'open';
}

function questionView(question, day, reveal) {
  const view = {
    no: day - CERT_START + 1,
    date: dateLabel(day),
    type: question.type,
    lang: question.lang ?? null,
    topic: question.topic,
    prompt: question.prompt,
    code: question.code,
  };
  if (reveal) Object.assign(view, { answer: question.answers[0], explain: question.explain });
  return view;
}

export function certStatus(today, rows) {
  const states = dayStates(rows);
  const first = Math.min(CERT_START, today);
  const days = [];
  for (let day = first; day <= today; day++) days.push({ date: dateLabel(day), status: statusOf(states.get(day), day, today) });

  // 오늘 아직 안 풀었으면 어제까지 이어진 기록을 보여주고, 오늘 정답을 봤으면 끊겨요.
  let streak = 0;
  const from = states.get(today)?.solved ? today : states.get(today)?.revealed ? null : today - 1;
  for (let day = from; day !== null && day >= CERT_START && states.get(day)?.solved; day--) streak++;

  const todayState = states.get(today);
  const todayStatus = statusOf(todayState, today, today);
  const notes = [];
  for (let day = today; day >= CERT_START; day--) {
    const state = states.get(day);
    const status = statusOf(state, day, today);
    if (status === 'open' || (status === 'solved' && !state.wrongs.length)) continue;
    notes.push({ ...questionView(questionFor(day), day, true), status, wrongs: state?.wrongs ?? [] });
  }
  return {
    date: dateLabel(today),
    started: today >= CERT_START,
    total: CERT_QUESTIONS.length,
    today: {
      ...questionView(questionFor(today), today, todayStatus !== 'open'),
      status: todayStatus,
      wrongs: todayState?.wrongs ?? [],
    },
    streak,
    solvedCount: days.filter(day => day.status === 'solved').length,
    days,
    notes,
  };
}

async function readRows(db) {
  await db.prepare(SCHEMA).run();
  const { results } = await db.prepare('SELECT day, result, answer FROM cert_attempt ORDER BY id').all();
  return results ?? [];
}

export async function cert(request, env) {
  const db = env.STUDY_DB;
  if (!db) return Response.json({ error: '저장소 설정이 필요해요.' }, { status: 503, headers: HEADERS });
  const today = studyDay(Date.now());
  const rows = await readRows(db);
  if (request.method === 'GET') return Response.json(certStatus(today, rows), { headers: HEADERS });

  let body;
  try { body = await request.json(); } catch { return Response.json({ error: '답을 읽지 못했어요.' }, { status: 400, headers: HEADERS }); }
  const current = certStatus(today, rows);
  if (!current.started) return Response.json({ error: '아직 시작 전이에요.' }, { status: 409, headers: HEADERS });
  if (current.today.status !== 'open') return Response.json({ result: 'done', ...current }, { headers: HEADERS });

  let result;
  let answer = null;
  if (body?.reveal === true) {
    result = 'reveal';
  } else {
    answer = typeof body?.answer === 'string' ? body.answer.trim() : '';
    if (!answer || answer.length > MAX_ANSWER) {
      return Response.json({ error: `답을 1~${MAX_ANSWER}자로 입력해 주세요.` }, { status: 400, headers: HEADERS });
    }
    if (current.today.wrongs.length >= MAX_WRONG_PER_DAY) {
      return Response.json({ error: '오늘은 더 제출할 수 없어요. 정답 보기를 눌러 주세요.' }, { status: 429, headers: HEADERS });
    }
    result = isCorrect(questionFor(today), answer) ? 'correct' : 'wrong';
  }
  await db.prepare('INSERT INTO cert_attempt (day, result, answer, created_at) VALUES (?, ?, ?, ?)')
    .bind(today, result, answer, Date.now()).run();
  return Response.json({ result, ...certStatus(today, await readRows(db)) }, { status: 201, headers: HEADERS });
}
