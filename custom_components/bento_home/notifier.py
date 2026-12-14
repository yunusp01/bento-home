"""Push messages to phones without the user writing a single automation."""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.const import ATTR_DEVICE_CLASS, ATTR_FRIENDLY_NAME, EVENT_STATE_CHANGED
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, State, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_call_later, async_track_time_change
from homeassistant.util import dt as dt_util

from .const import (
    CONF_BATTERY_SOC,
    CONF_NOTIFY_EVENTS,
    CONF_NOTIFY_TARGETS,
    CONF_WASTE_CALENDAR,
    CONF_WASTE_TIME,
    CONF_WINDOW_MINUTES,
    DEFAULT_WASTE_TIME,
    DEFAULT_WINDOW_MINUTES,
    EVENT_APPLIANCE_FINISHED,
    SAFETY_CLASSES,
)

_LOGGER = logging.getLogger(__name__)

LOW_BATTERY = 20
BATTERY_CHECK_HOUR = 10
HEATING_MODES = ("heat", "auto", "heat_cool")
WINDOW_CLASSES = ("window", "opening")

TEXT = {
    "de": {
        "washer": "Waschmaschine",
        "dryer": "Trockner",
        "dishwasher": "Spülmaschine",
        "finished": "{name} ist fertig",
        "finished_after": "{name} ist fertig nach {duration}",
        "waste_title": "Müll",
        "waste": "Morgen: {what} rausstellen",
        "window_title": "Fenster offen",
        "window": "{window} ist seit {minutes} Minuten offen, die Heizung in {room} ist an.",
        "window_noroom": "{window} ist seit {minutes} Minuten offen, die Heizung ist an.",
        "alarm_title": "Alarm",
        "alarm": "{name} hat ausgelöst",
        "battery_title": "Batterien",
        "battery": "Fast leer: {names}",
    },
    "en": {
        "washer": "Washing machine",
        "dryer": "Dryer",
        "dishwasher": "Dishwasher",
        "finished": "{name} is done",
        "finished_after": "{name} is done after {duration}",
        "waste_title": "Waste",
        "waste": "Tomorrow: put out {what}",
        "window_title": "Window open",
        "window": "{window} has been open for {minutes} minutes while the heating in {room} is on.",
        "window_noroom": "{window} has been open for {minutes} minutes while the heating is on.",
        "alarm_title": "Alarm",
        "alarm": "{name} went off",
        "battery_title": "Batteries",
        "battery": "Almost empty: {names}",
    },
}


def _duration(minutes: int | None, lang: str) -> str | None:
    if not minutes:
        return None
    hours, rest = divmod(int(minutes), 60)
    if hours:
        return f"{hours} h {rest} min"
    return f"{rest} min"


def _name(state: State) -> str:
    return str(state.attributes.get(ATTR_FRIENDLY_NAME) or state.entity_id)


class Notifier:
    """Listens for the few things worth a message and sends them to the chosen phones."""

    def __init__(self, hass: HomeAssistant, options: dict[str, Any]) -> None:
        self.hass = hass
        self.targets: list[str] = list(options.get(CONF_NOTIFY_TARGETS) or [])
        self.events: set[str] = set(options.get(CONF_NOTIFY_EVENTS) or [])
        self.waste_calendar: str | None = options.get(CONF_WASTE_CALENDAR)
        self.waste_time: str = options.get(CONF_WASTE_TIME) or DEFAULT_WASTE_TIME
        self.window_minutes = int(options.get(CONF_WINDOW_MINUTES) or DEFAULT_WINDOW_MINUTES)
        self._unsubs: list[CALLBACK_TYPE] = []
        self._window_timers: dict[str, CALLBACK_TYPE] = {}
        self._reported_batteries: set[str] = set()
        self.home_battery: str | None = options.get(CONF_BATTERY_SOC)

    @property
    def text(self) -> dict[str, str]:
        return TEXT["de" if (self.hass.config.language or "").startswith("de") else "en"]

    @callback
    def async_start(self) -> None:
        if not self.targets or not self.events:
            return
        if "appliance" in self.events:
            self._unsubs.append(self.hass.bus.async_listen(EVENT_APPLIANCE_FINISHED, self._appliance_finished))
        if "waste" in self.events and self.waste_calendar:
            hour, minute, *_ = (int(x) for x in (self.waste_time.split(":") + ["0", "0"])[:3])
            self._unsubs.append(
                async_track_time_change(self.hass, self._waste_reminder, hour=hour, minute=minute, second=0)
            )
        if "battery" in self.events:
            self._unsubs.append(
                async_track_time_change(self.hass, self._battery_check, hour=BATTERY_CHECK_HOUR, minute=0, second=0)
            )
        if self.events & {"alarm", "window_heating"}:
            self._unsubs.append(
                self.hass.bus.async_listen(EVENT_STATE_CHANGED, self._state_changed, event_filter=self._is_binary)
            )

    @callback
    def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        for cancel in self._window_timers.values():
            cancel()
        self._window_timers.clear()

    async def async_send(self, title: str, message: str, tag: str) -> None:
        for target in self.targets:
            if not self.hass.services.has_service("notify", target):
                continue
            try:
                await self.hass.services.async_call(
                    "notify", target, {"title": title, "message": message, "data": {"tag": tag}}, blocking=True
                )
            except Exception:  # noqa: BLE001 - one broken phone must not stop the others
                _LOGGER.warning("Could not send a message to notify.%s", target, exc_info=True)

    # ---- appliances ------------------------------------------------------------------
    async def _appliance_finished(self, event: Event) -> None:
        text = self.text
        name = text.get(event.data.get("kind", ""), "")
        if not name:
            state = self.hass.states.get(event.data.get("entity_id", ""))
            name = _name(state) if state else "?"
        duration = _duration(event.data.get("duration_min"), "")
        message = (text["finished_after"] if duration else text["finished"]).format(name=name, duration=duration)
        await self.async_send(name, message, f"bento_{event.data.get('kind', 'appliance')}")

    # ---- waste ---------------------------------------------------------------------
    async def _waste_reminder(self, now: datetime) -> None:
        what = await self.async_waste_tomorrow(now)
        if what:
            await self.async_send(self.text["waste_title"], self.text["waste"].format(what=", ".join(what)), "bento_waste")

    async def async_waste_tomorrow(self, now: datetime | None = None) -> list[str]:
        if not self.waste_calendar or not self.hass.states.get(self.waste_calendar):
            return []
        now = dt_util.as_local(now or dt_util.now())
        start = (now + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
        try:
            response = await self.hass.services.async_call(
                "calendar",
                "get_events",
                {"entity_id": self.waste_calendar, "start_date_time": start, "end_date_time": start + timedelta(days=1)},
                blocking=True,
                return_response=True,
            )
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Waste calendar could not be read", exc_info=True)
            return []
        events = (response or {}).get(self.waste_calendar, {}).get("events", [])
        seen: list[str] = []
        for item in events:
            summary = str(item.get("summary") or "").strip()
            if summary and summary not in seen:
                seen.append(summary)
        return seen

    # ---- batteries -----------------------------------------------------------------
    async def _battery_check(self, _now: datetime) -> None:
        low = []
        ent_reg = er.async_get(self.hass)
        for state in self.hass.states.async_all("sensor"):
            if state.attributes.get(ATTR_DEVICE_CLASS) != "battery" or state.entity_id == self.home_battery:
                continue
            entry = ent_reg.async_get(state.entity_id)
            # Phones report their own battery; the home battery is energy, not maintenance.
            if entry is not None and entry.platform == "mobile_app":
                continue
            try:
                value = float(state.state)
            except ValueError:
                continue
            if value < LOW_BATTERY:
                low.append(state)
            elif value > LOW_BATTERY + 10:
                self._reported_batteries.discard(state.entity_id)
        new = [s for s in low if s.entity_id not in self._reported_batteries]
        if not new:
            return
        self._reported_batteries.update(s.entity_id for s in new)
        names = ", ".join(f"{_name(s)} ({round(float(s.state))} %)" for s in new)
        await self.async_send(self.text["battery_title"], self.text["battery"].format(names=names), "bento_battery")

    # ---- alarms and windows --------------------------------------------------------
    @callback
    def _is_binary(self, data: EventStateChangedData) -> bool:
        return data["entity_id"].startswith("binary_sensor.")

    @callback
    def _state_changed(self, event: Event[EventStateChangedData]) -> None:
        new = event.data["new_state"]
        old = event.data["old_state"]
        entity_id = event.data["entity_id"]
        if new is None:
            self._cancel_window(entity_id)
            return
        device_class = new.attributes.get(ATTR_DEVICE_CLASS)
        was_on = old is not None and old.state == "on"
        if device_class in SAFETY_CLASSES and "alarm" in self.events:
            if new.state == "on" and not was_on and old is not None and old.state != "unavailable":
                self.hass.async_create_task(
                    self.async_send(self.text["alarm_title"], self.text["alarm"].format(name=_name(new)), "bento_alarm")
                )
        if device_class in WINDOW_CLASSES and "window_heating" in self.events:
            if new.state == "on" and not was_on:
                self._cancel_window(entity_id)

                @callback
                def _due(_now: datetime, entity_id: str = entity_id) -> None:
                    self._window_due(entity_id)

                self._window_timers[entity_id] = async_call_later(
                    self.hass, timedelta(minutes=self.window_minutes), _due
                )
            elif new.state != "on":
                self._cancel_window(entity_id)

    @callback
    def _cancel_window(self, entity_id: str) -> None:
        cancel = self._window_timers.pop(entity_id, None)
        if cancel:
            cancel()

    @callback
    def _window_due(self, entity_id: str) -> None:
        self._window_timers.pop(entity_id, None)
        state = self.hass.states.get(entity_id)
        if state is None or state.state != "on":
            return
        area_id = self.area_of(entity_id)
        heating = self.heating_climates(area_id)
        if not heating:
            return
        room = None
        if area_id:
            from homeassistant.helpers import area_registry as ar

            area = ar.async_get(self.hass).async_get_area(area_id)
            room = area.name if area else None
        key = "window" if room else "window_noroom"
        message = self.text[key].format(window=_name(state), minutes=self.window_minutes, room=room)
        self.hass.async_create_task(self.async_send(self.text["window_title"], message, f"bento_window_{entity_id}"))

    def area_of(self, entity_id: str) -> str | None:
        entry = er.async_get(self.hass).async_get(entity_id)
        if entry is None:
            return None
        if entry.area_id:
            return entry.area_id
        if entry.device_id:
            device = dr.async_get(self.hass).async_get(entry.device_id)
            return device.area_id if device else None
        return None

    def heating_climates(self, area_id: str | None) -> list[str]:
        """Climates that heat, in the window's room when it has one, otherwise anywhere."""
        result = []
        for state in self.hass.states.async_all("climate"):
            action = state.attributes.get("hvac_action")
            if action not in (None, "heating", "preheating", "idle") or state.state not in HEATING_MODES:
                continue
            if action is None and state.state == "heat_cool":
                continue
            if area_id and self.area_of(state.entity_id) != area_id:
                continue
            result.append(state.entity_id)
        return result
