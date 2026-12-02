"""Tracker safety interlock: runs in front of the controller and overrides every decision it makes.

Priority: data loss (fail-safe) > hail > sudden wind. One exception: if data is lost while the tracker is already
parked for hail, the hail stow (and its angle) is kept, because while blind we cannot know that the hail has passed.
In every case the panel goes to the manufacturer's stow angle; flat (0°) is only the night "sleep" position, never a lock.
To leave a lock, the trigger must be gone AND the hold time must have elapsed (for wind, also a lower release threshold).
"""

from __future__ import annotations

import math
from dataclasses import dataclass

from spec import TrackerSpec

GUST_FROM_MEAN = 1.4  # rough gust estimate from the mean wind when no gust measurement exists


@dataclass(frozen=True)
class SafetyResult:
    """Result of one safety evaluation; reason None means no lock."""

    reason: str | None  # DATA_LOSS | HAIL | HIGH_WIND | None
    stow_deg: float | None
    stow_until: float | None  # epoch seconds
    triggered: bool  # is a trigger active in this very step (as opposed to only holding)


def _finite(v) -> bool:
    return v is not None and isinstance(v, (int, float)) and math.isfinite(v)


def _gust(row: dict) -> float | None:
    """Gust speed (m/s); estimated from the mean wind if not measured, None if neither exists."""
    if _finite(row.get("wind_gust_ms")):
        return float(row["wind_gust_ms"])
    if _finite(row.get("wind_speed_ms")):
        return float(row["wind_speed_ms"]) * GUST_FROM_MEAN
    return None


def _stow_angle(reason: str, spec: TrackerSpec, current: float) -> float:
    """Stow angle for the reason (hail or wind), on the side where the panel already is (least movement)."""
    angle = spec.hail_stow_deg if reason == "HAIL" else spec.wind_stow_deg
    side = 1.0 if current >= 0 else -1.0
    return side * angle


def evaluate(row: dict, now_s: float, current_angle: float, active_reason: str | None, stow_until: float | None,
             spec: TrackerSpec) -> SafetyResult:
    """Is a lock needed in this step; if so, its reason, stow angle and hold time.

    While a trigger is active, the hold time restarts. Once it is gone, the lock lasts until the hold time has
    elapsed (for wind, until the gust also falls below the release threshold).
    """
    gust = _gust(row)
    age = row.get("data_age_s")
    stale = _finite(age) and age > spec.max_data_age_min * 60
    trigger = None
    if gust is None or stale:
        trigger = "DATA_LOSS"
    elif row.get("hail_risk") is True:
        trigger = "HAIL"
    elif gust >= spec.wind_stow_gust_ms:
        trigger = "HIGH_WIND"

    hold_s = (spec.data_recovery_hold_min if trigger == "DATA_LOSS" else spec.stow_hold_min) * 60
    if trigger:
        # A higher-priority reason that is already active stays, and a long lock is never shortened.
        order = ("DATA_LOSS", "HAIL", "HIGH_WIND")
        reason = trigger if active_reason is None or order.index(trigger) <= order.index(active_reason) else active_reason
        if trigger == "DATA_LOSS" and active_reason == "HAIL":
            reason = "HAIL"  # blind: the hail stow is not released and the angle stays at the hail angle
        new_until = max(stow_until or 0.0, now_s + hold_s)
        return SafetyResult(reason, _stow_angle(reason, spec, current_angle), new_until, True)

    if active_reason:
        wind_calm = gust is not None and gust < spec.wind_stow_gust_ms * spec.wind_release_ratio
        if (stow_until or 0) > now_s or (active_reason == "HIGH_WIND" and not wind_calm):
            return SafetyResult(active_reason, _stow_angle(active_reason, spec, current_angle), stow_until, False)
        if active_reason == "DATA_LOSS" and not wind_calm:
            # Wind is above the release threshold while we were blind: hand over directly to a HIGH_WIND lock.
            return SafetyResult("HIGH_WIND", _stow_angle("HIGH_WIND", spec, current_angle), now_s + spec.stow_hold_min * 60, False)
    return SafetyResult(None, None, None, False)
