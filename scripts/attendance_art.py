from html import escape

BACKGROUND = "#0d1425"
CARD = "#141e32"
BORDER = "#27344c"
INK = "#f3f6ff"
MUTED = "#aebcd4"
QUIET = "#7d8da8"
TODAY = "#74e3e1"
PASS = "#ffcf86"
MISSED = "#ff968f"
MEMBER_COLORS = ("#c9acff", "#89edb5")
FONT = "system-ui, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif"


def label(text, x, y, size=14, color=INK, weight=400, anchor="start"):
    return (f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
            f'font-weight="{weight}" text-anchor="{anchor}">{escape(text)}</text>')


def box(x, y, width, height, radius, fill, stroke="none"):
    return (f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}" '
            f'fill="{fill}" stroke="{stroke}"/>')


def mark(x, y, state, color):
    if state == "done":
        return (
            f'<circle cx="{x}" cy="{y}" r="9" fill="{color}"/>'
            f'<path d="M{x - 4} {y}l3 3 5-6" stroke="{BACKGROUND}" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
        )
    if state == "pass":
        return label("P", x, y + 5, 15, PASS, 750, "middle")
    if state == "missed":
        return label("X", x, y + 5, 15, MISSED, 750, "middle")
    if state == "future":
        return f'<path d="M{x - 5} {y}h10" stroke="#51617b" stroke-width="2" stroke-linecap="round"/>'
    return f'<circle cx="{x}" cy="{y}" r="6" fill="none" stroke="#7d8da8" stroke-width="1.5"/>'


def svg(width, height, elements, title="이번 주 알고리즘 출석"):
    return "\n".join([
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" role="img" font-family="{FONT}">',
        f'<title>{escape(title)}</title>',
        box(0.5, 0.5, width - 1, height - 1, 19, BACKGROUND, BORDER),
        *elements,
        "</svg>",
        "",
    ])


def date_range(days):
    return f"{days[0]:%m.%d} – {days[-1]:%m.%d}"


def key(y):
    return [
        mark(28, y - 4, "done", TODAY), label("출석", 43, y, 12, MUTED),
        mark(98, y - 4, "empty", TODAY), label("대기", 111, y, 12, MUTED),
        mark(155, y - 4, "future", TODAY), label("예정", 167, y, 12, MUTED),
        mark(210, y - 4, "pass", PASS), label("패스", 221, y, 12, MUTED),
        mark(267, y - 4, "missed", MISSED), label("미출석", 280, y, 12, MUTED),
    ]


def wide(days, weekdays, today, states, totals, completed):
    elements = [
        label(date_range(days), 24, 50, 34, INK, 780),
        label(f"민규 {totals[0]}일", 25, 76, 14, MEMBER_COLORS[0], 650),
        label(f"동영 {totals[1]}일", 105, 76, 14, MEMBER_COLORS[1], 650),
        box(581, 24, 114, 40, 11, "#152c3e", "#305669"),
        label(f"오늘  {completed}/2", 638, 50, 17, TODAY, 720, "middle"),
    ]
    for index, (day, weekday) in enumerate(zip(days, weekdays)):
        x = 24 + 97 * index
        current = day == today
        fill = "#172b40" if current else CARD
        elements.extend([
            box(x, 100, 90, 125, 11, fill, TODAY if current else BORDER),
            label(weekday + "요일", x + 10, 122, 12, MUTED, 650),
            label(str(day.day), x + 10, 152, 27, INK if day <= today else QUIET, 750),
            label("민규", x + 10, 182, 13, MEMBER_COLORS[0], 650),
            label("동영", x + 10, 208, 13, MEMBER_COLORS[1], 650),
            mark(x + 69, 177, states[index][0], MEMBER_COLORS[0]),
            mark(x + 69, 203, states[index][1], MEMBER_COLORS[1]),
        ])
        if current:
            elements.extend([
                box(x + 54, 133, 27, 17, 5, TODAY),
                label("오늘", x + 67.5, 145, 10, BACKGROUND, 750, "middle"),
            ])
    elements.extend(key(255))
    return svg(720, 271, elements)


def narrow(days, weekdays, today, states, totals, completed):
    elements = [
        label(date_range(days), 20, 43, 28, INK, 780),
        box(237, 20, 92, 35, 9, "#152c3e", "#305669"),
        label(f"오늘 {completed}/2", 283, 43, 14, TODAY, 720, "middle"),
        label("날짜", 27, 78, 13, MUTED, 650),
        label(f"민규 {totals[0]}일", 183, 78, 13, MEMBER_COLORS[0], 760, "middle"),
        label(f"동영 {totals[1]}일", 273, 78, 13, MEMBER_COLORS[1], 760, "middle"),
    ]
    for index, (day, weekday) in enumerate(zip(days, weekdays)):
        y = 91 + index * 39
        current = day == today
        elements.extend([
            box(16, y, 312, 34, 8, "#172b40" if current else CARD, TODAY if current else BORDER),
            label(f"{day:%m.%d} {weekday}", 28, y + 22, 16, INK if day <= today else MUTED, 700),
            mark(183, y + 17, states[index][0], MEMBER_COLORS[0]),
            mark(273, y + 17, states[index][1], MEMBER_COLORS[1]),
        ])
        if current:
            elements.extend([
                box(102, y + 7, 39, 20, 5, TODAY),
                label("오늘", 121.5, y + 21, 12, BACKGROUND, 750, "middle"),
            ])
    elements.extend(key(388))
    return svg(344, 403, elements)


def month_grid(today, weeks, states):
    header = 100
    row_height = 53
    legend = header + len(weeks) * row_height + 20
    elements = [
        label(f"{today:%Y년} {today.month}월", 21, 40, 26, INK, 780),
        label("전민규 · 왼쪽", 22, 66, 13, MEMBER_COLORS[0], 700),
        label("최동영 · 오른쪽", 144, 66, 13, MEMBER_COLORS[1], 700),
    ]
    for column, weekday in enumerate("월화수목금토일"):
        elements.append(label(weekday, 40 + 48 * column, 88, 13, MUTED, 650, "middle"))
    for row, week in enumerate(weeks):
        for column, day in enumerate(week):
            if day.month != today.month:
                continue
            x = 18 + 48 * column
            y = header + row * row_height
            current = day == today
            elements.extend([
                box(x, y, 43, 48, 6, "#172b40" if current else CARD, TODAY if current else BORDER),
                label(str(day.day), x + 7, y + 16, 13, TODAY if current else INK, 760),
            ])
            for index, state in enumerate(states[day]):
                elements.append(mark(x + 12 + 19 * index, y + 32, state, MEMBER_COLORS[index]))
    elements.extend(key(legend))
    return svg(370, legend + 17, elements, f"{today:%Y년 %m월} 알고리즘 출석")
