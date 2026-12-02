"""Tracker hardware limits, as a strictly validated schema (excerpt of the installation config).

Design points shown here:
- `extra="forbid"`: a misspelled field is rejected instead of silently ignored.
- Every number carries physical bounds, so an impossible value never reaches the physics.
- Nothing is hard-coded in the control code; thresholds come from this spec.
- `verified` / `source`: a value that is not backed by a datasheet stays flagged as unverified.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field, model_validator


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class TrackerSpec(_Strict):
    preset_id: str = "generic_60"
    name: str = "Generic single-axis tracker (±60°)"
    min_angle_deg: float = Field(-60.0, ge=-90, le=0)
    max_angle_deg: float = Field(60.0, ge=0, le=90)
    speed_deg_s: float = Field(0.1, gt=0, le=5)  # motor rotation speed
    deadband_deg: float = Field(1.0, ge=0, le=10)  # the motor does not move for a smaller difference
    backtracking: bool = True
    wind_stow_deg: float = Field(30.0, ge=0, le=90)  # manufacturer's wind stow angle (absolute)
    hail_stow_deg: float = Field(60.0, ge=0, le=90)  # hail stow angle (absolute)
    wind_stow_gust_ms: float = Field(15.0, gt=0, le=60)  # gust threshold that triggers wind stow
    wind_release_ratio: float = Field(0.8, gt=0.3, le=1)  # release threshold = trigger threshold x ratio
    stow_hold_min: float = Field(30.0, ge=0, le=240)  # wait before leaving a stow lock
    data_recovery_hold_min: float = Field(2.0, ge=0, le=30)  # stability wait after a data loss (assumption)
    max_data_age_min: float = Field(180.0, gt=0, le=1440)  # older data = fail-safe stow
    verified: bool = False
    source: str = ""

    @model_validator(mode="after")
    def _stow_inside_limits(self):
        # A stow angle the tracker cannot physically reach is clipped to its mechanical limit.
        limit = min(abs(self.min_angle_deg), self.max_angle_deg)
        self.wind_stow_deg = min(self.wind_stow_deg, limit)
        self.hail_stow_deg = min(self.hail_stow_deg, limit)
        return self
