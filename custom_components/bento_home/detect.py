"""Best-effort detection of entities, used to prefill the setup forms."""

from __future__ import annotations

import logging
import re
from typing import Any

from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import device_registry as dr, entity_registry as er

from .const import (
    APPLIANCE_DISHWASHER,
    APPLIANCE_DRYER,
    APPLIANCE_WASHER,
    CONF_BATTERY_CHARGE_POWER,
    CONF_BATTERY_POWER,
    CONF_BATTERY_SOC,
    CONF_CONSUMERS,
    CONF_GRID_EXPORT_POWER,
    CONF_GRID_POWER,
    CONF_SOLAR_POWER,
)

_LOGGER = logging.getLogger(__name__)

# Keywords per appliance, matched against entity id, entity name and device name.
_APPLIANCE_PATTERNS: dict[str, re.Pattern[str]] = {
    APPLIANCE_WASHER: re.compile(
        r"wasch(?!becken)|washing|washer|lave.?linge|lavatrice|wasmachine|pralka", re.I
    ),
    APPLIANCE_DRYER: re.compile(
        r"trockner|dryer|seche.?linge|s[eè]che|asciugatrice|droger|suszark", re.I
    ),
    APPLIANCE_DISHWASHER: re.compile(
        r"sp(ü|u|ue)h?l(maschine|ma)|geschirr|dish.?wash|lave.?vaisselle|lavastoviglie|vaatwas|zmywark",
        re.I,
    ),
}
# A dish washer name also contains "wasch" in some languages, keep them apart.
_NOT_WASHER = _APPLIANCE_PATTERNS[APPLIANCE_DISHWASHER]

_HEATING_SENSOR = re.compile(
    r"vorlauf|r(ü|u|ue)cklauf|flow|return|warmwasser|boiler|speicher|hot.?water|puffer|buffer",
    re.I,
)


def _device_class(state: State) -> str | None:
    return state.attributes.get("device_class")


def _search_text(hass: HomeAssistant, entity_id: str, state: State | None) -> str:
    """Return the text to match keywords against for one entity."""
    parts = [entity_id]
    if state is not None:
        parts.append(str(state.attributes.get("friendly_name", "")))
    entry = er.async_get(hass).async_get(entity_id)
    if entry and entry.device_id:
        device = dr.async_get(hass).async_get(entry.device_id)
        if device:
            parts.append(device.name_by_user or device.name or "")
    return " ".join(parts)


def _sensors_with_class(hass: HomeAssistant, device_class: str) -> list[State]:
    return [
        s
        for s in hass.states.async_all("sensor")
        if _device_class(s) == device_class
    ]


def detect_first(hass: HomeAssistant, domain: str) -> str | None:
    """Return the first entity of a domain, if any."""
    states = hass.states.async_all(domain)
    return states[0].entity_id if states else None


def detect_weather(hass: HomeAssistant) -> str | None:
    """Prefer the default forecast entity created by onboarding."""
    if hass.states.get("weather.forecast_home"):
        return "weather.forecast_home"
    return detect_first(hass, "weather")


def detect_waste_calendar(hass: HomeAssistant) -> str | None:
    """Return a calendar of the Waste Collection Schedule integration."""
    for entry in er.async_get(hass).entities.values():
        if entry.domain == "calendar" and entry.platform == "waste_collection_schedule":
            return entry.entity_id
    for state in hass.states.async_all("calendar"):
        if re.search(r"m(ü|u|ue)ll|abfall|waste|trash|garbage|bin", _search_text(hass, state.entity_id, state), re.I):
            return state.entity_id
    return None


def detect_appliance(hass: HomeAssistant, kind: str) -> dict[str, str]:
    """Find power and energy sensors for a washer, dryer or dish washer."""
    pattern = _APPLIANCE_PATTERNS[kind]
    result: dict[str, str] = {}

    def matches(state: State) -> bool:
        text = _search_text(hass, state.entity_id, state)
        if not pattern.search(text):
            return False
        return not (kind == APPLIANCE_WASHER and _NOT_WASHER.search(text))

    power = next((s for s in _sensors_with_class(hass, "power") if matches(s)), None)
    if power is None:
        return result
    result["power"] = power.entity_id

    # Prefer an energy sensor on the same device as the power sensor.
    ent_reg = er.async_get(hass)
    power_entry = ent_reg.async_get(power.entity_id)
    energy_states = _sensors_with_class(hass, "energy")
    if power_entry and power_entry.device_id:
        for state in energy_states:
            entry = ent_reg.async_get(state.entity_id)
            if entry and entry.device_id == power_entry.device_id:
                if state.attributes.get("state_class") in ("total", "total_increasing"):
                    result["energy"] = state.entity_id
                    return result
    for state in energy_states:
        if matches(state) and state.attributes.get("state_class") in ("total", "total_increasing"):
            result["energy"] = state.entity_id
            break
    return result


def detect_doorbell(hass: HomeAssistant) -> dict[str, str]:
    """A doorbell event or sensor and the camera on the same device."""
    ent_reg = er.async_get(hass)
    ring = None
    for state in [*hass.states.async_all("event"), *hass.states.async_all("binary_sensor")]:
        if _device_class(state) == "doorbell" or (
            state.domain == "binary_sensor"
            and re.search(r"klingel|doorbell|ding", _search_text(hass, state.entity_id, state), re.I)
            and _device_class(state) in (None, "occupancy", "sound", "running")
        ):
            ring = state.entity_id
            break
    if ring is None:
        return {}
    result = {"doorbell": ring}
    entry = ent_reg.async_get(ring)
    cameras = hass.states.async_all("camera")
    if entry and entry.device_id:
        for cam in cameras:
            cam_entry = ent_reg.async_get(cam.entity_id)
            if cam_entry and cam_entry.device_id == entry.device_id:
                result["doorbell_camera"] = cam.entity_id
                return result
    if len(cameras) == 1:
        result["doorbell_camera"] = cameras[0].entity_id
    return result


def detect_covers(hass: HomeAssistant) -> list[str]:
    """Shutters and blinds for the "all up / all down" buttons."""
    return [
        s.entity_id
        for s in hass.states.async_all("cover")
        if _device_class(s) in ("shutter", "blind", "shade")
        and not s.attributes.get("entity_id")  # skip cover groups
    ]


def detect_heating_sensors(hass: HomeAssistant) -> list[str]:
    """Flow, return and hot water temperatures for the heating page."""
    return [
        s.entity_id
        for s in _sensors_with_class(hass, "temperature")
        if _HEATING_SENSOR.search(_search_text(hass, s.entity_id, s))
    ][:8]


async def async_detect_energy(hass: HomeAssistant) -> dict[str, Any]:
    """Read power sensors from the Home Assistant energy settings."""
    result: dict[str, Any] = {}
    try:
        from homeassistant.components.energy.data import (  # noqa: PLC0415
            async_get_manager,
        )

        manager = await async_get_manager(hass)
        prefs = manager.data
    except Exception:  # noqa: BLE001 - energy is optional, any failure means "nothing found"
        _LOGGER.debug("Energy settings not available", exc_info=True)
        return result
    if not prefs:
        return result

    def exists(entity_id: str | None) -> bool:
        return bool(entity_id) and hass.states.get(entity_id) is not None

    solar: list[str] = []
    for source in prefs.get("energy_sources", []):
        kind = source.get("type")
        power_config = source.get("power_config") or {}
        if kind == "grid" and CONF_GRID_POWER not in result:
            if exists(power_config.get("stat_rate_from")):
                result[CONF_GRID_POWER] = power_config["stat_rate_from"]
                if exists(power_config.get("stat_rate_to")):
                    result[CONF_GRID_EXPORT_POWER] = power_config["stat_rate_to"]
            elif exists(source.get("stat_rate")):
                result[CONF_GRID_POWER] = source["stat_rate"]
        elif kind == "solar" and exists(source.get("stat_rate")):
            solar.append(source["stat_rate"])
        elif kind == "battery" and CONF_BATTERY_POWER not in result:
            if exists(power_config.get("stat_rate_from")):
                result[CONF_BATTERY_POWER] = power_config["stat_rate_from"]
                if exists(power_config.get("stat_rate_to")):
                    result[CONF_BATTERY_CHARGE_POWER] = power_config["stat_rate_to"]
            elif exists(source.get("stat_rate")):
                result[CONF_BATTERY_POWER] = source["stat_rate"]
            if exists(source.get("stat_soc")):
                result[CONF_BATTERY_SOC] = source["stat_soc"]
    if solar:
        result[CONF_SOLAR_POWER] = solar

    consumers = [
        device["stat_rate"]
        for device in prefs.get("device_consumption", [])
        if exists(device.get("stat_rate"))
    ]
    if consumers:
        result[CONF_CONSUMERS] = consumers
    return result
