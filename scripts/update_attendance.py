from calendar import Calendar
from datetime import date, datetime, timedelta
from hashlib import sha256
from html import escape
from pathlib import Path
import subprocess
from urllib.parse import quote
from zoneinfo import ZoneInfo

from attendance_art import month_grid, narrow, wide
from weekly_arena import render_arena

KST = ZoneInfo("Asia/Seoul")
MEMBERS = ("minggure", "ehdduddl")
NAMES = ("전민규", "최동영")
WEEKDAYS = "월화수목금토일"
START = "<!-- attendance:start -->"
END = "<!-- attendance:end -->"
MONTH_START = "<!-- monthly-attendance:start -->"
MONTH_END = "<!-- monthly-attendance:end -->"
ARENA_START = "<!-- arena:start -->"
ARENA_END = "<!-- arena:end -->"
PASS_DAYS = 3
AUTO_PASS_START = date(2026, 12, 2)
MAX_PASSES = 2
PASS_GRANTS = {"ehdduddl": [date(2026, 12, 8)]}


def git(*args):
    return subprocess.check_output(["git", *args])


def collect():
    records = {}
    history = git(
        "log", "--no-merges", "--format=%x00%H%x00%aI%x00",
        "--name-only", "--diff-filter=AM", "--no-renames", "-z", "--", *MEMBERS
    ).split(b"\0")
    day = None
    fields = iter(history)
    for field in fields:
        if not field:
            continue
        if len(field) in (40, 64) and all(byte in b"0123456789abcdef" for byte in field):
            day = datetime.fromisoformat(next(fields).decode()).astimezone(KST).date()
            continue
        path = field.removeprefix(b"\n").decode("utf-8", errors="surrogateescape")
        member, _, filename = path.partition("/")
        if day is None or member not in MEMBERS or not filename:
            continue
        if any(part.startswith(".") for part in Path(filename).parts):
            continue
        if Path(filename).name.lower().startswith(("readme.", "license.")):
            continue
        if Path(path).is_file():
            records.setdefault((day, member), set()).add(path)
    return records


def pass_status(today, records):
    accepted = set()
    balances = {}
    streaks = {}
    for member in MEMBERS:
        solved_dates = {day for (day, login), paths in records.items()
                        if login == member and paths and day <= today}
        streak = 0
        balance = 0
        first_day = min(solved_dates, default=AUTO_PASS_START)
        for offset in range((today - first_day).days + 1):
            day = first_day + timedelta(days=offset)
            balance = min(MAX_PASSES, balance + PASS_GRANTS.get(member, []).count(day))
            if day in solved_dates:
                if balance < MAX_PASSES:
                    streak += 1
                    if streak % PASS_DAYS == 0:
                        balance += 1
            elif day < today:
                streak = 0
                if day >= AUTO_PASS_START and balance > 0:
                    balance -= 1
                    accepted.add((day, member))
        balances[member] = balance
        streaks[member] = streak
    return accepted, balances, streaks


def solution_url(path):
    return "./" + quote(path, errors="surrogateescape")


def attendance_state(day, today, member, records, used_passes):
    if records.get((day, member)):
        return "done"
    if (day, member) in used_passes:
        return "pass"
    return "future" if day > today else "empty" if day == today else "missed"


def render(today, records, used_passes, balances, streaks):
    monday = today - timedelta(days=today.weekday())
    days = [monday + timedelta(days=offset) for offset in range(7)]
    completed = sum(bool(records.get((today, member))) for member in MEMBERS)
    states = [[attendance_state(day, today, member, records, used_passes) for member in MEMBERS]
              for day in days]
    totals = [sum(status[index] in ("done", "pass") for status in states) for index in range(len(MEMBERS))]
    arguments = (days, WEEKDAYS, today, states, totals, completed)
    assets = Path("assets/attendance")
    assets.mkdir(parents=True, exist_ok=True)
    banners = [(name, draw(*arguments)) for name, draw in (("week", wide), ("week-mobile", narrow))]
    for name, content in banners:
        (assets / f"{name}.svg").write_text(content, encoding="utf-8")
    version = sha256("".join(content for _, content in banners).encode()).hexdigest()[:10]
    alt = (
        f"{days[0]:%m/%d}부터 {days[-1]:%m/%d}까지의 주간 출석. "
        f"오늘 {today:%m/%d} {completed}/2명 완료. "
        f"전민규 {totals[0]}일, 최동영 {totals[1]}일 출석."
    )
    mobile = f"https://raw.githubusercontent.com/minggure/algorithm/main/assets/attendance/week-mobile.svg?v={version}"
    rows = [
        "<picture>",
        f'<source media="(max-width: 1120px)" srcset="{mobile}">',
        f'<img src="./assets/attendance/week.svg?v={version}" alt="{escape(alt, quote=True)}">',
        "</picture>",
    ]

    rows.extend([
        "", "<table>",
        '<tr><th colspan="2" align="left"><img src="./docs/ui/attendance-pass.png" '
        'width="36" height="36" alt="" align="middle"> 출석 패스권 · 남은 장수</th></tr>',
        "<tr>",
    ])
    for member, name in zip(MEMBERS, NAMES):
        progress = streaks[member] % PASS_DAYS
        meter = "■" * progress + "□" * (PASS_DAYS - progress)
        solved_today = bool(records.get((today, member)))
        hint = ""
        if not solved_today and progress == PASS_DAYS - 1:
            hint = "<br><strong>오늘 풀면 +1장</strong>"
        elif solved_today and progress == 0:
            hint = "<br><strong>오늘 +1장 적립</strong>"
        rows.append(f'<td width="50%" align="center">{name}<br><strong>{balances[member]}장</strong><br>'
                    f'<kbd>{meter}</kbd> {progress}/{PASS_DAYS}일{hint}</td>')
    rows.extend([
        "</tr>", "</table>", "",
        "<details>", "<summary>패스권 적립·사용 규칙</summary>", "",
        "3일 연속 풀 때마다 1장이 적립됩니다. 한국시간 자정에 풀이 기록이 없으면 "
        "1장이 자동 차감되며, 잔액이 0장이면 X로 표시됩니다. 패스 사용일과 미출석일에는 연속 풀이가 끊깁니다.",
        "", "</details>",
    ])
    links = []
    for day in days:
        for member, name in zip(MEMBERS, NAMES):
            paths = sorted(records.get((day, member), ()))
            if paths:
                files = ", ".join(
                    f"[풀이 {index}]({solution_url(path)})"
                    for index, path in enumerate(paths, start=1)
                )
                links.append(f"- **{day:%m/%d} · {name}** {files}")
    if links:
        rows.extend(["", "<details>", "<summary>이번 주 풀이 전체 보기</summary>", "",
                     *links, "", "</details>"])
    return "\n".join(rows)


def render_month(today, records, used_passes):
    weeks = Calendar().monthdatescalendar(today.year, today.month)
    states = {day: [attendance_state(day, today, member, records, used_passes) for member in MEMBERS]
              for week in weeks for day in week if day.month == today.month}
    chart = month_grid(today, weeks, states)
    asset = Path("assets/attendance/month.svg")
    asset.parent.mkdir(parents=True, exist_ok=True)
    asset.write_text(chart, encoding="utf-8")
    version = sha256(chart.encode()).hexdigest()[:10]
    return f"![{today:%Y년 %m월} 스터디 달력](./{asset.as_posix()}?v={version})"


def replace_section(readme, start, end, content):
    if start not in readme or end not in readme:
        return readme
    before, middle = readme.split(start, 1)
    _, after = middle.split(end, 1)
    return f"{before}{start}\n{content}\n{end}{after}"


def main():
    readme = Path("README.md")
    today = datetime.now(KST).date()
    records = collect()
    used_passes, balances, streaks = pass_status(today, records)
    updated = replace_section(readme.read_text(encoding="utf-8"), START, END,
                              render(today, records, used_passes, balances, streaks))
    updated = replace_section(updated, MONTH_START, MONTH_END, render_month(today, records, used_passes))
    updated = replace_section(updated, ARENA_START, ARENA_END,
                              render_arena(today, records, MEMBERS, NAMES, used_passes))
    readme.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    main()
