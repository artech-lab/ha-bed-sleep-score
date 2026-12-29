# SPDX-License-Identifier: GPL-3.0-or-later
"""Websocket API used by the bundled card."""

from __future__ import annotations

from typing import Any

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import config_validation as cv, entity_registry as er
import voluptuous as vol

from .const import DOMAIN


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, websocket_nights)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/nights",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("count", default=14): vol.All(int, vol.Range(min=1, max=31)),
    }
)
@callback
def websocket_nights(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Return the last scored nights with their movements."""
    entity_id = msg["entity_id"]
    if not connection.user.permissions.check_entity(entity_id, POLICY_READ):
        raise Unauthorized(entity_id=entity_id)
    registered = er.async_get(hass).async_get(entity_id)
    entry = (
        hass.config_entries.async_get_entry(registered.config_entry_id)
        if registered and registered.platform == DOMAIN and registered.config_entry_id
        else None
    )
    if entry is None or entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, f"No loaded sleep tracker for {entity_id}")
        return
    tracker = entry.runtime_data
    connection.send_result(msg["id"], {"scale": tracker.scale, "nights": tracker.archive.last(msg["count"])})
