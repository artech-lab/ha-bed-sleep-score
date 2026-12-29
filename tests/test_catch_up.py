"""Recovery at startup: which night, if any, the stored counters belong to."""

from datetime import datetime, timedelta

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from .test_tracker import ACCEL, _at, _movement, _setup

SCORE = "sensor.sleep_tracker_score"
MOVEMENTS = "sensor.sleep_tracker_movements"


async def _restart(hass: HomeAssistant, freezer: FrozenDateTimeFactory, entry: MockConfigEntry, at: datetime) -> None:
    """Home Assistant is down from now until ``at``."""
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    freezer.move_to(at)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


@pytest.fixture
async def night(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> tuple[MockConfigEntry, datetime]:
    """03:05 of a default night (00:00 to 08:00) with one movement."""
    midnight = dt_util.now().replace(hour=0, minute=0, second=0, microsecond=0)
    freezer.move_to(midnight - timedelta(hours=1))
    hass.states.async_set(ACCEL, "9.81")
    entry = await _setup(hass)
    await _at(hass, freezer, midnight)
    await _movement(hass, freezer, midnight + timedelta(hours=3))
    return entry, midnight


async def test_down_at_the_end_of_the_window(hass: HomeAssistant, freezer: FrozenDateTimeFactory, night) -> None:
    entry, midnight = night
    await _restart(hass, freezer, entry, midnight + timedelta(hours=9))
    attributes = hass.states.get(SCORE).attributes
    assert attributes["night_of"] == midnight.date().isoformat()
    assert attributes["movements"] == 1
    assert attributes["continuity_minutes"] == 300  # up to the end of the window, not to the restart


async def test_down_for_the_whole_night(hass: HomeAssistant, freezer: FrozenDateTimeFactory, night) -> None:
    entry, midnight = night
    await _at(hass, freezer, midnight + timedelta(hours=8))
    before = hass.states.get(SCORE)
    await _restart(hass, freezer, entry, midnight + timedelta(days=1, hours=9))
    after = hass.states.get(SCORE)
    assert (after.state, after.attributes["night_of"]) == (before.state, before.attributes["night_of"])


async def test_down_for_a_whole_night_after_an_unscored_one(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, night
) -> None:
    entry, midnight = night
    await _restart(hass, freezer, entry, midnight + timedelta(days=1, hours=9))
    assert hass.states.get(SCORE).state == "unknown"


async def test_set_up_after_the_window(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.move_to(dt_util.now().replace(hour=9, minute=0, second=0, microsecond=0))
    await _setup(hass)
    assert hass.states.get(SCORE).state == "unknown"  # nothing was recorded


async def test_restart_after_the_start_moved_later(hass: HomeAssistant, freezer: FrozenDateTimeFactory, night) -> None:
    entry, midnight = night
    await hass.services.async_call(
        "time", "set_value", {"entity_id": "time.sleep_tracker_window_start", "time": "01:00:00"}, blocking=True
    )
    await _restart(hass, freezer, entry, midnight + timedelta(hours=4))
    assert hass.states.get(MOVEMENTS).state == "1"  # still the same night


async def test_restart_in_the_next_night(hass: HomeAssistant, freezer: FrozenDateTimeFactory, night) -> None:
    entry, midnight = night
    await _restart(hass, freezer, entry, midnight + timedelta(days=1, hours=2))
    assert hass.states.get(MOVEMENTS).state == "0"
