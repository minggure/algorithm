from datetime import datetime, timedelta
from html import escape
from pathlib import Path
import subprocess
from urllib.parse import quote
from zoneinfo import ZoneInfo

KST = ZoneInfo("Asia/Seoul")
MEMBERS = ("minggure", "ehdduddl")
NAMES = ("전민규", "최동영")
WEEKDAYS = "월화수목금토일"
START = "<!-- attendance:start -->"
END = "<!-- attendance:end -->"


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


def solution_url(path):
    return "./" + quote(path, errors="surrogateescape")


def render(today, records):
    monday = today - timedelta(days=today.weekday())
    days = [monday + timedelta(days=offset) for offset in range(7)]
    completed = sum(bool(records.get((today, member))) for member in MEMBERS)
    rows = [
        "<table>",
        f'<tr><td colspan="7"><strong>{days[0]:%m/%d}–{days[-1]:%m/%d}</strong>'
        f'<br>오늘 {today:%m/%d} · {completed}/2명 완료</td></tr>',
        "<tr>",
    ]
    for day, weekday in zip(days, WEEKDAYS):
        label = f"{day:%m/%d} {weekday}요일"
        number = f"<strong>{day:%d}</strong><br>◆" if day == today else f"{day:%d}<br>&nbsp;"
        title = f"{label} · 오늘" if day == today else label
        rows.append(f'<th scope="col" align="center" title="{title}">{weekday}<br>{number}</th>')
    rows.append("</tr>")

    for member, name, color in zip(MEMBERS, NAMES, ("🟣", "🟢")):
        week = [sorted(records.get((day, member), ())) for day in days]
        total = sum(bool(paths) for paths in week)
        rows.append(f'<tr><td colspan="7"><strong>{color} {name}</strong> · {total}일 출석</td></tr>')
        rows.append("<tr>")
        for day, paths in zip(days, week):
            description = f"{day:%m/%d} {name}"
            if paths:
                link = escape(solution_url(paths[0]), quote=True)
                title = f"{description} · {len(paths)}개 풀이"
                cell = f'<a href="{link}" title="{title}" aria-label="{title}">{color}</a>'
            elif day > today:
                cell = f'<span title="{description} · 아직 오지 않은 날">—</span>'
            else:
                cell = f'<span title="{description} · 풀이 기록 없음">·</span>'
            rows.append(f'<td align="center">{cell}</td>')
        rows.append("</tr>")
    rows.append("</table>")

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


def main():
    readme = Path("README.md")
    before, middle = readme.read_text(encoding="utf-8").split(START, 1)
    _, after = middle.split(END, 1)
    attendance = render(datetime.now(KST).date(), collect())
    readme.write_text(f"{before}{START}\n{attendance}\n{END}{after}", encoding="utf-8")


if __name__ == "__main__":
    main()
