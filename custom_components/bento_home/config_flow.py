"""Setup wizard and options for Bento Home."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers import area_registry as ar, floor_registry as fr
from homeassistant.helpers.selector import (
    AreaSelector,
    AreaSelectorConfig,
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TimeSelector,
)

from .const import (
    APPLIANCES,
    CONF_ALL_OFF,
    CONF_ALL_OFF_NAME,
    CONF_HOME_PHONE,
    CONF_HOME_TABLET,
    CONF_CALENDARS,
    CONF_CAMERAS,
    CONF_DOORBELL,
    CONF_DOORBELL_CAMERA,
    CONF_BATTERY_CHARGE_POWER,
    CONF_BATTERY_POWER,
    CONF_BATTERY_SOC,
    CONF_CONSUMER_THRESHOLD,
    CONF_CONSUMERS,
    CONF_COVERS,
    CONF_DASHBOARDS,
    CONF_DOOR_OPENERS,
    CONF_ENERGY,
    CONF_EV_POWER,
    CONF_FINISH_DELAY,
    CONF_GRID_EXPORT_POWER,
    CONF_GRID_POWER,
    CONF_HEATING_SENSORS,
    CONF_HIDDEN_AREAS,
    CONF_HOME_POWER,
    CONF_KIOSK_USERS,
    CONF_MODULES,
    CONF_POWER,
    CONF_FEED_IN_ENTITY,
    CONF_FEED_IN_FIXED,
    CONF_NOTIFY_EVENTS,
    CONF_NOTIFY_TARGETS,
    CONF_PRICE_ENTITY,
    CONF_PRICE_FIXED,
    CONF_SOLAR_FORECAST,
    CONF_QUICK,
    CONF_THEME,
    CONF_WASTE_TIME,
    CONF_WINDOW_MINUTES,
    DEFAULT_WASTE_TIME,
    DEFAULT_WINDOW_MINUTES,
    NOTIFY_EVENTS,
    THEMES,
    CONF_ROOM_AREAS,
    CONF_ROOM_ORDER,
    ROOM_ORDERS,
    CONF_SOLAR_POWER,
    CONF_WASTE_CALENDAR,
    CONF_WEATHER,
    DASHBOARD_MODES,
    DEFAULT_CONSUMER_THRESHOLD,
    DEFAULT_FINISH_DELAY,
    DOMAIN,
    MOD_AGENDA,
    MOD_APPLIANCES,
    MOD_CAMERAS,
    MOD_CLIMATE,
    MOD_COVERS,
    MOD_ENERGY,
    MOD_LOCKS,
    MOD_QUICK,
    MOD_ROOMS,
    MOD_WASTE,
    MODE_PHONE,
    MODE_TABLET,
    MODULES,
    TITLE_KEYS,
    default_title,
    home_items,
)
from .detect import (
    async_detect_energy,
    detect_appliance,
    detect_covers,
    detect_doorbell,
    detect_heating_sensors,
    detect_room_areas,
    detect_waste_calendar,
    detect_weather,
)

STEP_GENERAL = "general"
STEP_ENERGY = "energy"
STEP_APPLIANCES = "appliances"
STEP_EXTRAS = "extras"
STEP_LAYOUT = "layout"
STEP_ROOMS = "rooms"
STEP_NAMES = "names"
STEP_NOTIFY = "notifications"
HOME_KEYS = {MODE_PHONE: CONF_HOME_PHONE, MODE_TABLET: CONF_HOME_TABLET}


def _power(multiple: bool = False) -> EntitySelector:
    return EntitySelector(
        EntitySelectorConfig(domain="sensor", device_class="power", multiple=multiple)
    )


def _energy() -> EntitySelector:
    return EntitySelector(EntitySelectorConfig(domain="sensor", device_class="energy"))


def _entities(domain: str | list[str], multiple: bool = True, **kwargs: Any) -> EntitySelector:
    return EntitySelector(EntitySelectorConfig(domain=domain, multiple=multiple, **kwargs))


def _multi_select(options: list[str], key: str) -> SelectSelector:
    return SelectSelector(
        SelectSelectorConfig(
            options=options,
            multiple=True,
            mode=SelectSelectorMode.LIST,
            translation_key=key,
        )
    )


def _general_schema() -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_DASHBOARDS): _multi_select(list(DASHBOARD_MODES), CONF_DASHBOARDS),
            vol.Required(CONF_MODULES): _multi_select(list(MODULES), CONF_MODULES),
            vol.Optional(CONF_WEATHER): _entities("weather", multiple=False),
            vol.Required(CONF_THEME, default="auto"): SelectSelector(
                SelectSelectorConfig(options=list(THEMES), mode=SelectSelectorMode.LIST, translation_key=CONF_THEME)
            ),
        }
    )


def _energy_schema() -> vol.Schema:
    return vol.Schema(
        {
            vol.Optional(CONF_GRID_POWER): _power(),
            vol.Optional(CONF_GRID_EXPORT_POWER): _power(),
            vol.Optional(CONF_SOLAR_POWER): _power(multiple=True),
            vol.Optional(CONF_BATTERY_POWER): _power(),
            vol.Optional(CONF_BATTERY_CHARGE_POWER): _power(),
            vol.Optional(CONF_BATTERY_SOC): _entities("sensor", multiple=False, device_class="battery"),
            vol.Optional(CONF_HOME_POWER): _power(),
            vol.Optional(CONF_EV_POWER): _power(),
            vol.Optional(CONF_CONSUMERS): _power(multiple=True),
            vol.Required(CONF_CONSUMER_THRESHOLD, default=DEFAULT_CONSUMER_THRESHOLD): NumberSelector(
                NumberSelectorConfig(min=1, max=2000, step=1, unit_of_measurement="W", mode=NumberSelectorMode.BOX)
            ),
            vol.Optional(CONF_SOLAR_FORECAST, default=False): BooleanSelector(),
            vol.Optional(CONF_PRICE_ENTITY): _entities(["sensor", "input_number", "number"], multiple=False),
            vol.Optional(CONF_PRICE_FIXED): NumberSelector(
                NumberSelectorConfig(min=0, max=5, step=0.001, unit_of_measurement="€/kWh", mode=NumberSelectorMode.BOX)
            ),
            vol.Optional(CONF_FEED_IN_ENTITY): _entities(["sensor", "input_number", "number"], multiple=False),
            vol.Optional(CONF_FEED_IN_FIXED): NumberSelector(
                NumberSelectorConfig(min=0, max=5, step=0.001, unit_of_measurement="€/kWh", mode=NumberSelectorMode.BOX)
            ),
        }
    )


def _appliance_schema() -> vol.Schema:
    fields: dict[Any, Any] = {}
    for kind in APPLIANCES:
        fields[vol.Required(kind)] = section(
            vol.Schema(
                {
                    vol.Optional(CONF_POWER): _power(),
                    vol.Optional(CONF_ENERGY): _energy(),
                    vol.Required(CONF_FINISH_DELAY, default=DEFAULT_FINISH_DELAY[kind]): NumberSelector(
                        NumberSelectorConfig(min=1, max=60, step=1, unit_of_measurement="min", mode=NumberSelectorMode.BOX)
                    ),
                }
            ),
            {"collapsed": False},
        )
    return vol.Schema(fields)


def _extras_schema(modules: list[str], dashboards: list[str], users: list[SelectOptionDict]) -> vol.Schema:
    fields: dict[Any, Any] = {}
    if MOD_WASTE in modules:
        fields[vol.Optional(CONF_WASTE_CALENDAR)] = _entities("calendar", multiple=False)
    if MOD_COVERS in modules:
        fields[vol.Optional(CONF_COVERS)] = _entities("cover")
    if MOD_LOCKS in modules:
        fields[vol.Optional(CONF_DOOR_OPENERS)] = _entities(["switch", "button", "input_button", "script"])
    if MOD_QUICK in modules:
        fields[vol.Optional(CONF_QUICK)] = _entities(
            ["switch", "light", "input_boolean", "fan", "script", "scene", "media_player"]
        )
        fields[vol.Optional(CONF_ALL_OFF_NAME)] = TextSelector()
        fields[vol.Optional(CONF_ALL_OFF)] = _entities(
            ["light", "switch", "media_player", "fan", "remote", "climate", "cover", "input_boolean"]
        )
    if MOD_CLIMATE in modules:
        fields[vol.Optional(CONF_HEATING_SENSORS)] = _entities("sensor")
    if MOD_CAMERAS in modules:
        fields[vol.Optional(CONF_CAMERAS)] = _entities("camera")
        fields[vol.Optional(CONF_DOORBELL)] = _entities(["binary_sensor", "event"], multiple=False)
        fields[vol.Optional(CONF_DOORBELL_CAMERA)] = _entities("camera", multiple=False)
    if MOD_AGENDA in modules:
        fields[vol.Optional(CONF_CALENDARS)] = _entities("calendar")
    if MODE_TABLET in dashboards and users:
        fields[vol.Optional(CONF_KIOSK_USERS)] = SelectSelector(
            SelectSelectorConfig(options=users, multiple=True, mode=SelectSelectorMode.DROPDOWN)
        )
    return vol.Schema(fields)


def _notify_targets(hass: HomeAssistant) -> list[SelectOptionDict]:
    """Phones and other notify services, without the generic group ones."""
    services = sorted(hass.services.async_services().get("notify", {}))
    skip = {"notify", "persistent_notification", "send_message"}
    return [SelectOptionDict(value=name, label=name.replace("mobile_app_", "").replace("_", " ")) for name in services if name not in skip]


def _notify_schema(hass: HomeAssistant) -> vol.Schema:
    targets = _notify_targets(hass)
    fields: dict[Any, Any] = {}
    if targets:
        fields[vol.Optional(CONF_NOTIFY_TARGETS)] = SelectSelector(
            SelectSelectorConfig(options=targets, multiple=True, mode=SelectSelectorMode.LIST)
        )
    fields[vol.Optional(CONF_NOTIFY_EVENTS)] = _multi_select(list(NOTIFY_EVENTS), CONF_NOTIFY_EVENTS)
    fields[vol.Optional(CONF_WASTE_TIME, default=DEFAULT_WASTE_TIME)] = TimeSelector()
    fields[vol.Optional(CONF_WINDOW_MINUTES, default=DEFAULT_WINDOW_MINUTES)] = NumberSelector(
        NumberSelectorConfig(min=1, max=180, step=1, unit_of_measurement="min", mode=NumberSelectorMode.BOX)
    )
    return vol.Schema(fields)


def _ha_order(hass: HomeAssistant, rooms: list[str]) -> list[str]:
    """Rooms as Home Assistant orders them: by floor, then as arranged under Areas."""
    floors = [floor.floor_id for floor in fr.async_get(hass).async_list_floors()]
    position = {
        area.id: (floors.index(area.floor_id) if area.floor_id in floors else len(floors), index)
        for index, area in enumerate(ar.async_get(hass).async_list_areas())
    }
    return sorted(rooms, key=lambda room: position.get(room, (len(floors) + 1, 0)))


def _room_choice(hass: HomeAssistant, user_input: dict[str, Any]) -> dict[str, Any]:
    """The chosen rooms; without a dragged order they keep following Home Assistant."""
    rooms = user_input.get(CONF_ROOM_AREAS, [])
    order = user_input.get(CONF_ROOM_ORDER) or ("ha" if rooms == _ha_order(hass, rooms) else "list")
    return {CONF_ROOM_AREAS: rooms, CONF_ROOM_ORDER: order}


def _rooms_schema() -> vol.Schema:
    try:
        # Rows with a drag handle, Home Assistant 2026.4 and newer.
        return vol.Schema({vol.Optional(CONF_ROOM_AREAS): AreaSelector(AreaSelectorConfig(multiple=True, reorder=True))})
    except vol.Invalid:
        pass
    return vol.Schema(
        {
            vol.Optional(CONF_ROOM_AREAS): AreaSelector(AreaSelectorConfig(multiple=True)),
            vol.Required(CONF_ROOM_ORDER, default="ha"): SelectSelector(
                SelectSelectorConfig(options=list(ROOM_ORDERS), mode=SelectSelectorMode.LIST, translation_key=CONF_ROOM_ORDER)
            ),
        }
    )


def _names_schema(dashboards: list[str]) -> vol.Schema:
    return vol.Schema(
        {vol.Required(TITLE_KEYS[mode]): TextSelector() for mode in DASHBOARD_MODES if mode in dashboards}
    )


def _names_defaults(hass: HomeAssistant, options: dict[str, Any]) -> dict[str, Any]:
    return {key: options.get(key) or default_title(hass.config.language, mode) for mode, key in TITLE_KEYS.items()}


def _layout_schema(modules: list[str], dashboards: list[str]) -> vol.Schema:
    fields: dict[Any, Any] = {}
    for mode in DASHBOARD_MODES:
        if mode in dashboards:
            fields[vol.Optional(HOME_KEYS[mode])] = _multi_select(home_items(modules, mode), "home_items")
    return vol.Schema(fields)


def _layout_defaults(options: dict[str, Any]) -> dict[str, Any]:
    """Everything that fits is shown until the user picks less."""
    modules = options.get(CONF_MODULES, [])
    return {
        key: options.get(key, home_items(modules, mode)) for mode, key in HOME_KEYS.items()
    }


async def _async_users(hass: HomeAssistant) -> list[SelectOptionDict]:
    users = await hass.auth.async_get_users()
    return [
        SelectOptionDict(value=user.id, label=user.name or user.id)
        for user in users
        if not user.system_generated and user.is_active
    ]


async def async_suggestions(hass: HomeAssistant) -> dict[str, Any]:
    """Collect detected values for every form."""
    values: dict[str, Any] = {
        CONF_DASHBOARDS: list(DASHBOARD_MODES),
        CONF_MODULES: list(MODULES),
        CONF_CONSUMER_THRESHOLD: DEFAULT_CONSUMER_THRESHOLD,
        CONF_ROOM_AREAS: _ha_order(hass, detect_room_areas(hass)),
        CONF_THEME: "auto",
        CONF_NOTIFY_EVENTS: list(NOTIFY_EVENTS),
    }
    if weather := detect_weather(hass):
        values[CONF_WEATHER] = weather
    values.update(await async_detect_energy(hass))
    for kind in APPLIANCES:
        values[kind] = {CONF_FINISH_DELAY: DEFAULT_FINISH_DELAY[kind], **detect_appliance(hass, kind)}
    if calendar := detect_waste_calendar(hass):
        values[CONF_WASTE_CALENDAR] = calendar
    if covers := detect_covers(hass):
        values[CONF_COVERS] = covers
    if heating := detect_heating_sensors(hass):
        values[CONF_HEATING_SENSORS] = heating
    doorbell = detect_doorbell(hass)
    values.update(doorbell)
    return values


def _clean(user_input: dict[str, Any]) -> dict[str, Any]:
    """Drop empty values so cleared fields really disappear."""
    cleaned: dict[str, Any] = {}
    for key, value in user_input.items():
        if isinstance(value, dict):
            value = _clean(value)
        if value in (None, "", [], {}):
            continue
        cleaned[key] = value
    return cleaned


def _validate_general(user_input: dict[str, Any]) -> dict[str, str]:
    if not user_input.get(CONF_DASHBOARDS):
        return {CONF_DASHBOARDS: "no_dashboard"}
    return {}


class BentoHomeConfigFlow(ConfigFlow, domain=DOMAIN):
    """Setup wizard: dashboards, energy, appliances, extras."""

    VERSION = 1
    MINOR_VERSION = 2

    def __init__(self) -> None:
        """Start with empty answers."""
        self._options: dict[str, Any] = {}
        self._suggested: dict[str, Any] = {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> BentoHomeOptionsFlow:
        """Options are edited step by step from a menu."""
        return BentoHomeOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Choose dashboards and modules."""
        errors: dict[str, str] = {}
        if not self._suggested:
            self._suggested = await async_suggestions(self.hass)
        if user_input is not None:
            errors = _validate_general(user_input)
            if not errors:
                self._options.update(_clean(user_input))
                return await self._async_next(STEP_GENERAL)
        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(
                _general_schema(), user_input or self._suggested
            ),
            errors=errors,
        )

    async def async_step_rooms(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Which rooms appear."""
        if user_input is not None:
            self._options.update(_room_choice(self.hass, user_input))
            return await self._async_next(STEP_ROOMS)
        return self.async_show_form(
            step_id=STEP_ROOMS,
            data_schema=self.add_suggested_values_to_schema(_rooms_schema(), self._suggested),
        )

    async def async_step_energy(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Power sensors for the energy flow and the big consumers."""
        if user_input is not None:
            self._options.update(_clean(user_input))
            return await self._async_next(STEP_ENERGY)
        return self.async_show_form(
            step_id=STEP_ENERGY,
            data_schema=self.add_suggested_values_to_schema(_energy_schema(), self._suggested),
        )

    async def async_step_appliances(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Washer, dryer and dish washer."""
        if user_input is not None:
            self._options.update(_clean(user_input))
            return await self._async_next(STEP_APPLIANCES)
        return self.async_show_form(
            step_id=STEP_APPLIANCES,
            data_schema=self.add_suggested_values_to_schema(_appliance_schema(), self._suggested),
        )

    async def async_step_extras(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Everything else that depends on the chosen modules."""
        schema = _extras_schema(
            self._options.get(CONF_MODULES, []),
            self._options.get(CONF_DASHBOARDS, []),
            await _async_users(self.hass),
        )
        if user_input is not None or not schema.schema:
            self._options.update(_clean(user_input or {}))
            return await self.async_step_notifications()
        return self.async_show_form(
            step_id=STEP_EXTRAS,
            data_schema=self.add_suggested_values_to_schema(schema, self._suggested),
        )

    async def async_step_notifications(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Which phones get which messages."""
        if user_input is not None:
            self._options.update(_clean(user_input))
            return await self.async_step_layout()
        return self.async_show_form(
            step_id=STEP_NOTIFY,
            data_schema=self.add_suggested_values_to_schema(_notify_schema(self.hass), self._suggested),
        )

    async def async_step_layout(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """What appears on each start page."""
        schema = _layout_schema(self._options.get(CONF_MODULES, []), self._options.get(CONF_DASHBOARDS, []))
        if user_input is not None:
            for key in HOME_KEYS.values():
                if key in schema.schema:
                    self._options[key] = user_input.get(key, [])
            return await self.async_step_names()
        return self.async_show_form(
            step_id=STEP_LAYOUT,
            data_schema=self.add_suggested_values_to_schema(schema, _layout_defaults(self._options)),
        )

    async def async_step_names(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Last step: what the dashboards are called."""
        schema = _names_schema(self._options.get(CONF_DASHBOARDS, []))
        if user_input is not None:
            self._options.update({k: v.strip() for k, v in user_input.items() if isinstance(v, str) and v.strip()})
            return self.async_create_entry(title="Bento Home Dashboard", data={}, options=self._options)
        return self.async_show_form(
            step_id=STEP_NAMES,
            data_schema=self.add_suggested_values_to_schema(schema, _names_defaults(self.hass, self._options)),
        )

    async def _async_next(self, current: str) -> ConfigFlowResult:
        modules = self._options.get(CONF_MODULES, [])
        order = [STEP_GENERAL, STEP_ROOMS, STEP_ENERGY, STEP_APPLIANCES, STEP_EXTRAS]
        for step in order[order.index(current) + 1 :]:
            if step == STEP_ROOMS and MOD_ROOMS not in modules:
                continue
            if step == STEP_ENERGY and MOD_ENERGY not in modules:
                continue
            if step == STEP_APPLIANCES and MOD_APPLIANCES not in modules:
                continue
            return await getattr(self, f"async_step_{step}")()
        return await self.async_step_extras()


class BentoHomeOptionsFlow(OptionsFlow):
    """Change any part of the setup later."""

    def __init__(self) -> None:
        """Values are loaded when the menu opens."""
        self._values: dict[str, Any] = {}

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Show the menu of setting groups."""
        suggested = await async_suggestions(self.hass)
        current = dict(self.config_entry.options)
        # Fields never saved before fall back to what was detected.
        self._values = {**suggested, **current}
        # Appliance sections merge field by field, so a detected sensor still shows.
        for kind in APPLIANCES:
            if isinstance(suggested.get(kind), dict) and isinstance(current.get(kind), dict):
                self._values[kind] = {**suggested[kind], **current[kind]}
        modules = current.get(CONF_MODULES, [])
        menu = [STEP_GENERAL]
        if MOD_ROOMS in modules:
            menu.append(STEP_ROOMS)
        if MOD_ENERGY in modules:
            menu.append(STEP_ENERGY)
        if MOD_APPLIANCES in modules:
            menu.append(STEP_APPLIANCES)
        menu.append(STEP_EXTRAS)
        menu.append(STEP_NOTIFY)
        menu.append(STEP_LAYOUT)
        menu.append(STEP_NAMES)
        return self.async_show_menu(step_id="init", menu_options=menu)

    def _save(self, user_input: dict[str, Any], keys: list[str]) -> ConfigFlowResult:
        options = dict(self.config_entry.options)
        for key in keys:
            options.pop(key, None)
        options.update(_clean(user_input))
        return self.async_create_entry(data=options)

    async def async_step_general(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Dashboards, modules, weather."""
        errors: dict[str, str] = {}
        schema = _general_schema()
        if user_input is not None:
            errors = _validate_general(user_input)
            if not errors:
                # Newly enabled modules also appear on the start pages.
                old = self.config_entry.options
                added = set(user_input.get(CONF_MODULES, [])) - set(old.get(CONF_MODULES, []))
                extra = dict(user_input)
                for mode, key in HOME_KEYS.items():
                    if key in old:
                        new_items = [
                            i for i in home_items(list(added), mode) if i not in old[key]
                        ]
                        extra[key] = [*old[key], *new_items]
                return self._save(extra, [str(k) for k in schema.schema])
        return self.async_show_form(
            step_id=STEP_GENERAL,
            data_schema=self.add_suggested_values_to_schema(schema, user_input or self._values),
            errors=errors,
        )

    async def async_step_energy(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Power sensors and big consumers."""
        schema = _energy_schema()
        if user_input is not None:
            return self._save(user_input, [str(k) for k in schema.schema])
        return self.async_show_form(
            step_id=STEP_ENERGY,
            data_schema=self.add_suggested_values_to_schema(schema, self._values),
        )

    async def async_step_appliances(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Washer, dryer, dish washer."""
        schema = _appliance_schema()
        if user_input is not None:
            return self._save(user_input, list(APPLIANCES))
        return self.async_show_form(
            step_id=STEP_APPLIANCES,
            data_schema=self.add_suggested_values_to_schema(schema, self._values),
        )

    async def async_step_rooms(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Which rooms appear."""
        if user_input is not None:
            new = dict(self.config_entry.options)
            new.update(_room_choice(self.hass, user_input))
            new.pop(CONF_HIDDEN_AREAS, None)
            return self.async_create_entry(data=new)
        values = dict(self._values)
        if CONF_ROOM_AREAS not in self.config_entry.options and self.config_entry.options.get(CONF_HIDDEN_AREAS):
            hidden = set(self.config_entry.options[CONF_HIDDEN_AREAS])
            values[CONF_ROOM_AREAS] = [a for a in values.get(CONF_ROOM_AREAS, []) if a not in hidden]
        if values.get(CONF_ROOM_ORDER, "ha") != "list":
            # Show the order the dashboard uses, so an untouched list stays "like Home Assistant".
            values[CONF_ROOM_AREAS] = _ha_order(self.hass, values.get(CONF_ROOM_AREAS, []))
        return self.async_show_form(
            step_id=STEP_ROOMS,
            data_schema=self.add_suggested_values_to_schema(_rooms_schema(), values),
        )

    async def async_step_notifications(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Which phones get which messages."""
        schema = _notify_schema(self.hass)
        if user_input is not None:
            return self._save(user_input, [str(k) for k in schema.schema])
        return self.async_show_form(
            step_id=STEP_NOTIFY,
            data_schema=self.add_suggested_values_to_schema(schema, self._values),
        )

    async def async_step_names(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """What the dashboards are called."""
        options = self.config_entry.options
        schema = _names_schema(options.get(CONF_DASHBOARDS, []))
        if user_input is not None:
            new = dict(options)
            new.update({k: v.strip() for k, v in user_input.items() if isinstance(v, str) and v.strip()})
            return self.async_create_entry(data=new)
        return self.async_show_form(
            step_id=STEP_NAMES,
            data_schema=self.add_suggested_values_to_schema(schema, _names_defaults(self.hass, dict(options))),
        )

    async def async_step_layout(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """What appears on each start page."""
        options = self.config_entry.options
        schema = _layout_schema(options.get(CONF_MODULES, []), options.get(CONF_DASHBOARDS, []))
        if user_input is not None:
            new = dict(options)
            for key in HOME_KEYS.values():
                if key in schema.schema:
                    new[key] = user_input.get(key, [])
            return self.async_create_entry(data=new)
        return self.async_show_form(
            step_id=STEP_LAYOUT,
            data_schema=self.add_suggested_values_to_schema(schema, _layout_defaults(dict(options))),
        )

    async def async_step_extras(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Module-specific choices."""
        options = self.config_entry.options
        schema = _extras_schema(
            options.get(CONF_MODULES, []),
            options.get(CONF_DASHBOARDS, []),
            await _async_users(self.hass),
        )
        if user_input is not None:
            return self._save(user_input, [str(k) for k in schema.schema])
        return self.async_show_form(
            step_id=STEP_EXTRAS,
            data_schema=self.add_suggested_values_to_schema(schema, self._values),
        )

