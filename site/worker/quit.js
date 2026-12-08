const COOLDOWN_MS = 10_000;
const HEADERS = { 'Cache-Control': 'no-store' };

async function latest(db) {
  const row = await db.prepare('SELECT id, created_at FROM quit_event ORDER BY id DESC LIMIT 1').first();
  return row ? { id: row.id, at: row.created_at } : null;
}

export async function quit(request, env) {
  const db = env.STUDY_DB;
  if (!db) return Response.json({ error: '저장소 설정이 필요해요.' }, { status: 503, headers: HEADERS });
  if (request.method === 'GET') return Response.json({ latest: await latest(db) }, { headers: HEADERS });
  const now = Date.now();
  const last = await latest(db);
  if (last && now - last.at < COOLDOWN_MS) return Response.json({ latest: last }, { headers: HEADERS });
  await db.prepare('INSERT INTO quit_event (created_at) VALUES (?)').bind(now).run();
  return Response.json({ latest: await latest(db) }, { status: 201, headers: HEADERS });
}
