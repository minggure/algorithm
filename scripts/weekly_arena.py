from datetime import date, timedelta
from hashlib import sha256
from html import escape
from pathlib import Path
import re

from attendance_art import box, label

COURSE_START = date(2026, 12, 2)
PLATFORMS = {"BAEKJOON": ("baekjoon", "백준"), "PROGRAMMERS": ("programmers", "프로그래머스")}
PLAYER_COLORS = ("#ff6e78", "#63b8ff")
PLAYER_SHADOWS = ("#902f49", "#245589")
SUPPORT_FILES = {"readme", "license", "sample", "example"}
SUPPORT_SUFFIXES = {".md", ".txt", ".in", ".out"}


def scheduled_problems():
    rows = Path("curriculum/problems.tsv").read_text(encoding="utf-8").splitlines()
    return [tuple(row.split("\t", 2)[:2]) for row in rows if row.strip() and not row.startswith("#")]


def matches_problem(path, platform, problem_id):
    file = Path(path)
    if file.suffix.lower() in SUPPORT_SUFFIXES or not file.suffix or file.stem.lower() in SUPPORT_FILES:
        return False
    directories = file.parts[1:-1]
    if not any(part.lower() in PLATFORMS[platform] for part in directories):
        return False
    pattern = re.compile(re.escape(problem_id) + r"(?:[. _-].*)?")
    return any(pattern.fullmatch(part) for part in (*directories, file.stem))


def scores_by_week(today, records, members, used_passes):
    weeks = {}
    for index, (platform, problem_id) in enumerate(scheduled_problems()):
        day = COURSE_START + timedelta(days=index)
        if day > today:
            break
        monday = day - timedelta(days=day.weekday())
        points = weeks.setdefault(monday, [{} for _ in members])
        for player, member in enumerate(members):
            key = (day, member)
            if any(matches_problem(path, platform, problem_id) for path in records.get(key, ())):
                points[player][day.weekday()] = 1
            elif day < today and key not in used_passes:
                points[player][day.weekday()] = -1
    return weeks


def avatar(x, css, color, shadow, flip=False):
    direction = f'translate({x + 45} 0) scale(-1 1)' if flip else f'translate({x} 0)'
    return (
        f'<g transform="{direction}"><g class="{css}">'
        '<path d="M8 3h26v6h7v24h-6v11h-5v9H14v-9H8V33H3V10h5Z" fill="#111524"/>'
        f'<path d="M10 6h23v6h5v19H6V12h4Z" fill="{shadow}"/>'
        f'<path d="M13 7h20v7h4v12H7V15h6Z" fill="{color}"/>'
        '<path d="M13 21h21v13H13Z" fill="#ffe0bd"/><path d="M28 24h3v5h-3Z" fill="#171723"/>'
        f'<path d="M12 34h21v10H12Z" fill="{color}"/><path d="M15 43h6v7h-6Zm11 0h6v7h-6Z" fill="{shadow}"/>'
        '</g></g>'
    )


def scoreboard(monday, points, scores, names):
    sunday = monday + timedelta(days=6)
    if scores[0] == scores[1]:
        lead = "동점"
    else:
        leading = 0 if scores[0] > scores[1] else 1
        lead = f"{names[leading]} +{abs(scores[0] - scores[1])}점 리드"
    elements = [
        '<style>@keyframes duel{0%,100%{transform:translate(0,0)}50%{transform:translate(4px,-5px)}}'
        '@keyframes pulse{50%{opacity:.55}}.red,.blue{animation:duel 1.9s ease-in-out infinite}'
        '.blue{animation-delay:-.55s}.spark{animation:pulse 1.9s ease-in-out infinite}'
        '@media(prefers-reduced-motion:reduce){.red,.blue,.spark{animation:none}}</style>',
        box(1, 1, 358, 306, 15, "#141b2b", "#495575"),
        box(12, 12, 336, 181, 11, "#1d253a", "#364466"),
        label(f"{monday:%m/%d} – {sunday:%m/%d}", 180, 38, 17, "#eaf2ff", 760, "middle"),
        '<path d="M24 133h312M28 142h304" stroke="#394766" stroke-width="2"/>',
        '<g transform="translate(0 68)">',
        avatar(62, "red", PLAYER_COLORS[0], PLAYER_SHADOWS[0]),
        avatar(253, "blue", PLAYER_COLORS[1], PLAYER_SHADOWS[1], True),
        "</g>",
        '<path class="spark" d="m181 52-14 30h11l-7 22 23-31h-12l8-21Z" fill="#ffc978"/>',
        label("VS", 180, 132, 18, "#ffd499", 820, "middle"),
        label(str(scores[0]), 92, 182, 46, PLAYER_COLORS[0], 850, "middle"),
        label(":", 180, 178, 30, "#8d9cba", 720, "middle"),
        label(str(scores[1]), 270, 182, 46, PLAYER_COLORS[1], 850, "middle"),
        label(names[0], 92, 219, 16, PLAYER_COLORS[0], 750, "middle"),
        label(names[1], 270, 219, 16, PLAYER_COLORS[1], 750, "middle"),
    ]
    for player, days in enumerate(points):
        x = 22 + player * 178
        for offset, weekday in enumerate("월화수목금토일"):
            fill = PLAYER_COLORS[player] if days.get(offset) == 1 else "#29344e"
            elements.extend([
                box(x + 20 * offset, 230, 15, 9, 2, fill),
                label(weekday, x + 20 * offset + 7, 253, 11, "#a7b6cf", 650, "middle"),
            ])
    elements.extend([
        label(lead, 180, 278, 17, "#f3f7ff", 760, "middle"),
        label("일요일 자정 마감 · KST", 180, 296, 11, "#a7b6cf", 650, "middle"),
    ])
    return '\n'.join([
        '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="308" viewBox="0 0 360 308"'
        ' role="img" font-family="system-ui, Malgun Gothic, sans-serif">',
        f'<title>{escape(names[0])} {scores[0]} 대 {scores[1]} {escape(names[1])} · 주간 아레나</title>',
        *elements, "</svg>", "",
    ])


def render_arena(today, records, members, names, used_passes):
    weeks = scores_by_week(today, records, members, used_passes)
    monday = today - timedelta(days=today.weekday())
    current = weeks.get(monday, [{} for _ in members])
    scores = [sum(days.values()) for days in current]
    asset = Path("assets/attendance/arena.svg")
    asset.parent.mkdir(parents=True, exist_ok=True)
    chart = scoreboard(monday, current, scores, names)
    asset.write_text(chart, encoding="utf-8")
    version = sha256(chart.encode()).hexdigest()[:10]
    score = f"{names[0]} {scores[0]} 대 {scores[1]} {names[1]}"
    rows = [
        f'<img src="./{asset.as_posix()}?v={version}" width="300" alt="{escape(score, quote=True)}">',
        "<p>한국시간 자정까지 오늘의 문제를 풀면 +1점, 미풀이면 −1점. 출석 패스를 쓴 날은 0점.</p>",
        "<details><summary>지난 우승 기록</summary>",
    ]
    history = []
    for week, points in sorted(weeks.items(), reverse=True):
        if week >= monday:
            continue
        first, second = (sum(days.values()) for days in points)
        winner = "공동 우승" if first == second else f"{names[0 if first > second else 1]} 우승"
        history.append(f"<li>{week:%m/%d} 주간 · 👑 {winner} ({first}:{second})</li>")
    if history:
        rows.extend(["<ul>", *history, "</ul>"])
    else:
        rows.append("<p>첫 주가 끝나면 우승 기록이 표시됩니다.</p>")
    rows.append("</details>")
    return "\n".join(rows)
