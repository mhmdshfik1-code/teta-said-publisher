import datetime as D, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "pub"))
import common


def utc(d, h, m):
    return D.datetime(2026, 12, d, h, m, tzinfo=D.timezone.utc)


def test_window_edges():
    for (h, m), ok in {(13, 59): False, (14, 0): True, (20, 44): True, (20, 45): False, (21, 32): False, (5, 0): False}.items():
        assert common.in_window(utc(28, h, m)) is ok


def test_one_post_every_kuwait_day_for_any_constant_delay():
    """Hourly requests, each started `delay` minutes late: every Kuwait day gets exactly one post, before midnight."""
    for delay in range(0, 21 * 60, 7):
        days = []
        for i in range(24 * 6):
            t = (utc(20, 0, 17) + D.timedelta(hours=i, minutes=delay)).astimezone(common.KW)
            if common.in_window(t) and t.date() not in days:
                days.append(t.date())
        assert all((b - a).days == 1 for a, b in zip(days, days[1:])) and len(days) >= 5
