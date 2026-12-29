"""The archive of the nights and the websocket command the card reads it with."""

from datetime import UTC, datetime, timedelta

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest

from custom_components.bed_sleep_score.const import DOMAIN, NIGHTS_KEPT
from custom_components.bed_sleep_score.nights import NightArchive, night_record

from .test_tracker import ACCEL, _at, _movement, _setup

SCORE = "sensor.sleep_tracker_score"
RESULT = {
    "night_of": "2026-01-02",
    "score": 80,
    "components": {"continuity": 30.0},
    "neutral_signal": False,
    "continuity_minutes": 200,
    "movements": 1,
    "clustered_movements": 0,
}


async def _nights(client, **data) -> dict:
    await client.send_json_auto_id({"type": f"{DOMAIN}/nights", "entity_id": SCORE, **data})
    return await client.receive_json()


async def test_night_is_archived(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    hass_ws_client,
    hass_storage,
    hass_admin_user,
    hass_admin_credential,
) -> None:
    assert await async_setup_component(hass, "websocket_api", {})
    evening = dt_util.now().replace(hour=22, minute=0, second=0, microsecond=0)
    freezer.move_to(evening)
    hass.states.async_set(ACCEL, "9.81")
    entry = await _setup(hass)
    midnight = evening + timedelta(hours=2)
    await _movement(hass, freezer, evening + timedelta(hours=1))  # before the window: ignored
    await _at(hass, freezer, midnight)
    await _movement(hass, freezer, midnight + timedelta(hours=1))
    await hass.config_entries.async_reload(entry.entry_id)  # the events survive a restart
    await hass.async_block_till_done()
    await _movement(hass, freezer, midnight + timedelta(hours=4))
    await _at(hass, freezer, midnight + timedelta(hours=8))

    # A movement after the window does not change the archived night.
    await _movement(hass, freezer, midnight + timedelta(hours=9))

    # The default token has expired: the clock moved.
    refresh = await hass.auth.async_create_refresh_token(
        hass_admin_user, "https://example.com", credential=hass_admin_credential
    )
    client = await hass_ws_client(hass, hass.auth.async_create_access_token(refresh))
    result = (await _nights(client))["result"]
    assert result["scale"] == 1
    (night,) = result["nights"]
    assert night["night_of"] == midnight.date().isoformat()
    assert night["score"] == int(hass.states.get(SCORE).state)
    assert night["movements"] == len(night["events"]) == 2
    assert dt_util.parse_datetime(night["start"]) - midnight < timedelta(seconds=1)  # the scheduler fires late
    assert dt_util.parse_datetime(night["end"]) == midnight + timedelta(hours=8)
    for (offset, seconds, peak), expected in zip(night["events"], (60, 240), strict=True):
        assert offset == pytest.approx(expected, abs=0.6)
        assert 60 <= seconds <= 150  # the burst plus the tail of the 2-minute window
        assert peak > entry.runtime_data.threshold_on

    # Persisted across a reload, deleted with the entry.
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert (await _nights(client))["result"]["nights"] == [night]
    keys = {f"{DOMAIN}.{entry.entry_id}", f"{DOMAIN}.{entry.entry_id}.nights"}
    assert keys <= set(hass_storage)
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert not keys & set(hass_storage)


async def test_websocket_errors(hass: HomeAssistant, hass_ws_client) -> None:
    assert await async_setup_component(hass, "websocket_api", {})
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    assert (await _nights(client))["result"]["nights"] == []
    assert (await _nights(client, entity_id=ACCEL))["error"]["code"] == "not_found"
    assert (await _nights(client, count=0))["error"]["code"] == "invalid_format"
    await hass.config_entries.async_unload(entry.entry_id)
    assert (await _nights(client))["error"]["code"] == "not_found"


async def test_websocket_permission(hass: HomeAssistant, hass_ws_client, hass_admin_user) -> None:
    assert await async_setup_component(hass, "websocket_api", {})
    await _setup(hass)
    client = await hass_ws_client(hass)
    hass_admin_user.groups = []
    hass_admin_user.mock_policy({})
    assert (await _nights(client))["error"]["code"] == "unauthorized"


def test_night_record_bounds() -> None:
    start = datetime(2026, 1, 1, 22, tzinfo=UTC)
    end = start + timedelta(hours=8)
    first = start.timestamp()
    events = [[first - 5, 60, 0.5], [first + 90, 60, 0.51234], [end.timestamp() - 30, 200, 1.0]]
    record = night_record(start, end, events, RESULT)
    assert record["events"] == [[1.5, 60, 0.512], [479.5, 30, 1.0]]
    # A start left over from an older night, or missing, is not archived.
    assert night_record(start, end + timedelta(days=1), events, RESULT) is None
    assert night_record(None, end, events, RESULT) is None


async def test_archive_is_bounded(hass: HomeAssistant) -> None:
    archive = NightArchive(hass, "x")
    day = datetime(2025, 1, 1, tzinfo=UTC)
    for index in range(NIGHTS_KEPT + 5):
        archive.add({**RESULT, "night_of": (day + timedelta(days=index)).date().isoformat()})
    archive.add({**archive.last(1)[0], "score": 1})  # same date: replaced
    assert len(archive.last(1000)) == NIGHTS_KEPT
    assert archive.last(1)[0]["score"] == 1
    assert archive.last(3)[0]["night_of"] < archive.last(3)[2]["night_of"]
