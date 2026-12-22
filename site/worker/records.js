export const DAY_MS = 86_400_000;
export const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000;
export const FIRST_DAY = Date.UTC(2026, 11, 2) / DAY_MS;
export const MEMBERS = [
  { account: 'minggure', name: '전민규', language: 'Java' },
  { account: 'ehdduddl', name: '최동영', language: 'Python' },
];
export const PROBLEM_SITES = {
  BAEKJOON: { label: '백준', url: 'https://www.acmicpc.net/problem/' },
  PROGRAMMERS: { label: '프로그래머스', url: 'https://school.programmers.co.kr/learn/courses/30/lessons/' },
};
const SUPPORT_NAMES = new Set(['readme', 'license', 'sample', 'example']);
const SUPPORT_EXTENSIONS = new Set(['md', 'txt', 'in', 'out']);
const ATTENDANCE_CHANGES = new Set(['added', 'modified', 'renamed', 'copied', 'changed']);
const PASS_DAYS = 3;
const MAX_PASSES = 2;
// Extra passes granted by hand: account -> study days (KST) on which one pass is added.
const PASS_GRANTS = { ehdduddl: [Date.UTC(2026, 11, 8) / DAY_MS] };
const SILVER_TARGET = 5;
const COMMIT_BATCH = 12;
const PAGE_SIZE = 100;
const LEVEL_ORDER = ['Bronze', 'Silver', 'Gold', 'Lv.0', 'Lv.1', 'Lv.2', 'Lv.3'];
const LEVEL_LABELS = { Bronze: '브론즈', Silver: '실버', Gold: '골드' };

export function studyDay(time) {
  return Math.floor((time + SEOUL_OFFSET_MS) / DAY_MS);
}

export function dateLabel(day) {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

function weekStart(day) {
  return day - (day + 3) % 7;
}

function attendanceFile(path) {
  const [account, ...rest] = path.split('/');
  return MEMBERS.some(member => member.account === account)
    && rest.length > 0 && !rest.some(segment => segment.startsWith('.'))
    && !/^(readme|license)\./i.test(rest.at(-1));
}

function solutionKeys(path) {
  const [account, ...segments] = path.split('/');
  if (segments.length === 0 || !MEMBERS.some(member => member.account === account)) return [];
  const file = segments.at(-1);
  const dot = file.lastIndexOf('.');
  const stem = file.slice(0, dot);
  if (dot < 1 || SUPPORT_NAMES.has(stem.toLowerCase()) || SUPPORT_EXTENSIONS.has(file.slice(dot + 1).toLowerCase())) return [];
  const candidates = [...segments.slice(0, -1), stem];
  const platform = Object.keys(PROBLEM_SITES).find(site => segments.slice(0, -1).some(segment => (
    segment === PROBLEM_SITES[site].label || segment.toUpperCase() === site
  )));
  if (!platform) return [];
  return candidates.flatMap(segment => {
    const match = segment.match(/^(\d+)(?:$|[. _-])/);
    return match ? [`${account}/${platform}/${match[1]}`] : [];
  });
}

export function solutionIndex(tree) {
  const solutions = {};
  for (const entry of tree) {
    if (entry.type !== 'blob') continue;
    for (const key of solutionKeys(entry.path)) {
      if (!solutions[key] || entry.path < solutions[key]) solutions[key] = entry.path;
    }
  }
  return solutions;
}

async function commitList(github, revision, account) {
  const commits = [];
  for (let page = 1; ; page++) {
    const entries = await github(`/commits?sha=${revision}&path=${account}&per_page=${PAGE_SIZE}&page=${page}`);
    commits.push(...entries.filter(entry => entry.parents.length < 2));
    if (entries.length < PAGE_SIZE) return commits;
  }
}

async function changedFiles(github, sha) {
  const files = [];
  for (let page = 1; ; page++) {
    const detail = await github(`/commits/${sha}?per_page=${PAGE_SIZE}&page=${page}`);
    for (const file of detail.files) {
      if (ATTENDANCE_CHANGES.has(file.status) && attendanceFile(file.filename)) files.push(file.filename);
    }
    if (detail.files.length < PAGE_SIZE) return files;
  }
}

export async function loadHistory(github, revision, tree, previous = {}) {
  const currentFiles = new Set(tree.filter(entry => entry.type === 'blob').map(entry => entry.path));
  const entries = (await Promise.all(MEMBERS.map(member => commitList(github, revision, member.account)))).flat();
  const commits = new Map(entries.map(entry => [entry.sha, entry.commit.author.date]));
  const filesByCommit = {};
  const missing = [];
  for (const sha of commits.keys()) {
    if (Object.hasOwn(previous, sha)) filesByCommit[sha] = previous[sha];
    else missing.push(sha);
  }
  const batch = missing.slice(0, COMMIT_BATCH);
  for (let index = 0; index < batch.length; index += 4) {
    await Promise.all(batch.slice(index, index + 4).map(async sha => { filesByCommit[sha] = await changedFiles(github, sha); }));
  }
  const days = {};
  const firstAt = {};
  // 풀이 파일마다 그날 처음 커밋한 시각이에요.
  const pathAt = {};
  for (const [sha, date] of commits) {
    const day = studyDay(Date.parse(date));
    if (!Number.isFinite(day)) continue;
    for (const path of filesByCommit[sha] ?? []) {
      if (!currentFiles.has(path)) continue;
      const key = `${day}:${path.split('/')[0]}`;
      (days[key] ??= new Set()).add(path);
      firstAt[key] = Math.min(firstAt[key] ?? Infinity, Date.parse(date));
      pathAt[`${day}:${path}`] = Math.min(pathAt[`${day}:${path}`] ?? Infinity, Date.parse(date));
    }
  }
  return {
    revision,
    complete: missing.length <= COMMIT_BATCH,
    filesByCommit,
    days: Object.fromEntries(Object.entries(days).map(([key, paths]) => [key, [...paths].sort()])),
    firstAt,
    pathAt,
  };
}

function passStatus(today, days, member) {
  const dates = Object.entries(days).flatMap(([key, paths]) => {
    const [day, account] = key.split(':');
    return account === member && paths.length && Number(day) <= today ? [Number(day)] : [];
  }).sort((a, b) => a - b);
  const solved = new Set(dates);
  const used = new Set();
  let balance = 0;
  let streak = 0;
  // Display-only streak: solved and pass days both keep it alive; only a real miss resets it.
  let run = 0;
  for (let day = dates[0] ?? FIRST_DAY; day <= today; day++) {
    balance = Math.min(MAX_PASSES, balance + (PASS_GRANTS[member]?.filter(grant => grant === day).length ?? 0));
    if (solved.has(day)) {
      run++;
      // Holding the maximum, a solved day counts as attendance but not toward the streak.
      if (balance < MAX_PASSES && ++streak % PASS_DAYS === 0) balance++;
    } else if (day < today) {
      // A pass keeps the day as attended, but the streak restarts from the next solved day.
      streak = 0;
      if (day >= FIRST_DAY && balance > 0) {
        balance--;
        used.add(day);
        run++;
      } else {
        run = 0;
      }
    }
  }
  return { balance, streak, run, used };
}

function solutionTitle(path) {
  const segments = path.split('/');
  const title = segments.length >= 4 ? `${segments[1]} ${segments.at(-2)}` : segments.at(-1);
  return title.replace(/\s+/gu, ' ');
}

function attendanceDay(day, today, days, passes, fileUrl, pathAt = {}) {
  return {
    date: dateLabel(day),
    solutions: MEMBERS.map(({ account }) => (day > today ? [] : days[`${day}:${account}`] ?? [])
      .map(path => {
        const time = pathAt[`${day}:${path}`];
        return { title: solutionTitle(path), url: fileUrl(path), ...(time ? { at: new Date(time).toISOString() } : {}) };
      })),
    states: MEMBERS.map(({ account }, index) => {
      if (day > today) return 'future';
      if (days[`${day}:${account}`]?.length) return 'done';
      if (passes[index].used.has(day)) return 'pass';
      return day === today ? 'pending' : 'missed';
    }),
  };
}

function arenaScores(today, catalog, days, passes) {
  const monday = weekStart(today);
  const weeks = new Map();
  for (let index = 0; index < catalog.length && FIRST_DAY + index <= today; index++) {
    const day = FIRST_DAY + index;
    const week = weekStart(day);
    const scores = weeks.get(week) ?? [0, 0];
    const { site, id } = catalog[index];
    MEMBERS.forEach(({ account }, player) => {
      const solved = days[`${day}:${account}`]?.some(path => solutionKeys(path).includes(`${account}/${site}/${id}`));
      if (solved || passes[player].used.has(day)) scores[player]++;
      else if (day < today) scores[player]--;
    });
    weeks.set(week, scores);
  }
  return {
    scores: weeks.get(monday) ?? [0, 0],
    previous: [...weeks].filter(([week]) => week < monday).reverse().map(([week, scores]) => ({ week: dateLabel(week), scores })),
  };
}

export function attendanceStatus(today, snapshot, fileUrl) {
  const history = snapshot.history;
  if (!history?.complete) return null;
  const { days } = history;
  const monday = weekStart(today);
  const week = Array.from({ length: 7 }, (_, offset) => monday + offset);
  const date = new Date(today * DAY_MS);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const first = Date.UTC(year, month, 1) / DAY_MS;
  const next = Date.UTC(year, month + 1, 1) / DAY_MS;
  const passes = MEMBERS.map(({ account }) => passStatus(today, days, account));
  return {
    pending: history.revision !== snapshot.revision,
    week: week.map(day => attendanceDay(day, today, days, passes, fileUrl)),
    month: Array.from({ length: next - first }, (_, offset) => attendanceDay(first + offset, today, days, passes, fileUrl, history.pathAt)),
    passes: passes.map(({ balance, streak, run }) => ({ balance, streak, run, target: PASS_DAYS, max: MAX_PASSES })),
    solvedAt: MEMBERS.map(({ account }) => {
      const time = history.firstAt?.[`${today}:${account}`];
      return time ? new Date(time).toISOString() : null;
    }),
    weekSolutions: week.flatMap(day => MEMBERS.flatMap(({ account }, player) => {
      const paths = days[`${day}:${account}`];
      return paths?.length ? [{ date: dateLabel(day), player, links: paths.map(fileUrl) }] : [];
    })),
    arena: arenaScores(today, snapshot.catalog, days, passes),
  };
}

export function courseStatus(today, snapshot, fileUrl) {
  const released = snapshot.catalog.slice(0, Math.max(1, today - FIRST_DAY + 1));
  const problems = released.map((problem, index) => {
    const site = PROBLEM_SITES[problem.site];
    return {
      ...problem, platform: site.label, url: `${site.url}${problem.id}`,
      date: dateLabel(FIRST_DAY + index),
      links: MEMBERS.map(({ account }) => {
        const path = snapshot.solutions[`${account}/${problem.site}/${problem.id}`];
        return path ? fileUrl(path) : null;
      }),
    };
  });
  const shared = problems.filter(problem => problem.site === 'BAEKJOON'
    && problem.level.startsWith('Silver ') && problem.links.every(Boolean)).length;
  const groups = new Map();
  for (const problem of problems) {
    const key = problem.site === 'BAEKJOON' ? problem.level.split(' ')[0] : problem.level;
    const group = groups.get(key) ?? { label: LEVEL_LABELS[key] ?? key, total: 0, solved: MEMBERS.map(() => 0) };
    group.total++;
    problem.links.forEach((link, index) => { if (link) group.solved[index]++; });
    groups.set(key, group);
  }
  const rank = key => (LEVEL_ORDER.indexOf(key) + LEVEL_ORDER.length + 1) % (LEVEL_ORDER.length + 1);
  return {
    archive: problems.filter(problem => problem.date < dateLabel(today)).reverse(),
    levels: [...groups].sort(([a], [b]) => rank(a) - rank(b)).map(([, group]) => group),
    tier: { name: shared >= SILVER_TARGET ? '실버' : '브론즈', shared, target: SILVER_TARGET },
  };
}
