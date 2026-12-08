import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker/index.js';

function memoryDb() {
  const rows = [];
  return {
    rows,
    prepare(sql) {
      const statement = values => ({
        async first() { return /SELECT id, created_at FROM quit_event/.test(sql) ? rows.at(-1) ?? null : null; },
        async run() { if (/INSERT INTO quit_event/.test(sql)) rows.push({ id: rows.length + 1, created_at: values[0] }); },
      });
      return { ...statement([]), bind: (...values) => statement(values) };
    },
  };
}

test('quit events are shared through the API with a short cooldown', async t => {
  const db = memoryDb();
  const call = method => worker.fetch(new Request('http://study.test/api/quit', { method }), { STUDY_DB: db });
  assert.deepEqual(await (await call('GET')).json(), { latest: null });
  const first = await call('POST');
  assert.equal(first.status, 201);
  const { latest } = await first.json();
  assert.equal(latest.id, 1);
  assert.equal((await call('POST')).status, 200);
  assert.equal(db.rows.length, 1);
  t.mock.method(Date, 'now', () => latest.at + 10_000);
  assert.equal((await (await call('POST')).json()).latest.id, 2);
  assert.equal((await (await call('GET')).json()).latest.id, 2);
});
