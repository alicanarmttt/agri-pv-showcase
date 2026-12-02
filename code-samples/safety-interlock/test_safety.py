"""Behaviour tests for the safety interlock. Self-contained: run with `python -m pytest -q` in this folder.

Each test is a short scenario over a series of 5-minute steps (gust speed per step, None = sensor lost).
The same scenarios exist in the full project, where they run through the complete engine loop.
"""

import pytest

from safety import evaluate
from spec import TrackerSpec

STEP_S = 300.0
SPEC = TrackerSpec()  # wind trigger 15 m/s, release 12 m/s, hold 30 min, wind stow 30°, hail stow 60°


def run(gusts, hail=None, spec=SPEC):
    """Feed a series of steps through the interlock, carrying the lock state forward like the engine does."""
    out, reason, until, angle = [], None, None, 20.0
    for i, g in enumerate(gusts):
        row = {"wind_gust_ms": g, "wind_speed_ms": None, "hail_risk": bool(hail and hail[i])}
        res = evaluate(row, i * STEP_S, angle, reason, until, spec)
        reason, until = res.reason, res.stow_until
        angle = res.stow_deg if res.stow_deg is not None else angle
        out.append(res)
    return out


def test_gust_triggers_wind_stow_at_manufacturer_angle_not_flat():
    res = run([5, 20, 20])
    assert res[1].reason == "HIGH_WIND"
    assert abs(res[-1].stow_deg) == pytest.approx(30)  # the manufacturer's angle, not 0°


def test_stow_holds_until_hold_time_passes():
    res = run([20] + [5] * 12)  # 30 min hold = the triggering step + 5 more steps
    locked = [r.reason is not None for r in res]
    assert locked[:6] == [True] * 6 and locked[6] is False


def test_missing_wind_data_is_fail_safe():
    assert run([None])[0].reason == "DATA_LOSS"


def test_stale_data_is_fail_safe():
    res = evaluate({"wind_gust_ms": 3.0, "data_age_s": 4 * 3600}, 0.0, 10.0, None, None, SPEC)
    assert res.reason == "DATA_LOSS"


def test_short_data_loss_does_not_shorten_a_wind_lock():
    res = run([20, None, 5, 5, 5])  # a 30 min wind lock must not drop to the 2 min data-loss hold
    assert all(r.reason is not None for r in res)


def test_data_loss_hands_over_to_high_wind_if_not_calm():
    res = run([None, 13.0, 13.0])  # 13 m/s is above the 12 m/s release threshold
    assert res[0].reason == "DATA_LOSS"
    assert res[1].reason == "HIGH_WIND"


def test_data_loss_keeps_hail_stow_and_angle():
    res = run([5] * 3 + [None] * 3, hail=[True] * 3 + [False] * 3)
    assert res[2].reason == "HAIL"
    assert res[-1].reason == "HAIL"  # blind: hail cannot be ruled out
    assert abs(res[-1].stow_deg) == pytest.approx(60)  # stays at the steep hail angle


def test_stow_angle_is_clipped_to_mechanical_limits():
    spec = TrackerSpec(min_angle_deg=-40, max_angle_deg=40, wind_stow_deg=60)
    assert spec.wind_stow_deg == 40


def test_schema_rejects_unknown_fields_and_impossible_values():
    with pytest.raises(Exception):
        TrackerSpec(wind_stow_degg=30)  # typo
    with pytest.raises(Exception):
        TrackerSpec(max_angle_deg=120)  # beyond physical bound
