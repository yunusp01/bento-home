"""Constants for Bento Home."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "bento_home"

URL_BASE: Final = "/bento_home_static"
JS_FILE: Final = "bento-home.js"

# Menu entry that creates the dashboards when it is opened
SETUP_PATH: Final = "bento-home"
SETUP_ELEMENT: Final = "bento-home-setup"

STORAGE_KEY: Final = "bento_home.dashboards"
STORAGE_VERSION: Final = 1

# Dashboard modes
MODE_PHONE: Final = "phone"
MODE_TABLET: Final = "tablet"
DASHBOARD_MODES: Final = (MODE_PHONE, MODE_TABLET)
DASHBOARD_URLS: Final = {MODE_PHONE: "bento-phone", MODE_TABLET: "bento-tablet"}

# Modules
MOD_ROOMS: Final = "rooms"
MOD_ENERGY: Final = "energy"
MOD_CLIMATE: Final = "climate"
MOD_WASTE: Final = "waste"
MOD_APPLIANCES: Final = "appliances"
MOD_COVERS: Final = "covers"
MOD_LOCKS: Final = "locks"
MOD_QUICK: Final = "quick"
MOD_SEARCH: Final = "search"
MOD_SECURITY: Final = "security"
MOD_CAMERAS: Final = "cameras"
MOD_MEDIA: Final = "media"
MOD_PERSONS: Final = "persons"
MOD_MAINTENANCE: Final = "maintenance"
MOD_ROBOTS: Final = "robots"
MOD_AGENDA: Final = "agenda"
MODULES: Final = (
    MOD_ROOMS,
    MOD_ENERGY,
    MOD_CLIMATE,
    MOD_WASTE,
    MOD_APPLIANCES,
    MOD_COVERS,
    MOD_LOCKS,
    MOD_QUICK,
    MOD_SEARCH,
    MOD_SECURITY,
    MOD_CAMERAS,
    MOD_MEDIA,
    MOD_PERSONS,
    MOD_MAINTENANCE,
    MOD_ROBOTS,
    MOD_AGENDA,
)

# Option keys
CONF_DASHBOARDS: Final = "dashboards"
CONF_MODULES: Final = "modules"
CONF_WEATHER: Final = "weather"

CONF_GRID_POWER: Final = "grid_power"
CONF_GRID_EXPORT_POWER: Final = "grid_export_power"
CONF_SOLAR_POWER: Final = "solar_power"
CONF_BATTERY_POWER: Final = "battery_power"
CONF_BATTERY_CHARGE_POWER: Final = "battery_charge_power"
CONF_BATTERY_SOC: Final = "battery_soc"
CONF_HOME_POWER: Final = "home_power"
CONF_EV_POWER: Final = "ev_power"
CONF_CONSUMERS: Final = "consumers"
CONF_CONSUMER_THRESHOLD: Final = "consumer_threshold"

CONF_POWER: Final = "power"
CONF_ENERGY: Final = "energy"
CONF_FINISH_DELAY: Final = "finish_delay"

APPLIANCE_WASHER: Final = "washer"
APPLIANCE_DRYER: Final = "dryer"
APPLIANCE_DISHWASHER: Final = "dishwasher"
APPLIANCES: Final = (APPLIANCE_WASHER, APPLIANCE_DRYER, APPLIANCE_DISHWASHER)

# Minutes below the stop threshold before a programme counts as finished.
# Dishwashers dry with almost no power for a long time, so they wait longer.
DEFAULT_FINISH_DELAY: Final = {
    APPLIANCE_WASHER: 3,
    APPLIANCE_DRYER: 2,
    APPLIANCE_DISHWASHER: 15,
}
APPLIANCE_ICONS: Final = {
    APPLIANCE_WASHER: "mdi:washing-machine",
    APPLIANCE_DRYER: "mdi:tumble-dryer",
    APPLIANCE_DISHWASHER: "mdi:dishwasher",
}
START_THRESHOLD_W: Final = 8.0
STOP_THRESHOLD_W: Final = 4.0
START_CONFIRM_S: Final = 20
FINISHED_RESET_H: Final = 3

STATUS_OFF: Final = "off"
STATUS_RUNNING: Final = "running"
STATUS_FINISHED: Final = "finished"
STATUS_OPTIONS: Final = [STATUS_OFF, STATUS_RUNNING, STATUS_FINISHED]

EVENT_APPLIANCE_FINISHED: Final = "bento_home_appliance_finished"
EVENT_UPDATED: Final = "bento_home_updated"
EVENT_REMOVED: Final = f"{DOMAIN}_removed"

CONF_WASTE_CALENDAR: Final = "waste_calendar"
CONF_COVERS: Final = "covers"
CONF_ALL_OFF: Final = "all_off"
CONF_QUICK: Final = "quick"
CONF_DOOR_OPENERS: Final = "door_openers"
CONF_HEATING_SENSORS: Final = "heating_sensors"
CONF_HIDDEN_AREAS: Final = "hidden_areas"
CONF_KIOSK_USERS: Final = "kiosk_users"
CONF_CAMERAS: Final = "cameras"
CONF_DOORBELL: Final = "doorbell"
CONF_DOORBELL_CAMERA: Final = "doorbell_camera"
CONF_CALENDARS: Final = "calendars"

DEFAULT_CONSUMER_THRESHOLD: Final = 20

CONF_ALL_OFF_NAME: Final = "all_off_name"
CONF_HOME_PHONE: Final = "home_phone"
CONF_HOME_TABLET: Final = "home_tablet"

# What can appear on a start page, and which module each item needs.
HOME_ITEMS: Final = {
    "persons": (MOD_PERSONS,),
    "hints": MODULES,
    "search": (MOD_SEARCH,),
    "agenda": (MOD_AGENDA,),
    "waste": (MOD_WASTE,),
    "garages": (MOD_COVERS,),
    "rooms": (MOD_ROOMS,),
    "media": (MOD_MEDIA,),
    "devices": (MOD_APPLIANCES, MOD_ROBOTS),
    "energy": (MOD_ENERGY,),
    "sc_security": (MOD_SECURITY,),
    "sc_cameras": (MOD_CAMERAS,),
    "sc_maintenance": (MOD_MAINTENANCE,),
    "sc_heating": (MOD_CLIMATE,),
    "sc_covers": (MOD_COVERS,),
    "sc_all_off": (MOD_QUICK,),
    "sc_doors": (MOD_LOCKS,),
    "sc_quick": (MOD_QUICK,),
}
# The tablet start page has no room for a search field.
PHONE_ONLY_ITEMS: Final = ("search",)


def home_items(modules: list[str], mode: str) -> list[str]:
    """Start page items that fit the enabled modules."""
    return [
        item
        for item, needs in HOME_ITEMS.items()
        if any(m in modules for m in needs) and not (mode == MODE_TABLET and item in PHONE_ONLY_ITEMS)
    ]

CONF_ROOM_AREAS: Final = "room_areas"
CONF_ROOM_ORDER: Final = "room_order"
ROOM_ORDERS: Final = ("ha", "list")
CONF_TITLE_PHONE: Final = "title_phone"
CONF_TITLE_TABLET: Final = "title_tablet"
TITLE_KEYS: Final = {MODE_PHONE: CONF_TITLE_PHONE, MODE_TABLET: CONF_TITLE_TABLET}
DEFAULT_TITLES: Final = {
    "de": {MODE_PHONE: "Bento Home Handy", MODE_TABLET: "Bento Home Tablet"},
    "en": {MODE_PHONE: "Bento Home Phone", MODE_TABLET: "Bento Home Tablet"},
}


def default_title(language: str | None, mode: str) -> str:
    """Dashboard name in the user's language."""
    return DEFAULT_TITLES["de" if (language or "").startswith("de") else "en"][mode]

CONF_THEME: Final = "theme"
THEMES: Final = ("auto", "dark", "light")

CONF_SOLAR_FORECAST: Final = "solar_forecast"
CONF_PRICE_ENTITY: Final = "price_entity"
CONF_PRICE_FIXED: Final = "price_fixed"
CONF_FEED_IN_ENTITY: Final = "feed_in_entity"
CONF_FEED_IN_FIXED: Final = "feed_in_fixed"

CONF_NOTIFY_TARGETS: Final = "notify_targets"
CONF_NOTIFY_EVENTS: Final = "notify_events"
CONF_WASTE_TIME: Final = "waste_time"
CONF_WINDOW_MINUTES: Final = "window_minutes"
NOTIFY_EVENTS: Final = ("appliance", "waste", "window_heating", "alarm", "battery")
DEFAULT_WASTE_TIME: Final = "18:00:00"
DEFAULT_WINDOW_MINUTES: Final = 15

SAFETY_CLASSES: Final = ("smoke", "carbon_monoxide", "gas", "moisture", "safety", "heat")
OPENING_CLASSES: Final = ("window", "door", "opening")
