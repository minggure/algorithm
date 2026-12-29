import { contributions } from './contributions.js';
import { quit } from './quit.js';
import { reviews, runReviews } from './review.js';
import { cert } from './cert.js';
import { CERT_PAGE } from './cert-page.js';
import { cs, CS_PAGE } from './cs.js';
import { PAGE } from './dashboard.js';
import { PATCH_NOTES_PAGE } from './patch-notes.js';
import {
  DAY_MS, FIRST_DAY, MEMBERS, PROBLEM_SITES, SEOUL_OFFSET_MS,
  attendanceStatus, courseStatus, dateLabel, loadHistory, solutionIndex, studyDay,
} from './records.js';

const REPO = 'minggure/algorithm';
const BRANCH = 'main';
const CATALOG_PATH = 'curriculum/problems.tsv';
const FILE_CHANGE_TYPES = ['added', 'modified', 'removed'];
const REFRESH_MS = 60_000;

let cachedSnapshot;
let lastReviewRun = 0;
const REVIEW_INTERVAL_MS = 60_000;

// 풀이 파일은 공개 저장소의 raw 주소로 읽어요. GitHub API 호출 한도를 쓰지 않아요.
async function readSolution(revision, path) {
  const url = `https://raw.githubusercontent.com/${REPO}/${revision}/${path.split('/').map(encodeURIComponent).join('/')}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'algorithm-study-live' }, signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error(`풀이 파일을 읽지 못했어요 (${response.status})`);
  return response.text();
}

// 리뷰는 응답을 보낸 뒤 백그라운드에서 돌아요. 한 인스턴스에서 1분에 한 번만 시도해요.
function scheduleReview(env, snapshot, ctx, force = false) {
  if (!ctx || !env.AI || !snapshot) return;
  if (!force && Date.now() - lastReviewRun < REVIEW_INTERVAL_MS) return;
  lastReviewRun = Date.now();
  ctx.waitUntil(runReviews(env, snapshot, path => readSolution(snapshot.revision, path)).catch(() => {}));
}

export function parseCatalog(source) {
  const records = [];
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [site, id, title, level, hint, extra] = line.split('\t');
    if (!Object.hasOwn(PROBLEM_SITES, site) || !/^\d+$/.test(id) || !title || !level || !hint || extra !== undefined) {
      throw new Error('문제 목록의 형식이 올바르지 않습니다.');
    }
    records.push({ site, id, title, level, hint });
  }
  if (records.length === 0) throw new Error('문제 목록이 비어 있습니다.');
  return records;
}

export function studyStatus(snapshot, now = Date.now()) {
  const koreanTime = now + SEOUL_OFFSET_MS;
  const today = studyDay(now);
  const koreanDate = dateLabel(today);
  const day = Math.max(1, today - FIRST_DAY + 1);
  const record = snapshot.catalog[day - 1];
  const site = record && PROBLEM_SITES[record.site];
  const fileUrl = path => `https://github.com/${REPO}/blob/${snapshot.revision}/${path.split('/').map(encodeURIComponent).join('/')}`;
  return {
    date: koreanDate,
    nextRolloverMs: DAY_MS - koreanTime % DAY_MS,
    day: Math.min(day, snapshot.catalog.length),
    total: snapshot.catalog.length,
    problem: record ? { ...record, platform: site.label, url: `${site.url}${record.id}` } : null,
    members: MEMBERS.map(member => {
      const path = record && snapshot.solutions[`${member.account}/${record.site}/${record.id}`];
      const url = path ? fileUrl(path) : null;
      return { ...member, url };
    }),
    ...courseStatus(today, snapshot, fileUrl),
    attendance: attendanceStatus(today, snapshot, fileUrl),
    syncedAt: new Date(snapshot.checkedAt).toISOString(),
    stale: now - snapshot.checkedAt >= REFRESH_MS,
  };
}

async function github(path, env) {
  const headers = { 'User-Agent': 'algorithm-study-live', Accept: 'application/vnd.github+json' };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/repos/${REPO}${path}`, { headers, signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error(`GitHub 요청 실패 (${response.status})`);
  return response.json();
}

async function loadSnapshot(env, previous) {
  const checkedAt = Date.now();
  const branch = await github(`/branches/${BRANCH}`, env);
  const revision = branch.commit.sha;
  if (previous?.revision === revision && previous.history?.revision === revision && previous.history.complete
    && previous.history.pathAt) {
    return { ...previous, checkedAt };
  }
  const [tree, catalog] = await Promise.all([
    github(`/git/trees/${revision}?recursive=1`, env),
    github(`/contents/${CATALOG_PATH}?ref=${revision}`, env),
  ]);
  if (tree.truncated || catalog.encoding !== 'base64') throw new Error('GitHub 데이터가 완전하지 않습니다.');
  const bytes = Uint8Array.from(atob(catalog.content.replace(/\s/g, '')), char => char.charCodeAt(0));
  const history = await loadHistory(path => github(path, env), revision, tree.tree, previous?.history?.filesByCommit)
    .catch(() => previous?.history ?? null);
  return {
    revision,
    checkedAt,
    catalog: parseCatalog(new TextDecoder().decode(bytes)),
    solutions: solutionIndex(tree.tree),
    history,
  };
}

async function readSnapshot(env, cacheKey) {
  if (env.STUDY_DB) {
    const row = await env.STUDY_DB.prepare('SELECT body FROM sync_snapshot WHERE id = 1').first();
    return row ? JSON.parse(row.body) : undefined;
  }
  if (cachedSnapshot) return cachedSnapshot;
  const response = await globalThis.caches?.default?.match(cacheKey);
  return response?.json();
}

async function saveSnapshot(snapshot, env, cacheKey) {
  if (env.STUDY_DB) {
    await env.STUDY_DB.prepare(`INSERT INTO sync_snapshot (id, checked_at, body) VALUES (1, ?, ?)
      ON CONFLICT (id) DO UPDATE SET checked_at = excluded.checked_at, body = excluded.body
      WHERE excluded.checked_at >= sync_snapshot.checked_at`)
      .bind(snapshot.checkedAt, JSON.stringify(snapshot)).run();
    return;
  }
  if (!cachedSnapshot || snapshot.checkedAt >= cachedSnapshot.checkedAt) {
    cachedSnapshot = snapshot;
    await globalThis.caches?.default?.put(cacheKey, Response.json(snapshot, { headers: { 'Cache-Control': 'max-age=86400' } }));
  }
}

async function refreshSnapshot(env, previous, cacheKey) {
  const snapshot = await loadSnapshot(env, previous);
  await saveSnapshot(snapshot, env, cacheKey);
  return snapshot;
}

async function snapshotForStatus(env, cacheKey, ctx) {
  const previous = await readSnapshot(env, cacheKey);
  if (previous && Object.hasOwn(previous, 'history') && Date.now() - previous.checkedAt < REFRESH_MS) return previous;
  if (previous && ctx) {
    ctx.waitUntil(refreshSnapshot(env, previous, cacheKey).catch(() => {}));
    return previous;
  }
  try {
    return await refreshSnapshot(env, previous, cacheKey);
  } catch (error) {
    if (previous) return previous;
    throw error;
  }
}

async function verifySignature(raw, signature, secret) {
  if (!/^sha256=[0-9a-f]{64}$/.test(signature ?? '')) return false;
  const bytes = Uint8Array.from(signature.slice(7).match(/../g), pair => Number.parseInt(pair, 16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, bytes, raw);
}

function affectsStudyData(payload) {
  if (payload.sender?.login === 'github-actions[bot]' || payload.pusher?.name === 'github-actions[bot]') return false;
  const { commits, size, forced } = payload;
  if (forced || !commits?.length || size > commits.length) return true;
  if (commits.some(commit => FILE_CHANGE_TYPES.some(type => !Array.isArray(commit[type])))) return true;
  return commits.some(commit => FILE_CHANGE_TYPES.some(type => commit[type].some(path => (
    path === CATALOG_PATH || MEMBERS.some(member => path.startsWith(`${member.account}/`))
  ))));
}

async function webhook(request, env, ctx) {
  if (!env.GITHUB_WEBHOOK_SECRET || !env.STUDY_DB) return new Response('웹훅 설정이 필요합니다.', { status: 503 });
  const event = request.headers.get('X-GitHub-Event');
  if (event !== 'push' && event !== 'ping') return new Response(null, { status: 204 });
  const raw = await request.arrayBuffer();
  if (!(await verifySignature(raw, request.headers.get('X-Hub-Signature-256'), env.GITHUB_WEBHOOK_SECRET))) {
    return new Response('Invalid signature', { status: 401 });
  }
  if (event === 'ping') return new Response(null, { status: 204 });
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(raw)); } catch { return new Response('Invalid JSON', { status: 400 }); }
  if (payload.repository?.full_name !== REPO || payload.ref !== `refs/heads/${BRANCH}` || payload.deleted) {
    return new Response(null, { status: 204 });
  }
  if (!affectsStudyData(payload)) return new Response(null, { status: 204 });
  const previous = await readSnapshot(env);
  const snapshot = previous?.revision !== payload.after ? await refreshSnapshot(env, previous) : previous;
  scheduleReview(env, snapshot, ctx, true);
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request, env = {}, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/webhooks/github' && request.method === 'POST') {
      try { return await webhook(request, env, ctx); } catch { return new Response('동기화 실패', { status: 502 }); }
    }
    if (pathname === '/api/status' && request.method === 'GET') {
      const headers = { 'Cache-Control': 'no-store' };
      const cacheKey = new URL('/.well-known/algorithm-study-snapshot', request.url).href;
      try {
        const snapshot = await snapshotForStatus(env, cacheKey, ctx);
        scheduleReview(env, snapshot, ctx);
        return Response.json(studyStatus(snapshot), { headers });
      } catch {
        return Response.json({ error: 'GitHub의 풀이 기록을 가져오지 못했어요. 잠시 후 다시 확인해 주세요.' }, { status: 502, headers });
      }
    }
    if (pathname === '/api/reviews' && request.method === 'GET') {
      try { return await reviews(env); } catch { return Response.json({ error: '리뷰를 불러오지 못했어요.' }, { status: 502 }); }
    }
    if (pathname === '/api/contributions' && request.method === 'GET') return contributions(request, ctx);
    if (pathname === '/api/quit' && (request.method === 'GET' || request.method === 'POST')) {
      try { return await quit(request, env); } catch { return Response.json({ error: '포기 기록을 처리하지 못했어요.' }, { status: 502 }); }
    }
    if (pathname === '/api/cert' && (request.method === 'GET' || request.method === 'POST')) {
      try { return await cert(request, env); } catch { return Response.json({ error: '정처기 기록을 처리하지 못했어요.' }, { status: 502 }); }
    }
    if (pathname === '/api/cs' && (request.method === 'GET' || request.method === 'POST')) {
      try { return await cs(request, env); } catch { return Response.json({ error: 'CS 기록을 처리하지 못했어요.' }, { status: 502 }); }
    }
    const pages = { '/': PAGE, '/patch-notes': PATCH_NOTES_PAGE, '/patch-notes/': PATCH_NOTES_PAGE, '/cert': CERT_PAGE, '/cert/': CERT_PAGE, '/cs': CS_PAGE, '/cs/': CS_PAGE };
    if (Object.hasOwn(pages, pathname) && request.method === 'GET') {
      const page = pages[pathname];
      const nonce = crypto.randomUUID();
      return new Response(page.replaceAll('{{nonce}}', nonce), { headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'`,
      } });
    }
    return new Response('찾을 수 없는 페이지예요.', { status: 404 });
  },
};
