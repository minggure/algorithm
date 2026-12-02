from datetime import datetime, timedelta
from hashlib import sha256
from html import escape
from pathlib import Path
import subprocess
from urllib.parse import quote, urlencode
from zoneinfo import ZoneInfo

from attendance_art import narrow, wide

KST = ZoneInfo("Asia/Seoul")
MEMBERS = ("minggure", "ehdduddl")
NAMES = ("전민규", "최동영")
WEEKDAYS = "월화수목금토일"
START = "<!-- attendance:start -->"
END = "<!-- attendance:end -->"
PASS_DAYS = 3


def git(*args):
    return subprocess.check_output(["git", *args])


def collect():
    records = {}
    requests = set()
    history = git(
        "log", "--no-merges", "--format=%x00%H%x00%aI%x00",
        "--name-only", "--diff-filter=AM", "--no-renames", "-z", "--", *MEMBERS, "passes"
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
        parts = Path(path).parts
        if len(parts) == 3 and parts[0] == "passes" and parts[1] in MEMBERS:
            if day and parts[2] == f"{day.isoformat()}.txt" and Path(path).is_file():
                requests.add((day, parts[1]))
            continue
        member, _, filename = path.partition("/")
        if day is None or member not in MEMBERS or not filename:
            continue
        if any(part.startswith(".") for part in Path(filename).parts):
            continue
        if Path(filename).name.lower().startswith(("readme.", "license.")):
            continue
        if Path(path).is_file():
            records.setdefault((day, member), set()).add(path)
    return records, requests


def pass_status(today, records, requests):
    solved = {member: 0 for member in MEMBERS}
    balances = {member: 0 for member in MEMBERS}
    accepted = set()
    for day, member in sorted(records.keys() | requests):
        if day > today:
            continue
        if records.get((day, member)):
            solved[member] += 1
            if solved[member] % PASS_DAYS == 0:
                balances[member] += 1
        elif (day, member) in requests and balances[member]:
            balances[member] -= 1
            accepted.add((day, member))
    return accepted, balances


def solution_url(path):
    return "./" + quote(path, errors="surrogateescape")


def render(today, records, requests):
    used_passes, balances = pass_status(today, records, requests)
    monday = today - timedelta(days=today.weekday())
    days = [monday + timedelta(days=offset) for offset in range(7)]
    completed = sum(bool(records.get((today, member))) or (today, member) in used_passes for member in MEMBERS)
    states = [
        ["done" if records.get((day, member)) else "pass" if (day, member) in used_passes
         else "future" if day > today else "empty"
         for member in MEMBERS]
        for day in days
    ]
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

    rows.extend(["", "| 오늘의 패스권 | 남은 장수 |", "| --- | ---: |"])
    for member, name in zip(MEMBERS, NAMES):
        key = (today, member)
        if key in used_passes:
            action = "오늘 사용 완료"
        elif key in records:
            action = "오늘 풀이 완료"
        elif key in requests:
            action = "오늘 사용 불가"
        elif balances[member]:
            query = urlencode({"filename": f"{today.isoformat()}.txt", "value": "PASS\n",
                               "message": f"Use attendance pass on {today.isoformat()}"})
            url = f"https://github.com/minggure/algorithm/new/main/passes/{member}?{query}"
            action = f"[오늘 패스 쓰기]({url})"
        else:
            action = "모으는 중"
        rows.append(f"| **{name}** · {action} | {balances[member]}장 |")
    rows.extend(["", "풀이한 날이 3일 쌓일 때마다 1장을 받습니다. **오늘 패스 쓰기**를 누르고 파일을 커밋하면 출석표에 반영됩니다."])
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
    attendance = render(datetime.now(KST).date(), *collect())
    readme.write_text(f"{before}{START}\n{attendance}\n{END}{after}", encoding="utf-8")


if __name__ == "__main__":
    main()
