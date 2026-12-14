from datetime import timedelta
from unittest import TestCase
from unittest.mock import patch

from update_attendance import MEMBERS, pass_status
from weekly_arena import COURSE_START, scores_by_week


class WeeklyArenaTest(TestCase):
    def test_daily_points_with_automatic_pass_and_midnight_cutoff(self):
        first, second = MEMBERS
        problems = [("BAEKJOON", str(problem_id)) for problem_id in range(1000, 1006)]
        records = {
            (COURSE_START + timedelta(days=index), first): {f"{first}/백준/{problem_id}/Main.java"}
            for index, (_, problem_id) in enumerate(problems[:3])
        }
        sunday = COURSE_START + timedelta(days=4)
        monday = sunday + timedelta(days=1)

        with patch("weekly_arena.scheduled_problems", return_value=problems):
            used_passes, _, _ = pass_status(sunday, records)
            self.assertIn((sunday - timedelta(days=1), first), used_passes)
            points = next(iter(scores_by_week(sunday, records, MEMBERS, used_passes).values()))
            self.assertEqual(points, [{2: 1, 3: 1, 4: 1, 5: 1}, {2: -1, 3: -1, 4: -1, 5: -1}])

            used_passes, _, _ = pass_status(monday, records)
            previous, current = scores_by_week(monday, records, MEMBERS, used_passes).values()
            self.assertEqual([sum(days.values()) for days in previous], [3, -5])
            self.assertEqual(current, [{}, {}])
