from datetime import datetime
import os
import subprocess

from update_attendance import KST, MEMBERS, collect, pass_status

TITLE = "하루 한 문제 · 출석 알림"


def github(*arguments):
    return subprocess.check_output(["gh", "api", *arguments], text=True).strip()


def reminder(day, records, requests):
    used_passes, _ = pass_status(day, records, requests)
    missing = [f"@{member}" for member in MEMBERS if not records.get((day, member)) and (day, member) not in used_passes]
    if not missing:
        return None
    mentions = " ".join(missing)
    marker = f"<!-- attendance-reminder:{day.isoformat()} -->"
    return marker, (
        f"{marker}\n{mentions} 오늘({day:%m/%d}, 한국 시간) 풀이 기록이 아직 없어요. "
        "오늘 푼 문제가 있다면 각자 폴더에 올려주세요.\n\n"
        "[오늘의 문제](https://github.com/minggure/algorithm#오늘의-문제)"
    )


def main():
    now = datetime.now(KST)
    scheduled = os.environ.get("REMINDER_EVENT") == "schedule"
    if scheduled and now.hour != 23:
        print("Skipped a delayed run outside the 23:00–23:59 KST window.")
        return

    result = reminder(now.date(), *collect())
    if result is None:
        print("Both members have completed attendance today.")
        return

    marker, message = result
    if not scheduled:
        print(f"Dry run: {message}")
        return

    repository = os.environ["GITHUB_REPOSITORY"]
    issues = f"repos/{repository}/issues"
    matches = github(
        f"{issues}?state=all&per_page=100", "--paginate", "--jq",
        f'.[] | select(.pull_request == null and .title == "{TITLE}") | .number',
    ).splitlines()
    issue = min(map(int, matches)) if matches else github(
        issues, "-f", f"title={TITLE}", "-f",
        "body=매일 밤 11시(한국 시간)에 오늘 풀이 기록을 확인합니다. "
        "기록이 없는 스터디원에게만 댓글로 멘션을 남깁니다.",
        "--jq", ".number",
    )
    comments = f"{issues}/{issue}/comments"
    sent = github(
        f"{comments}?per_page=100", "--paginate", "--jq",
        f'.[] | select(.user.login == "github-actions[bot]" and (.body | startswith("{marker}"))) | .id',
    )
    if not sent:
        print(github(comments, "-f", f"body={message}", "--jq", ".html_url"))


if __name__ == "__main__":
    main()
