"""Diagnostics download: what Bento Home was set up with and what it can see."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import DOMAIN
from .config_flow import async_suggestions
from .repairs_check import configured_entities


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    """Options, what detection would choose today, and the state of every chosen entity."""
    integration = await async_get_integration(hass, DOMAIN)
    data = getattr(entry, "runtime_data", None)
    entities = {}
    for entity_id in configured_entities(dict(entry.options)):
        state = hass.states.get(entity_id)
        entities[entity_id] = (
            {"state": state.state, "unit": state.attributes.get("unit_of_measurement"),
             "device_class": state.attributes.get("device_class")}
            if state
            else "missing"
        )
    try:
        detected = await async_suggestions(hass)
    except Exception as err:  # noqa: BLE001 - diagnostics must always download
        detected = {"error": repr(err)}
    return {
        "version": integration.version,
        "ha_version": hass.config.as_dict().get("version"),
        "language": hass.config.language,
        "options": dict(entry.options),
        "dashboards": {
            "wanted": sorted(data.wanted) if data else [],
            "created": sorted(data.created) if data else [],
        },
        "entities": entities,
        "detected_now": detected,
    }
