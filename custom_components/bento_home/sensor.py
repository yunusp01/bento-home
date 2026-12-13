"""Programme status of washer, dryer and dish washer, derived from their power."""

from __future__ import annotations

from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.util import dt as dt_util

from .const import (
    APPLIANCE_ICONS,
    APPLIANCES,
    CONF_FINISH_DELAY,
    CONF_POWER,
    DEFAULT_FINISH_DELAY,
    DOMAIN,
    EVENT_APPLIANCE_FINISHED,
    FINISHED_RESET_H,
    START_CONFIRM_S,
    START_THRESHOLD_W,
    STATUS_FINISHED,
    STATUS_OFF,
    STATUS_OPTIONS,
    STATUS_RUNNING,
    STOP_THRESHOLD_W,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Create one status sensor per configured appliance."""
    entities = [
        ApplianceStatusSensor(entry, kind, entry.options[kind])
        for kind in APPLIANCES
        if isinstance(entry.options.get(kind), dict) and entry.options[kind].get(CONF_POWER)
    ]
    async_add_entities(entities)


def _watts(state: Any) -> float | None:
    """Power of a state in W, or None when it is not a number."""
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    try:
        value = float(state.state)
    except ValueError:
        return None
    if state.attributes.get("unit_of_measurement") == "kW":
        value *= 1000
    return value


class ApplianceStatusSensor(RestoreEntity, SensorEntity):
    """Off, running or finished, with a short wait so pauses don't end a programme."""

    _attr_has_entity_name = True
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUS_OPTIONS
    _attr_should_poll = False

    def __init__(self, entry: ConfigEntry, kind: str, conf: dict[str, Any]) -> None:
        """Set up from the appliance options."""
        self._kind = kind
        self._power_entity: str = conf[CONF_POWER]
        self._finish_delay = timedelta(
            minutes=float(conf.get(CONF_FINISH_DELAY, DEFAULT_FINISH_DELAY[kind]))
        )
        self._attr_translation_key = kind
        self._attr_unique_id = f"{entry.entry_id}_{kind}"
        self._attr_icon = APPLIANCE_ICONS[kind]
        self._attr_native_value = STATUS_OFF
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Bento Home Dashboard",
            entry_type=DeviceEntryType.SERVICE,
        )
        self._started_at: datetime | None = None
        self._finished_at: datetime | None = None
        self._last_duration: float | None = None
        self._cancel_start: Callable[[], None] | None = None
        self._cancel_finish: Callable[[], None] | None = None
        self._cancel_reset: Callable[[], None] | None = None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Times and source for dashboards and automations."""
        return {
            "kind": self._kind,
            "power_entity": self._power_entity,
            "started_at": self._started_at.isoformat() if self._started_at else None,
            "finished_at": self._finished_at.isoformat() if self._finished_at else None,
            "last_duration_min": self._last_duration,
        }

    async def async_added_to_hass(self) -> None:
        """Restore the last status and follow the power sensor."""
        await super().async_added_to_hass()
        if (last := await self.async_get_last_state()) is not None:
            if last.state in STATUS_OPTIONS:
                self._attr_native_value = last.state
            self._started_at = dt_util.parse_datetime(last.attributes.get("started_at") or "")
            self._finished_at = dt_util.parse_datetime(last.attributes.get("finished_at") or "")
            self._last_duration = last.attributes.get("last_duration_min")
        if self._attr_native_value == STATUS_FINISHED:
            self._schedule_reset()
        self.async_on_remove(
            async_track_state_change_event(self.hass, [self._power_entity], self._power_changed)
        )
        self.async_on_remove(self._cancel_all)
        self._evaluate(_watts(self.hass.states.get(self._power_entity)))

    @callback
    def _cancel_all(self) -> None:
        for name in ("_cancel_start", "_cancel_finish", "_cancel_reset"):
            if (cancel := getattr(self, name)) is not None:
                cancel()
                setattr(self, name, None)

    @callback
    def _power_changed(self, event: Event[EventStateChangedData]) -> None:
        self._evaluate(_watts(event.data["new_state"]))

    @callback
    def _evaluate(self, watts: float | None) -> None:
        if watts is None:
            return
        running = self._attr_native_value == STATUS_RUNNING
        if not running:
            if watts > START_THRESHOLD_W:
                if self._cancel_start is None:
                    self._cancel_start = async_call_later(
                        self.hass, START_CONFIRM_S, self._confirm_start
                    )
            elif self._cancel_start is not None:
                # Only a short spike, e.g. the display waking up.
                self._cancel_start()
                self._cancel_start = None
            return
        if watts < STOP_THRESHOLD_W:
            if self._cancel_finish is None:
                self._cancel_finish = async_call_later(
                    self.hass, self._finish_delay, self._confirm_finish
                )
        elif self._cancel_finish is not None:
            # Power came back: it was a pause inside the programme.
            self._cancel_finish()
            self._cancel_finish = None

    @callback
    def _confirm_start(self, _now: datetime) -> None:
        self._cancel_start = None
        if self._cancel_reset is not None:
            self._cancel_reset()
            self._cancel_reset = None
        self._attr_native_value = STATUS_RUNNING
        self._started_at = dt_util.utcnow() - timedelta(seconds=START_CONFIRM_S)
        self._finished_at = None
        self.async_write_ha_state()
        # Re-check at once in case power already dropped while confirming.
        self._evaluate(_watts(self.hass.states.get(self._power_entity)))

    @callback
    def _confirm_finish(self, _now: datetime) -> None:
        self._cancel_finish = None
        # The wait already proved the programme is over, so count from its start.
        finished = dt_util.utcnow() - self._finish_delay
        self._attr_native_value = STATUS_FINISHED
        self._finished_at = finished
        if self._started_at:
            self._last_duration = round((finished - self._started_at).total_seconds() / 60)
        self.async_write_ha_state()
        self.hass.bus.async_fire(
            EVENT_APPLIANCE_FINISHED,
            {
                "entity_id": self.entity_id,
                "kind": self._kind,
                "duration_min": self._last_duration,
            },
        )
        self._schedule_reset()

    @callback
    def _schedule_reset(self) -> None:
        if self._cancel_reset is not None:
            self._cancel_reset()
        delay = timedelta(hours=FINISHED_RESET_H)
        if self._finished_at:
            delay = max(timedelta(seconds=1), self._finished_at + delay - dt_util.utcnow())
        self._cancel_reset = async_call_later(self.hass, delay, self._reset)

    @callback
    def _reset(self, _now: datetime) -> None:
        self._cancel_reset = None
        if self._attr_native_value == STATUS_FINISHED:
            self._attr_native_value = STATUS_OFF
            self.async_write_ha_state()
