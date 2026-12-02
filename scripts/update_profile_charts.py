from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen

from update_attendance import MEMBERS

COLORS = ("#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39")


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
    width = ((max(days) - sunday).days // 7 + 1) * 14
    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 98" width="{width}" role="img">',
        f"<title>{username} GitHub contribution graph</title>",
    ]
    for day, level in sorted(days.items()):
        column, row = divmod((day - sunday).days, 7)
        lines.append(
            f'<rect x="{column * 14}" y="{row * 14}" width="11" height="11" '
            f'rx="2" fill="{COLORS[level]}"><title>{day}</title></rect>'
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
        (directory / f"{username}.svg").write_text(render(username, chart.days), encoding="utf-8")


if __name__ == "__main__":
    main()
