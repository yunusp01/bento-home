"""Best-effort detection of entities, used to prefill the setup forms."""

from __future__ import annotations

import logging
import re
from typing import Any

from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)

from .const import (
    APPLIANCE_DISHWASHER,
    APPLIANCE_DRYER,
    APPLIANCE_WASHER,
    CONF_BATTERY_CHARGE_POWER,
    CONF_BATTERY_POWER,
    CONF_BATTERY_SOC,
    CONF_CONSUMERS,
    CONF_EV_POWER,
    CONF_GRID_EXPORT_POWER,
    CONF_GRID_POWER,
    CONF_HOME_POWER,
    CONF_SOLAR_FORECAST,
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


def detect_room_areas(hass: HomeAssistant) -> list[str]:
    """Areas that hold at least one visible entity, in Home Assistant's order."""
    dev_reg = dr.async_get(hass)
    used: set[str] = set()
    for entry in er.async_get(hass).entities.values():
        if entry.disabled_by or entry.hidden_by or entry.entity_category:
            continue
        area = entry.area_id
        if area is None and entry.device_id and (device := dev_reg.async_get(entry.device_id)):
            area = device.area_id
        if area:
            used.add(area)
    return [area.id for area in ar.async_get(hass).async_list_areas() if area.id in used]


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


_ROLE = {
    "grid_in": re.compile(r"(netz|grid).{0,14}(bezug|import|kauf|purchas)|netzbezug|grid_?import|grid_in\b", re.I),
    "grid_out": re.compile(r"(netz|grid).{0,14}(einspeis|export|feed)|einspeis|grid_?export|grid_out\b|feed.?in", re.I),
    "solar": re.compile(r"\bpv\b|_pv|pv_|solar|photovolt|produktion|production|erzeugung|wechselrichter|inverter|balkon", re.I),
    "bat_out": re.compile(r"(batter|akku|speicher|storage).{0,20}(entlad|discharg|_out\b)", re.I),
    "bat_in": re.compile(r"(batter|akku|speicher|storage).{0,20}(?<!ent)(ladeleist|ladung|laden\b|charg(?!e.?level)|_in\b)", re.I),
    "home": re.compile(r"(haus|house|home|geb(ä|ae)ude).{0,14}(verbrauch|consumption|load|bedarf)|consumption_current|aktueller verbrauch", re.I),
    "ev": re.compile(r"wallbox|wall.?box|charger|ladestation|ladepunkt|evse|e.?auto", re.I),
}
# Values on these can be either sign or are not real totals, so they are never guessed.
_AMBIGUOUS = re.compile(r"inout|in.?/.?out|import.?/.?export|lade.?/.?entlade|forecast|prognose|\bppv\b|\bipv\b|\bupv\b|_ppv|_ipv|_upv|spannungswandler", re.I)


def _power_sensors(hass: HomeAssistant) -> list[State]:
    return [
        s
        for s in _sensors_with_class(hass, "power")
        if s.attributes.get("unit_of_measurement") in ("W", "kW", "MW")
    ]


def _device_of(hass: HomeAssistant, entity_id: str) -> str | None:
    entry = er.async_get(hass).async_get(entity_id)
    return entry.device_id if entry else None


def _guess(hass: HomeAssistant, role: str, prefer_device: str | None = None, exclude: set[str] | None = None) -> str | None:
    """The best power sensor for a role by its name, preferring one device."""
    hits = []
    for state in _power_sensors(hass):
        if exclude and state.entity_id in exclude:
            continue
        text = _search_text(hass, state.entity_id, state)
        if _AMBIGUOUS.search(text) or not _ROLE[role].search(text):
            continue
        # A sensor that also reads as the opposite direction is ambiguous.
        other = {"grid_in": "grid_out", "grid_out": "grid_in", "bat_in": "bat_out", "bat_out": "bat_in"}.get(role)
        if other and _ROLE[other].search(text):
            continue
        # Brand names such as "sonnenBatterie" must not turn a grid sensor into a battery one.
        if role.startswith("bat") and (_ROLE["grid_in"].search(text) or _ROLE["grid_out"].search(text)):
            continue
        if role in ("home", "solar", "ev") and any(_ROLE[r].search(text) for r in ("grid_in", "grid_out", "bat_in", "bat_out")):
            continue
        hits.append(state.entity_id)
    if not hits:
        return None
    if prefer_device:
        for entity_id in hits:
            if _device_of(hass, entity_id) == prefer_device:
                return entity_id
    return hits[0]


def _power_on_device(hass: HomeAssistant, energy_entity: str | None, role: str | None = None) -> str | None:
    """A power sensor on the same device as an energy statistic."""
    if not energy_entity or not (device := _device_of(hass, energy_entity)):
        return None
    candidates = [s for s in _power_sensors(hass) if _device_of(hass, s.entity_id) == device]
    candidates = [s for s in candidates if not _AMBIGUOUS.search(_search_text(hass, s.entity_id, s))]
    if role:
        named = [s for s in candidates if _ROLE[role].search(_search_text(hass, s.entity_id, s))]
        if named:
            return named[0].entity_id
        if len(candidates) != 1:
            return None
    return candidates[0].entity_id if candidates else None


async def async_detect_energy(hass: HomeAssistant) -> dict[str, Any]:
    """Find power sensors: from the energy settings first, then by device, then by name."""
    result: dict[str, Any] = {}
    prefs: dict[str, Any] = {}
    try:
        from homeassistant.components.energy.data import (  # noqa: PLC0415
            async_get_manager,
        )

        manager = await async_get_manager(hass)
        prefs = manager.data or {}
    except Exception:  # noqa: BLE001 - energy is optional, any failure means "nothing found"
        _LOGGER.debug("Energy settings not available", exc_info=True)

    def exists(entity_id: str | None) -> bool:
        return bool(entity_id) and hass.states.get(entity_id) is not None

    solar: list[str] = []
    grid_energy: tuple[str | None, str | None] = (None, None)
    battery_energy: tuple[str | None, str | None] = (None, None)
    for source in prefs.get("energy_sources", []):
        kind = source.get("type")
        power_config = source.get("power_config") or {}
        if kind == "grid" and CONF_GRID_POWER not in result:
            grid_energy = (source.get("stat_energy_from"), source.get("stat_energy_to"))
            if exists(power_config.get("stat_rate_from")):
                result[CONF_GRID_POWER] = power_config["stat_rate_from"]
                if exists(power_config.get("stat_rate_to")):
                    result[CONF_GRID_EXPORT_POWER] = power_config["stat_rate_to"]
            elif exists(source.get("stat_rate")):
                result[CONF_GRID_POWER] = source["stat_rate"]
        elif kind == "solar":
            if exists(source.get("stat_rate")):
                solar.append(source["stat_rate"])
            elif found := _power_on_device(hass, source.get("stat_energy_from"), "solar"):
                solar.append(found)
        elif kind == "battery" and CONF_BATTERY_POWER not in result:
            battery_energy = (source.get("stat_energy_from"), source.get("stat_energy_to"))
            if exists(power_config.get("stat_rate_from")):
                result[CONF_BATTERY_POWER] = power_config["stat_rate_from"]
                if exists(power_config.get("stat_rate_to")):
                    result[CONF_BATTERY_CHARGE_POWER] = power_config["stat_rate_to"]
            elif exists(source.get("stat_rate")):
                result[CONF_BATTERY_POWER] = source["stat_rate"]
            if exists(source.get("stat_soc")):
                result[CONF_BATTERY_SOC] = source["stat_soc"]

    # Grid and battery without power sensors in the energy settings: same device, then by name.
    if CONF_GRID_POWER not in result:
        grid_in = _power_on_device(hass, grid_energy[0], "grid_in") or _guess(hass, "grid_in")
        if grid_in:
            device = _device_of(hass, grid_in)
            result[CONF_GRID_POWER] = grid_in
            if grid_out := _power_on_device(hass, grid_energy[1], "grid_out") or _guess(hass, "grid_out", device):
                result[CONF_GRID_EXPORT_POWER] = grid_out
    anchor = _device_of(hass, result[CONF_GRID_POWER]) if CONF_GRID_POWER in result else None
    if not solar and (found := _guess(hass, "solar", anchor)):
        solar.append(found)
    if solar:
        result[CONF_SOLAR_POWER] = list(dict.fromkeys(solar))
    # Offer the forecast switched on only when the energy settings already have one.
    result[CONF_SOLAR_FORECAST] = any(
        source.get("type") == "solar" and source.get("config_entry_solar_forecast")
        for source in prefs.get("energy_sources", [])
    )
    if CONF_BATTERY_POWER not in result:
        bat_out = _power_on_device(hass, battery_energy[0], "bat_out") or _guess(hass, "bat_out", anchor)
        if bat_out:
            result[CONF_BATTERY_POWER] = bat_out
            device = _device_of(hass, bat_out)
            if bat_in := _power_on_device(hass, battery_energy[1], "bat_in") or _guess(hass, "bat_in", device):
                result[CONF_BATTERY_CHARGE_POWER] = bat_in
    if CONF_BATTERY_POWER in result and CONF_BATTERY_SOC not in result:
        device = _device_of(hass, result[CONF_BATTERY_POWER])
        socs = [
            s for s in _sensors_with_class(hass, "battery")
            if s.attributes.get("unit_of_measurement") == "%" and device and _device_of(hass, s.entity_id) == device
        ]
        # Prefer the real state of charge over a user-facing or reserve value.
        socs.sort(key=lambda s: (0 if re.search(r"real|soc|ladestand|state_of_charge|charge", s.entity_id, re.I) and "user" not in s.entity_id else 1))
        if socs:
            result[CONF_BATTERY_SOC] = socs[0].entity_id
    if home := _guess(hass, "home", anchor, exclude=set(solar)):
        result[CONF_HOME_POWER] = home
    if ev := _guess(hass, "ev"):
        result[CONF_EV_POWER] = ev

    consumers = [
        device["stat_rate"]
        for device in prefs.get("device_consumption", [])
        if exists(device.get("stat_rate"))
    ]
    if consumers:
        result[CONF_CONSUMERS] = consumers
    return result
