import { CERT_CODE, CERT_THEORY } from './cert-bank.js';
import { DAY_MS, studyDay } from './records.js';

// 정처기 실기는 2026-12-18(KST)에 시작했고, 하루에 코드 1문제와 이론 1문제가 나와요.
export const CERT_START = Date.UTC(2026, 11, 18) / DAY_MS;
export const SLOTS = ['code', 'theory'];
const POOLS = { code: CERT_CODE, theory: CERT_THEORY };
const MAX_ANSWER = 300;
const MAX_WRONG_PER_DAY = 30;
const HEADERS = { 'Cache-Control': 'no-store' };
const SCHEMA = `CREATE TABLE IF NOT EXISTS cert_attempt (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day INTEGER NOT NULL,
  result TEXT NOT NULL,
  answer TEXT,
  created_at INTEGER NOT NULL,
  slot TEXT NOT NULL DEFAULT 'code'
)`;
let schemaReady = false;

const dateLabel = day => new Date(day * DAY_MS).toISOString().slice(0, 10);

export function questionFor(day, slot = 'code') {
  const pool = POOLS[slot];
  const index = ((day - CERT_START) % pool.length + pool.length) % pool.length;
  return pool[index];
}

// 공백·대소문자·문장부호 차이는 정답으로 인정해요.
export function normalizeAnswer(text) {
  return String(text).normalize('NFKC').toLowerCase().replace(/[\s'".,;:!?|()[\]{}<>`·]/g, '');
}

export function isCorrect(question, answer) {
  const given = normalizeAnswer(answer);
  return given.length > 0 && question.answers.some(candidate => normalizeAnswer(candidate) === given);
}

function slotStates(rows) {
  const states = new Map();
  for (const row of rows) {
    const key = `${row.day}:${row.slot ?? 'code'}`;
    const state = states.get(key) ?? { solved: false, revealed: false, wrongs: [] };
    if (!state.solved && !state.revealed) {
      if (row.result === 'correct') state.solved = true;
      else if (row.result === 'reveal') state.revealed = true;
      else if (row.result === 'wrong') state.wrongs.push(row.answer ?? '');
    }
    states.set(key, state);
  }
  return (day, slot) => states.get(`${day}:${slot}`) ?? { solved: false, revealed: false, wrongs: [] };
}

function slotStatus(state, day, today) {
  if (state.solved) return 'solved';
  if (state.revealed) return 'revealed';
  return day < today ? 'missed' : 'open';
}

// 하루 출석은 두 문제를 모두 맞혀야 인정돼요.
function dayStatus(stateOf, day, today) {
  const statuses = SLOTS.map(slot => slotStatus(stateOf(day, slot), day, today));
  if (statuses.every(status => status === 'solved')) return 'solved';
  if (statuses.includes('revealed')) return 'revealed';
  return day < today ? 'missed' : 'open';
}

function questionView(question, day, slot, reveal) {
  const view = {
    slot,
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
  const stateOf = slotStates(rows);
  const days = [];
  for (let day = Math.min(CERT_START, today); day <= today; day++) days.push({ date: dateLabel(day), status: dayStatus(stateOf, day, today) });

  // 오늘을 아직 다 안 풀었으면 어제까지 이어진 기록을 보여주고, 오늘 정답을 봤으면 끊겨요.
  const todayStatus = dayStatus(stateOf, today, today);
  let streak = 0;
  const from = todayStatus === 'solved' ? today : todayStatus === 'revealed' ? null : today - 1;
  for (let day = from; day !== null && day >= CERT_START && dayStatus(stateOf, day, today) === 'solved'; day--) streak++;

  const notes = [];
  for (let day = today; day >= CERT_START; day--) {
    for (const slot of SLOTS) {
      const state = stateOf(day, slot);
      const status = slotStatus(state, day, today);
      if (status === 'open' || (status === 'solved' && !state.wrongs.length)) continue;
      notes.push({ ...questionView(questionFor(day, slot), day, slot, true), status, wrongs: state.wrongs });
    }
  }
  return {
    date: dateLabel(today),
    started: today >= CERT_START,
    total: { code: CERT_CODE.length, theory: CERT_THEORY.length },
    today: SLOTS.map(slot => {
      const state = stateOf(today, slot);
      const status = slotStatus(state, today, today);
      return { ...questionView(questionFor(today, slot), today, slot, status !== 'open'), status, wrongs: state.wrongs };
    }),
    status: todayStatus,
    streak,
    solvedCount: days.filter(day => day.status === 'solved').length,
    days,
    notes,
  };
}

async function readRows(db) {
  if (!schemaReady) {
    await db.prepare(SCHEMA).run();
    // 처음 만든 표에는 slot 열이 없어서 한 번 추가해요. 이미 있으면 무시해요.
    try { await db.prepare("ALTER TABLE cert_attempt ADD COLUMN slot TEXT NOT NULL DEFAULT 'code'").run(); } catch {}
    schemaReady = true;
  }
  const { results } = await db.prepare('SELECT day, slot, result, answer FROM cert_attempt ORDER BY id').all();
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
  const slot = body?.slot;
  if (!SLOTS.includes(slot)) return Response.json({ error: '어느 문제의 답인지 알 수 없어요.' }, { status: 400, headers: HEADERS });
  const current = certStatus(today, rows);
  if (!current.started) return Response.json({ error: '아직 시작 전이에요.' }, { status: 409, headers: HEADERS });
  const question = current.today.find(item => item.slot === slot);
  if (question.status !== 'open') return Response.json({ result: 'done', slot, ...current }, { headers: HEADERS });

  let result;
  let answer = null;
  if (body.reveal === true) {
    result = 'reveal';
  } else {
    answer = typeof body.answer === 'string' ? body.answer.trim() : '';
    if (!answer || answer.length > MAX_ANSWER) {
      return Response.json({ error: `답을 1~${MAX_ANSWER}자로 입력해 주세요.` }, { status: 400, headers: HEADERS });
    }
    if (question.wrongs.length >= MAX_WRONG_PER_DAY) {
      return Response.json({ error: '오늘은 더 제출할 수 없어요. 정답 보기를 눌러 주세요.' }, { status: 429, headers: HEADERS });
    }
    result = isCorrect(questionFor(today, slot), answer) ? 'correct' : 'wrong';
  }
  await db.prepare('INSERT INTO cert_attempt (day, slot, result, answer, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(today, slot, result, answer, Date.now()).run();
  return Response.json({ result, slot, ...certStatus(today, await readRows(db)) }, { status: 201, headers: HEADERS });
}
