import { answerIndex, isCorrect } from './grading.js';
import { hintFor } from './hint.js';
import { DAY_MS, studyDay } from './records.js';

// 하루 문제 탭(정처기, CS)이 같이 쓰는 채점·출석 엔진이에요.
// 탭마다 D1 표가 따로라서 출석과 🔥 연속 기록도 서로 완전히 따로예요.
const MAX_ANSWER = 300;
const MAX_WRONG_PER_DAY = 30;
const HEADERS = { 'Cache-Control': 'no-store' };

const dateLabel = day => new Date(day * DAY_MS).toISOString().slice(0, 10);

// slotStarts로 나중에 추가한 문제 칸(예: SQLD)은 그날부터만 나오고, 그 전 날짜의 출석은 그대로 둬요.
export function createQuiz({ table, start, pools, slotStarts = {} }) {
  const slots = Object.keys(pools);
  const slotStart = slot => slotStarts[slot] ?? start;
  const slotsOn = day => slots.filter(slot => day >= slotStart(slot));
  const fallbackSlot = slots[0];
  const schema = `CREATE TABLE IF NOT EXISTS ${table} (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day INTEGER NOT NULL,
  result TEXT NOT NULL,
  answer TEXT,
  created_at INTEGER NOT NULL,
  slot TEXT NOT NULL DEFAULT '${fallbackSlot}'
)`;
  const isKnownAnswer = answerIndex(Object.values(pools).flat());
  let schemaReady = false;

  function questionFor(day, slot = fallbackSlot) {
    const pool = pools[slot];
    const index = ((day - slotStart(slot)) % pool.length + pool.length) % pool.length;
    return pool[index];
  }

  const grade = (day, slot, answer) => isCorrect(questionFor(day, slot), answer, isKnownAnswer);

  // 예전에 틀렸다고 저장된 답도 지금 채점 기준으로 다시 봐서, 억울한 오답은 정답으로 바꿔요.
  function slotStates(rows) {
    const states = new Map();
    for (const row of rows) {
      const slot = row.slot ?? fallbackSlot;
      const key = `${row.day}:${slot}`;
      const state = states.get(key) ?? { solved: false, revealed: false, wrongs: [] };
      if (!state.solved && !state.revealed) {
        if (row.result === 'correct' || (row.result === 'wrong' && grade(row.day, slot, row.answer ?? ''))) state.solved = true;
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

  // 그날 문제를 모두 맞히거나 정답을 확인하면 출석이에요. 정답을 본 날은 노란색으로만 구분해요.
  function dayStatus(stateOf, day, today) {
    const statuses = slotsOn(day).map(slot => slotStatus(stateOf(day, slot), day, today));
    if (statuses.every(status => status === 'solved')) return 'solved';
    if (statuses.every(status => status === 'solved' || status === 'revealed')) return 'revealed';
    return day < today ? 'missed' : 'open';
  }
  const attended = status => status === 'solved' || status === 'revealed';

  function questionView(question, day, slot, reveal) {
    const view = {
      slot,
      no: day - start + 1,
      date: dateLabel(day),
      type: question.type,
      lang: question.lang ?? null,
      topic: question.topic,
      prompt: question.prompt,
      code: question.code,
    };
    if (reveal) Object.assign(view, { answer: question.answers[0], explain: question.explain });
    else view.hint = hintFor(question);
    return view;
  }

  function status(today, rows) {
    const stateOf = slotStates(rows);
    const days = [];
    for (let day = Math.min(start, today); day <= today; day++) days.push({ date: dateLabel(day), status: dayStatus(stateOf, day, today) });

    // 오늘을 아직 다 안 끝냈으면 어제까지 이어진 기록을 보여줘요.
    const todayStatus = dayStatus(stateOf, today, today);
    let streak = 0;
    for (let day = attended(todayStatus) ? today : today - 1; day >= start && attended(dayStatus(stateOf, day, today)); day--) streak++;

    const notes = [];
    for (let day = today; day >= start; day--) {
      for (const slot of slotsOn(day)) {
        const state = stateOf(day, slot);
        const slotState = slotStatus(state, day, today);
        if (slotState === 'open' || (slotState === 'solved' && !state.wrongs.length)) continue;
        notes.push({ ...questionView(questionFor(day, slot), day, slot, true), status: slotState, wrongs: state.wrongs });
      }
    }
    return {
      date: dateLabel(today),
      started: today >= start,
      total: Object.fromEntries(slots.map(slot => [slot, pools[slot].length])),
      today: slotsOn(today).map(slot => {
        const state = stateOf(today, slot);
        const slotState = slotStatus(state, today, today);
        return { ...questionView(questionFor(today, slot), today, slot, slotState !== 'open'), status: slotState, wrongs: state.wrongs };
      }),
      status: todayStatus,
      streak,
      solvedCount: days.filter(day => attended(day.status)).length,
      days,
      notes,
    };
  }

  async function readRows(db) {
    if (!schemaReady) {
      await db.prepare(schema).run();
      // 예전에 만든 표에는 slot 열이 없을 수 있어서 한 번 추가해요. 이미 있으면 무시해요.
      try { await db.prepare(`ALTER TABLE ${table} ADD COLUMN slot TEXT NOT NULL DEFAULT '${fallbackSlot}'`).run(); } catch {}
      schemaReady = true;
    }
    const { results } = await db.prepare(`SELECT day, slot, result, answer FROM ${table} ORDER BY id`).all();
    return results ?? [];
  }

  async function handle(request, env) {
    const db = env.STUDY_DB;
    if (!db) return Response.json({ error: '저장소 설정이 필요해요.' }, { status: 503, headers: HEADERS });
    const today = studyDay(Date.now());
    const rows = await readRows(db);
    if (request.method === 'GET') return Response.json(status(today, rows), { headers: HEADERS });

    let body;
    try { body = await request.json(); } catch { return Response.json({ error: '답을 읽지 못했어요.' }, { status: 400, headers: HEADERS }); }
    const slot = body?.slot ?? (slots.length === 1 ? fallbackSlot : undefined);
    if (!slots.includes(slot)) return Response.json({ error: '어느 문제의 답인지 알 수 없어요.' }, { status: 400, headers: HEADERS });
    const current = status(today, rows);
    if (!current.started) return Response.json({ error: '아직 시작 전이에요.' }, { status: 409, headers: HEADERS });
    const question = current.today.find(item => item.slot === slot);
    if (!question) return Response.json({ error: '이 문제는 아직 시작 전이에요.' }, { status: 409, headers: HEADERS });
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
      result = grade(today, slot, answer) ? 'correct' : 'wrong';
    }
    await db.prepare(`INSERT INTO ${table} (day, slot, result, answer, created_at) VALUES (?, ?, ?, ?, ?)`)
      .bind(today, slot, result, answer, Date.now()).run();
    return Response.json({ result, slot, ...status(today, await readRows(db)) }, { status: 201, headers: HEADERS });
  }

  return { slots, questionFor, status, handle };
}
