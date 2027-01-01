"""Setup wizard, status sensor and websocket API."""

from datetime import timedelta

from freezegun.api import FrozenDateTimeFactory
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.setup import async_setup_component

from custom_components.bento_home.const import DOMAIN

POWER_ATTRS = {"device_class": "power", "unit_of_measurement": "W", "friendly_name": "Waschmaschine Leistung"}


async def test_full_wizard(hass: HomeAssistant) -> None:
    """All steps appear and detected values are prefilled."""
    hass.states.async_set("sensor.waschmaschine_power", "0", POWER_ATTRS)
    hass.states.async_set("weather.home", "sunny")
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"dashboards": [], "modules": ["energy"]}
    )
    assert result["errors"] == {"dashboards": "no_dashboard"}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {"dashboards": ["phone"], "modules": ["rooms", "energy", "appliances", "waste"], "weather": "weather.home"},
    )
    assert result["step_id"] == "rooms"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"room_areas": []})
    assert result["step_id"] == "energy"
    # No forecast in the energy settings, so the forecast switch is offered but off.
    forecast = next(k for k in result["data_schema"].schema if str(k) == "solar_forecast")
    assert forecast.description["suggested_value"] is False
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"consumer_threshold": 25})
    assert result["step_id"] == "appliances"
    # The washer power sensor was detected by its name.
    schema = result["data_schema"].schema
    washer = next(v for k, v in schema.items() if str(k) == "washer")
    power_key = next(k for k in washer.schema.schema if str(k) == "power")
    assert power_key.description["suggested_value"] == "sensor.waschmaschine_power"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {"washer": {"power": "sensor.waschmaschine_power", "finish_delay": 3},
         "dryer": {"finish_delay": 2}, "dishwasher": {"finish_delay": 15}},
    )
    assert result["step_id"] == "extras"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["step_id"] == "notifications"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["step_id"] == "layout"
    keys = {str(k) for k in result["data_schema"].schema}
    assert keys == {"home_phone"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"home_phone": ["rooms", "energy"]})
    assert result["step_id"] == "names"
    assert {str(k) for k in result["data_schema"].schema} == {"title_phone"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"title_phone": " Zuhause "})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    opts = result["options"]
    assert opts["home_phone"] == ["rooms", "energy"]
    assert opts["dashboards"] == ["phone"]
    assert opts["washer"] == {"power": "sensor.waschmaschine_power", "finish_delay": 3}
    assert "dryer" in opts and "power" not in opts["dryer"]
    assert opts["consumer_threshold"] == 25
    assert opts["title_phone"] == "Zuhause"
    assert opts["room_areas"] == []


async def test_status_sensor_and_ws(hass: HomeAssistant, freezer: FrozenDateTimeFactory, hass_ws_client) -> None:
    """Running after power stays up, finished after the wait, pauses ignored."""
    await async_setup_component(hass, "http", {})
    hass.states.async_set("sensor.wm_power", "0", POWER_ATTRS)
    entry = MockConfigEntry(
        domain=DOMAIN,
        options={"dashboards": ["phone", "tablet"], "modules": ["appliances"],
                 "washer": {"power": "sensor.wm_power", "finish_delay": 3}},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    sensor = "sensor.bento_home_dashboard_washing_machine"
    assert hass.states.get(sensor).state == "off"

    async def tick(seconds: float) -> None:
        freezer.tick(timedelta(seconds=seconds))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()

    # Short spike does not start a programme.
    hass.states.async_set("sensor.wm_power", "200", POWER_ATTRS)
    await tick(5)
    hass.states.async_set("sensor.wm_power", "1", POWER_ATTRS)
    await tick(30)
    assert hass.states.get(sensor).state == "off"

    hass.states.async_set("sensor.wm_power", "1800", POWER_ATTRS)
    await tick(25)
    assert hass.states.get(sensor).state == "running"

    # Two-minute pause inside the programme.
    hass.states.async_set("sensor.wm_power", "0.5", POWER_ATTRS)
    await tick(120)
    hass.states.async_set("sensor.wm_power", "60", POWER_ATTRS)
    await tick(120)
    assert hass.states.get(sensor).state == "running"

    events = []
    hass.bus.async_listen("bento_home_appliance_finished", events.append)
    hass.states.async_set("sensor.wm_power", "0.3", POWER_ATTRS)
    await tick(181)
    state = hass.states.get(sensor)
    assert state.state == "finished"
    assert state.attributes["last_duration_min"] is not None
    assert len(events) == 1

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "bento_home/config"})
    msg = await client.receive_json()
    assert msg["success"]
    assert msg["result"]["appliances"][0]["status"] == sensor

    await client.send_json_auto_id({"type": "bento_home/dashboards/status"})
    msg = await client.receive_json()
    assert msg["result"]["wanted"] == ["phone", "tablet"]
    await client.send_json_auto_id({"type": "bento_home/dashboards/mark", "mode": "phone", "created": True})
    assert (await client.receive_json())["success"]
    await client.send_json_auto_id({"type": "bento_home/dashboards/status"})
    assert (await client.receive_json())["result"]["created"] == ["phone"]

    await tick(3 * 3600 + 5)
    assert hass.states.get(sensor).state == "off"


async def test_options_menu(hass: HomeAssistant) -> None:
    """Options open as a menu and save one group without touching others."""
    await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(
        domain=DOMAIN,
        options={"dashboards": ["phone"], "modules": ["energy", "rooms"], "consumers": ["sensor.a"], "home_phone": ["rooms"]},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.MENU
    assert result["menu_options"] == ["general", "rooms", "energy", "extras", "notifications", "layout", "names"]
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "general"})
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"dashboards": ["phone", "tablet"], "modules": ["energy", "rooms", "cameras"]}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options["dashboards"] == ["phone", "tablet"]
    assert entry.options["consumers"] == ["sensor.a"]
    # A module switched on later also lands on the start page.
    # The 0.5 migration put the hints strip in front.
    assert entry.options["home_phone"] == ["hints", "rooms", "sc_cameras"]


async def test_extras_cameras_and_doorbell(hass: HomeAssistant) -> None:
    """Camera, doorbell and calendar fields appear and the doorbell is detected."""
    hass.states.async_set("event.haustuer_klingel", "unknown", {"device_class": "doorbell", "event_types": ["ring"]})
    hass.states.async_set("camera.haustuer", "idle", {})
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"dashboards": ["tablet"], "modules": ["cameras", "agenda", "security", "climate"]}
    )
    assert result["step_id"] == "extras"
    keys = {str(k): k for k in result["data_schema"].schema}
    assert {"cameras", "doorbell", "doorbell_camera", "calendars", "heating_sensors"} <= set(keys)
    assert keys["doorbell"].description["suggested_value"] == "event.haustuer_klingel"
    assert keys["doorbell_camera"].description["suggested_value"] == "camera.haustuer"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"doorbell": "event.haustuer_klingel", "doorbell_camera": "camera.haustuer"}
    )
    assert result["step_id"] == "notifications"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["step_id"] == "layout"
    # Tablet has no search field; every chosen module offers its items.
    tablet = next(v for k, v in result["data_schema"].schema.items() if str(k) == "home_tablet")
    offered = [o if isinstance(o, str) else o["value"] for o in tablet.config["options"]]
    assert "search" not in offered and "sc_cameras" in offered and "agenda" in offered
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"home_tablet": ["agenda"]})
    assert result["step_id"] == "names"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"title_tablet": "Flur"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"]["doorbell_camera"] == "camera.haustuer"


async def test_dashboard_status_and_names(hass: HomeAssistant, hass_ws_client) -> None:
    """The server creates nothing itself; it tells the browser what is wanted and what Bento named."""
    await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "lovelace", {})
    from homeassistant.components.lovelace.const import LOVELACE_DATA

    entry = MockConfigEntry(domain=DOMAIN, options={"dashboards": ["phone", "tablet"], "modules": ["rooms"]})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert "bento-phone" not in hass.data[LOVELACE_DATA].dashboards
    urls = [r["url"] for r in hass.data[LOVELACE_DATA].resources.async_items()]
    assert [u for u in urls if u.startswith("/bento_home_static/")] == ["/bento_home_static/bento-home.js?v=0.5.4"]

    # The menu entry is there right after setup, for admins only.
    assert hass.data["frontend_panels"]["bento-home"].require_admin

    client = await hass_ws_client(hass)

    async def status() -> dict:
        await client.send_json_auto_id({"type": "bento_home/dashboards/status"})
        return (await client.receive_json())["result"]

    first = await status()
    assert first["loaded"] and first["created"] == [] and first["applied"] == {}
    assert first["titles"]["phone"] == "Bento Home Phone"
    await client.send_json_auto_id(
        {"type": "bento_home/dashboards/mark", "mode": "phone", "created": True, "title": "Bento Home Phone"}
    )
    assert (await client.receive_json())["success"]
    assert "bento-home" in hass.data["frontend_panels"]  # the tablet is still missing
    await client.send_json_auto_id({"type": "bento_home/dashboards/mark", "mode": "tablet", "created": True})
    assert (await client.receive_json())["success"]
    assert "bento-home" not in hass.data["frontend_panels"]
    await client.send_json_auto_id({"type": "bento_home/dashboards/mark", "mode": "tablet", "created": False})
    assert (await client.receive_json())["success"]
    assert "bento-home" in hass.data["frontend_panels"]

    hass.config_entries.async_update_entry(entry, options={**entry.options, "title_phone": "Zuhause"})
    await hass.async_block_till_done()
    changed = await status()
    assert changed["titles"]["phone"] == "Zuhause"
    assert changed["applied"] == {"phone": "Bento Home Phone"}

    removed = []
    hass.bus.async_listen("bento_home_removed", removed.append)
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert len(removed) == 1
    assert "bento-home" not in hass.data["frontend_panels"]
    urls = [r["url"] for r in hass.data[LOVELACE_DATA].resources.async_items()]
    assert not [u for u in urls if u.startswith("/bento_home_static/")]
    assert (await status())["loaded"] is False


async def test_upgrade_remembers_names_and_diagnostics_are_redacted(hass: HomeAssistant, hass_storage) -> None:
    """A store from 0.5.1 gets the names the server had set; ids stay out of diagnostics."""
    from custom_components.bento_home.diagnostics import async_get_config_entry_diagnostics

    await async_setup_component(hass, "http", {})
    hass_storage["bento_home.dashboards"] = {"version": 1, "key": "bento_home.dashboards", "data": {"created": ["phone"]}}
    entry = MockConfigEntry(
        domain=DOMAIN,
        options={"dashboards": ["phone"], "modules": ["rooms"], "title_phone": "Zuhause",
                 "kiosk_users": ["abc123"], "notify_targets": ["mobile_app_annas_phone"]},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.titles == {"phone": "Zuhause"}

    text = str(await async_get_config_entry_diagnostics(hass, entry))
    assert "abc123" not in text and "annas" not in text


async def test_energy_detected_by_name(hass: HomeAssistant) -> None:
    """Without power sensors in the energy settings, names still find them."""
    from custom_components.bento_home.detect import async_detect_energy

    def p(entity_id: str, name: str, value: str = "0") -> None:
        hass.states.async_set(entity_id, value, {"device_class": "power", "unit_of_measurement": "W", "friendly_name": name})

    p("sensor.sonnenbatterie_state_grid_in", "Sonnenbatterie Netz import")
    p("sensor.sonnenbatterie_state_grid_out", "Sonnenbatterie Netz export")
    p("sensor.sonnenbatterie_state_grid_inout", "Sonnenbatterie Netz import/export")
    p("sensor.sonnenbatterie_state_production", "Sonnenbatterie Aktuelle Produktion")
    p("sensor.sonnenbatterie_inverter_state_ppv", "Sonnenbatterie Spannungswandler Hybrid-Solarenergie 1")
    p("sensor.sonnenbatterie_state_battery_in", "Sonnenbatterie Akku Ladeleistung")
    p("sensor.sonnenbatterie_state_battery_out", "Sonnenbatterie Akku Entladeleistung")
    p("sensor.sonnenbatterie_state_battery_inout", "Sonnenbatterie Akku Lade-/Entladeleistung")
    p("sensor.sonnenbatterie_state_consumption_current", "Sonnenbatterie Aktueller Verbrauch")
    p("sensor.waschmaschine_power", "Waschmaschine Leistung")
    found = await async_detect_energy(hass)
    assert found["grid_power"] == "sensor.sonnenbatterie_state_grid_in"
    assert found["grid_export_power"] == "sensor.sonnenbatterie_state_grid_out"
    assert found["solar_power"] == ["sensor.sonnenbatterie_state_production"]
    assert found["battery_power"] == "sensor.sonnenbatterie_state_battery_out"
    assert found["battery_charge_power"] == "sensor.sonnenbatterie_state_battery_in"
    assert found["home_power"] == "sensor.sonnenbatterie_state_consumption_current"
    assert "ev_power" not in found


async def test_frontend_file_is_served(hass: HomeAssistant, hass_client) -> None:
    """The dashboard code is reachable under the URL the resource points to."""
    await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, options={"dashboards": ["phone"], "modules": ["rooms"]})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_client()
    resp = await client.get("/bento_home_static/bento-home.js?v=0.5.4")
    assert resp.status == 200
    body = await resp.text()
    assert "ll-strategy-dashboard-" in body


async def test_dragged_room_order(hass: HomeAssistant) -> None:
    """An untouched list follows Home Assistant; a dragged one is kept as it is."""
    from homeassistant.helpers import area_registry as ar

    await async_setup_component(hass, "http", {})
    first = ar.async_get(hass).async_create("Bad").id
    second = ar.async_get(hass).async_create("Flur").id
    entry = MockConfigEntry(domain=DOMAIN, options={"dashboards": ["phone"], "modules": ["rooms"], "room_areas": [second, first]})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)

    async def save(rooms: list[str]) -> None:
        result = await hass.config_entries.options.async_init(entry.entry_id)
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "rooms"})
        await hass.config_entries.options.async_configure(result["flow_id"], {"room_areas": rooms})
        await hass.async_block_till_done()

    await save([second, first])
    assert (entry.options["room_areas"], entry.options["room_order"]) == ([second, first], "list")
    await save([first, second])
    assert entry.options["room_order"] == "ha"
