from datetime import datetime, timedelta
from hashlib import sha256
from html import escape
from pathlib import Path
import subprocess
from urllib.parse import quote
from zoneinfo import ZoneInfo

from attendance_art import narrow, wide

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
    states = [
        ["done" if records.get((day, member)) else "future" if day > today else "empty"
         for member in MEMBERS]
        for day in days
    ]
    totals = [sum(status[index] == "done" for status in states) for index in range(len(MEMBERS))]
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
