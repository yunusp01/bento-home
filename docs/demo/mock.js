// Demo: a small Home Assistant stand-in with made-up devices, so Bento Home runs in any browser.
import ICONS from "./icons.js";

class HaIcon extends HTMLElement {
  static get observedAttributes() { return ["icon"]; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { this.render(); }
  render() {
    const name = (this.getAttribute("icon") || "").replace("mdi:", "");
    const size = getComputedStyle(this).getPropertyValue("--mdc-icon-size").trim() || "24px";
    this.style.display = "inline-flex";
    this.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor"><path d="${ICONS[name] || ICONS["help-circle-outline"]}"/></svg>`;
  }
}
customElements.define("ha-icon", HaIcon);

const now = new Date().toISOString();
const S = {};
const E = {};
const D = {};
let n = 0;
const add = (id, state, attrs = {}, area = null, opts = {}) => {
  S[id] = { entity_id: id, state: String(state), attributes: attrs, last_updated: now, last_changed: now };
  const dev = area ? "dev" + n++ : null;
  if (dev) D[dev] = { id: dev, area_id: area, name: opts.device || attrs.friendly_name };
  E[id] = { entity_id: id, device_id: dev, area_id: null, hidden: false, entity_category: null, icon: opts.icon };
};
const areas = {
  wohnzimmer: "Wohnzimmer", schlafzimmer: "Schlafzimmer", kinderzimmer: "Kinderzimmer", kueche: "Küche",
  bad: "Bad", flur: "Flur", buero: "Büro", keller: "Keller", garage: "Garage", garten: "Garten",
};
const A = {};
Object.entries(areas).forEach(([id, name]) => (A[id] = { area_id: id, name, floor_id: null, icon: null }));
const T = (a, t, h) => { add(`sensor.${a}_temp`, t, { device_class: "temperature", unit_of_measurement: "°C", friendly_name: areas[a] + " Temperatur" }, a); if (h != null) add(`sensor.${a}_hum`, h, { device_class: "humidity", unit_of_measurement: "%", friendly_name: areas[a] + " Feuchte" }, a); };
const heat = (a, target, heating) => add(`climate.${a}_thermostat`, "heat", { hvac_modes: ["off", "heat", "auto"], temperature: target, current_temperature: 21, hvac_action: heating ? "heating" : "idle", friendly_name: areas[a] + " Heizung" }, a);
const ac = (a, mode, target) => add(`climate.${a}_klima`, mode, { hvac_modes: ["off", "cool", "heat", "dry", "fan_only", "heat_cool"], temperature: target, current_temperature: 22, friendly_name: areas[a] + " Klimaanlage" }, a);
const win = (a, name, open) => add(`binary_sensor.${a}_${name}`, open ? "on" : "off", { device_class: "window", friendly_name: areas[a] + " " + name }, a);
const light = (a, name, on) => add(`light.${a}_${name}`, on ? "on" : "off", { supported_color_modes: ["brightness"], friendly_name: areas[a] + " " + name }, a);

T("wohnzimmer", 22.4, 48); heat("wohnzimmer", 21.5, true); ac("wohnzimmer", "heat", 23); win("wohnzimmer", "schiebetuer", false); win("wohnzimmer", "fenster", false); light("wohnzimmer", "decke", true); light("wohnzimmer", "led", true);
T("schlafzimmer", 19.1, 55); heat("schlafzimmer", 19, false); ac("schlafzimmer", "off", 20); win("schlafzimmer", "fenster", true); light("schlafzimmer", "licht", false);
T("kinderzimmer", 21.0, 50); heat("kinderzimmer", 21, true); ac("kinderzimmer", "cool", 22); win("kinderzimmer", "fenster", false); light("kinderzimmer", "licht", false);
T("kueche", 23.2, 52); heat("kueche", 20, false); win("kueche", "fenster", false); light("kueche", "licht", true);
T("bad", 24.0, 66); heat("bad", 23, true); win("bad", "fenster", false); light("bad", "spiegel", false);
T("flur", 20.5, 47); heat("flur", 19, false); light("flur", "licht", false);
T("buero", 22.0, 44); heat("buero", 21, false); win("buero", "fenster", false); light("buero", "arbeitslicht", true); add("switch.buero_monitor", "on", { friendly_name: "Monitor" }, "buero");
T("keller", 16.4, 61); light("keller", "flur", false);
T("garage", 9.2, 70); add("cover.garage_links", "closed", { device_class: "garage", friendly_name: "Garage links" }, "garage"); add("binary_sensor.garage_rechts_kontakt", "off", { device_class: "garage_door", friendly_name: "Garage rechts Garagentor" }, "garage");
add("cover.garage_rechts", "open", { device_class: "garage", friendly_name: "Garage rechts" }, "garage");
T("garten", 6.1, 82); light("garten", "terrasse", false);
add("sensor.waschmaschine_power", "1830", { device_class: "power", unit_of_measurement: "W", friendly_name: "Waschmaschine Leistung" }, "keller", { device: "Waschmaschine" });
add("sensor.trockner_power", "0", { device_class: "power", unit_of_measurement: "W", friendly_name: "Trockner Leistung" }, "keller", { device: "Trockner" });
add("sensor.spuelmaschine_power", "0.4", { device_class: "power", unit_of_measurement: "W", friendly_name: "Spülmaschine Leistung" }, "kueche", { device: "Spülmaschine" });
add("sensor.bento_home_washing_machine", "running", { started_at: new Date(Date.now() - 47 * 60000).toISOString() });
add("sensor.bento_home_dryer", "off", {});
add("sensor.bento_home_dish_washer", "finished", { finished_at: new Date(Date.now() - 12 * 60000).toISOString() });
add("sensor.klima_wohnzimmer_power", "640", { device_class: "power", unit_of_measurement: "W", friendly_name: "Klima Wohnzimmer Leistung" });
add("sensor.klima_kinderzimmer_power", "410", { device_class: "power", unit_of_measurement: "W", friendly_name: "Klima Kinderzimmer Leistung" });
add("sensor.netz", "-1240", { device_class: "power", unit_of_measurement: "W", friendly_name: "Netz" });
add("sensor.pv", "4.9", { device_class: "power", unit_of_measurement: "kW", friendly_name: "PV" });
add("sensor.akku", "-1500", { device_class: "power", unit_of_measurement: "W", friendly_name: "Akku" });
add("sensor.akku_soc", "64", { device_class: "battery", unit_of_measurement: "%", friendly_name: "Akkustand" });
add("sensor.wallbox", "0", { device_class: "power", unit_of_measurement: "W", friendly_name: "Wallbox" });
add("weather.home", "partlycloudy", { temperature: 7.4, friendly_name: "Wetter" });
add("calendar.muell", "off", { friendly_name: "Müll" });
add("lock.wohnungstuer", "locked", { friendly_name: "Wohnungstür" });
add("lock.buero_aussen", "locked", { friendly_name: "Büro Außentür" });
add("cover.rollladen_wz", "open", { device_class: "shutter", friendly_name: "Rollladen" }, "wohnzimmer");
add("input_boolean.urlaub", "off", { friendly_name: "Urlaub", icon: "mdi:bag-suitcase" });
add("input_boolean.besuch", "on", { friendly_name: "Besuch", icon: "mdi:account-group" });
add("sensor.fbh_vorlauf", "31.5", { device_class: "temperature", unit_of_measurement: "°C", friendly_name: "FBH Vorlauf" });

add("sensor.wohnzimmer_co2", "1180", { device_class: "carbon_dioxide", unit_of_measurement: "ppm", friendly_name: "Wohnzimmer CO2" }, "wohnzimmer");
add("binary_sensor.rauchmelder_flur", "off", { device_class: "smoke", friendly_name: "Rauchmelder Flur" }, "flur");
add("binary_sensor.wassermelder_keller", "off", { device_class: "moisture", friendly_name: "Wassermelder Keller" }, "keller");
add("binary_sensor.wohnungstuer", "off", { device_class: "door", friendly_name: "Wohnungstür Kontakt" }, "flur");
add("alarm_control_panel.alarm", "armed_home", { friendly_name: "Alarmanlage" });
add("camera.haustuer", "idle", { friendly_name: "Haustür" });
add("camera.garten", "idle", { friendly_name: "Garten" });
add("person.yunus", "home", { friendly_name: "Yunus" });
add("person.dilek", "not_home", { friendly_name: "Dilek" });
add("media_player.wohnzimmer_tv", "playing", { friendly_name: "Fernseher", media_title: "Tagesschau", app_name: "ARD" }, "wohnzimmer");
add("vacuum.saugroboter", "cleaning", { friendly_name: "Saugroboter", battery_level: 72 });
add("sensor.fenster_kueche_batterie", "12", { device_class: "battery", unit_of_measurement: "%", friendly_name: "Fenster Küche Batterie" }, "kueche");
add("sensor.thermostat_bad_batterie", "64", { device_class: "battery", unit_of_measurement: "%", friendly_name: "Thermostat Bad Batterie" }, "bad");
add("sensor.rauchmelder_batterie", "95", { device_class: "battery", unit_of_measurement: "%", friendly_name: "Rauchmelder Flur Batterie" }, "flur");
add("update.home_assistant_core", "on", { friendly_name: "Home Assistant Core Update", title: "Home Assistant Core", latest_version: "2026.12.3" });
add("calendar.familie", "off", { friendly_name: "Familie" });
const day = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
const CFG = {
  version: "0.1.0",
  urls: { phone: "bento-phone", tablet: "bento-tablet" },
  options: {
    dashboards: ["phone", "tablet"],
    modules: ["rooms", "energy", "climate", "waste", "appliances", "covers", "locks", "quick", "search", "security", "cameras", "media", "persons", "maintenance", "robots", "agenda"],
    weather: "weather.home",
    grid_power: "sensor.netz", solar_power: ["sensor.pv"], battery_power: "sensor.akku", battery_soc: "sensor.akku_soc", ev_power: "sensor.wallbox",
    consumers: ["sensor.klima_wohnzimmer_power", "sensor.klima_kinderzimmer_power"], consumer_threshold: 20,
    waste_calendar: "calendar.muell", covers: ["cover.rollladen_wz"], quick: [], all_off_name: "Wohnung aus", heating_sensors: ["sensor.fbh_vorlauf"],
  },
  appliances: [
    { kind: "washer", power: "sensor.waschmaschine_power", status: "sensor.bento_home_washing_machine" },
    { kind: "dryer", power: "sensor.trockner_power", status: "sensor.bento_home_dryer" },
    { kind: "dishwasher", power: "sensor.spuelmaschine_power", status: "sensor.bento_home_dish_washer" },
  ],
};
const Q = new URLSearchParams(location.search);
const VARIANTS = ["floors", "hints", Q.get("theme") === "light" ? "light" : ""];
const LANG = Q.get("lang") === "en" ? "en" : "de";
const FLOORS = {};
if (VARIANTS.includes("floors")) {
  Object.assign(FLOORS, { eg: { floor_id: "eg", name: "Erdgeschoss", level: 0 }, og: { floor_id: "og", name: "Obergeschoss", level: 1 }, ug: { floor_id: "ug", name: "Keller", level: -1 } });
  for (const [a, f] of Object.entries({ wohnzimmer: "eg", kueche: "eg", flur: "eg", buero: "eg", garten: "eg", garage: "eg", schlafzimmer: "og", kinderzimmer: "og", bad: "og", keller: "ug" })) A[a].floor_id = f;
}
if (VARIANTS.includes("hints")) {
  S["binary_sensor.bad_fenster"].state = "on";
}
add("sensor.strompreis", "0.214", { unit_of_measurement: "EUR/kWh", friendly_name: "Strompreis", avg_price: 0.291 });
CFG.options.price_entity = "sensor.strompreis";
CFG.options.feed_in_fixed = 0.082;
CFG.options.solar_forecast = true;
if (VARIANTS.includes("reduced")) {
  CFG.options.home_tablet = ["rooms", "waste", "sc_security", "sc_cameras", "sc_all_off", "sc_heating"];
  CFG.options.home_phone = ["rooms", "waste", "sc_security", "sc_cameras", "sc_all_off", "sc_heating"];
}
if (VARIANTS.includes("his")) {
  for (const [id, name, t] of [["heizraum", "Heizraum", 23.2], ["technikraum", "Technikraum", null], ["wc", "WC", 18.3], ["waschkueche", "Waschküche", 15.8]]) {
    A[id] = { area_id: id, name, floor_id: null, icon: null };
    if (t !== null) add(`sensor.${id}_temp`, t, { device_class: "temperature", unit_of_measurement: "°C", friendly_name: name }, id);
    add(`climate.${id}_fbh`, "heat", { hvac_modes: ["off", "heat"], temperature: 20, hvac_action: "idle", friendly_name: name + " FBH" }, id);
  }
  for (const k of ["grid_power", "solar_power", "battery_power", "battery_soc", "ev_power"]) delete CFG.options[k];
  CFG.options.consumers = ["sensor.klima_wohnzimmer_power"];
}
const ENERGY = {
  energy_sources: [{ type: "grid", stat_energy_from: "sensor.grid_in", stat_energy_to: "sensor.grid_out" }, { type: "solar", stat_energy_from: "sensor.pv_e", config_entry_solar_forecast: ["fs1"] }, { type: "battery", stat_energy_from: "sensor.bat_out", stat_energy_to: "sensor.bat_in" }, { type: "gas", stat_energy_from: "sensor.gas" }, { type: "water", stat_energy_from: "sensor.wasser" }],
  device_consumption: [{ stat_consumption: "sensor.klima_wz_e", stat_rate: "sensor.klima_wohnzimmer_power", name: "Klima Wohnzimmer" }, { stat_consumption: "sensor.wm_e", stat_rate: "sensor.waschmaschine_power", name: "Waschmaschine" }],
};
const TODAY = { "sensor.gas": 3.84, "sensor.wasser": 312, "sensor.grid_in": 3.42, "sensor.grid_out": 8.1, "sensor.pv_e": 18.6, "sensor.bat_out": 2.2, "sensor.bat_in": 4.4, "sensor.klima_wz_e": 2.31, "sensor.wm_e": 0.84 };

window.hass = {
  states: S, entities: E, devices: D, areas: A, floors: FLOORS, config: { currency: "EUR" },
  user: { id: "u1", is_admin: false, name: "Demo" },
  language: LANG, locale: { language: LANG }, themes: { darkMode: !VARIANTS.includes("light") },
  connection: { subscribeEvents: async () => () => {} },
  hassUrl: (p) => p,
  callService: async (d, s, data) => demoService(d, s, data || {}),
  callWS: async (m) => {
    if (m.type === "bento_home/config") return CFG;
    if (m.type === "energy/get_prefs") return ENERGY;
    if (m.type === "energy/info") return { cost_sensors: {} };
    if (m.type === "energy/solar_forecast") {
      const wh = {}; const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      for (let hr = 7; hr <= 18; hr++) wh[new Date(+d0 + hr * 3600000).toISOString()] = Math.round(2600 * Math.exp(-((hr - 13) ** 2) / 8));
      return { fs1: { wh_hours: wh } };
    }
    if (m.type === "recorder/statistics_during_period") {
      const d0 = new Date(); d0.setHours(0, 0, 0, 0); const out = {};
      for (const id of m.statistic_ids) out[id] = Array.from({ length: new Date().getHours() + 1 }, (_, hr) => ({ start: +d0 + hr * 3600000, change: id === "sensor.grid_in" ? 3.42 / (new Date().getHours() + 1) : id === "sensor.grid_out" ? 0.6 : 0, mean: 0.24 + 0.08 * Math.sin(hr / 3) }));
      return out;
    }
    if (m.type === "recorder/statistic_during_period") return { change: TODAY[m.statistic_id] ?? null };
    if (m.type === "call_service" && m.service_data.entity_id !== "calendar.muell") return { response: { "calendar.familie": { events: [
      { summary: "Zahnarzt", start: { dateTime: new Date(Date.now() + 2 * 3600000).toISOString() } }, { summary: "Elternabend", start: { dateTime: new Date(Date.now() + 26 * 3600000).toISOString() } }, { summary: "Oma Geburtstag", start: { date: day(3) } } ] } } };
    if (m.type === "recorder/get_statistics_metadata") return [{ statistic_id: "sensor.gas", statistics_unit_of_measurement: "m³" }, { statistic_id: "sensor.wasser", statistics_unit_of_measurement: "L" }];
    if (m.type === "call_service") return { response: { "calendar.muell": { events: [
      { summary: "Biotonne", start: day(1) }, { summary: "Papier", start: day(4) }, { summary: "Gelber Sack", start: day(0) }, { summary: "Restmüll", start: day(9) }, { summary: "Biotonne", start: day(15) },
    ] } } };
    if (m.type === "config/device_registry/list") return [];
    throw new Error("unknown " + m.type);
  },
};
document.querySelector = ((orig) => function (sel) { if (sel === "home-assistant") return { hass: window.hass }; return orig.call(this, sel); })(document.querySelector);

// Stand-ins for Home Assistant's own cards.
class Native extends HTMLElement {
  setConfig(c) { this.c = c; }
  set hass(h) {
    const c = this.c;
    if (c.type === "grid") {
      if (!this.built) {
        this.built = true;
        this.style.cssText = `display:grid;grid-template-columns:repeat(${c.columns || 2},minmax(0,1fr));gap:8px`;
        for (const cc of c.cards) this.appendChild(window.mk(cc));
      }
      for (const k of this.children) k.hass = h;
      return;
    }
    const s = h.states[c.entity];
    this.style.cssText = "display:flex;align-items:center;gap:12px;padding:12px 14px;min-height:56px;border-radius:var(--ha-card-border-radius,12px);background:var(--ha-card-background,#fff);border:1px solid var(--ha-card-border-color,#ddd);color:var(--primary-text-color);font:14px Inter,Roboto,sans-serif;cursor:pointer";
    if (!s) {
      this.innerHTML = `<span style="color:var(--secondary-text-color)">${LANG === "de" ? "Diagramm aus Home Assistant" : "Chart from Home Assistant"}</span>`;
      return;
    }
    const on = ["on", "open", "heat", "cool", "playing", "unlocked"].includes(s.state);
    const name = s.attributes.friendly_name || c.entity;
    const state = s.attributes.temperature !== undefined && c.entity.startsWith("climate.") ? `${s.state} · ${s.attributes.temperature} °C` : s.state;
    this.innerHTML = `<span style="width:36px;height:36px;border-radius:50%;flex:none;background:${on ? "rgba(255,184,77,.2)" : "rgba(128,128,128,.15)"}"></span><span style="min-width:0"><div style="font-weight:600">${name}</div><div style="color:var(--secondary-text-color);font-size:12px">${state}</div></span>`;
    this.onclick = () => { if (/^(light|switch|input_boolean|fan)\./.test(c.entity)) demoService("homeassistant", "toggle", { entity_id: c.entity }); else window.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: c.entity } })); };
  }
}
customElements.define("native-card", Native);
window.mk = (c) => {
  const tag = c.type.startsWith("custom:") ? c.type.slice(7) : "native-card";
  const el = document.createElement(tag);
  el.setConfig(c);
  el.hass = window.hass;
  return el;
};
window.loadCardHelpers = async () => ({ createCardElement: (c) => { const el = document.createElement("native-card"); el.setConfig(c); return el; } });

/* ---- demo behaviour: switches really switch, details open a short note ---- */
const toast = (text) => {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;max-width:min(520px,90vw);padding:12px 18px;border-radius:16px;background:#1a2029;color:#f2f5f9;font:500 14px Inter,Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4);transition:opacity .3s";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = "1";
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.style.opacity = "0"), 2600);
};
const ON = { toggle: null, turn_on: "on", turn_off: "off", open_cover: "open", close_cover: "closed", lock: "locked", unlock: "unlocked" };
function setState(id, state) {
  const s = S[id];
  if (!s) return;
  S[id] = { ...s, state, last_updated: new Date().toISOString(), last_changed: new Date().toISOString() };
}
function demoService(domain, service, data) {
  const ids = [].concat(data.entity_id || []);
  if (service in ON && ids.length) {
    for (const id of ids) {
      const cur = S[id]?.state;
      let next = ON[service];
      if (next === null) next = id.startsWith("cover.") ? (cur === "open" ? "closed" : "open") : id.startsWith("lock.") ? (cur === "locked" ? "unlocked" : "locked") : cur === "on" ? "off" : "on";
      setState(id, next);
    }
    window.__refresh && window.__refresh();
    return;
  }
  toast((LANG === "de" ? "Würde ausführen: " : "Would run: ") + domain + "." + service);
}
window.addEventListener("hass-more-info", (ev) => {
  const id = ev.detail?.entityId;
  const s = S[id];
  toast((s?.attributes.friendly_name || id) + (LANG === "de" ? " – in Home Assistant öffnet sich hier die Detailansicht." : " – Home Assistant opens the details here."));
});
