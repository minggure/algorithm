from datetime import datetime, timedelta
from pathlib import Path
import subprocess
from urllib.parse import quote
from zoneinfo import ZoneInfo

KST = ZoneInfo("Asia/Seoul")
MEMBERS = ("minggure", "ehdduddl")
NAMES = ("전민규", "최동영")
WEEKDAYS = "월화수목금토일"
HEATMAP_WEEKS = 8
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


def render(today, records):
    monday = today - timedelta(days=today.weekday())
    completed = sum(bool(records.get((today, member))) for member in MEMBERS)
    rows = [
        f"**오늘 ({today:%m/%d}, KST) · {completed}/2명 완료**",
        "",
        f"| 날짜 | {' | '.join(NAMES)} |",
        "| --- | --- | --- |",
    ]
    for offset, weekday in enumerate(WEEKDAYS):
        day = monday + timedelta(days=offset)
        cells = []
        for member in MEMBERS:
            paths = sorted(records.get((day, member), ()))
            links = ", ".join(
                f"[풀이 {index}](./{quote(path, errors='surrogateescape')})"
                for index, path in enumerate(paths, start=1)
            )
            cells.append(f"✅ {links}" if paths else "—")
        rows.append(f"| {day:%m/%d} ({weekday}) | {' | '.join(cells)} |")
    return "\n".join(rows + [""] + render_heatmaps(today, monday, records))


def render_heatmaps(today, monday, records):
    weeks = [
        monday - timedelta(weeks=offset)
        for offset in reversed(range(HEATMAP_WEEKS))
    ]
    headings = " | ".join(f"{week:%m/%d}" for week in weeks)
    alignment = " | ".join(":---:" for _ in weeks)
    rows = [
        "## 알고리즘 잔디 · 최근 8주",
        "",
        "🟩 풀이 기록 있음 · ⬜ 기록 없음 · — 아직 오지 않은 날짜",
    ]

    for member, name in zip(MEMBERS, NAMES):
        active_days = 0
        grid = []
        for offset, weekday in enumerate(WEEKDAYS):
            cells = []
            for week in weeks:
                day = week + timedelta(days=offset)
                if day > today:
                    cells.append("—")
                elif records.get((day, member)):
                    cells.append("🟩")
                    active_days += 1
                else:
                    cells.append("⬜")
            grid.append(f"| {weekday} | {' | '.join(cells)} |")
        rows.extend([
            "",
            f"### {name} · {active_days}일 완료",
            "",
            f"| 주 시작 | {headings} |",
            f"| --- | {alignment} |",
            *grid,
        ])
    return rows


def main():
    readme = Path("README.md")
    before, middle = readme.read_text(encoding="utf-8").split(START, 1)
    _, after = middle.split(END, 1)
    attendance = render(datetime.now(KST).date(), collect())
    readme.write_text(f"{before}{START}\n{attendance}\n{END}{after}", encoding="utf-8")


if __name__ == "__main__":
    main()
