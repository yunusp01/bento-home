"""Bento Home: ready-made phone and tablet dashboards that set themselves up."""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import panel_custom, websocket_api
from homeassistant.components.frontend import (
    add_extra_js_url,
    async_remove_panel,
    remove_extra_js_url,
)
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import CoreState, HomeAssistant, callback
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .notifier import Notifier
from .repairs_check import async_check_entities
from .dashboards import async_register_resource, async_remove_resource
from .const import (
    APPLIANCES,
    CONF_DASHBOARDS,
    CONF_ENERGY,
    CONF_HOME_PHONE,
    CONF_HOME_TABLET,
    CONF_POWER,
    DASHBOARD_MODES,
    DASHBOARD_URLS,
    DOMAIN,
    EVENT_REMOVED,
    EVENT_UPDATED,
    JS_FILE,
    STORAGE_KEY,
    STORAGE_VERSION,
    TITLE_KEYS,
    SETUP_ELEMENT,
    SETUP_PATH,
    URL_BASE,
    default_title,
)

PLATFORMS: list[Platform] = [Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type BentoConfigEntry = ConfigEntry[BentoData]


@dataclass
class BentoData:
    """Runtime data of the single config entry."""

    store: Store[dict[str, Any]]
    created: set[str] = field(default_factory=set)
    wanted: set[str] = field(default_factory=set)
    # The name Bento last gave each dashboard; a different name means the user renamed it.
    titles: dict[str, str] = field(default_factory=dict)
    js_url: str = ""
    setup_panel: bool = False
    notifier: Notifier | None = None

    async def async_save(self) -> None:
        await self.store.async_save({"created": sorted(self.created), "titles": self.titles})


def _title(hass: HomeAssistant, options: Any, mode: str) -> str:
    return options.get(TITLE_KEYS[mode]) or default_title(hass.config.language, mode)


async def _async_update_setup_panel(hass: HomeAssistant, data: BentoData) -> None:
    """Show "Bento Home" in the menu while a chosen dashboard is still missing.

    The menu entry appears at once in every open browser and app, without a reload.
    Opening it creates the dashboards, after which the entry goes away again.
    """
    pending = bool(data.wanted - data.created)
    if pending and not data.setup_panel:
        data.setup_panel = True
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=SETUP_PATH,
            webcomponent_name=SETUP_ELEMENT,
            module_url=data.js_url,
            sidebar_title="Bento Home",
            sidebar_icon="mdi:view-dashboard",
            require_admin=True,
        )
    elif not pending and data.setup_panel:
        data.setup_panel = False
        async_remove_panel(hass, SETUP_PATH)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the frontend file and register the websocket commands once."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(URL_BASE, str(Path(__file__).parent / "frontend"), cache_headers=False)]
    )
    websocket_api.async_register_command(hass, ws_config)
    websocket_api.async_register_command(hass, ws_dashboard_status)
    websocket_api.async_register_command(hass, ws_dashboard_mark)
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """0.5: keep the dark look and add the new hints strip to hand-picked start pages."""
    if entry.version > 1:
        return False
    if entry.minor_version < 2:
        options = dict(entry.options)
        # Existing dashboards keep their dark look; new installations start on "automatic".
        options.setdefault("theme", "dark")
        for key in (CONF_HOME_PHONE, CONF_HOME_TABLET):
            if isinstance(options.get(key), list) and "hints" not in options[key]:
                options[key] = ["hints", *options[key]]
        hass.config_entries.async_update_entry(entry, options=options, minor_version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: BentoConfigEntry) -> bool:
    """Load the dashboards' code into every browser and set up the sensors."""
    integration = await async_get_integration(hass, DOMAIN)
    store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    stored = await store.async_load() or {}
    data = BentoData(
        store=store,
        created=set(stored.get("created", [])),
        wanted=set(entry.options.get(CONF_DASHBOARDS, [])),
        titles=dict(stored.get("titles", {})),
        js_url=f"{URL_BASE}/{JS_FILE}?v={integration.version}",
    )
    if "titles" not in stored and data.created:
        # Up to 0.5.1 the server set these names on every start.
        data.titles = {mode: _title(hass, entry.options, mode) for mode in data.created}
        await data.async_save()
    entry.runtime_data = data
    add_extra_js_url(hass, data.js_url)
    await async_register_resource(hass, URL_BASE, data.js_url)
    await _async_update_setup_panel(hass, data)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))

    data.notifier = Notifier(hass, dict(entry.options))
    data.notifier.async_start()
    entry.async_on_unload(data.notifier.async_stop)

    @callback
    def _check(_now: Any = None) -> None:
        async_check_entities(hass, dict(entry.options))

    @callback
    def _check_later(_hass: HomeAssistant) -> None:
        # Give slow integrations a moment after start before calling their entities missing.
        entry.async_on_unload(async_call_later(hass, 120, _check))

    if hass.state is CoreState.running:
        _check()
    else:
        entry.async_on_unload(async_at_started(hass, _check_later))
    return True


async def _async_options_updated(hass: HomeAssistant, entry: BentoConfigEntry) -> None:
    """A dashboard switched on again may be created again."""
    data = entry.runtime_data
    wanted = set(entry.options.get(CONF_DASHBOARDS, []))
    newly = wanted - data.wanted
    if newly & data.created:
        data.created -= newly
        await data.async_save()
    data.wanted = wanted
    await hass.config_entries.async_reload(entry.entry_id)
    # Open admin browsers offer to apply the change and to reload.
    hass.bus.async_fire(EVENT_UPDATED)


async def async_unload_entry(hass: HomeAssistant, entry: BentoConfigEntry) -> bool:
    """Stop loading the frontend code and remove the sensors."""
    remove_extra_js_url(hass, entry.runtime_data.js_url)
    if entry.runtime_data.setup_panel:
        entry.runtime_data.setup_panel = False
        async_remove_panel(hass, SETUP_PATH)
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: BentoConfigEntry) -> None:
    """Clean up; open admin browsers then offer to delete Bento's dashboards."""
    hass.bus.async_fire(EVENT_REMOVED)
    await async_remove_resource(hass, URL_BASE)
    await Store(hass, STORAGE_VERSION, STORAGE_KEY).async_remove()
    from homeassistant.helpers import issue_registry as ir

    from .repairs_check import ISSUE_MISSING

    ir.async_delete_issue(hass, DOMAIN, ISSUE_MISSING)


@callback
def _entry(hass: HomeAssistant) -> BentoConfigEntry | None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0] if entries else None


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/config"})
@websocket_api.async_response
async def ws_config(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Everything the dashboards need to build themselves."""
    entry = _entry(hass)
    if entry is None:
        connection.send_error(msg["id"], "not_loaded", "Bento Home is not set up")
        return
    integration = await async_get_integration(hass, DOMAIN)
    ent_reg = er.async_get(hass)
    appliances = []
    for kind in APPLIANCES:
        conf = entry.options.get(kind)
        if not isinstance(conf, dict) or not conf.get(CONF_POWER):
            continue
        appliances.append(
            {
                "kind": kind,
                "power": conf[CONF_POWER],
                "energy": conf.get(CONF_ENERGY),
                "status": ent_reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{kind}"),
            }
        )
    connection.send_result(
        msg["id"],
        {
            "version": integration.version,
            "options": dict(entry.options),
            "appliances": appliances,
            "urls": DASHBOARD_URLS,
        },
    )


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/dashboards/status"})
@websocket_api.require_admin
@callback
def ws_dashboard_status(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Which dashboards should exist and which were created before."""
    entry = _entry(hass)
    if entry is None:
        connection.send_result(msg["id"], {"loaded": False, "urls": DASHBOARD_URLS})
        return
    connection.send_result(
        msg["id"],
        {
            "loaded": True,
            "titles": {mode: _title(hass, entry.options, mode) for mode in DASHBOARD_MODES},
            "applied": entry.runtime_data.titles,
            "wanted": sorted(entry.runtime_data.wanted),
            "created": sorted(entry.runtime_data.created),
            "urls": DASHBOARD_URLS,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/dashboards/mark",
        vol.Required("mode"): vol.In(DASHBOARD_MODES),
        vol.Required("created"): bool,
        vol.Optional("title"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_dashboard_mark(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remember that the browser created or removed a dashboard."""
    entry = _entry(hass)
    if entry is None:
        connection.send_error(msg["id"], "not_loaded", "Bento Home is not set up")
        return
    data = entry.runtime_data
    if msg["created"]:
        data.created.add(msg["mode"])
        if "title" in msg:
            data.titles[msg["mode"]] = msg["title"]
    else:
        data.created.discard(msg["mode"])
        data.titles.pop(msg["mode"], None)
    await data.async_save()
    await _async_update_setup_panel(hass, data)
    connection.send_result(msg["id"])
