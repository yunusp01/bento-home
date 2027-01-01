"""Messages without automations, repair issues and diagnostics."""

from datetime import timedelta

from freezegun.api import FrozenDateTimeFactory
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.helpers import area_registry as ar, entity_registry as er, issue_registry as ir
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from custom_components.bento_home.const import DOMAIN, EVENT_APPLIANCE_FINISHED
from custom_components.bento_home.diagnostics import async_get_config_entry_diagnostics


async def _setup(hass: HomeAssistant, **options) -> MockConfigEntry:
    await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, minor_version=2, options={"dashboards": [], "modules": ["rooms"], **options})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_appliance_and_alarm_messages(hass: HomeAssistant) -> None:
    calls = async_mock_service(hass, "notify", "mobile_app_pixel")
    await _setup(hass, notify_targets=["mobile_app_pixel"], notify_events=["appliance", "alarm"])

    hass.bus.async_fire(EVENT_APPLIANCE_FINISHED, {"entity_id": "sensor.x", "kind": "washer", "duration_min": 92})
    await hass.async_block_till_done()
    assert calls[-1].data["message"] == "Washing machine is done after 1 h 32 min"

    attrs = {"device_class": "smoke", "friendly_name": "Rauchmelder Küche"}
    hass.states.async_set("binary_sensor.rauch", "off", attrs)
    await hass.async_block_till_done()
    hass.states.async_set("binary_sensor.rauch", "on", attrs)
    await hass.async_block_till_done()
    assert calls[-1].data["message"] == "Rauchmelder Küche went off"
    assert len(calls) == 2


async def test_window_open_while_heating(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    calls = async_mock_service(hass, "notify", "mobile_app_pixel")
    area = ar.async_get(hass).async_create("Bad")
    ent_reg = er.async_get(hass)
    for entity_id in ("binary_sensor.bad_fenster", "climate.bad"):
        domain, object_id = entity_id.split(".")
        ent_reg.async_get_or_create(domain, "test", object_id, suggested_object_id=object_id)
        ent_reg.async_update_entity(entity_id, area_id=area.id)
    hass.states.async_set("climate.bad", "heat", {"hvac_action": "heating"})
    window = {"device_class": "window", "friendly_name": "Badfenster"}
    hass.states.async_set("binary_sensor.bad_fenster", "off", window)
    await _setup(hass, notify_targets=["mobile_app_pixel"], notify_events=["window_heating"], window_minutes=10)

    hass.states.async_set("binary_sensor.bad_fenster", "on", window)
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=9))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert not calls
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert calls[-1].data["message"] == "Badfenster has been open for 10 minutes while the heating in Bad is on."

    # Closed in time: nothing.
    hass.states.async_set("binary_sensor.bad_fenster", "off", window)
    hass.states.async_set("binary_sensor.bad_fenster", "on", window)
    hass.states.async_set("binary_sensor.bad_fenster", "off", window)
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=11))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len(calls) == 1


async def test_waste_and_battery(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    calls = async_mock_service(hass, "notify", "mobile_app_pixel")
    hass.states.async_set("calendar.muell", "off")

    async def get_events(call: ServiceCall) -> ServiceResponse:
        return {"calendar.muell": {"events": [{"summary": "Biotonne"}, {"summary": "Gelber Sack"}]}}

    hass.services.async_register("calendar", "get_events", get_events, supports_response=SupportsResponse.ONLY)
    hass.states.async_set("sensor.tuer_batterie", "12", {"device_class": "battery", "friendly_name": "Tür"})
    # Neither the home battery nor a phone counts as maintenance.
    hass.states.async_set("sensor.akku_soc", "8", {"device_class": "battery", "friendly_name": "Hausakku"})
    er.async_get(hass).async_get_or_create("sensor", "mobile_app", "pixel_battery", suggested_object_id="pixel_battery_level")
    hass.states.async_set("sensor.pixel_battery_level", "9", {"device_class": "battery", "friendly_name": "Pixel"})
    freezer.move_to(dt_util.start_of_local_day() + timedelta(hours=9, minutes=59))
    await _setup(
        hass,
        notify_targets=["mobile_app_pixel"],
        notify_events=["waste", "battery"],
        waste_calendar="calendar.muell",
        waste_time="18:00:00",
        battery_soc="sensor.akku_soc",
    )
    freezer.tick(timedelta(minutes=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert calls[-1].data["message"] == "Almost empty: Tür (12 %)"

    freezer.move_to(dt_util.start_of_local_day() + timedelta(hours=18))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert calls[-1].data["message"] == "Tomorrow: put out Biotonne, Gelber Sack"

    # The same low battery is not reported again the next day.
    freezer.move_to(dt_util.start_of_local_day() + timedelta(days=1, hours=10))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len(calls) == 2


async def test_no_phone_no_messages(hass: HomeAssistant) -> None:
    calls = async_mock_service(hass, "notify", "mobile_app_pixel")
    await _setup(hass, notify_events=["appliance"])
    hass.bus.async_fire(EVENT_APPLIANCE_FINISHED, {"kind": "dryer"})
    await hass.async_block_till_done()
    assert not calls


async def test_repair_issue_and_diagnostics(hass: HomeAssistant) -> None:
    hass.states.async_set("sensor.netz", "100", {"unit_of_measurement": "W"})
    entry = await _setup(hass, grid_power="sensor.netz", solar_power="sensor.weg", washer={"power": "sensor.wm"})
    issue = ir.async_get(hass).async_get_issue(DOMAIN, "missing_entities")
    assert issue is not None
    assert issue.translation_placeholders["entities"] == "- sensor.weg\n- sensor.wm"

    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["entities"]["sensor.netz"]["state"] == "100"
    assert diag["entities"]["sensor.weg"] == "missing"
    assert "detected_now" in diag

    hass.config_entries.async_update_entry(entry, options={**entry.options, "solar_power": None, "washer": {}})
    await hass.async_block_till_done()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "missing_entities") is None

    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()


async def test_migration_adds_hints(hass: HomeAssistant) -> None:
    await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, options={"dashboards": [], "home_tablet": ["rooms"]})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert entry.minor_version == 2
    assert entry.options["home_tablet"] == ["hints", "rooms"]
    assert entry.options["theme"] == "dark"


async def test_room_order_option(hass: HomeAssistant) -> None:
    from homeassistant.helpers import area_registry as ar

    for name in ("bad", "kueche"):
        ar.async_get(hass).async_get_or_create(name)
    entry = await _setup(hass, room_areas=["bad", "kueche"])
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "rooms"})
    # Rows with drag handles replace the choice between the two orders.
    schema = {str(k): v for k, v in result["data_schema"].schema.items()}
    assert list(schema) == ["room_areas"]
    assert schema["room_areas"].config["reorder"] is True
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"room_areas": ["kueche", "bad"]})
    await hass.async_block_till_done()
    assert entry.options["room_areas"] == ["kueche", "bad"]
    assert entry.options["room_order"] == "list"
