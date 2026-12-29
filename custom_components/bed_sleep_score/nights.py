# SPDX-License-Identifier: GPL-3.0-or-later
"""Archive of the scored nights: when the bed moved, for how long and how strongly.

Kept in its own storage file, written once per night, so the state saved during
the night stays small. The card reads it through the websocket API.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN, NIGHTS_KEPT, STORAGE_VERSION

MAX_NIGHT_S = 24 * 3600


def nights_store(hass: HomeAssistant, entry_id: str) -> Store[dict[str, Any]]:
    """Storage file of the archive of one tracker."""
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry_id}.nights")


def night_record(
    started: datetime | None, end: datetime, events: list[list[float]], result: dict[str, Any]
) -> dict[str, Any] | None:
    """Compact record of a scored night, or None if its start is not plausible.

    ``events`` holds ``[start timestamp, seconds, peak agitation]``; the record
    holds ``[minutes from the start of the night, seconds, peak agitation]``.
    """
    if started is None or not 0 < end.timestamp() - started.timestamp() <= MAX_NIGHT_S:
        return None
    first, last = started.timestamp(), end.timestamp()
    return {
        "night_of": result["night_of"],
        "start": started.isoformat(),
        "end": end.isoformat(),
        "score": result["score"],
        "components": result["components"],
        "neutral_signal": result["neutral_signal"],
        "continuity_minutes": result["continuity_minutes"],
        "movements": result["movements"],
        "clustered_movements": result["clustered_movements"],
        "events": [
            [round((at - first) / 60, 1), round(min(seconds, last - at)), round(peak, 3)]
            for at, seconds, peak in events
            if first <= at < last
        ],
    }


class NightArchive:
    """The last ``NIGHTS_KEPT`` scored nights of one tracker."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Initialise an empty archive."""
        self._store = nights_store(hass, entry_id)
        self._nights: dict[str, dict[str, Any]] = {}

    async def async_load(self) -> None:
        """Restore the archive."""
        data = await self._store.async_load() or {}
        self._nights = {night["night_of"]: night for night in data.get("nights", [])}

    async def async_save(self) -> None:
        """Write the archive."""
        await self._store.async_save({"nights": self.last(NIGHTS_KEPT)})

    def add(self, record: dict[str, Any]) -> None:
        """Add a night, replacing the one of the same date."""
        self._nights[record["night_of"]] = record
        for key in sorted(self._nights)[:-NIGHTS_KEPT]:
            del self._nights[key]

    def last(self, count: int) -> list[dict[str, Any]]:
        """The most recent ``count`` nights, oldest first."""
        return [self._nights[key] for key in sorted(self._nights)[-count:]]
