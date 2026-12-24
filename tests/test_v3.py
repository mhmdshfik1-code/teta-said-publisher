import datetime as dt, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tools/v3"))
import retention, scout
NOW = dt.datetime(2026, 12, 25, tzinfo=dt.timezone.utc)


def ch(views, age_days=10, title="c"):
    return {"title": title, "videos": [{"id": str(i), "title": "t", "views": v,
            "published_dt": NOW - dt.timedelta(days=age_days, hours=i)} for i, v in enumerate(views)]}


def test_ranks_by_multiplier_not_raw_views():
    kept, dropped, rows = scout.rank({"big": ch([1_000_000] * 9), "small": ch([100] * 9 + [500])}, NOW)
    assert rows[0]["handle"] == "small" and rows[0]["mult"] == 5.0


def test_drops_small_and_missing_channels_and_ignores_fresh_videos():
    kept, dropped, _ = scout.rank({"few": ch([5] * 7), "x": {"error": "handle not found"}, "new": ch([5] * 9, age_days=1)}, NOW)
    assert not kept and set(dropped) == {"few", "x", "new"}


def test_keeps_first_eight():
    kept, dropped, _ = scout.rank({str(i): ch([5] * 8) for i in range(10)}, NOW)
    assert len(kept) == 8 and set(dropped) == {"8", "9"}


def test_duration():
    assert scout.secs("PT1M5S") == 65 and scout.secs("PT22S") == 22 and scout.secs("P0D") == 0


def test_curve_facts_finds_steepest_second():
    tr = {"segments": [{"start": 0.0, "end": 4, "text": "a"}, {"start": 5.0, "end": 9, "text": "b"}]}
    rows = [[t / 100, 1.0 if t <= 50 else 0.4] for t in range(1, 101)]
    f = retention.curve_facts(rows, 10, tr)
    assert f["lost_first_3s"] == 0 and f["drop_from_s"] == 5 and f["line_at_drop"] == "b"
