"""Changing the monitoring hours, also while a night is in progress."""

from datetime import datetime, timedelta

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
import pytest

from .test_tracker import ACCEL, _at, _movement, _setup

SCORE = "sensor.sleep_tracker_score"
MOVEMENTS = "sensor.sleep_tracker_movements"


async def _set(hass: HomeAssistant, which: str, value: str) -> None:
    await hass.services.async_call(
        "time", "set_value", {"entity_id": f"time.sleep_tracker_window_{which}", "time": value}, blocking=True
    )
    await hass.async_block_till_done()


@pytest.fixture
async def evening(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> datetime:
    """22:00, after a full default night (00:00 to 08:00) with one movement."""
    midnight = dt_util.now().replace(hour=0, minute=0, second=0, microsecond=0)
    freezer.move_to(midnight - timedelta(hours=1))
    hass.states.async_set(ACCEL, "9.81")
    await _setup(hass)
    await _at(hass, freezer, midnight)
    await _movement(hass, freezer, midnight + timedelta(hours=3))
    await _at(hass, freezer, midnight + timedelta(hours=8))
    assert hass.states.get(MOVEMENTS).state == "1"
    now = midnight + timedelta(hours=22)
    await _at(hass, freezer, now)
    return now


async def test_start_moved_before_now(hass: HomeAssistant, freezer: FrozenDateTimeFactory, evening: datetime) -> None:
    await _set(hass, "start", "21:30:00")
    assert hass.states.get(MOVEMENTS).state == "0"  # a new night, not yesterday's counters
    await _movement(hass, freezer, evening + timedelta(hours=2))
    await _at(hass, freezer, evening + timedelta(hours=10))
    tomorrow = (evening + timedelta(hours=10)).date().isoformat()
    state = hass.states.get(SCORE)
    assert state.attributes["night_of"] == tomorrow
    assert state.attributes["movements"] == 1


async def test_start_changed_during_the_night(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, evening: datetime
) -> None:
    await _at(hass, freezer, evening + timedelta(hours=2))
    await _movement(hass, freezer, evening + timedelta(hours=3))
    await _set(hass, "start", "00:30:00")
    assert hass.states.get(MOVEMENTS).state == "1"  # the night in progress goes on


async def test_end_moved_before_now(hass: HomeAssistant, freezer: FrozenDateTimeFactory, evening: datetime) -> None:
    await _at(hass, freezer, evening + timedelta(hours=2))
    now = evening + timedelta(hours=8, minutes=30)  # 06:30
    await _at(hass, freezer, now)
    assert hass.states.get(SCORE).attributes["night_of"] == evening.date().isoformat()
    await _set(hass, "end", "06:00:00")
    assert hass.states.get(SCORE).attributes["night_of"] == now.date().isoformat()


async def test_changes_by_day_do_not_score(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, evening: datetime
) -> None:
    before = hass.states.get(SCORE)
    await _set(hass, "start", "23:00:00")
    await _set(hass, "end", "06:45:00")
    after = hass.states.get(SCORE)
    assert (after.state, after.attributes["night_of"]) == (before.state, before.attributes["night_of"])
    assert hass.states.get(MOVEMENTS).state == "1"
    # The new hours are used the same night.
    await _at(hass, freezer, evening + timedelta(hours=1))
    assert hass.states.get("binary_sensor.sleep_tracker_window_active").state == "on"
    await _at(hass, freezer, evening + timedelta(hours=8, minutes=45))
    assert hass.states.get(SCORE).attributes["night_of"] == (evening + timedelta(days=1)).date().isoformat()


async def test_day_sleeper_change_does_not_score_early(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, evening: datetime
) -> None:
    await _set(hass, "start", "21:00:00")
    before = hass.states.get(SCORE).attributes["night_of"]
    await _set(hass, "end", "20:00:00")
    await _set(hass, "start", "14:00:00")
    assert hass.states.get(SCORE).attributes["night_of"] == before
