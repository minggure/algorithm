import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker, { parseCatalog, studyStatus } from '../worker/index.js';
import { attendanceStatus, loadHistory, solutionIndex, studyDay } from '../worker/records.js';

const host = 'https://example.test';
const catalog = 'BAEKJOON\t10872\t팩토리얼\tBronze V\t곱하기\nPROGRAMMERS\t120848\t팩토리얼\tLv.0\t반복\nBAEKJOON\t5522\t카드 게임\tBronze V\t합산';
const date = '2026-12-03T15:00:00.000Z';

function snapshot() {
  return { revision: 'test', checkedAt: Date.parse(date), catalog: parseCatalog(catalog), solutions: {} };
}

test('the active problem changes at Korean midnight', () => {
  const before = studyStatus(snapshot(), Date.parse(date) - 1);
  assert.equal(before.problem.id, '120848');
  assert.equal(before.nextRolloverMs, 1);
  const after = studyStatus(snapshot(), Date.parse(date));
  assert.equal(after.problem.id, '5522');
  assert.equal(after.nextRolloverMs, 86_400_000);
});

test('released problems are grouped by difficulty with each member\'s solved count', () => {
  const solutions = { 'minggure/BAEKJOON/10872': 'minggure/백준/Bronze/10872. 팩토리얼/Main.java' };
  const { levels } = studyStatus({ ...snapshot(), solutions }, Date.parse(date));
  assert.deepEqual(levels, [
    { label: '브론즈', total: 2, solved: [1, 0] },
    { label: 'Lv.0', total: 1, solved: [0, 0] },
  ]);
});

test('midnight returns the new problem from the stored list while GitHub is unavailable', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(date) });
  const saved = { ...snapshot(), checkedAt: Date.parse(date) - 90_000 };
  const env = { STUDY_DB: { prepare: () => ({ first: async () => ({ body: JSON.stringify(saved) }) }) } };
  const background = [];
  t.mock.method(globalThis, 'fetch', () => new Promise(() => {}));
  const response = await worker.fetch(new Request(host + '/api/status'), env, {
    waitUntil: promise => background.push(promise),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).problem.id, '5522');
  assert.equal(background.length, 1);
});

test('the whole dashboard is served without fetching GitHub README', async t => {
  const outbound = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  const response = await worker.fetch(new Request(host));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /오늘의 문제/);
  assert.match(html, /prefers-color-scheme:dark/);
  assert.match(html, /이번 주 출석/);
  assert.match(html, /이번 달 출석 달력/);
  assert.match(html, /href="\/patch-notes">패치 노트<\/a>/);
  assert.match(html, /<dialog id="patch-dialog"[^>]*data-release="[^"]+"/);
  assert.match(html, /오늘의 문제를 당일에 풀거나 패스를 쓰면 \+1점/);
  assert.match(html, /주간 우승은 최종 점수로 결정하며 동점이면 공동 우승이에요/);
  assert.equal(outbound.mock.callCount(), 0);
  assert.match(html, /포기비용 : <strong>100,000원<\/strong>/);
  const scripts = [...html.matchAll(/<script nonce="([^"]+)">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  for (const [, nonce, script] of scripts) {
    assert.ok(response.headers.get('Content-Security-Policy').includes(`'nonce-${nonce}'`));
    assert.doesNotThrow(() => new Function(script));
  }
});

test('patch notes and the homepage announcement share the latest release without requesting GitHub', async t => {
  const outbound = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  const response = await worker.fetch(new Request(host + '/patch-notes'));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /href="\/patch-notes" aria-current="page"/);
  assert.match(html, /href="\/#attendance"/);
  assert.match(html, /패스 점수를 포함한 최종 점수로 우승/);
  const dates = [...html.matchAll(/<time datetime="([^"]+)"/g)].map(([, date]) => date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  const home = await (await worker.fetch(new Request(host))).text();
  assert.equal(home.match(/id="patch-dialog-title">([^<]+)<\/h2>/)[1], html.match(/<article class="patch">[\s\S]*?<h2>([^<]+)<\/h2>/)[1]);
  assert.ok(response.headers.get('Content-Security-Policy').includes(`'nonce-${html.match(/<style nonce="([^"]+)"/)[1]}'`));
  assert.equal(outbound.mock.callCount(), 0);
});

test('reads dated solution changes from GitHub and ignores deleted files and README changes', async () => {
  const file = 'minggure/백준/Bronze/10872. 팩토리얼/Main.java';
  const removed = 'minggure/백준/Bronze/10872. 팩토리얼/Old.java';
  const readme = 'minggure/백준/Bronze/10872. 팩토리얼/README.md';
  const tree = [file, readme].map(path => ({ type: 'blob', path }));
  const list = [{ sha: 'one', parents: [{}], commit: { author: { date: '2026-12-01T15:10:00Z' } } }];
  const get = async path => {
    if (path.includes('path=minggure')) return list;
    if (path.includes('path=ehdduddl')) return [];
    assert.match(path, /\/commits\/one\?/);
    return { files: [file, removed, readme].map(filename => ({ filename, status: 'added' })) };
  };
  const history = await loadHistory(get, 'commit', tree);
  const second = await loadHistory(async path => {
    assert.match(path, /\?sha=/);
    return get(path);
  }, 'new-commit', tree, history.filesByCommit);
  assert.deepEqual(second.days, history.days);
  const today = studyDay(Date.parse('2026-12-02T03:00:00Z'));
  const attendance = attendanceStatus(today, { ...snapshot(), revision: 'commit', history, solutions: solutionIndex(tree) }, path => path);
  assert.deepEqual(attendance.week.find(day => day.date === '2026-12-02').states, ['done', 'pending']);
  assert.deepEqual(attendance.weekSolutions.map(entry => entry.links), [[file]]);
  assert.deepEqual(attendance.arena.scores, [1, 0]);
  assert.deepEqual(attendance.solvedAt, ['2026-12-01T15:10:00.000Z', null]);
  assert.deepEqual(attendance.month.find(day => day.date === '2026-12-02').solutions, [[{ title: '백준 10872. 팩토리얼', url: file, at: '2026-12-01T15:10:00.000Z' }], []]);
});

test('a pass is consumed after midnight and earns one arena point', () => {
  const today = studyDay(Date.parse('2026-12-06T03:00:00Z'));
  const days = Object.fromEntries([2, 3, 4].map(day => {
    const index = studyDay(Date.UTC(2026, 11, day));
    return [index + ':minggure', ['minggure/백준/Bronze/10872. 팩토리얼/Main.java']];
  }));
  const history = { complete: true, days };
  const problems = Array(5).fill({ site: 'BAEKJOON', id: '10872' });
  const result = attendanceStatus(today, { ...snapshot(), catalog: problems, history }, path => path);
  assert.equal(result.week.find(day => day.date === '2026-12-05').states[0], 'pass');
  assert.equal(result.week.find(day => day.date === '2026-12-06').states[0], 'pending');
  assert.deepEqual(result.passes[0], { balance: 0, streak: 0, run: 4, target: 3, max: 2 });
  assert.deepEqual(result.arena.scores, [4, -4]);
});

test('pass points are included in a tied final score', () => {
  const days = {};
  for (let day = 2; day <= 6; day++) {
    const index = studyDay(Date.UTC(2026, 11, day));
    if (day !== 5) days[index + ':minggure'] = ['minggure/백준/Bronze/10872. 팩토리얼/Main.java'];
    days[index + ':ehdduddl'] = ['ehdduddl/백준/Bronze/10872. 팩토리얼/main.py'];
  }
  const snapshotWithPass = {
    ...snapshot(),
    history: { complete: true, days },
    catalog: Array(5).fill({ site: 'BAEKJOON', id: '10872' }),
  };
  const beforeMidnight = studyDay(Date.parse('2026-12-06T14:59:59Z'));
  const currentArena = attendanceStatus(beforeMidnight, snapshotWithPass, path => path).arena;
  assert.deepEqual(currentArena.scores, [5, 5]);
  assert.deepEqual(currentArena.previous, []);
  const nextWeekArena = attendanceStatus(beforeMidnight + 1, snapshotWithPass, path => path).arena;
  assert.deepEqual(nextWeekArena.previous, [{ week: '2026-11-30', scores: [5, 5] }]);
});

test('unused passes carry over Monday after settling the previous week', () => {
  const days = {};
  for (const date of [2, 3, 4, 5, 6]) {
    days[studyDay(Date.UTC(2026, 11, date)) + ':minggure'] = ['minggure/백준/10872. 팩토리얼/Main.java'];
  }
  for (const date of [2, 3, 4, 6, 7, 8]) {
    days[studyDay(Date.UTC(2026, 11, date)) + ':ehdduddl'] = ['ehdduddl/백준/10872. 팩토리얼/main.py'];
  }
  const saved = {
    ...snapshot(),
    history: { complete: true, days },
    catalog: Array(7).fill({ site: 'BAEKJOON', id: '10872' }),
  };
  const at = time => attendanceStatus(studyDay(Date.parse(time)), saved, path => path);
  const sunday = at('2026-12-06T14:59:59Z');
  assert.equal(sunday.passes[0].balance, 1);
  const monday = at('2026-12-06T15:00:00Z');
  assert.deepEqual(monday.passes.map(({ balance }) => balance), [1, 0]);
  assert.deepEqual(monday.arena.previous, [{ week: '2026-11-30', scores: [5, 5] }]);
  assert.equal(monday.month.find(day => day.date === '2026-12-05').states[1], 'pass');
  const tuesday = at('2026-12-07T15:00:00Z');
  // The pass kept from last week covers the missed Monday.
  assert.equal(tuesday.week.find(day => day.date === '2026-12-07').states[0], 'pass');
  // One pass earned on 12/08 plus the pass granted by hand on 12/08.
  assert.deepEqual(tuesday.passes[1], { balance: 2, streak: 3, run: 7, target: 3, max: 2 });
});

test('holding two passes, solved days count as attendance but not toward the streak', () => {
  const days = {};
  for (let date = 7; date <= 13; date++) {
    days[studyDay(Date.UTC(2026, 11, date)) + ':minggure'] = ['minggure/백준/10872. 팩토리얼/Main.java'];
  }
  const saved = { ...snapshot(), history: { complete: true, days }, catalog: Array(12).fill({ site: 'BAEKJOON', id: '10872' }) };
  const sunday = attendanceStatus(studyDay(Date.parse('2026-12-13T03:00:00Z')), saved, path => path);
  assert.deepEqual(sunday.passes[0], { balance: 2, streak: 6, run: 7, target: 3, max: 2 });
  assert.equal(sunday.week.find(day => day.date === '2026-12-13').states[0], 'done');
});

test('signed push refreshes the record and only actual solutions are listed', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(date) });
  let stored;
  const env = {
    GITHUB_WEBHOOK_SECRET: 'test-secret-unused-outside-test',
    STUDY_DB: {
      prepare() {
        return {
          first: async () => stored ? { body: stored } : null,
          bind: (_time, body) => ({ run: async () => { stored = body; } }),
        };
      },
    },
  };
  t.mock.method(globalThis, 'fetch', async input => {
    const url = new URL(input);
    if (url.pathname.endsWith('/branches/main')) return Response.json({ commit: { sha: 'test-commit' } });
    if (url.pathname.includes('/git/trees/')) return Response.json({ tree: [
      { type: 'blob', path: 'minggure/백준/Bronze/5522. 카드 게임/Main.java' },
      { type: 'blob', path: 'ehdduddl/백준/Bronze/5522. 카드 게임/README.md' },
      { type: 'blob', path: 'ehdduddl/프로그래머스/0/5522. 다른 문제/solve.py' },
    ] });
    if (url.pathname.endsWith('/curriculum/problems.tsv')) return Response.json({ encoding: 'base64', content: Buffer.from(catalog).toString('base64') });
    throw new Error('Unexpected fetch');
  });

  const payload = { repository: { full_name: 'minggure/algorithm' }, ref: 'refs/heads/main', after: 'test-commit' };
  const solution = { added: ['minggure/백준/Bronze/5522. 카드 게임/Main.java'], modified: [], removed: [] };
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.GITHUB_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  async function push(details, badSignature = false) {
    const body = JSON.stringify({ ...payload, ...details });
    const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
    const signature = badSignature ? 'invalid' : 'sha256=' + Buffer.from(bytes).toString('hex');
    return worker.fetch(new Request(host + '/webhooks/github', {
      method: 'POST', body, headers: { 'X-GitHub-Event': 'push', 'X-Hub-Signature-256': signature },
    }), env);
  }
  assert.equal((await push({ commits: [solution] }, true)).status, 401);
  assert.equal((await push({ commits: [solution], sender: { login: 'github-actions[bot]' } })).status, 204);
  assert.equal((await push({ commits: [{ added: [], modified: ['README.md'], removed: [] }] })).status, 204);
  assert.equal(stored, undefined);
  assert.equal((await push({ commits: [solution] })).status, 204);
  const result = await (await worker.fetch(new Request(host + '/api/status'), env)).json();
  assert.equal(result.problem.id, '5522');
  assert.match(result.members[0].url, /test-commit.*Main\.java$/);
  assert.equal(result.members[1].url, null);
});
