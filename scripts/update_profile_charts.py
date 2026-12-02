from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen

from update_attendance import MEMBERS

COLORS = ("#293341", "#246140", "#328756", "#45ad6c", "#6ddc91")
STEP = 14
LEFT = 20
TOP = 38
HEIGHT = 151


class Contributions(HTMLParser):
    def __init__(self):
        super().__init__()
        self.days = {}

    def handle_starttag(self, tag, attributes):
        if tag != "td":
            return
        data = dict(attributes)
        if "data-date" in data and "data-level" in data:
            self.days[date.fromisoformat(data["data-date"])] = int(data["data-level"])


def render(username, days):
    first_day = min(days)
    sunday = first_day - timedelta(days=first_day.isoweekday() % 7)
    columns = (max(days) - sunday).days // 7 + 1
    width = columns * STEP + 2 * LEFT
    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {HEIGHT}" width="{width}" role="img">',
        f"<title>{username} GitHub contribution graph</title>",
        f'<rect x=".5" y=".5" width="{width - 1}" height="{HEIGHT - 1}" rx="12" fill="#111821" stroke="#2b3543"/>',
        '<g fill="#9daab9" font-family="system-ui, sans-serif" font-size="11">',
    ]
    months = {}
    for day in sorted(days):
        months.setdefault((day.year, day.month), (day - sunday).days // 7)
    previous_column = -4
    for (_, month), column in months.items():
        if column - previous_column >= 4:
            lines.append(f'<text x="{LEFT + column * STEP}" y="25">{month:02d}</text>')
            previous_column = column
    lines.append("</g>")

    for day, level in sorted(days.items()):
        column, row = divmod((day - sunday).days, 7)
        x = LEFT + column * STEP
        y = TOP + row * STEP
        if level == 0:
            lines.append(f'<circle cx="{x + 4}" cy="{y + 4}" r="1.6" fill="{COLORS[0]}"><title>{day}</title></circle>')
            continue
        lines.append(
            f'<rect x="{x}" y="{y}" width="8" height="8" '
            f'rx="2.5" fill="{COLORS[level]}"><title>{day}</title></rect>'
        )
    return "\n".join([*lines, "</svg>", ""])


def main():
    directory = Path("assets/contributions")
    directory.mkdir(parents=True, exist_ok=True)
    for username in MEMBERS:
        with urlopen(f"https://github.com/users/{username}/contributions", timeout=15) as response:
            chart = Contributions()
            chart.feed(response.read().decode("utf-8"))
        if not 360 <= len(chart.days) <= 380:
            raise ValueError(f"Unexpected GitHub contribution calendar for {username}")
        (directory / f"{username}-calendar.svg").write_text(render(username, chart.days), encoding="utf-8")


if __name__ == "__main__":
    main()
