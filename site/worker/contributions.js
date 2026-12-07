import { MEMBERS } from './records.js';

const CACHE_SECONDS = 3_600;

async function readCalendar(account) {
  const response = await fetch(`https://github.com/users/${account}/contributions`, {
    headers: { 'User-Agent': 'algorithm-study-live' },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('GitHub 기여 기록을 가져오지 못했습니다.');
  const days = {};
  const reader = new HTMLRewriter().on('td[data-date][data-level]', {
    element(element) {
      const date = element.getAttribute('data-date');
      const level = element.getAttribute('data-level');
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && /^[0-4]$/.test(level)) days[date] = Number(level);
    },
  });
  await reader.transform(response).arrayBuffer();
  if (Object.keys(days).length < 300) throw new Error('GitHub 기여 기록이 불완전합니다.');
  return Object.entries(days).sort(([a], [b]) => a.localeCompare(b));
}

export async function contributions(request, ctx) {
  const url = new URL(request.url);
  const member = MEMBERS.find(item => item.account === url.searchParams.get('member'));
  if (!member) return Response.json({ error: '스터디 멤버를 찾을 수 없어요.' }, { status: 404 });
  const cache = globalThis.caches?.default;
  const cached = await cache?.match(url.href);
  if (cached) return cached;
  try {
    const result = Response.json(await readCalendar(member.account), {
      headers: { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` },
    });
    if (cache && ctx) ctx.waitUntil(cache.put(url.href, result.clone()));
    return result;
  } catch {
    return Response.json({ error: 'GitHub 기여 기록을 잠시 불러올 수 없어요.' }, { status: 502 });
  }
}
