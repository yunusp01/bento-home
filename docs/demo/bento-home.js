/*
 * Bento Home – phone and tablet dashboards that build themselves from your devices.
 * One file, no dependencies. Loaded by the Bento Home integration on every page.
 */
(() => {
if (window.__bentoHome) return;
window.__bentoHome = true;

const VERSION = "0.5.4";
const STRATEGY = "bento-home";

/* ------------------------------------------------------------------ design */

const PALETTES = {
  dark: {
    t: "#f2f5f9", m: "#8a93a3", d: "#566070", c: "#10141b", c2: "#1a2029",
    lime: "#c8f560", am: "#ffb84d", co: "#ff7a6b", sky: "#5cc8ff", vi: "#a98bff", mint: "#4be3b0",
    line: "rgba(255,255,255,.05)", line2: "rgba(255,255,255,.08)", line3: "rgba(255,255,255,.06)", hover: "rgba(255,255,255,.05)",
    track: "#232a35", ring: "#262d38", off: "#2a313c", bg: "#0b1220", shadow: "none", scheme: "dark",
    cardBg: "linear-gradient(135deg, rgba(200,245,96,.08), rgba(92,200,255,.05) 55%, #10141b)",
    viewBg: "radial-gradient(1100px 700px at 10% -8%, rgba(56,110,190,.55), transparent 60%), " +
      "radial-gradient(900px 650px at 108% 108%, rgba(120,60,170,.45), transparent 58%), " +
      "linear-gradient(160deg,#0b1220 0%,#0e1626 50%,#0a0f1a 100%)",
  },
  light: {
    t: "#17202b", m: "#5d6878", d: "#9aa3b0", c: "#ffffff", c2: "#eef1f5",
    lime: "#7cb518", am: "#e08a00", co: "#e5533f", sky: "#1e93d6", vi: "#7d5ce0", mint: "#13a57a",
    line: "rgba(16,24,40,.07)", line2: "rgba(16,24,40,.10)", line3: "rgba(16,24,40,.08)", hover: "rgba(16,24,40,.04)",
    track: "#dde2e9", ring: "#d3d9e1", off: "#c9cfd8", bg: "#eef1f6", shadow: "0 1px 3px rgba(16,24,40,.06)", scheme: "light",
    cardBg: "linear-gradient(135deg, rgba(124,181,24,.08), rgba(30,147,214,.05) 55%, #ffffff)",
    viewBg: "radial-gradient(1100px 700px at 10% -8%, rgba(120,170,235,.35), transparent 60%), " +
      "radial-gradient(900px 650px at 108% 108%, rgba(180,140,230,.25), transparent 58%), " +
      "linear-gradient(160deg,#f3f5f9 0%,#edf1f6 50%,#f6f7fb 100%)",
  },
};
// The active palette. Everything below reads it when it renders, so switching is one call.
const T = { ...PALETTES.dark };
let THEME = "dark";
let CARD_BG, VIEW_BG, DARK_VARS, BASE_CSS;
function applyTheme(name) {
  THEME = name === "light" ? "light" : "dark";
  Object.assign(T, PALETTES[THEME]);
  CARD_BG = T.cardBg;
  VIEW_BG = T.viewBg;
  // Variables for Home Assistant's own cards placed inside Bento cards.
  DARK_VARS = `
  --ha-card-background:${T.c};--card-background-color:${T.c};--primary-text-color:${T.t};
  --secondary-text-color:${T.m};--disabled-text-color:${T.d};--divider-color:${T.line2};
  --ha-card-border-radius:22px;--ha-card-border-color:${T.line};--ha-card-border-width:1px;
  --ha-card-box-shadow:none;--primary-background-color:${T.bg};--secondary-background-color:${T.c2};
  --state-icon-color:${T.m};--paper-item-icon-color:${T.m};--mdc-theme-surface:${T.c2};
  --input-fill-color:${T.c2};--sidebar-background-color:${T.c};color-scheme:${T.scheme};`;
  BASE_CSS = `
  :host{display:block;font-family:Inter,Roboto,"Segoe UI",Arial,sans-serif;color:${T.t};-webkit-tap-highlight-color:transparent}
  *{box-sizing:border-box}
  .card{position:relative;border-radius:26px;background:${CARD_BG};border:1px solid ${T.line};box-shadow:${T.shadow};overflow:hidden;height:100%}
  .press{cursor:pointer;transition:transform .12s ease}
  .press:active{transform:scale(.98)}
  .chip{display:flex;align-items:center;justify-content:center;flex:none}
  .muted{color:${T.m}}
  .lbl{font-size:12px;color:${T.m};font-weight:600;letter-spacing:1.4px;text-transform:uppercase}
  ha-icon{display:flex}
  @keyframes bflow{to{stroke-dashoffset:-13}}
  @keyframes bpulse{0%,100%{opacity:1}50%{opacity:.45}}`;
}
// "auto" follows Home Assistant's dark mode (which itself follows the device by default).
const wantedTheme = (hass, cfg) => {
  const choice = cfg?.options?.theme || "auto";
  if (choice === "light" || choice === "dark") return choice;
  return hass?.themes?.darkMode === false ? "light" : "dark";
};
applyTheme("dark");

/* ------------------------------------------------------------------ language */

const L = {
  de: {
    greet: ["Gute Nacht", "Guten Morgen", "Guten Tag", "Guten Abend"],
    rooms: "Räume", energy: "Energie", quick: "Schnellzugriff", devices: "Geräte", waste: "Müllabholung",
    today: "Heute", tomorrow: "Morgen", days: "Tage", open: "offen", closed: "Zu", opened: "Offen",
    opening: "öffnet …", closing: "schließt …", running_now: "Läuft gerade", home: "Haus", grid: "Netz",
    import: "Netzbezug", export: "Einspeisung", solar: "Solar", battery: "Akku", charging: "lädt",
    discharging: "entlädt", car: "Auto", car_charging: "Auto lädt", off: "Aus", on: "An",
    covers_up: "Rollläden hoch", covers_down: "Rollläden runter", all_off: "Alles aus", doors: "Türen",
    heating: "Heizung", climate: "Heizung & Klima", lights: "Licht", windows: "Fenster & Türen",
    temperature: "Temperatur", humidity: "Luftfeuchtigkeit", running: "Läuft", finished: "Fertig",
    since: "seit", ago: "vor", cancel: "Abbrechen", turn_off: "Ausschalten", turn_off_close: "Ausschalten & schließen", ok: "OK",
    reload_text: "Bento Home: Darstellung oder Einstellungen haben sich geändert.", reload_btn: "Neu laden", later: "Später",
    setup_busy: "Bento Home: Dashboards werden angelegt …", setup_failed: "Die Dashboards konnten nicht angelegt werden.", setup_retry: "Erneut versuchen",
    apply_text: "Bento Home: Änderungen an den Dashboards übernehmen?", apply_btn: "Übernehmen",
    removed_text: "Bento Home wurde entfernt. Seine Dashboards auch löschen?", delete_btn: "Löschen",
    all_already_off: "Alles ist schon aus.", search: "Gerät suchen …", no_hit: "Kein Gerät gefunden",
    loading: "Lade …", more_hits: "weitere Treffer – bitte genauer suchen", disabled: "deaktiviert",
    locked: "zu", unlocked: "offen", door_open: "Tür öffnen", history: "Verlauf", other: "Weitere",
    consumption: "Hausverbrauch", production: "Solar-Ertrag", bat_in: "Akku geladen", bat_out: "Akku entladen",
    not_set_up: "Bento Home ist nicht eingerichtet oder wird gerade neu geladen.",
    no_rooms: "Keine Bereiche gefunden. Lege unter Einstellungen → Bereiche Räume an und ordne Geräte zu.",
    covers: "Rollläden", media: "Medien", garage: "Garage", consumers_today: "Verbrauch heute",
    sure_covers_up: "Alle Rollläden öffnen?", sure_covers_down: "Alle Rollläden schließen?",
    sure_garage: "Tor bewegen?", sure_door: "Tür öffnen?", n_on: "an", n_open: "offen", n_locked: "zu",
    period: "Zeitraum", heating_values: "Heizungswerte", appliance: { washer: "Waschmaschine", dryer: "Trockner", dishwasher: "Spülmaschine" },
    dash_phone: "Bento Home Handy", dash_tablet: "Bento Home Tablet", nothing: "Nichts zu zeigen", idle: "Gerade läuft nichts Großes",
    security: "Sicherheit", all_safe: "Alles sicher", n_issues: "offen", cameras: "Kameras", media: "Medien",
    maintenance: "Wartung", robots: "Roboter", agenda: "Termine", alarm: "Alarmanlage", detectors: "Melder",
    ventilate: "Lüften", humid: "Feucht", low_battery: "Batterien", batteries: "Batteriestände", updates: "Updates",
    repairs: "Reparaturhinweise", all_good: "Alles in Ordnung", water: "Wasser", gas: "Gas", doorbell: "Es klingelt",
    no_events: "Keine Termine", allday: "Ganztägig", locks_doors: "Schlösser & Tore", n_batt: "Batt.", n_upd: "Upd.",
    alert: "Achtung", triggered: "ausgelöst", n_cams: "Kameras", install: "Installieren",
    cost_today: "Stromkosten heute", comp_today: "Vergütung heute", price_now: "Strompreis jetzt",
    price_low: "günstig", price_mid: "normal", price_high: "teuer", forecast: "Sonne noch erwartet",
    sunniest: "am stärksten", forecast_total: "heute gesamt", all_floors: "Alle", other_floor: "Ohne Etage",
    h_waste: "Morgen: {what} rausstellen", h_window: "{room}: Fenster offen, Heizung läuft",
    h_battery: "{n} Batterien fast leer", h_battery1: "Batterie fast leer: {name}", h_finished: "{name} ist fertig",
    h_surplus: "{w} Überschuss – guter Moment für {what}", h_surplus_plain: "Gerade {w} Solar-Überschuss",
    h_sun: "Sonne heute {from}–{to} am stärksten – gut für {what}", h_cheap: "Strom gerade günstig ({p}/kWh)",
    h_expensive: "Strom gerade teuer ({p}/kWh)", for_app: { washer: "die Waschmaschine", dryer: "den Trockner", dishwasher: "die Spülmaschine" },
  },
  en: {
    greet: ["Good night", "Good morning", "Good afternoon", "Good evening"],
    rooms: "Rooms", energy: "Energy", quick: "Quick access", devices: "Devices", waste: "Waste collection",
    today: "Today", tomorrow: "Tomorrow", days: "days", open: "open", closed: "Closed", opened: "Open",
    opening: "opening …", closing: "closing …", running_now: "Running now", home: "Home", grid: "Grid",
    import: "From grid", export: "To grid", solar: "Solar", battery: "Battery", charging: "charging",
    discharging: "discharging", car: "Car", car_charging: "Car charging", off: "Off", on: "On",
    covers_up: "Shutters up", covers_down: "Shutters down", all_off: "All off", doors: "Doors",
    heating: "Heating", climate: "Heating & climate", lights: "Lights", windows: "Windows & doors",
    temperature: "Temperature", humidity: "Humidity", running: "Running", finished: "Finished",
    since: "for", ago: "ago", cancel: "Cancel", turn_off: "Turn off", turn_off_close: "Turn off & close", ok: "OK",
    reload_text: "Bento Home: the look or the settings changed.", reload_btn: "Reload", later: "Later",
    setup_busy: "Bento Home: creating your dashboards …", setup_failed: "The dashboards could not be created.", setup_retry: "Try again",
    apply_text: "Bento Home: apply your changes to the dashboards?", apply_btn: "Apply",
    removed_text: "Bento Home was removed. Delete its dashboards too?", delete_btn: "Delete",
    all_already_off: "Everything is already off.", search: "Search devices …", no_hit: "No device found",
    loading: "Loading …", more_hits: "more results – please be more specific", disabled: "disabled",
    locked: "locked", unlocked: "unlocked", door_open: "Open door", history: "History", other: "More",
    consumption: "House consumption", production: "Solar yield", bat_in: "Battery charged", bat_out: "Battery discharged",
    not_set_up: "Bento Home is not set up or is reloading.",
    no_rooms: "No areas found. Create rooms under Settings → Areas and assign your devices.",
    covers: "Shutters", media: "Media", garage: "Garage", consumers_today: "Used today",
    sure_covers_up: "Open all shutters?", sure_covers_down: "Close all shutters?",
    sure_garage: "Move the door?", sure_door: "Open the door?", n_on: "on", n_open: "open", n_locked: "locked",
    period: "Period", heating_values: "Heating values", appliance: { washer: "Washing machine", dryer: "Dryer", dishwasher: "Dish washer" },
    dash_phone: "Bento Home Phone", dash_tablet: "Bento Home Tablet", nothing: "Nothing to show", idle: "Nothing big is running",
    security: "Security", all_safe: "All secure", n_issues: "open", cameras: "Cameras", media: "Media",
    maintenance: "Maintenance", robots: "Robots", agenda: "Appointments", alarm: "Alarm", detectors: "Detectors",
    ventilate: "Air out", humid: "Humid", low_battery: "Batteries", batteries: "Battery levels", updates: "Updates",
    repairs: "Repairs", all_good: "All good", water: "Water", gas: "Gas", doorbell: "Someone is at the door",
    no_events: "No appointments", allday: "All day", locks_doors: "Locks & gates", n_batt: "batt.", n_upd: "upd.",
    alert: "Alert", triggered: "triggered", n_cams: "cameras", install: "Install",
    cost_today: "Electricity cost today", comp_today: "Feed-in today", price_now: "Price now",
    price_low: "cheap", price_mid: "normal", price_high: "expensive", forecast: "Sun still expected",
    sunniest: "strongest", forecast_total: "total today", all_floors: "All", other_floor: "No floor",
    h_waste: "Tomorrow: put out {what}", h_window: "{room}: window open, heating on",
    h_battery: "{n} batteries almost empty", h_battery1: "Battery almost empty: {name}", h_finished: "{name} is done",
    h_surplus: "{w} surplus – a good moment for {what}", h_surplus_plain: "{w} of solar surplus right now",
    h_sun: "Strongest sun today {from}–{to} – good for {what}", h_cheap: "Electricity is cheap now ({p}/kWh)",
    h_expensive: "Electricity is expensive now ({p}/kWh)", for_app: { washer: "the washing machine", dryer: "the dryer", dishwasher: "the dish washer" },
  },
};
const WEATHER = {
  "clear-night": ["mdi:weather-night", "Klar", "Clear"], cloudy: ["mdi:weather-cloudy", "Bewölkt", "Cloudy"],
  fog: ["mdi:weather-fog", "Nebel", "Fog"], hail: ["mdi:weather-hail", "Hagel", "Hail"],
  lightning: ["mdi:weather-lightning", "Gewitter", "Thunderstorm"],
  "lightning-rainy": ["mdi:weather-lightning-rainy", "Gewitter", "Thunderstorm"],
  partlycloudy: ["mdi:weather-partly-cloudy", "Teils bewölkt", "Partly cloudy"],
  pouring: ["mdi:weather-pouring", "Starkregen", "Heavy rain"], rainy: ["mdi:weather-rainy", "Regen", "Rain"],
  snowy: ["mdi:weather-snowy", "Schnee", "Snow"], "snowy-rainy": ["mdi:weather-snowy-rainy", "Schneeregen", "Sleet"],
  sunny: ["mdi:weather-sunny", "Sonnig", "Sunny"], windy: ["mdi:weather-windy", "Windig", "Windy"],
  "windy-variant": ["mdi:weather-windy", "Windig", "Windy"], exceptional: ["mdi:alert-circle-outline", "Unwetter", "Severe"],
};
const lang = (hass) => ((hass && (hass.locale?.language || hass.language)) || "en").slice(0, 2) === "de" ? "de" : "en";
const tr = (hass) => L[lang(hass)];
const locale = (hass) => (hass && (hass.locale?.language || hass.language)) || navigator.language || "en";

/* ------------------------------------------------------------------ helpers */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (name, color, size) => `<ha-icon icon="${esc(name)}" style="--mdc-icon-size:${size}px;color:${color}"></ha-icon>`;
const chip = (name, color, size) => {
  const box = size + 16;
  return `<div class="chip" style="width:${box}px;height:${box}px;border-radius:${Math.round(box * 0.36)}px;background:${color}26">${icon(name, color, size)}</div>`;
};
/* Colours and sizes from a card's config end up in style text, so only plain CSS values pass. */
const cssValue = (prop, v) =>
  typeof v === "string" && /^[#\w\s.,%()+*\/-]*$/.test(v) && !/url\(/i.test(v) && CSS.supports(prop, v) ? v : undefined;
const safeConfig = (config) => {
  const c = { ...config };
  if ("color" in c) c.color = cssValue("color", c.color);
  if ("height" in c) c.height = cssValue("height", c.height);
  if ("columns" in c) c.columns = Math.min(12, Math.max(1, Math.trunc(Number(c.columns)) || 1));
  return c;
};

/* "All off" looks at each kind of device in its own terms. */
const domainOf = (id) => id.split(".")[0];
const isActive = (hass, id) => {
  const s = st(hass, id)?.state;
  if (!s) return false;
  if (domainOf(id) === "climate") return !["off", "unavailable", "unknown"].includes(s);
  if (domainOf(id) === "cover") return s === "open" || s === "opening";
  return ["on", "playing", "paused", "buffering"].includes(s);
};
const turnAllOff = (hass, ids) => {
  const rest = [];
  const covers = [];
  for (const id of ids) {
    if (domainOf(id) === "cover") covers.push(id);
    else if (domainOf(id) === "climate") {
      if (st(hass, id)?.attributes.hvac_modes?.includes("off")) hass.callService("climate", "set_hvac_mode", { entity_id: id, hvac_mode: "off" });
      else hass.callService("climate", "turn_off", { entity_id: id });
    } else rest.push(id);
  }
  if (covers.length) hass.callService("cover", "close_cover", { entity_id: covers });
  if (rest.length) hass.callService("homeassistant", "turn_off", { entity_id: rest });
};

const st = (hass, id) => (id && hass.states[id]) || null;
const num = (hass, id) => {
  const s = st(hass, id);
  if (!s) return null;
  const n = parseFloat(s.state);
  return Number.isFinite(n) ? n : null;
};
/** Power in W, also for sensors reporting kW or MW. */
const watts = (hass, id) => {
  const n = num(hass, id);
  if (n === null) return null;
  const u = st(hass, id).attributes.unit_of_measurement;
  return u === "kW" ? n * 1000 : u === "MW" ? n * 1e6 : n;
};
const sumWatts = (hass, ids) => (ids || []).reduce((a, id) => a + (watts(hass, id) || 0), 0);
const fmtW = (hass, w) => {
  const loc = locale(hass);
  return Math.abs(w) >= 1000
    ? (w / 1000).toLocaleString(loc, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " kW"
    : Math.round(w).toLocaleString(loc) + " W";
};
const fmtN = (hass, n, d = 1) => (n === null || n === undefined ? "–" : Number(n).toLocaleString(locale(hass), { maximumFractionDigits: d, minimumFractionDigits: 0 }));
const fmtKwh = (hass, n) => (n === null || n === undefined ? "–" : Number(n).toLocaleString(locale(hass), { maximumFractionDigits: n < 10 ? 2 : 1 }) + " kWh");
const fmtMin = (hass, ms) => {
  const m = Math.max(0, Math.round(ms / 60000));
  const t = tr(hass);
  return m < 60 ? `${m} ${lang(hass) === "de" ? "Min." : "min"}` : `${Math.floor(m / 60)} ${lang(hass) === "de" ? "Std." : "h"} ${m % 60 ? (m % 60) + (lang(hass) === "de" ? " Min." : " min") : ""}`.trim();
};
const entityName = (hass, id) => {
  const s = st(hass, id);
  const e = hass.entities?.[id];
  const dev = e?.device_id ? hass.devices?.[e.device_id] : null;
  const devName = dev ? dev.name_by_user || dev.name : null;
  let name = s?.attributes.friendly_name || id;
  // "Waschmaschine Leistung" → "Waschmaschine": prefer the device name for power sensors.
  if (devName && /power|leistung|energy|energie|verbrauch/i.test(name)) name = devName;
  return name.replace(/\s+(power|leistung|aktuelle leistung|current power|cover|state)$/i, "");
};
const areaOf = (hass, id) => {
  const e = hass.entities?.[id];
  if (!e) return null;
  return e.area_id || (e.device_id && hass.devices?.[e.device_id]?.area_id) || null;
};
const fire = (node, type, detail) => node.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
const moreInfo = (node, entityId) => entityId && fire(node, "hass-more-info", { entityId });
const navigate = (path) => {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
};
const dashPath = () => "/" + (location.pathname.split("/")[1] || "lovelace");
const getHass = () => document.querySelector("home-assistant")?.hass;

const GUESS_ICONS = [
  [/wohn|living|lounge/i, "mdi:sofa"], [/schlaf|bed ?room|master/i, "mdi:bed"],
  [/kind|kid|child|baby|nursery/i, "mdi:teddy-bear"], [/k(ü|ue|u)che|kitchen/i, "mdi:silverware-fork-knife"],
  [/^wc|toilet|g(ä|ae)ste.?wc/i, "mdi:toilet"], [/bad|bath|dusche|shower/i, "mdi:shower"],
  [/flur|hall|diele|corridor|entr/i, "mdi:door"], [/b(ü|ue|u)ro|office|arbeit|study/i, "mdi:desk"],
  [/keller|basement|cellar/i, "mdi:stairs-down"], [/garage|carport/i, "mdi:garage"],
  [/garten|garden|terras|balkon|balcony|patio|outdoor|au(ß|ss)en/i, "mdi:flower"],
  [/ess|dining/i, "mdi:table-chair"], [/g(ä|ae)ste|guest/i, "mdi:bed-outline"],
  [/dach|attic|loft/i, "mdi:home-roof"], [/wasch|laundry|hauswirt|utility/i, "mdi:washing-machine"],
  [/treppe|stair/i, "mdi:stairs"], [/spiel|play/i, "mdi:toy-brick"], [/fitness|gym|sport/i, "mdi:dumbbell"],
];
const areaIcon = (area) => area.icon || (GUESS_ICONS.find(([re]) => re.test(area.name)) || [0, "mdi:texture-box"])[1];
const CONSUMER_ICONS = [
  [/klima|air.?con|\bac\b|split/i, "mdi:air-conditioner"], [/sp(ü|ue|u)h?l|dish|geschirr/i, "mdi:dishwasher"],
  [/wasch|wash/i, "mdi:washing-machine"], [/trockner|dryer/i, "mdi:tumble-dryer"],
  [/w(ä|ae)rmepumpe|heat.?pump/i, "mdi:heat-pump"], [/wallbox|charger|lade/i, "mdi:ev-station"],
  [/herd|ofen|oven|stove|cook/i, "mdi:stove"], [/kamin|fire|heiz/i, "mdi:fireplace"],
  [/3d|drucker|printer/i, "mdi:printer-3d"], [/pool/i, "mdi:pool"], [/sauna/i, "mdi:sauna"],
  [/k(ü|ue)hl|fridge|freez|gefrier/i, "mdi:fridge"], [/pc|computer|server|nas/i, "mdi:desktop-tower"],
  [/tv|fernseh/i, "mdi:television"], [/boiler|wasser|water/i, "mdi:water-boiler"],
];
const consumerIcon = (hass, id) => {
  const e = hass.entities?.[id];
  if (e?.icon) return e.icon;
  const text = id + " " + entityName(hass, id);
  return (CONSUMER_ICONS.find(([re]) => re.test(text)) || [0, "mdi:flash"])[1];
};

/* ------------------------------------------------------------------ data from the integration */

let cfgPromise = null;
let cfgCache = null;
const loadConfig = (hass, fresh = false) => {
  if (!fresh && cfgPromise) return cfgPromise;
  cfgPromise = hass.callWS({ type: "bento_home/config" }).then((c) => (cfgCache = c)).catch((e) => {
    cfgPromise = null;
    throw e;
  });
  return cfgPromise;
};

/* Energy settings and today's totals, shared by all cards, refreshed every 5 minutes. */
let energyCache = { at: 0, promise: null, data: null };
const statIds = (prefs) => {
  const out = { gridIn: [], gridOut: [], solar: [], batIn: [], batOut: [], gas: [], water: [], devices: [] };
  for (const s of prefs?.energy_sources || []) {
    if (s.type === "grid") {
      if (s.stat_energy_from) out.gridIn.push(s.stat_energy_from);
      if (s.stat_energy_to) out.gridOut.push(s.stat_energy_to);
      for (const f of s.flow_from || []) out.gridIn.push(f.stat_energy_from);
      for (const f of s.flow_to || []) out.gridOut.push(f.stat_energy_to);
    } else if (s.type === "solar") out.solar.push(s.stat_energy_from);
    else if (s.type === "gas") out.gas.push(s.stat_energy_from);
    else if (s.type === "water") out.water.push(s.stat_energy_from);
    else if (s.type === "battery") {
      out.batOut.push(s.stat_energy_from);
      out.batIn.push(s.stat_energy_to);
    }
  }
  for (const d of prefs?.device_consumption || []) out.devices.push(d);
  return out;
};
const loadEnergyToday = (hass) => {
  const now = Date.now();
  if (energyCache.promise && now - energyCache.at < 300000) return energyCache.promise;
  energyCache.at = now;
  energyCache.promise = (async () => {
    let prefs;
    try {
      prefs = await hass.callWS({ type: "energy/get_prefs" });
    } catch (e) {
      return { prefs: null, ids: statIds(null), today: {} };
    }
    const ids = statIds(prefs);
    const all = [...ids.gridIn, ...ids.gridOut, ...ids.solar, ...ids.batIn, ...ids.batOut, ...ids.devices.map((d) => d.stat_consumption)].filter(Boolean);
    const other = [...ids.gas, ...ids.water].filter(Boolean);
    const today = {};
    const units = {};
    if (other.length) {
      try {
        const meta = await hass.callWS({ type: "recorder/get_statistics_metadata", statistic_ids: other });
        for (const m of meta || []) units[m.statistic_id] = m.statistics_unit_of_measurement || m.display_unit_of_measurement || "";
      } catch (e) { /* units stay empty */ }
    }
    await Promise.all([...new Set([...all, ...other])].map(async (id) => {
      try {
        const msg = { type: "recorder/statistic_during_period", statistic_id: id, calendar: { period: "day" }, types: ["change"] };
        if (!other.includes(id)) msg.units = { energy: "kWh" };
        const r = await hass.callWS(msg);
        today[id] = r && typeof r.change === "number" ? r.change : null;
      } catch (e) {
        today[id] = null;
      }
    }));
    const sum = (list) => (list.length && list.some((i) => today[i] != null) ? list.reduce((a, i) => a + (today[i] || 0), 0) : null);
    const totals = { gridIn: sum(ids.gridIn), gridOut: sum(ids.gridOut), solar: sum(ids.solar), batIn: sum(ids.batIn), batOut: sum(ids.batOut),
      gas: sum(ids.gas), water: sum(ids.water), gasUnit: units[ids.gas[0]] || "", waterUnit: units[ids.water[0]] || "" };
    if (totals.gridIn !== null || totals.solar !== null) {
      totals.home = (totals.gridIn || 0) + (totals.solar || 0) + (totals.batOut || 0) - (totals.gridOut || 0) - (totals.batIn || 0);
    } else totals.home = null;
    const [costs, forecast] = await Promise.all([
      loadCosts(hass, prefs, ids, totals).catch(() => null),
      loadForecast(hass, prefs).catch(() => null),
    ]);
    return (energyCache.data = { prefs, ids, today, totals, costs, forecast });
  })();
  return energyCache.promise;
};

/* Money: from the energy settings first, Bento's own price fields only when those are empty. */
const currency = (hass) => hass?.config?.currency || "EUR";
const fmtMoney = (hass, v) => (v === null || v === undefined ? "–"
  : Number(v).toLocaleString(locale(hass), { style: "currency", currency: currency(hass), minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const fmtPrice = (hass, v) => {
  if (v === null || v === undefined || isNaN(v)) return "–";
  if (currency(hass) === "EUR") return Number(v * 100).toLocaleString(locale(hass), { maximumFractionDigits: 1 }) + " ct";
  return Number(v).toLocaleString(locale(hass), { style: "currency", currency: currency(hass), maximumFractionDigits: 3 });
};
const todayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const statChange = async (hass, id) => {
  try {
    const r = await hass.callWS({ type: "recorder/statistic_during_period", statistic_id: id, calendar: { period: "day" }, types: ["change"] });
    return r && typeof r.change === "number" ? r.change : null;
  } catch (e) { return null; }
};
// Some tariffs report cents per kWh; everything is calculated in the currency itself.
const priceFactor = (hass, entity) => (/ct|cent/i.test(st(hass, entity)?.attributes.unit_of_measurement || "") ? 0.01 : 1);
const priceNow = (hass, entity) => { const v = num(hass, entity); return v === null ? null : v * priceFactor(hass, entity); };
const PRICE_AVG_ATTRS = ["avg_price", "average", "average_price", "price_average", "mean", "mean_price", "today_avg", "avg"];
// Today's hourly energy multiplied by the price of that hour; a missing price history falls back to the current price.
async function priced(hass, energyIds, entity, fixed, kwh) {
  if (!entity) return fixed !== null && fixed !== undefined ? kwh * Number(fixed) : null;
  const now = priceNow(hass, entity);
  const f = priceFactor(hass, entity);
  let r = null;
  try {
    r = await hass.callWS({ type: "recorder/statistics_during_period", start_time: todayStart().toISOString(),
      statistic_ids: [...energyIds, entity], period: "hour", types: ["change", "mean"], units: { energy: "kWh" } });
  } catch (e) { r = null; }
  const prices = new Map(((r && r[entity]) || []).filter((x) => typeof x.mean === "number").map((x) => [Number(new Date(x.start)), x.mean * f]));
  if (!prices.size) return now !== null ? kwh * now : null;
  let total = 0;
  for (const id of energyIds) {
    for (const x of (r && r[id]) || []) {
      const p = prices.get(Number(new Date(x.start)));
      total += (x.change || 0) * (typeof p === "number" ? p : now || 0);
    }
  }
  return total;
}
async function priceMean(hass, entity) {
  const s = st(hass, entity);
  if (!s) return null;
  const f = priceFactor(hass, entity);
  for (const k of PRICE_AVG_ATTRS) if (typeof s.attributes[k] === "number") return s.attributes[k] * f;
  for (const k of ["today", "raw_today", "prices_today"]) {
    const list = s.attributes[k];
    if (Array.isArray(list) && list.length) {
      const vals = list.map((x) => (typeof x === "number" ? x : Number(x?.value ?? x?.price ?? x?.total))).filter((x) => !isNaN(x));
      if (vals.length) return (vals.reduce((a, b) => a + b, 0) / vals.length) * f;
    }
  }
  try {
    const r = await hass.callWS({ type: "recorder/statistics_during_period", start_time: todayStart().toISOString(), statistic_ids: [entity], period: "hour", types: ["mean"] });
    const vals = ((r && r[entity]) || []).map((x) => x.mean).filter((x) => typeof x === "number");
    return vals.length >= 3 ? (vals.reduce((a, b) => a + b, 0) / vals.length) * f : null;
  } catch (e) { return null; }
}
async function loadCosts(hass, prefs, ids, totals) {
  const o = cfgCache?.options || {};
  const imp = [], exp = [];
  for (const s of prefs?.energy_sources || []) {
    if (s.type !== "grid") continue;
    if (s.stat_energy_from) imp.push({ stat: s.stat_energy_from, cost: s.stat_cost, ent: s.entity_energy_price, num: s.number_energy_price });
    if (s.stat_energy_to) exp.push({ stat: s.stat_energy_to, cost: s.stat_compensation, ent: s.entity_energy_price_export, num: s.number_energy_price_export });
    for (const f of s.flow_from || []) imp.push({ stat: f.stat_energy_from, cost: f.stat_cost, ent: f.entity_energy_price, num: f.number_energy_price });
    for (const f of s.flow_to || []) exp.push({ stat: f.stat_energy_to, cost: f.stat_compensation, ent: f.entity_energy_price, num: f.number_energy_price });
  }
  let info = null;
  if (imp.length || exp.length) { try { info = await hass.callWS({ type: "energy/info" }); } catch (e) { info = null; } }
  const sensors = info?.cost_sensors || {};
  const sumOf = async (list) => {
    let total = null;
    for (const x of list) {
      const id = x.cost || sensors[x.stat];
      if (!id) continue;
      const v = await statChange(hass, id);
      if (v !== null) total = (total || 0) + v;
    }
    return total;
  };
  let cost = await sumOf(imp);
  let comp = await sumOf(exp);
  const has = (v) => v !== null && v !== undefined && v !== "";
  const priceEntity = imp.find((x) => x.ent)?.ent || o.price_entity || null;
  const priceFixed = imp.find((x) => has(x.num))?.num ?? (has(o.price_fixed) ? o.price_fixed : null);
  if (cost === null && (o.price_entity || has(o.price_fixed)) && totals.gridIn !== null) {
    cost = await priced(hass, ids.gridIn, o.price_entity, o.price_fixed, totals.gridIn);
  }
  if (comp === null && (o.feed_in_entity || has(o.feed_in_fixed)) && totals.gridOut) {
    comp = await priced(hass, ids.gridOut, o.feed_in_entity, o.feed_in_fixed, totals.gridOut);
  }
  const price = priceEntity ? priceNow(hass, priceEntity) : priceFixed !== null ? Number(priceFixed) : null;
  const mean = priceEntity ? await priceMean(hass, priceEntity) : null;
  if (cost === null && comp === null && price === null) return null;
  return { cost, comp, price, mean, priceEntity, avg: cost !== null && totals.gridIn > 0.05 ? cost / totals.gridIn : null };
}
// Dynamic tariffs only: how the price right now compares with today's average.
const priceLevel = (c) => {
  if (!c || !c.priceEntity || c.price === null || !c.mean) return null;
  if (c.price <= c.mean * 0.9) return "low";
  if (c.price >= c.mean * 1.1) return "high";
  return "mid";
};

/* Solar forecast from the energy settings (Forecast.Solar, Solcast, ...), if the user turned it on. */
async function loadForecast(hass, prefs) {
  // Only when switched on in the energy step.
  if (!cfgCache?.options?.solar_forecast) return null;
  if (!(prefs?.energy_sources || []).some((s) => s.type === "solar" && (s.config_entry_solar_forecast || []).length)) return null;
  const r = await hass.callWS({ type: "energy/solar_forecast" });
  const hours = new Map();
  for (const e of Object.values(r || {})) {
    for (const [k, v] of Object.entries(e?.wh_hours || {})) {
      const ms = Number(new Date(k));
      hours.set(ms, (hours.get(ms) || 0) + Number(v || 0));
    }
  }
  return forecastSummary(hours, Date.now());
}
function forecastSummary(hours, now) {
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const end = Number(start) + 86400000;
  const today = [...hours.entries()].filter(([ms]) => ms >= Number(start) && ms < end).sort((a, b) => a[0] - b[0]);
  if (!today.length) return null;
  let remaining = 0, total = 0;
  for (const [ms, wh] of today) {
    total += wh;
    if (ms >= now) remaining += wh;
    else if (ms + 3600000 > now) remaining += wh * (1 - (now - ms) / 3600000);
  }
  // The sunniest stretch: around the peak, every hour with at least 70 % of it.
  const max = Math.max(...today.map((x) => x[1]));
  let best = null;
  if (max > 0) {
    const i = today.findIndex((x) => x[1] === max);
    let a = i, b = i;
    while (a > 0 && today[a - 1][1] >= max * 0.7) a--;
    while (b < today.length - 1 && today[b + 1][1] >= max * 0.7) b++;
    const from = Math.max(today[a][0], now), to = today[b][0] + 3600000;
    if (to > now + 1800000) best = { from, to };
  }
  return { remaining: remaining / 1000, total: total / 1000, best };
}
const fmtHour = (hass, ms) => new Date(ms).toLocaleTimeString(locale(hass), { hour: "2-digit", minute: "2-digit" });

/* ------------------------------------------------------------------ model: rooms and entities */

const usable = (hass, e) => e && !e.hidden && !e.entity_category && hass.states[e.entity_id];
const isHeatingSensor = (text) => /vorlauf|r(ü|ue|u)cklauf|flow|return|warmwasser|boiler|speicher|hot.?water|puffer|buffer/i.test(text);

function buildModel(hass, cfg) {
  const o = cfg.options || {};
  const hidden = new Set(o.hidden_areas || []);
  const floors = Object.values(hass.floors || {});
  const floorIndex = new Map(floors.map((f, i) => [f.floor_id, i]));
  // Rooms the user picked, in the order of the list; without a choice all areas by floor.
  const picked = Array.isArray(o.room_areas) ? o.room_areas : null;
  // "Like Home Assistant": floors and areas in the order dragged into place under Settings → Areas.
  const areaIndex = new Map(Object.keys(hass.areas || {}).map((id, i) => [id, i]));
  const haOrder = (x, y) => (floorIndex.get(x.floor_id) ?? 999) - (floorIndex.get(y.floor_id) ?? 999) || (areaIndex.get(x.area_id) ?? 0) - (areaIndex.get(y.area_id) ?? 0);
  const areas = picked
    ? picked.map((id) => hass.areas?.[id]).filter(Boolean).sort((x, y) => (o.room_order === "list" ? 0 : haOrder(x, y)))
    : Object.values(hass.areas || {})
      .filter((a) => !hidden.has(a.area_id))
      .map((a, i) => ({ a, i }))
      .sort((x, y) => (floorIndex.get(x.a.floor_id) ?? 999) - (floorIndex.get(y.a.floor_id) ?? 999) || x.i - y.i)
      .map((x) => x.a);
  const byArea = new Map(areas.map((a) => [a.area_id, []]));
  for (const e of Object.values(hass.entities || {})) {
    if (!usable(hass, e)) continue;
    const area = areaOf(hass, e.entity_id);
    if (byArea.has(area)) byArea.get(area).push(e.entity_id);
  }
  const dc = (id) => st(hass, id)?.attributes.device_class;
  const dom = (id) => id.split(".")[0];
  const apps = cfg.appliances || [];
  const rooms = areas.map((a) => {
    const ids = byArea.get(a.area_id);
    const sensors = ids.filter((id) => dom(id) === "sensor");
    const pick = (cls) => sensors.find((id) => dc(id) === cls && !isHeatingSensor(id + " " + (st(hass, id).attributes.friendly_name || "")));
    const climates = ids.filter((id) => dom(id) === "climate");
    const lights = ids.filter((id) => dom(id) === "light" && !st(hass, id).attributes.entity_id);
    const windows = ids.filter((id) => dom(id) === "binary_sensor" && ["window", "door", "opening", "garage_door"].includes(dc(id)));
    const covers = ids.filter((id) => dom(id) === "cover");
    const co2 = sensors.find((id) => dc(id) === "carbon_dioxide") || null;
    const others = ids.filter((id) => ["switch", "fan", "media_player", "vacuum", "lock", "humidifier", "water_heater", "valve", "lawn_mower", "input_boolean", "siren"].includes(dom(id)));
    return {
      id: a.area_id, name: a.name, icon: areaIcon(a), floor: a.floor_id || null,
      temp: pick("temperature") || null, hum: pick("humidity") || null, co2,
      climates, lights, windows, covers, others,
      appliances: apps.filter((ap) => areaOf(hass, ap.power) === a.area_id),
    };
  }).filter((r) => r.temp || r.climates.length || r.lights.length || r.windows.length || r.covers.length || r.others.length);
  const all = (domain) => Object.values(hass.entities || {}).filter((e) => usable(hass, e) && dom(e.entity_id) === domain).map((e) => e.entity_id);
  const garages = all("cover").filter((id) => ["garage", "gate"].includes(dc(id)));
  const locks = [...all("lock"), ...(o.door_openers || [])].filter((id) => hass.states[id]);
  const covers = (o.covers || []).filter((id) => hass.states[id]);
  const allOff = (o.all_off && o.all_off.length ? o.all_off : all("light")).filter((id) => hass.states[id]);
  const consumers = [...new Set([...(o.consumers || []), ...apps.map((a) => a.power)])].filter((id) => hass.states[id]);
  // Maintenance entities are often "diagnostic" or "config", so only hidden ones are skipped here.
  const any = (domain) => Object.values(hass.entities || {}).filter((e) => e && !e.hidden && hass.states[e.entity_id] && dom(e.entity_id) === domain).map((e) => e.entity_id);
  const bins = any("binary_sensor");
  const safety = bins.filter((id) => ["smoke", "carbon_monoxide", "gas", "moisture", "safety", "heat"].includes(dc(id)));
  const openings = bins.filter((id) => ["window", "door", "opening", "garage_door"].includes(dc(id)));
  const alarms = all("alarm_control_panel");
  const cameras = ((o.cameras && o.cameras.length) ? o.cameras : any("camera")).filter((id) => hass.states[id]);
  const persons = any("person");
  const players = all("media_player");
  const robots = [...all("vacuum"), ...all("lawn_mower")];
  const batteries = [
    // The home battery's charge level is energy, not maintenance.
    // Phones from the companion app report their own battery; that is not maintenance either.
    ...any("sensor").filter((id) => dc(id) === "battery" && st(hass, id).attributes.unit_of_measurement === "%" && id !== o.battery_soc && hass.entities?.[id]?.platform !== "mobile_app"),
    ...bins.filter((id) => dc(id) === "battery"),
  ];
  const updates = any("update");
  const calendars = ((o.calendars && o.calendars.length) ? o.calendars : any("calendar").filter((id) => id !== o.waste_calendar)).filter((id) => hass.states[id]);
  const roomOf = (id) => areaOf(hass, id);
  // A garage drive's own state can be wrong; a door contact on the same device or in the same room wins.
  const contacts = bins.filter((id) => ["garage_door", "door", "opening"].includes(dc(id)));
  const garageContacts = {};
  for (const cid of garages) {
    const dev = hass.entities?.[cid]?.device_id;
    let hit = dev ? contacts.find((id) => hass.entities?.[id]?.device_id === dev) : null;
    if (!hit) {
      const words = entityName(hass, cid).toLowerCase().split(/[\s_]+/).filter((w) => w.length > 2 && !/garage|tor|cover|door|gate|state/.test(w));
      hit = contacts.find((id) => areaOf(hass, id) === areaOf(hass, cid) && (words.length ? words.every((w) => entityName(hass, id).toLowerCase().includes(w)) : dc(id) === "garage_door")) || null;
    }
    if (hit) garageContacts[cid] = hit;
  }
  // Floors that really hold rooms, in Home Assistant's order; one floor or none means no grouping.
  const usedFloors = [...new Set(rooms.map((r) => r.floor))];
  const floorList = usedFloors.length >= 2
    ? usedFloors.map((id) => ({ id, name: id ? (hass.floors?.[id]?.name || id) : null, i: id ? floorIndex.get(id) ?? 500 : 999 }))
      .sort((a, b) => a.i - b.i).map(({ id, name }) => ({ id, name }))
    : [];
  return {
    floorList,
    rooms, garages, locks, covers, allOff, consumers, appliances: apps, options: o, modules: new Set(o.modules || []),
    safety, openings, alarms, cameras, persons, players, robots, batteries, updates, calendars, roomOf, garageContacts,
  };
}

/* ------------------------------------------------------------------ dialogs */

let helpersPromise = null;
const cardHelpers = () => (helpersPromise = helpersPromise || window.loadCardHelpers());
const createNative = async (conf, hass) => {
  const helpers = await cardHelpers();
  const el = helpers.createCardElement(conf);
  el.hass = hass;
  return el;
};

/** A dark dialog in the page, independent of browser_mod. Resolves true on confirm. */
function dialog({ title, text, cards, confirm, hass, timeout, wide }) {
  return new Promise((resolve) => {
    const t = tr(hass);
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      .bg{position:fixed;inset:0;z-index:9000;background:rgba(3,6,12,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,Roboto,Arial,sans-serif}
      .box{${DARK_VARS}width:min(${wide ? 860 : 460}px,100%);max-height:86vh;overflow:auto;background:${T.c};border:1px solid ${T.line2};border-radius:26px;padding:20px;color:${T.t};box-shadow:0 20px 60px rgba(0,0,0,.5)}
      h2{margin:0 0 12px;font-size:18px;font-weight:600}
      p{margin:0 0 12px;color:${T.m};font-size:14px;line-height:1.45}
      .cards{display:flex;flex-direction:column;gap:8px}
      .row{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}
      button{font:inherit;font-size:14px;font-weight:600;border:0;border-radius:14px;padding:11px 18px;cursor:pointer;color:${T.t};background:${T.c2}}
      button.go{background:${T.co};color:#0b0f14}
    </style><div class="bg"><div class="box"><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}<div class="cards"></div>
      <div class="row">${confirm ? `<button class="no">${esc(t.cancel)}</button><button class="go">${esc(confirm)}</button>` : `<button class="no">${esc(t.ok)}</button>`}</div></div></div>`;
    const list = root.querySelector(".cards");
    const natives = [];
    let timer = null;
    const close = (val) => {
      clearInterval(timer);
      host.remove();
      resolve(val);
    };
    root.querySelector(".bg").addEventListener("click", (e) => e.target.classList.contains("bg") && close(false));
    root.querySelector(".no").addEventListener("click", () => close(false));
    root.querySelector(".go")?.addEventListener("click", () => close(true));
    document.body.appendChild(host);
    if (timeout) setTimeout(() => host.isConnected && close(false), timeout);
    if (cards?.length) {
      Promise.all(cards.map((c) => createNative(c, getHass() || hass))).then((els) => {
        els.forEach((el) => { list.appendChild(el); natives.push(el); });
        timer = setInterval(() => { const h = getHass(); if (h) natives.forEach((n) => (n.hass = h)); }, 700);
      });
    }
  });
}

/* ------------------------------------------------------------------ security and maintenance checks */

const SECURE_LOCK = ["locked"];
/** Everything that is open, unlocked or triggered, as [entity, kind]. */
const securityIssues = (hass, ids) => {
  const out = [];
  for (const id of ids || []) {
    const s = st(hass, id);
    if (!s) continue;
    const d = id.split(".")[0];
    const cls = s.attributes.device_class;
    if (d === "binary_sensor" && s.state === "on") out.push([id, ["window", "door", "opening", "garage_door"].includes(cls) ? "open" : "alarm"]);
    else if (d === "lock" && !SECURE_LOCK.includes(s.state) && s.state !== "unavailable") out.push([id, "open"]);
    else if (d === "cover" && !["closed", "unavailable"].includes(s.state)) out.push([id, "open"]);
    else if (d === "alarm_control_panel" && s.state === "triggered") out.push([id, "alarm"]);
  }
  return out;
};
const LOW_BATTERY = 20;
const maintenanceIssues = (hass, batteries, updates) => {
  const low = (batteries || []).filter((id) => {
    const s = st(hass, id);
    if (!s) return false;
    if (id.startsWith("binary_sensor.")) return s.state === "on";
    const n = parseFloat(s.state);
    return Number.isFinite(n) && n < LOW_BATTERY;
  });
  const upd = (updates || []).filter((id) => st(hass, id)?.state === "on");
  return { low, upd };
};

/* ------------------------------------------------------------------ base card */

class BentoCard extends HTMLElement {
  setConfig(config) {
    this._c = safeConfig(config || {});
    this._sig = null;
    if (this._hass) this._update();
  }
  set hass(hass) {
    this._hass = hass;
    this._update();
  }
  get hass() { return this._hass; }
  getCardSize() { return 2; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  /** Entities whose changes trigger a redraw; null redraws on every update. */
  _watch() { return null; }
  _extra() { return ""; }
  _update() {
    if (!this._c || !this._hass) return;
    const w = this._watch();
    const sig = w ? w.map((id) => { const s = this._hass.states[id]; return s ? s.state + "|" + s.last_updated : "-"; }).join(",") + "#" + this._extra() + "#" + lang(this._hass) : NaN;
    if (sig === this._sig) return;
    this._sig = sig;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (ev) => this._click(ev));
    }
    this._draw();
  }
  _click(ev) {
    const el = ev.target.closest("[data-a]");
    if (!el) return;
    ev.stopPropagation();
    this._act(el.dataset.a, el.dataset.v, el);
  }
  async _act(a, v) {
    const h = this._hass;
    if (a === "info") moreInfo(this, v);
    else if (a === "nav") navigate(v);
    else if (a === "toggle") h.callService("homeassistant", "toggle", { entity_id: v });
  }
}
const define = (tag, cls, name, description) => {
  if (customElements.get(tag)) return;
  customElements.define(tag, cls);
  window.customCards = window.customCards || [];
  if (name) window.customCards.push({ type: tag, name: "Bento · " + name, description: description || "", preview: false });
};

/* ------------------------------------------------------------------ cards */

class BentoLabel extends BentoCard {
  _watch() { return []; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  _draw() {
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}</style><div style="display:flex;align-items:center;gap:8px;padding:10px 4px 2px 6px" class="lbl">
      <span style="width:7px;height:7px;border-radius:50%;background:${this._c.color || T.lime};flex:none"></span>${esc(this._c.name)}</div>`;
  }
}

class BentoClock extends BentoCard {
  connectedCallback() { this._tm = setInterval(() => { this._sig = null; this._update(); }, 20000); }
  disconnectedCallback() { clearInterval(this._tm); }
  _watch() { return [this._c.weather, ...(this._c.persons || [])].filter(Boolean); }
  _extra() { return new Date().getMinutes(); }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    const d = new Date();
    const hr = d.getHours();
    const greet = t.greet[hr < 5 ? 0 : hr < 11 ? 1 : hr < 17 ? 2 : hr < 22 ? 3 : 0];
    // A 12-hour clock keeps AM/PM small next to the digits instead of wrapping.
    const parts = new Intl.DateTimeFormat(locale(h), { hour: "2-digit", minute: "2-digit" }).formatToParts(d);
    const digits = parts.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();
    const period = parts.find((p) => p.type === "dayPeriod")?.value || "";
    const date = d.toLocaleDateString(locale(h), { weekday: "long", day: "numeric", month: "long" });
    const w = st(h, this._c.weather);
    let wx = "";
    if (w) {
      const x = WEATHER[w.state] || ["mdi:weather-cloudy", w.state, w.state];
      const temp = w.attributes.temperature;
      wx = `<div class="wx press" data-a="info" data-v="${esc(w.entity_id)}">${icon(x[0], T.am, 30)}<div style="line-height:1.1"><div style="font-size:24px;font-weight:600">${temp === undefined ? "–" : Math.round(temp)}°</div><div class="muted" style="font-size:11px;white-space:nowrap">${esc(lang(h) === "de" ? x[1] : x[2])}</div></div></div>`;
    }
    const big = this._c.size === "large";
    const people = (this._c.persons || []).map((id) => st(h, id)).filter(Boolean).map((p) => {
      const home = p.state === "home";
      const name = p.attributes.friendly_name || p.entity_id;
      const pic = p.attributes.entity_picture;
      const inner = pic ? `<img src="${esc(h.hassUrl ? h.hassUrl(pic) : pic)}" alt="">` : esc(name.trim().slice(0, 1).toUpperCase());
      return `<div class="pp press" data-a="info" data-v="${esc(p.entity_id)}" title="${esc(name)}" style="border-color:${home ? T.mint : T.off};opacity:${home ? 1 : 0.45}">${inner}</div>`;
    }).join("");
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
      .card{padding:18px 18px 16px;height:${this._c.height || "156px"};display:flex;align-items:flex-end;justify-content:space-between}
      .wx{display:flex;align-items:center;gap:10px;flex:none;padding-left:16px;margin-left:12px;border-left:1px solid ${T.line2}}
      .time{font-size:${big ? "min(84px, 10vh, 7vw)" : "60px"};font-weight:200;line-height:1;letter-spacing:-2px;margin:2px 0 6px;white-space:nowrap}
      .time small{font-size:.32em;font-weight:500;letter-spacing:0;margin-left:6px;color:${T.m}}
      .people{position:absolute;top:14px;right:16px;display:flex;gap:6px}
      .pp{width:28px;height:28px;border-radius:50%;border:2px solid;overflow:hidden;display:flex;align-items:center;justify-content:center;background:${T.c2};font-size:12px;font-weight:600}
      .pp img{width:100%;height:100%;object-fit:cover}
    </style><div class="card">${people ? `<div class="people">${people}</div>` : ""}<div><div class="muted" style="font-size:13px;font-weight:500">${esc(greet)}</div><div class="time">${esc(digits)}${period ? `<small>${esc(period)}</small>` : ""}</div><div class="muted" style="font-size:13px">${esc(date)}</div></div>${wx}</div>`;
  }
}

/* Room tile: temperature, open windows, lights, every heat source of the room. */
class BentoRoom extends BentoCard {
  _watch() {
    const r = this._c.room;
    return [r.temp, r.hum, r.co2, ...r.windows, ...r.lights, ...r.climates, ...r.appliances.flatMap((a) => [a.power, a.status])].filter(Boolean);
  }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 6, rows: "auto" }; }
  _draw() {
    const h = this._hass;
    const r = this._c.room;
    const t = tr(h);
    const open = r.windows.filter((id) => st(h, id)?.state === "on");
    const lightsOn = r.lights.filter((id) => st(h, id)?.state === "on");
    let temp = num(h, r.temp);
    if (temp === null && r.climates.length) temp = st(h, r.climates[0])?.attributes.current_temperature ?? null;
    const hum = num(h, r.hum);
    const bad = open.length > 0;
    const tc = temp === null ? T.d : temp >= 26 ? T.am : temp <= 17 ? T.sky : T.t;
    const pills = [];
    const pill = (ic, col, text, glow, a, v) => pills.push(
      `<div class="pill" ${a ? `data-a="${a}" data-v="${esc(v)}"` : ""} style="background:${col}${glow ? "3a" : "22"};${glow ? `box-shadow:0 0 12px ${col}99;` : ""}color:${col}">${icon(ic, col, 13)}${text ? `<span>${esc(text)}</span>` : ""}</div>`);
    for (const id of r.climates) {
      const s = st(h, id);
      if (!s) continue;
      const off = ["off", "unavailable"].includes(s.state);
      const target = s.attributes.temperature;
      const label = off ? t.off : target != null ? fmtN(h, target) + "°" : "";
      const isAc = (s.attributes.hvac_modes || []).includes("cool");
      if (!isAc) {
        pill("mdi:radiator", s.attributes.hvac_action === "heating" ? T.am : T.d, label, false, "info", id);
      } else {
        const m = s.state;
        const col = off ? T.d : m === "heat" ? T.co : m === "cool" ? T.sky : m === "heat_cool" || m === "auto" ? "#ffd84d" : T.mint;
        const ic = m === "heat" ? "mdi:fire" : m === "cool" ? "mdi:snowflake" : m === "dry" ? "mdi:water-percent" : m === "fan_only" ? "mdi:fan" : "mdi:air-conditioner";
        pill(ic, col, label, !off, "info", id);
      }
    }
    for (const ap of r.appliances) {
      const status = st(h, ap.status)?.state;
      const p = watts(h, ap.power);
      if (status === "running" || (status == null && p !== null && p > 5)) {
        pill(APP_ICON[ap.kind], T.vi, pills.length >= 2 ? "" : p !== null ? fmtW(h, p) : t.running, false, "info", ap.status || ap.power);
      } else if (status === "finished") pill("mdi:check-circle", T.mint, pills.length >= 2 ? "" : t.finished, true, "info", ap.status);
    }
    const co2 = num(h, r.co2);
    if (co2 !== null && co2 >= 1000) pill("mdi:molecule-co2", co2 >= 1400 ? T.co : T.am, pills.length >= 2 ? "" : t.ventilate, false, "info", r.co2);
    // Humidity only counts in heated living rooms; garages and gardens are often damp.
    else if (hum !== null && hum >= 70 && !bad && r.climates.length) pill("mdi:water-alert", T.sky, pills.length >= 2 ? "" : t.humid, false, "info", r.hum);
    if (bad) pill("mdi:window-open-variant", T.co, pills.length >= 2 ? "" : open.length > 1 ? `${open.length} ${t.open}` : t.open, false, "info", open[0]);
    if (lightsOn.length) pill("mdi:lightbulb-on", T.am, "", false, "lights", r.id);
    // In a short tile (many rooms on a tablet) the name moves up next to the icon, so nothing is cut off.
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
      :host{container-type:size;height:${this._c.height || "136px"}}
      .card{padding:14px;height:100%;display:flex;flex-direction:column;justify-content:space-between;gap:6px;
        ${bad ? `background:linear-gradient(160deg, rgba(255,122,107,.20), ${T.c} 75%);border-color:rgba(255,122,107,.55)` : ""}}
      .top{display:flex;align-items:flex-start;gap:10px}
      .tv{margin-left:auto;text-align:right;flex:none}
      .temp{font-size:28px;font-weight:300;letter-spacing:-1px;line-height:1}
      .hum{font-size:11px;margin-top:3px}
      .pills{display:flex;gap:5px;flex-wrap:nowrap;min-height:22px;overflow:hidden}
      .pill{cursor:pointer;display:flex;align-items:center;gap:3px;padding:4px 8px 4px 6px;border-radius:12px;font-size:11px;font-weight:600;white-space:nowrap}
      .name,.nt{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .name{margin-bottom:6px}
      .nt{display:none;min-width:0;align-self:center}
      @container (max-height: 124px) {
        .card{padding:10px 12px;justify-content:center}
        .nt{display:block;flex:1;font-size:15px}
        .name{display:none}
        .chip{width:30px !important;height:30px !important;border-radius:11px !important}
        .temp{font-size:22px}
        .hum{display:none}
      }
      @container (max-height: 124px) and (max-width: 215px) {
        .card{padding:10px}
        .top{gap:7px}
        .nt{font-size:13px}
        .temp{font-size:18px;letter-spacing:-.5px}
        .chip{width:26px !important;height:26px !important}
      }
      @container (max-height: 84px) { .pills{display:none} }
    </style><div class="card press" data-a="nav" data-v="${esc(this._c.path)}">
      <div class="top">${chip(r.icon, bad ? T.co : T.sky, 20)}<div class="nt">${esc(r.name)}</div>
        <div class="tv"><div class="temp" style="color:${tc}">${temp === null ? "–" : fmtN(h, temp) + "°"}</div>
        ${hum === null ? "" : `<div class="muted hum">${Math.round(hum)} %</div>`}</div></div>
      <div><div class="name">${esc(r.name)}</div><div class="pills">${pills.join("")}</div></div></div>`;
  }
  async _act(a, v) {
    if (a === "lights") {
      const r = this._c.room;
      const h = this._hass;
      const sorted = [...r.lights].sort((x, y) => (st(h, y)?.state === "on") - (st(h, x)?.state === "on"));
      dialog({ hass: h, title: `${tr(h).lights} · ${r.name}`, cards: sorted.map((id) => ({ type: "tile", entity: id, features: st(h, id)?.attributes.supported_color_modes?.some((m) => m !== "onoff") ? [{ type: "light-brightness" }] : [] })) });
    } else super._act(a, v);
  }
}
const APP_ICON = { washer: "mdi:washing-machine", dryer: "mdi:tumble-dryer", dishwasher: "mdi:dishwasher" };

class BentoRoomHead extends BentoCard {
  _watch() { const r = this._c.room; return [r.temp, r.hum, ...r.windows].filter(Boolean); }
  _draw() {
    const h = this._hass;
    const r = this._c.room;
    const t = tr(h);
    const open = r.windows.filter((id) => st(h, id)?.state === "on").length;
    const temp = num(h, r.temp);
    const hum = num(h, r.hum);
    const stat = (ic, col, val, lab, id) => `<div class="press" ${id ? `data-a="info" data-v="${esc(id)}"` : ""} style="display:flex;align-items:center;gap:10px">${chip(ic, col, 18)}<div><div style="font-size:20px;font-weight:600">${val}</div><div class="muted" style="font-size:11px">${esc(lab)}</div></div></div>`;
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{padding:18px;display:flex;flex-direction:column;gap:16px}</style>
      <div class="card"><div style="display:flex;align-items:center;gap:14px">${chip(r.icon, open ? T.co : T.sky, 26)}<div style="font-size:26px;font-weight:600">${esc(r.name)}</div></div>
      <div style="display:flex;gap:22px;flex-wrap:wrap">
        ${r.temp ? stat("mdi:thermometer", T.am, temp === null ? "–" : fmtN(h, temp) + "°", t.temperature, r.temp) : ""}
        ${r.hum ? stat("mdi:water-percent", T.sky, hum === null ? "–" : Math.round(hum) + " %", t.humidity, r.hum) : ""}
        ${r.windows.length ? stat(open ? "mdi:window-open-variant" : "mdi:window-closed-variant", open ? T.co : T.mint, open ? `${open} ${t.open}` : t.closed, t.windows) : ""}
      </div></div>`;
  }
}

/* Generic big button: toggle, action with confirmation, navigation or a dialog. */
class BentoTile extends BentoCard {
  _watch() { return [this._c.entity, ...(this._c.watch || []), ...(this._c.updates || [])].filter(Boolean); }
  getGridOptions() { return { columns: 6, rows: "auto" }; }
  _isOn() {
    const h = this._hass;
    const c = this._c;
    if (c.entity) return ["on", "open", "playing", "unlocked", "home"].includes(st(h, c.entity)?.state);
    if (c.kind === "alloff") return (c.watch || []).some((id) => isActive(h, id));
    if (c.kind === "security") return securityIssues(h, c.watch).length > 0;
    if (c.kind === "maintenance") { const m = maintenanceIssues(h, c.watch, c.updates); return m.low.length + m.upd.length > 0; }
    return false;
  }
  _sub() {
    const h = this._hass;
    const c = this._c;
    const t = tr(h);
    if (c.kind === "alloff") {
      const n = (c.watch || []).filter((id) => isActive(h, id)).length;
      return n ? `${n} ${t.n_on}` : t.off;
    }
    if (c.kind === "security") {
      const issues = securityIssues(h, c.watch);
      const alarm = (c.watch || []).find((id) => id.startsWith("alarm_control_panel."));
      if (issues.some((x) => x[1] === "alarm")) return `${t.alert}: ${issues.filter((x) => x[1] === "alarm").length} ${t.triggered}`;
      if (issues.length) return `${issues.length} ${t.n_issues}`;
      return alarm && st(h, alarm) && h.formatEntityState ? `${t.all_safe} · ${h.formatEntityState(st(h, alarm))}` : t.all_safe;
    }
    if (c.kind === "maintenance") {
      const m = maintenanceIssues(h, c.watch, c.updates);
      const parts = [m.low.length ? `${m.low.length} ${t.n_batt}` : "", m.upd.length ? `${m.upd.length} ${t.n_upd}` : ""].filter(Boolean);
      return parts.length ? parts.join(" · ") : t.all_good;
    }
    if (c.kind === "cameras") return `${(c.watch || []).length} ${t.n_cams}`;
    if (c.kind === "locks") {
      const locks = (c.watch || []).filter((id) => id.startsWith("lock."));
      const open = locks.filter((id) => ["unlocked", "open", "opening", "unlocking"].includes(st(h, id)?.state)).length;
      return locks.length ? (open ? `${open} ${t.n_open}` : `${locks.length} ${t.n_locked}`) : `${(c.watch || []).length}`;
    }
    if (c.entity) {
      const s = st(h, c.entity);
      if (!s) return "–";
      if (["script", "scene", "button", "input_button"].includes(c.entity.split(".")[0])) return "";
      return s.state === "on" ? t.on : s.state === "off" ? t.off : h.formatEntityState ? h.formatEntityState(s) : s.state;
    }
    return c.sub || "";
  }
  _draw() {
    const c = this._c;
    const h = this._hass;
    const on = this._isOn() && c.kind !== "alloff";
    const col = c.kind === "security" && !on ? T.mint : c.color || T.sky;
    const dk = "#0b0f14";
    const ic = c.icon || (c.entity && (st(h, c.entity)?.attributes.icon || h.entities?.[c.entity]?.icon)) || "mdi:gesture-tap";
    const name = c.name || (c.entity ? entityName(h, c.entity) : "");
    const sub = this._sub();
    const bs = c.big ? 56 : 38;
    const box = `<div class="chip" style="width:${bs}px;height:${bs}px;border-radius:${c.big ? 20 : 14}px;background:${on ? "rgba(0,0,0,.14)" : col + "26"}">${icon(ic, on ? dk : col, c.big ? 32 : 22)}</div>`;
    const lab = `<div style="min-width:0"><div style="font-size:${c.big ? 17 : 14}px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</div>${sub ? `<div style="font-size:11px;color:${on ? "rgba(0,0,0,.62)" : T.m}">${esc(sub)}</div>` : ""}</div>`;
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
      .card{border-radius:22px;height:${c.vertical ? c.height || "98px" : c.height || "66px"};padding:0 12px;display:flex;align-items:center;gap:12px;color:${on ? dk : T.t};
        background:${on ? col : T.c};border-color:${on ? "transparent" : T.line};
        ${c.vertical ? "flex-direction:column;justify-content:center;gap:8px;text-align:center" : ""}}
    </style><div class="card press" data-a="tap">${box}${lab}</div>`;
  }
  async _act(a) {
    if (a !== "tap") return;
    const c = this._c;
    const h = this._hass;
    const t = tr(h);
    if (c.kind === "alloff") {
      const onIds = (c.watch || []).filter((id) => isActive(h, id));
      if (!onIds.length) return dialog({ hass: h, title: c.name, text: t.all_already_off });
      const ok = await dialog({ hass: h, title: c.name + "?", cards: onIds.map((id) => ({ type: "tile", entity: id })), confirm: onIds.some((id) => domainOf(id) === "cover") ? t.turn_off_close : t.turn_off });
      if (ok) turnAllOff(this._hass, onIds);
    } else if (c.kind === "locks") {
      dialog({
        hass: h, title: c.name,
        cards: (c.watch || []).map((id) => {
          const d = id.split(".")[0];
          if (d === "lock") return { type: "tile", entity: id, features: [{ type: "lock-commands" }] };
          const svc = d === "switch" ? "switch.turn_on" : d === "script" ? "script.turn_on" : d === "input_button" ? "input_button.press" : "button.press";
          const act = { action: "perform-action", perform_action: svc, target: { entity_id: id }, confirmation: { text: t.sure_door } };
          return { type: "tile", entity: id, icon: "mdi:door-open", hide_state: true, tap_action: act, icon_tap_action: act };
        }),
      });
    } else if (c.kind === "service") {
      if (c.confirm && !(await dialog({ hass: h, title: c.confirm, confirm: t.ok }))) return;
      const [domain, service] = c.service.split(".");
      h.callService(domain, service, c.data || {});
    } else if (c.navigate) navigate(c.navigate);
    else if (c.entity) {
      const d = c.entity.split(".")[0];
      if (d === "script") h.callService("script", "turn_on", { entity_id: c.entity });
      else if (d === "scene") h.callService("scene", "turn_on", { entity_id: c.entity });
      else if (["button", "input_button"].includes(d)) h.callService(d, "press", { entity_id: c.entity });
      else if (d === "media_player") moreInfo(this, c.entity);
      else h.callService("homeassistant", "toggle", { entity_id: c.entity });
    }
  }
}

class BentoGarage extends BentoCard {
  _watch() { return [this._c.entity, this._c.contact].filter(Boolean); }
  getGridOptions() { return { columns: 6, rows: "auto" }; }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    let s = st(h, this._c.entity)?.state;
    // While the drive moves, show that; otherwise trust the contact if there is one.
    const contact = st(h, this._c.contact)?.state;
    if (contact && !["opening", "closing"].includes(s)) s = contact === "on" ? "open" : contact === "off" ? "closed" : s;
    const map = { open: [t.opened, T.co], closed: [t.closed, T.mint], opening: [t.opening, T.am], closing: [t.closing, T.am] };
    const [txt, col] = map[s] || ["–", T.d];
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{border-radius:24px;height:${this._c.height || "70px"};padding:0 14px;display:flex;align-items:center;gap:12px}</style>
      <div class="card press" data-a="tap">${chip(this._c.icon || "mdi:garage-variant", col, 22)}<div style="min-width:0"><div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(entityName(h, this._c.entity))}</div><div style="font-size:16px;font-weight:600;color:${col}">${esc(txt)}</div></div></div>`;
  }
  async _act(a) {
    if (a !== "tap") return;
    const h = this._hass;
    const t = tr(h);
    if (await dialog({ hass: h, title: entityName(h, this._c.entity), text: t.sure_garage, confirm: t.ok })) {
      h.callService("cover", "toggle", { entity_id: this._c.entity });
    }
  }
}

/* Washer, dryer, dish washer: off / running with power and time / finished. */
class BentoAppliance extends BentoCard {
  _watch() { return [this._c.status, this._c.power].filter(Boolean); }
  _extra() { return Math.floor(Date.now() / 60000) + "|" + (this._kwh ?? ""); }
  connectedCallback() { this._tm = setInterval(() => this._update(), 30000); }
  disconnectedCallback() { clearInterval(this._tm); }
  getGridOptions() { return { columns: 6, rows: "auto" }; }
  /** Today's consumption from the optional energy sensor, refreshed every 10 minutes. */
  _loadKwh() {
    if (!this._c.energy || (this._kwhAt && Date.now() - this._kwhAt < 600000)) return;
    this._kwhAt = Date.now();
    this._hass.callWS({ type: "recorder/statistic_during_period", statistic_id: this._c.energy, calendar: { period: "day" }, types: ["change"], units: { energy: "kWh" } })
      .then((r) => { this._kwh = typeof r?.change === "number" ? r.change : null; this._sig = null; this._update(); })
      .catch(() => {});
  }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    this._loadKwh();
    const s = st(h, this._c.status);
    const p = watts(h, this._c.power);
    const status = s?.state || (p !== null && p > 5 ? "running" : "off");
    const name = t.appliance[this._c.kind] || entityName(h, this._c.power);
    let col = T.d, sub = t.off;
    if (status === "running") {
      col = T.vi;
      const since = s?.attributes.started_at ? Date.now() - Date.parse(s.attributes.started_at) : null;
      sub = [p !== null ? fmtW(h, p) : t.running, since !== null ? `${t.since} ${fmtMin(h, since)}` : ""].filter(Boolean).join(" · ");
    } else if (status === "finished") {
      col = T.mint;
      const ago = s?.attributes.finished_at ? Date.now() - Date.parse(s.attributes.finished_at) : null;
      sub = t.finished + (ago !== null ? ` · ${lang(h) === "de" ? "vor " + fmtMin(h, ago) : fmtMin(h, ago) + " ago"}` : "");
    }
    if (status === "off" && this._kwh > 0.005) sub = `${t.off} · ${t.today.toLowerCase()} ${fmtKwh(h, this._kwh)}`;
    const active = status !== "off";
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{border-radius:22px;height:${this._c.height || "70px"};padding:0 14px;display:flex;align-items:center;gap:12px;
      ${active ? `background:linear-gradient(135deg, ${col}2e, ${T.c} 70%);border-color:${col}55` : `background:${T.c}`}}</style>
      <div class="card press" data-a="info" data-v="${esc(this._c.status || this._c.power)}"><span style="${status === "running" ? "animation:bpulse 2s ease-in-out infinite;" : ""}display:flex">${chip(APP_ICON[this._c.kind] || "mdi:power-plug", active ? col : T.m, 20)}</span>
      <div style="min-width:0"><div style="font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</div><div style="font-size:12px;color:${active ? col : T.m};white-space:nowrap">${esc(sub)}</div></div></div>`;
  }
}

/* Energy flow with today's kWh above every node and the big consumers that are running. */
class BentoFlow extends BentoCard {
  connectedCallback() {
    this._ro = new ResizeObserver(() => { const w = this.clientWidth; const c = this._c?.fill && this.clientHeight > 0 && this.clientHeight < 330; if (Math.abs((this._w || 0) - w) > 40 || c !== this._compact) { this._w = w; this._compact = c; this._sig = null; this._update(); } });
    this._ro.observe(this);
    this._tm = setInterval(() => this._loadToday(), 300000);
  }
  disconnectedCallback() { this._ro?.disconnect(); clearInterval(this._tm); }
  _watch() {
    const o = this._c.o;
    return [o.grid_power, o.grid_export_power, ...(o.solar_power || []), o.battery_power, o.battery_charge_power, o.battery_soc, o.home_power, o.ev_power, ...this._c.consumers].filter(Boolean);
  }
  _extra() { return (this._today ? "t" : "") + "|" + (this._w || 0) + "|" + !!this._compact; }
  _loadToday() {
    if (!this._hass) return;
    loadEnergyToday(this._hass).then((d) => { this._today = d; this._sig = null; this._update(); }).catch(() => {});
  }
  _draw() {
    if (!this._today && !this._loading) { this._loading = true; this._loadToday(); }
    const h = this._hass;
    const t = tr(h);
    const o = this._c.o;
    const th = 15;
    let grid = o.grid_power ? (watts(h, o.grid_power) || 0) - (o.grid_export_power ? watts(h, o.grid_export_power) || 0 : 0) : null;
    const gin = grid !== null ? Math.max(grid, 0) : 0;
    const gout = grid !== null ? Math.max(-grid, 0) : 0;
    const hasPv = (o.solar_power || []).length > 0;
    const pv = sumWatts(h, o.solar_power);
    const hasBat = !!o.battery_power;
    const bat = hasBat ? (watts(h, o.battery_power) || 0) - (o.battery_charge_power ? watts(h, o.battery_charge_power) || 0 : 0) : 0;
    const chg = bat < -th, dis = bat > th;
    const soc = num(h, o.battery_soc);
    const ev = o.ev_power ? watts(h, o.ev_power) || 0 : 0;
    const home = o.home_power ? watts(h, o.home_power) || 0 : Math.max(0, gin + pv + bat - gout);
    const pvOn = pv > th, imp = gin > th, exp = gout > th, evOn = ev > 100;
    const T2 = this._today?.totals || {};
    const kwh = (v) => (v === null || v === undefined ? "" : fmtKwh(h, v));
    const hasFlow = grid !== null || hasPv || hasBat;
    const wide = (this._w || this.clientWidth || 0) > 640 && this._c.layout !== "narrow";

    const line = (d, on, col) => `<path d="${d}" fill="none" stroke="${T.track}" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` +
      (on ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 12" vector-effect="non-scaling-stroke" style="animation:bflow 1s linear infinite;filter:drop-shadow(0 0 3px ${col})"/>` : "");
    const node = (x, y, ic, col, on, v1, v2, day, id, side, money) => {
      const dot = `<div class="dot" style="background:${on ? col + "1f" : T.c2};border-color:${on ? col : T.ring};box-shadow:${on ? "0 0 18px " + col + "44" : "none"}">${icon(ic, on ? col : T.d, this._compact ? 20 : 24)}</div>`;
      const attrs = `class="node ${side === "right" ? "nr" : "nb"}${id ? " press" : ""}" ${id ? `data-a="info" data-v="${esc(id)}"` : ""} style="left:${x}%;top:${y}%"`;
      if (side === "right") {
        return `<div ${attrs}>${dot}<div class="txt"><div class="v" style="color:${on ? T.t : T.d}">${esc(v1)}</div><div class="muted s">${esc(v2)}</div>${day ? `<div class="dl">${esc(day)}</div>` : ""}</div></div>`;
      }
      return `<div ${attrs}>${day ? `<div class="day">${esc(day)}</div>` : ""}${dot}<div class="v" style="margin-top:4px;color:${on ? T.t : T.d}">${esc(v1)}</div><div class="muted s">${esc(v2)}</div>${money ? `<div class="s" style="font-weight:600;color:${T.am}">${esc(money)}</div>` : ""}</div>`;
    };
    let diagram = "";
    if (hasFlow) {
      const gcol = exp ? T.lime : T.sky;
      const bn = Math.min(100, Math.max(10, Math.round((soc || 0) / 10) * 10));
      const bic = chg ? "mdi:battery-charging-" + bn : bn >= 100 ? "mdi:battery" : "mdi:battery-" + bn;
      const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">` +
        (hasPv ? line("M50,13 L50,47", pvOn && pv - (chg ? -bat : 0) - gout > th, T.am) : "") +
        (hasPv && hasBat ? line("M53,19 C62,34 85,30 85,47", chg && pvOn, T.am) : "") +
        (hasPv && grid !== null ? line("M47,19 C38,34 15,30 15,47", exp && pvOn, T.am) : "") +
        (grid !== null ? line("M15,47 L50,47", imp, T.sky) : "") +
        (hasBat ? line("M85,47 L50,47", dis, T.mint) + line("M50,47 L85,47", chg && !pvOn, T.mint) : "") +
        (o.ev_power ? line("M50,47 L50,86", evOn, T.lime) : "") + `</svg>`;
      diagram = `<div class="dia${o.ev_power ? "" : " noev"}">${svg}
        ${hasPv ? node(50, 13, "mdi:solar-power-variant", T.am, pvOn, fmtW(h, pv), t.solar, kwh(T2.solar), (o.solar_power || [])[0], "right") : ""}
        ${grid !== null ? node(13, 47, "mdi:transmission-tower", gcol, imp || exp, fmtW(h, exp ? gout : gin), exp ? t.export : imp ? t.import : t.grid, [T2.gridIn != null ? "↓" + kwh(T2.gridIn) : "", T2.gridOut ? "↑" + kwh(T2.gridOut) : ""].filter(Boolean).join(" "), o.grid_power, "", this._today?.costs?.cost != null ? `${t.today} ${fmtMoney(h, this._today.costs.cost)}` : "") : ""}
        ${hasBat ? node(87, 47, bic, soc !== null && soc < 15 ? T.co : T.mint, true, soc !== null ? Math.round(soc) + " %" : fmtW(h, Math.abs(bat)), chg ? `${t.charging} ${fmtW(h, -bat)}` : dis ? `${t.discharging} ${fmtW(h, bat)}` : t.battery, "", o.battery_soc || o.battery_power) : ""}
        ${o.ev_power ? node(50, 86, "mdi:car-electric", T.lime, evOn, evOn ? fmtW(h, ev) : "0 W", evOn ? t.car_charging : t.car, "", o.ev_power, "right") : ""}
        <div class="home press" data-a="nav" data-v="${esc(this._c.energyPath || "")}">${T2.home != null ? `<div class="day">${esc(kwh(T2.home))}</div>` : ""}${icon("mdi:home", T.vi, 16)}<div style="font-size:14px;font-weight:600">${esc(fmtW(h, home))}</div><div class="muted" style="font-size:9px">${esc(t.home)}</div></div>
      </div>`;
    }
    const thr = Number(o.consumer_threshold || 20);
    const run = this._c.consumers.map((id) => [id, watts(h, id) || 0]).filter((x) => x[1] > thr).sort((a, b) => b[1] - a[1]);
    const chips = run.map(([id, w]) => `<div class="run press" data-a="info" data-v="${esc(id)}"><span style="animation:bpulse 2s ease-in-out infinite;display:flex">${chip(consumerIcon(h, id), T.am, 18)}</span>
      <div style="line-height:1.15;min-width:0"><div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(entityName(h, id))}</div><div style="font-size:15px;font-weight:600;color:${T.am}">${esc(fmtW(h, w))}</div></div></div>`).join("");
    const running = run.length ? `<div class="cons"><div class="lbl" style="margin-bottom:10px">${esc(t.running_now)}</div><div class="runs">${chips}</div></div>` : "";
    if (!hasFlow) {
      // Only big consumers: a compact list that fits a short strip.
      this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{padding:12px 14px;display:flex;flex-direction:column;justify-content:center;gap:8px;${this._c.fill ? "height:100%" : ""}}
        .runs{display:flex;flex-wrap:wrap;gap:8px;overflow:hidden}
        .run{display:flex;align-items:center;gap:10px;padding:6px 12px 6px 6px;border-radius:16px;background:${T.c2};max-width:100%}</style>
        <div class="card press" data-a="nav" data-v="${esc(this._c.energyPath || "")}"><div class="lbl">${esc(t.running_now)}</div>
        ${run.length ? `<div class="runs">${chips}</div>` : `<div class="muted" style="font-size:13px">${esc(t.idle)}</div>`}</div>`;
      return;
    }
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
      .card{padding:14px 16px;display:flex;flex-direction:${wide ? "row" : "column"};gap:${wide ? "22px" : "4px"};${this._c.fill ? "height:100%" : ""}}
      .dia{--dot:${this._compact ? 40 : 52}px;--home:${this._compact ? 64 : 76}px;position:relative;flex:${wide ? "1.25" : "none"};height:${this._c.fill ? "100%" : wide ? "330px" : "310px"};min-height:230px;margin:${wide ? "0" : "6px 4px 0"}}
      .dia.noev{height:${this._c.fill ? "100%" : wide ? "250px" : "240px"}}
      .dia>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
      .node{position:absolute;line-height:1.15;white-space:nowrap}
      .nb{transform:translate(-50%,calc(var(--dot) / -2));display:flex;flex-direction:column;align-items:center}
      .nr{transform:translate(calc(var(--dot) / -2),-50%);display:flex;align-items:center;gap:10px}
      .dot{width:var(--dot);height:var(--dot);border-radius:50%;border:2px solid;display:flex;align-items:center;justify-content:center;flex:none}
      .v{font-size:${this._compact ? 13 : 15}px;font-weight:600}.s{font-size:11px}
      .day{position:absolute;bottom:calc(100% + 3px);left:50%;transform:translateX(-50%);font-size:11px;color:${T.lime};font-weight:600;white-space:nowrap}
      .dl{font-size:11px;color:${T.lime};font-weight:600}
      .home{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:var(--home);height:var(--home);border-radius:50%;background:radial-gradient(circle at 50% 30%,${T.vi}30,${T.c2});
        border:2px solid ${T.vi};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 20px ${T.vi}44;line-height:1.1}
      .cons{${wide ? "flex:1;min-width:0;align-self:center" : "margin-top:6px;padding-top:12px;border-top:1px solid " + T.line3}}
      .runs{display:flex;flex-wrap:wrap;gap:8px}
      .run{display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:18px;background:${T.c2};max-width:100%}
    </style><div class="card">${diagram}${running}</div>`;
  }
}

/* Today's energy numbers from the Home Assistant energy settings. */
class BentoEnergyToday extends BentoCard {
  connectedCallback() { this._tm = setInterval(() => this._load(), 300000); }
  disconnectedCallback() { clearInterval(this._tm); }
  _watch() { return []; }
  _extra() { return this._d ? "1" : "0"; }
  _load() { if (this._hass) loadEnergyToday(this._hass).then((d) => { this._d = d; this._sig = null; this._update(); }); }
  _draw() {
    if (!this._d) { this._load(); this.shadowRoot.innerHTML = ""; return; }
    const h = this._hass;
    const t = tr(h);
    const x = this._d.totals;
    const tiles = [];
    const tile = (lab, ic, col, v) => v !== null && v !== undefined && tiles.push(`<div class="tile">${chip(ic, col, 18)}<div><div class="muted" style="font-size:12px">${esc(lab)}</div><div style="font-size:17px;font-weight:600">${esc(fmtKwh(h, v))}</div></div></div>`);
    if (this._c.part !== "devices") {
      tile(t.import, "mdi:transmission-tower-import", T.co, x.gridIn);
      tile(t.export, "mdi:transmission-tower-export", T.lime, x.gridOut || null);
      tile(t.production, "mdi:solar-power-variant", T.am, x.solar);
      tile(t.consumption, "mdi:home-lightning-bolt", T.sky, x.home);
      tile(t.bat_in, "mdi:battery-arrow-up", T.mint, x.batIn);
      tile(t.bat_out, "mdi:battery-arrow-down", T.mint, x.batOut);
      const other = (lab, ic, col, v, unit) => v !== null && v !== undefined && tiles.push(`<div class="tile">${chip(ic, col, 18)}<div><div class="muted" style="font-size:12px">${esc(lab)}</div><div style="font-size:17px;font-weight:600">${esc(fmtN(h, v, 2) + (unit ? " " + unit : ""))}</div></div></div>`);
      other(t.gas, "mdi:fire", T.am, x.gas, x.gasUnit);
      other(t.water, "mdi:water", T.sky, x.water, x.waterUnit);
      const ptile = (lab, ic, col, v, id, sub) => tiles.push(`<div class="tile${id ? " press" : ""}" ${id ? `data-a="info" data-v="${esc(id)}"` : ""}>${chip(ic, col, 18)}<div style="min-width:0"><div class="muted" style="font-size:12px">${esc(lab)}</div><div style="font-size:17px;font-weight:600;color:${col === T.t ? T.t : col}">${esc(v)}</div>${sub ? `<div class="muted" style="font-size:11px">${esc(sub)}</div>` : ""}</div></div>`);
      const c = this._d.costs;
      if (c) {
        if (c.cost !== null) ptile(t.cost_today, "mdi:cash", T.t, fmtMoney(h, c.cost), null, c.avg !== null ? `Ø ${fmtPrice(h, c.avg)}/kWh` : "");
        if (c.comp) ptile(t.comp_today, "mdi:cash-plus", T.lime, fmtMoney(h, c.comp));
        const lvl = priceLevel(c);
        if (c.price !== null) {
          const col = lvl === "low" ? T.mint : lvl === "high" ? T.co : lvl === "mid" ? T.am : T.t;
          ptile(t.price_now, lvl ? "mdi:circle" : "mdi:tag-outline", col, fmtPrice(h, c.price) + "/kWh", c.priceEntity, lvl ? t["price_" + lvl] + (c.mean ? ` · Ø ${fmtPrice(h, c.mean)}` : "") : "");
        }
      }
      const f = this._d.forecast;
      if (f) ptile(t.forecast, "mdi:weather-sunny", T.am, `${fmtKwh(h, f.remaining)}`, null,
        f.best ? `${t.sunniest} ${fmtHour(h, f.best.from)}–${fmtHour(h, f.best.to)}` : `${t.forecast_total} ${fmtKwh(h, f.total)}`);
    } else {
      const devs = this._d.ids.devices.map((d) => [d, this._d.today[d.stat_consumption]]).filter((x2) => x2[1] > 0.005).sort((a, b) => b[1] - a[1]);
      for (const [d, v] of devs) {
        const name = d.name || (h.states[d.stat_consumption] ? entityName(h, d.stat_consumption) : d.stat_consumption);
        tiles.push(`<div class="tile press" data-a="info" data-v="${esc(d.stat_rate || d.stat_consumption)}">${chip(consumerIcon(h, d.stat_rate || d.stat_consumption), T.vi, 18)}<div style="min-width:0"><div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(name)}</div><div style="font-size:17px;font-weight:600">${esc(fmtKwh(h, v))}</div></div></div>`);
      }
    }
    if (!tiles.length) { this.shadowRoot.innerHTML = ""; return; }
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .tile{display:flex;align-items:center;gap:10px;padding:12px;border-radius:22px;background:${T.c};border:1px solid ${T.line};min-width:0}</style>
      <div class="grid">${tiles.join("")}</div>`;
  }
}

/* Next pickups, one bin per waste type, from any calendar (Waste Collection Schedule works best). */
const BIN_COLORS = [
  [/bio|organic|green waste|gr(ü|ue)n(abfall|schnitt)|kompost|garden/i, "#8b5a2b"],
  [/papier|paper|pappe|karton|cardboard|altpapier/i, "#3d7be0"],
  [/gelb|yellow|wertstoff|plastic|plastik|verpackung|recycl|leichtverp/i, "#f2c230"],
  [/glas|glass/i, "#2fa86a"],
  [/rest|general|haus|residual|black|schwarz|grau|grey|gray/i, "#4a505a"],
  [/sperr|bulky/i, "#a06cd5"], [/schad|problem|hazard/i, "#e0533d"],
];
const binSvg = (color) => `<svg viewBox="0 0 40 48" width="34" height="41"><rect x="4" y="9" width="32" height="5" rx="2" fill="${color}"/><path d="M7 15h26l-2.4 27a3 3 0 0 1-3 2.7H12.4a3 3 0 0 1-3-2.7z" fill="${color}"/><rect x="15" y="5" width="10" height="5" rx="2" fill="${color}"/><path d="M14 21v17M20 21v17M26 21v17" stroke="rgba(0,0,0,.25)" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="45" r="2.6" fill="#11151c"/><circle cx="28" cy="45" r="2.6" fill="#11151c"/></svg>`;
const wasteCache = {};
const fetchWaste = (hass, id) => {
  const c = wasteCache[id];
  if (c && Date.now() - c.at < 1800000) return Promise.resolve(c.ev);
  if (c?.promise) return c.promise;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + 60 * 86400000);
  const promise = hass.callWS({ type: "call_service", domain: "calendar", service: "get_events", service_data: { entity_id: id, start_date_time: start.toISOString(), end_date_time: end.toISOString() }, return_response: true })
    .then((r) => r?.response?.[id]?.events || []).catch(() => [])
    .then((ev) => { wasteCache[id] = { at: Date.now(), ev }; return ev; });
  wasteCache[id] = { ...(c || { at: 0 }), promise };
  return promise;
};
const eventDay = (e) => {
  const s = String(e.start?.date || e.start?.dateTime || e.start || "").slice(0, 10).split("-");
  return s.length < 3 ? null : new Date(+s[0], +s[1] - 1, +s[2]);
};
class BentoWaste extends BentoCard {
  connectedCallback() {
    // As many bins as fit next to each other, so names and days never overlap.
    this._ro = this._ro || new ResizeObserver(() => { const n = this._fit(); if (n !== this._n) { this._n = n; this._sig = null; this._update(); } });
    this._ro.observe(this);
  }
  disconnectedCallback() { this._ro?.disconnect(); }
  _fit() {
    const w = this.clientWidth;
    // "Tomorrow" needs more room than "Morgen".
    const per = lang(this._hass) === "de" ? 58 : 72;
    return w ? Math.max(2, Math.min(this._c?.max || 4, Math.floor((w - 32) / per))) : this._c?.max || 4;
  }
  _watch() { return [this._c.calendar]; }
  _extra() { return (this._ev ? this._ev.length : -1) + "|" + new Date().getDate() + "|" + (this._n || 0); }
  _load() {
    const c = wasteCache[this._c.calendar];
    if (c && c.ev && Date.now() - c.at < 1800000) { this._ev = c.ev; return; }
    if (this._busy) return;
    this._busy = true;
    fetchWaste(this._hass, this._c.calendar).then((ev) => { this._ev = ev; })
      .finally(() => { this._busy = false; this._sig = null; this._update(); });
  }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    if (!this._ev) this._load();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const next = new Map();
    for (const e of this._ev || []) {
      const name = (e.summary || "").trim();
      if (!name) continue;
      const s = String(e.start?.date || e.start?.dateTime || e.start || "").slice(0, 10).split("-");
      if (s.length < 3) continue;
      const days = Math.round((new Date(+s[0], +s[1] - 1, +s[2]) - today) / 86400000);
      if (days < 0 || (days === 0 && now.getHours() >= 12)) continue;
      if (!next.has(name) || days < next.get(name)) next.set(name, days);
    }
    const bins = [...next.entries()].sort((a, b) => a[1] - b[1]).slice(0, this._n || this._fit());
    const cell = ([name, d]) => {
      const col = (BIN_COLORS.find(([re]) => re.test(name)) || [0, "#6b7280"])[1];
      const txt = d === 0 ? `<span style="font-size:14px;font-weight:600;color:${T.co}">${esc(t.today)}</span>`
        : d === 1 ? `<span style="font-size:14px;font-weight:600;color:${T.am}">${esc(t.tomorrow)}</span>`
        : `<span style="font-size:22px;font-weight:300">${d}</span><span class="muted" style="font-size:12px;margin-left:3px">${esc(t.days)}</span>`;
      return `<div class="bin" title="${esc(name)}">${binSvg(col)}<div style="margin-top:6px;line-height:1;white-space:nowrap">${txt}</div><div class="muted nm">${esc(name)}</div></div>`;
    };
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{padding:14px 16px;height:${this._c.height || "150px"};display:flex;flex-direction:column;justify-content:center}
      .bins{display:flex;align-items:center;justify-content:space-around;gap:6px}.bin{display:flex;flex-direction:column;align-items:center;flex:1;min-width:0}
      .nm{font-size:10px;margin-top:4px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>
      <div class="card press" data-a="info" data-v="${esc(this._c.calendar)}"><div class="lbl" style="margin-bottom:8px">${esc(t.waste)}</div>
      <div class="bins">${this._ev ? (bins.length ? bins.map(cell).join("") : `<span class="muted">–</span>`) : `<span class="muted">${esc(t.loading)}</span>`}</div></div>`;
  }
}

/* A slim strip that only appears when something needs attention or is worth doing now. */
const HEAT_MODES = ["heat", "auto", "heat_cool"];
const isHeating = (s) => !!s && HEAT_MODES.includes(s.state) && (s.attributes.hvac_action === undefined ? s.state === "heat" : ["heating", "preheating"].includes(s.attributes.hvac_action));
class BentoHints extends BentoCard {
  connectedCallback() { this._tm = setInterval(() => { this._sig = null; this._update(); }, 300000); }
  disconnectedCallback() { clearInterval(this._tm); }
  _watch() {
    const c = this._c;
    return [
      ...(c.rooms || []).flatMap((r) => [...r.windows, ...r.climates]),
      ...(c.batteries || []), ...(c.appliances || []).map((a) => a.status),
      c.o?.grid_power, c.o?.grid_export_power, c.o?.price_entity,
    ].filter(Boolean);
  }
  _extra() { return (this._waste ? this._waste.length : "-") + "|" + (this._energy ? "e" : "-") + "|" + new Date().getHours(); }
  _items() {
    const h = this._hass;
    const t = tr(h);
    const c = this._c;
    const fill = (txt, v) => txt.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
    const out = [];
    const add = (prio, ic, col, text, a, v) => out.push({ prio, ic, col, text, a, v });
    const now = new Date();
    // Windows open while the same room heats.
    for (const r of c.rooms || []) {
      const open = r.windows.filter((id) => st(h, id)?.state === "on" && ["window", "opening"].includes(st(h, id).attributes.device_class));
      if (open.length && r.climates.some((id) => isHeating(st(h, id)))) add(1, "mdi:window-open-variant", T.co, fill(t.h_window, { room: r.name }), r.path ? "nav" : "info", r.path || open[0]);
    }
    // Finished machines.
    for (const ap of c.appliances || []) {
      if (st(h, ap.status)?.state === "finished") add(2, "mdi:check-circle", T.mint, fill(t.h_finished, { name: t.appliance[ap.kind] || ap.kind }), "info", ap.status);
    }
    // Waste the afternoon and evening before collection.
    if (this._waste && now.getHours() >= 14) {
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const what = [...new Set(this._waste.filter((e) => eventDay(e)?.getTime() === tomorrow.getTime()).map((e) => (e.summary || "").trim()).filter(Boolean))];
      if (what.length) add(3, "mdi:delete-empty", T.am, fill(t.h_waste, { what: what.join(", ") }), "info", c.waste);
    }
    // Batteries.
    const low = maintenanceIssues(h, c.batteries, []).low;
    if (low.length === 1) add(5, "mdi:battery-alert", T.am, fill(t.h_battery1, { name: entityName(h, low[0]).replace(/\s+(battery|batterie|akku)$/i, "") }), c.maintenancePath ? "nav" : "info", c.maintenancePath || low[0]);
    else if (low.length > 1) add(5, "mdi:battery-alert", T.am, fill(t.h_battery, { n: low.length }), c.maintenancePath ? "nav" : "info", c.maintenancePath || low[0]);
    // Solar and price: good moments to start a machine.
    const o = c.o || {};
    const idle = (c.appliances || []).find((ap) => !["running", "finished"].includes(st(h, ap.status)?.state));
    const what = idle ? t.for_app[idle.kind] || t.appliance[idle.kind] : null;
    let surplus = false;
    if (o.grid_power) {
      const grid = (watts(h, o.grid_power) || 0) - (o.grid_export_power ? watts(h, o.grid_export_power) || 0 : 0);
      if (-grid >= 1000 && what) { surplus = true; add(4, "mdi:solar-power-variant", T.lime, fill(t.h_surplus, { w: fmtW(h, -grid), what }), "nav", c.energyPath); }
    }
    const e = this._energy;
    const f = e?.forecast;
    if (!surplus && what && f?.best && f.remaining >= 3 && now.getTime() < f.best.from) {
      add(6, "mdi:weather-sunny", T.am, fill(t.h_sun, { from: fmtHour(h, f.best.from), to: fmtHour(h, f.best.to), what }), "nav", c.energyPath);
    }
    const lvl = priceLevel(e?.costs);
    if (lvl === "low") add(4, "mdi:cash-check", T.mint, fill(t.h_cheap, { p: fmtPrice(h, e.costs.price) }), "nav", c.energyPath);
    else if (lvl === "high") add(7, "mdi:cash-remove", T.am, fill(t.h_expensive, { p: fmtPrice(h, e.costs.price) }), "nav", c.energyPath);
    return out.sort((a, b) => a.prio - b.prio).slice(0, c.max || 4);
  }
  _draw() {
    const h = this._hass;
    if (this._c.waste && !this._wasteAsked) {
      this._wasteAsked = true;
      fetchWaste(h, this._c.waste).then((ev) => { this._waste = ev; this._sig = null; this._update(); });
    }
    if (this._c.energy && !this._energyAsked) {
      this._energyAsked = true;
      const load = () => loadEnergyToday(h).then((d) => { this._energy = d; this._sig = null; this._update(); }).catch(() => {});
      load();
      this._etm = this._etm || setInterval(load, 300000);
    }
    const items = this._items();
    const show = items.length > 0;
    if (this.hidden === show) {
      this.hidden = !show;
      fire(this, "card-visibility-changed", { value: show });
    }
    this.dispatchEvent(new CustomEvent("bento-hints", { detail: items.length }));
    const one = !!this._c.oneLine;
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}:host([hidden]){display:none}
      .wrap{display:flex;gap:8px;${one ? "flex-wrap:nowrap;overflow:hidden;justify-content:flex-end" : "flex-wrap:wrap"}}
      .h{display:flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:16px;background:${T.c};border:1px solid ${T.line};box-shadow:${T.shadow};
        font-size:13px;font-weight:600;line-height:1.2;min-width:0;overflow:hidden;${one ? "flex:0 1 auto" : "flex:1 1 260px"}}
      .h ha-icon{flex:none}
      .h span{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;${one ? "white-space:nowrap" : ""}}</style>
      <div class="wrap">${items.map((x) => `<div class="h press" data-a="${x.a}" data-v="${esc(x.v || "")}" style="border-color:${x.col}55">${icon(x.ic, x.col, 18)}<span>${esc(x.text)}</span></div>`).join("")}</div>`;
  }
}

class BentoStat extends BentoCard {
  _watch() { return [this._c.entity]; }
  getGridOptions() { return { columns: 6, rows: "auto" }; }
  _draw() {
    const h = this._hass;
    const s = st(h, this._c.entity);
    const n = num(h, this._c.entity);
    const unit = s?.attributes.unit_of_measurement || "";
    const val = n === null ? (s ? s.state : "–") : fmtN(h, n, this._c.decimals ?? 1) + (unit ? (unit === "°C" || unit === "°F" ? "°" : " " + unit) : "");
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{border-radius:22px;padding:12px;display:flex;align-items:center;gap:10px;background:${T.c}}</style>
      <div class="card press" data-a="info" data-v="${esc(this._c.entity)}">${chip(this._c.icon || "mdi:thermometer", this._c.color || T.am, 18)}<div style="min-width:0"><div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(this._c.name || entityName(h, this._c.entity))}</div><div style="font-size:18px;font-weight:600">${esc(val)}</div></div></div>`;
  }
}

/* Home Assistant's own cards in a grid, with dark colours to match. */
class BentoGroup extends HTMLElement {
  setConfig(config) {
    this._c = safeConfig(config || {});
    this._els = null;
    this._build();
  }
  set hass(h) {
    this._hass = h;
    if (!this._els) this._build();
    else this._els.forEach((e) => (e.hass = h));
  }
  getCardSize() { return Math.ceil((this._c?.cards?.length || 1) / (this._c?.columns || 1)) * 2; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  async _build() {
    if (!this._c || !this._hass || this._building) return;
    this._building = true;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const cols = this._c.columns || 1;
    this.shadowRoot.innerHTML = `<style>:host{display:block;${DARK_VARS}} .g{display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:8px} .full{grid-column:1/-1}</style><div class="g"></div>`;
    const grid = this.shadowRoot.querySelector(".g");
    const els = await Promise.all(this._c.cards.map((c) => createNative(c, this._hass)));
    els.forEach((el, i) => { if (this._c.cards[i].full) el.classList.add("full"); grid.appendChild(el); });
    this._els = els;
    this._building = false;
  }
}

/* Device search: type a name, tap a result to open the device page. */
const fold = (s) => (s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const plain = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
const skey = (s) => fold(s) + "\u0001" + plain(s);
const hit = (hay, word) => hay.includes(fold(word)) || hay.includes(plain(word));
let lastQuery = "";
class BentoSearch extends HTMLElement {
  setConfig(c) { this._c = c || {}; }
  set hass(h) {
    this._hass = h;
    if (!this.shadowRoot) { this._build(); }
  }
  getCardSize() { return 1; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  _build() {
    const t = tr(this._hass);
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${BASE_CSS}
      .field{display:flex;align-items:center;gap:8px;padding:0 8px 0 14px;border-radius:20px;background:${T.c};border:1px solid ${T.line3}}
      .field:focus-within{border-color:${T.sky}88}
      input{flex:1;min-width:0;height:48px;border:0;outline:0;background:transparent;color:${T.t};font:inherit;font-size:16px}
      input::placeholder{color:${T.m}}
      button{font:inherit;cursor:pointer;border:0;background:transparent;color:inherit}
      .clear{display:none;padding:8px;line-height:0}
      .list{max-height:55vh;overflow-y:auto;margin-top:8px;border-radius:20px;background:${T.c};border:1px solid ${T.line}}
      .list:empty{display:none}
      .row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;text-align:left;border-bottom:1px solid ${T.line3}}
      .row:last-child{border-bottom:0}.row:hover{background:${T.hover}}
      .logo{width:32px;height:32px;flex:none;display:flex;align-items:center;justify-content:center}.logo img{width:100%;height:100%;object-fit:contain}
      .name{font-size:15px;font-weight:500;overflow-wrap:anywhere}.sub{color:${T.m};font-size:12px;margin-top:2px}
      .info{padding:14px;color:${T.m};font-size:14px}</style>
      <div class="field">${icon("mdi:magnify", T.m, 22)}<input type="text" inputmode="search" enterkeyhint="go" autocomplete="off" spellcheck="false">
      <button class="clear" type="button">${icon("mdi:close", T.m, 20)}</button></div><div class="list"></div>`;
    this._input = root.querySelector("input");
    this._list = root.querySelector(".list");
    this._clear = root.querySelector(".clear");
    this._input.placeholder = t.search;
    this._input.setAttribute("aria-label", t.search);
    this._input.value = lastQuery;
    this._input.addEventListener("input", () => { lastQuery = this._input.value; this._render(); });
    this._input.addEventListener("focus", () => this._load());
    this._input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && this._first) this._open(this._first);
      if (e.key === "Escape") { lastQuery = this._input.value = ""; this._render(); }
    });
    this._clear.addEventListener("click", () => { lastQuery = this._input.value = ""; this._render(); this._input.focus(); });
    if (lastQuery) this._load();
  }
  async _load() {
    if (this._loading || (this._at && Date.now() - this._at < 30000)) return;
    this._loading = true;
    const h = this._hass;
    const ws = (type) => h.callWS({ type });
    const opt = (type, fb) => ws(type).catch(() => fb);
    try {
      const [devices, entries, manifests, brands] = await Promise.all([ws("config/device_registry/list"), opt("config_entries/get", []), opt("manifest/list", []), opt("brands/access_token", {})]);
      const dom = new Map(entries.map((e) => [e.entry_id, e.domain]));
      const title = new Map(manifests.map((m) => [m.domain, m.name]));
      this._token = brands.token;
      this._devices = devices.map((d) => {
        const entry = d.primary_config_entry || (d.config_entries || [])[0];
        const domain = dom.get(entry) || "";
        const name = d.name_by_user || d.name || "";
        const area = (d.area_id && h.areas?.[d.area_id]?.name) || "";
        const integ = title.get(domain) || domain;
        return { id: d.id, name, domain, integ, area, off: !!d.disabled_by, nk: skey(name), ak: [name, area, integ, d.model || ""].map(skey).join(" ") };
      }).filter((d) => d.name);
      this._at = Date.now();
      this._err = null;
    } catch (e) {
      this._err = e?.message || String(e);
    }
    this._loading = false;
    this._render();
  }
  _render() {
    const t = tr(this._hass);
    const q = this._input.value;
    this._clear.style.display = q ? "block" : "none";
    this._first = null;
    const info = (txt) => { const d = document.createElement("div"); d.className = "info"; d.textContent = txt; return d; };
    if (!q.trim()) return this._list.replaceChildren();
    if (this._err) return this._list.replaceChildren(info(this._err));
    if (!this._devices) return this._list.replaceChildren(info(t.loading));
    const words = q.trim().split(/\s+/);
    const rank = (d) => words.every((w) => hit(d.nk, w)) ? (d.nk.startsWith(fold(words[0])) ? 0 : 1) : words.every((w) => hit(d.ak, w)) ? 2 : -1;
    const found = this._devices.map((d) => ({ d, r: rank(d) })).filter((x) => x.r >= 0)
      .sort((a, b) => a.r - b.r || a.d.off - b.d.off || a.d.name.localeCompare(b.d.name)).map((x) => x.d);
    if (!found.length) return this._list.replaceChildren(info(t.no_hit));
    this._first = found[0];
    const rows = found.slice(0, 50).map((d) => {
      const row = document.createElement("button");
      row.className = "row";
      row.type = "button";
      const logo = document.createElement("div");
      logo.className = "logo";
      const fallback = () => { logo.innerHTML = icon("mdi:devices", T.m, 22); };
      if (d.domain && this._token) {
        const img = document.createElement("img");
        img.alt = "";
        img.loading = "lazy";
        img.onerror = fallback;
        img.src = this._hass.hassUrl(`/api/brands/integration/${encodeURIComponent(d.domain)}/dark_icon.png?token=${encodeURIComponent(this._token)}&placeholder=no`);
        logo.append(img);
      } else fallback();
      const text = document.createElement("div");
      text.style.cssText = "flex:1;min-width:0";
      text.innerHTML = `<div class="name">${esc(d.name)}</div><div class="sub">${esc([d.integ, d.area, d.off ? t.disabled : ""].filter(Boolean).join(" · "))}</div>`;
      row.append(logo, text);
      row.insertAdjacentHTML("beforeend", icon("mdi:chevron-right", T.m, 20));
      row.addEventListener("click", () => this._open(d));
      return row;
    });
    if (found.length > 50) rows.push(info(`${found.length - 50} ${t.more_hits}`));
    this._list.replaceChildren(...rows);
  }
  _open(d) { this._input.blur(); navigate(`/config/devices/device/${d.id}`); }
}


/* Red banner while a smoke, gas, water or alarm sensor is triggered. Invisible otherwise. */
class BentoAlert extends BentoCard {
  _watch() { return this._c.watch || []; }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    const hits = securityIssues(h, this._c.watch).filter((x) => x[1] === "alarm");
    this.style.display = hits.length ? "" : "none";
    if (!hits.length) { this.shadowRoot.innerHTML = ""; return; }
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{border-radius:22px;padding:14px 16px;display:flex;align-items:center;gap:12px;
      background:linear-gradient(135deg, ${T.co}55, ${T.c} 80%);border-color:${T.co};animation:bpulse 1.6s ease-in-out infinite}</style>
      <div class="card press" data-a="info" data-v="${esc(hits[0][0])}">${chip("mdi:alarm-light", T.co, 22)}<div><div style="font-size:16px;font-weight:700">${esc(t.alert)}</div>
      <div style="font-size:13px">${esc(hits.map((x) => entityName(h, x[0])).join(", "))}</div></div></div>`;
  }
}

/* What is playing right now, with play/pause and skip. Invisible when nothing plays. */
class BentoMedia extends BentoCard {
  _watch() { return this._c.players || []; }
  _draw() {
    const h = this._hass;
    const active = (this._c.players || []).map((id) => st(h, id)).filter((p) => p && ["playing", "paused"].includes(p.state))
      .sort((a, b) => (b.state === "playing") - (a.state === "playing")).slice(0, this._c.max || 2);
    this.style.display = active.length ? "" : "none";
    if (!active.length) { this.shadowRoot.innerHTML = ""; return; }
    const row = (p) => {
      const a = p.attributes;
      const pic = a.entity_picture ? `<img src="${esc(h.hassUrl ? h.hassUrl(a.entity_picture) : a.entity_picture)}" alt="">` : icon("mdi:music", T.vi, 24);
      const title = a.media_title || a.app_name || a.source || entityName(h, p.entity_id);
      const sub = [a.media_artist || a.media_series_title || "", entityName(h, p.entity_id)].filter(Boolean).join(" · ");
      return `<div class="row"><div class="art press" data-a="info" data-v="${esc(p.entity_id)}">${pic}</div>
        <div class="txt press" data-a="info" data-v="${esc(p.entity_id)}"><div class="tt">${esc(title)}</div><div class="muted st">${esc(sub)}</div></div>
        <div class="btn press" data-a="pp" data-v="${esc(p.entity_id)}">${icon(p.state === "playing" ? "mdi:pause" : "mdi:play", T.t, 22)}</div>
        <div class="btn press" data-a="next" data-v="${esc(p.entity_id)}">${icon("mdi:skip-next", T.m, 22)}</div></div>`;
    };
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{padding:10px 12px;display:flex;flex-direction:column;justify-content:center;gap:8px}
      .row{display:flex;align-items:center;gap:12px;min-width:0}.art{width:46px;height:46px;border-radius:14px;overflow:hidden;flex:none;background:${T.c2};display:flex;align-items:center;justify-content:center}
      .art img{width:100%;height:100%;object-fit:cover}.txt{flex:1;min-width:0}.tt,.st{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tt{font-size:14px;font-weight:600}.st{font-size:12px}
      .btn{width:40px;height:40px;border-radius:14px;background:${T.c2};display:flex;align-items:center;justify-content:center;flex:none}</style>
      <div class="card">${active.map(row).join("")}</div>`;
  }
  _act(a, v) {
    if (a === "pp") this._hass.callService("media_player", "media_play_pause", { entity_id: v });
    else if (a === "next") this._hass.callService("media_player", "media_next_track", { entity_id: v });
    else super._act(a, v);
  }
}

/* Robot vacuum or mower: state and battery. */
class BentoRobot extends BentoCard {
  _watch() { return [this._c.entity]; }
  getGridOptions() { return { columns: 6, rows: "auto" }; }
  _draw() {
    const h = this._hass;
    const s = st(h, this._c.entity);
    const mower = this._c.entity.startsWith("lawn_mower.");
    const busy = s && ["cleaning", "mowing", "returning"].includes(s.state);
    const err = s && s.state === "error";
    const col = err ? T.co : busy ? T.mint : T.m;
    const stateTxt = s ? (h.formatEntityState ? h.formatEntityState(s) : s.state) : "–";
    const bat = s?.attributes.battery_level;
    const sub = [stateTxt, bat != null ? Math.round(bat) + " %" : ""].filter(Boolean).join(" · ");
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{border-radius:22px;height:${this._c.height || "70px"};padding:0 14px;display:flex;align-items:center;gap:12px;
      ${busy || err ? `background:linear-gradient(135deg, ${col}2e, ${T.c} 70%);border-color:${col}55` : `background:${T.c}`}}</style>
      <div class="card press" data-a="info" data-v="${esc(this._c.entity)}"><span style="${busy ? "animation:bpulse 2s ease-in-out infinite;" : ""}display:flex">${chip(mower ? "mdi:robot-mower" : "mdi:robot-vacuum", busy || err ? col : T.m, 20)}</span>
      <div style="min-width:0"><div style="font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(entityName(h, this._c.entity))}</div>
      <div style="font-size:12px;color:${busy || err ? col : T.m};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sub)}</div></div></div>`;
  }
}

/* Next appointments from the chosen calendars. */
const agendaCache = {};
class BentoAgenda extends BentoCard {
  connectedCallback() { this._tm = setInterval(() => { this._ev = null; this._sig = null; this._update(); }, 900000); }
  disconnectedCallback() { clearInterval(this._tm); }
  _watch() { return this._c.calendars || []; }
  _extra() { return (this._ev ? this._ev.length : -1) + "|" + new Date().getHours(); }
  _load() {
    const h = this._hass;
    const ids = this._c.calendars || [];
    const key = ids.join(",");
    const c = agendaCache[key];
    if (c && Date.now() - c.at < 600000) { this._ev = c.ev; return; }
    if (this._busy) return;
    this._busy = true;
    const start = new Date();
    const end = new Date(start.getTime() + 7 * 86400000);
    h.callWS({ type: "call_service", domain: "calendar", service: "get_events", service_data: { entity_id: ids, start_date_time: start.toISOString(), end_date_time: end.toISOString() }, return_response: true })
      .then((r) => {
        const ev = [];
        for (const [cal, v] of Object.entries(r?.response || {})) for (const e of v.events || []) ev.push({ ...e, cal });
        this._ev = ev;
        agendaCache[key] = { at: Date.now(), ev };
      })
      .catch(() => { this._ev = []; })
      .finally(() => { this._busy = false; this._sig = null; this._update(); });
  }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    if (!this._ev) this._load();
    const loc = locale(h);
    const now = new Date();
    const dayKey = (d) => d.toDateString();
    const tomorrow = new Date(now.getTime() + 86400000);
    const COLS = [T.sky, T.lime, T.am, T.vi, T.mint, T.co];
    const calCol = (cal) => COLS[(this._c.calendars || []).indexOf(cal) % COLS.length] || T.sky;
    const items = (this._ev || []).map((e) => {
      const allDay = !!e.start?.date || /^\d{4}-\d{2}-\d{2}$/.test(String(e.start));
      const raw = e.start?.dateTime || e.start?.date || e.start;
      const d = allDay ? new Date(String(raw).slice(0, 10) + "T00:00:00") : new Date(raw);
      return { e, d, allDay };
    }).filter((x) => !isNaN(x.d)).sort((a, b) => a.d - b.d).slice(0, this._c.max || 4);
    const when = (x) => {
      const day = dayKey(x.d) === dayKey(now) ? t.today : dayKey(x.d) === dayKey(tomorrow) ? t.tomorrow : x.d.toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "numeric" });
      return x.allDay ? `${day} · ${t.allday}` : `${day} · ${x.d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" })}`;
    };
    const rows = items.map((x) => `<div class="ev"><span class="dot" style="background:${calCol(x.e.cal)}"></span><div style="min-width:0"><div class="tt">${esc(x.e.summary || "")}</div><div class="muted wd">${esc(when(x))}</div></div></div>`).join("");
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{padding:14px 16px;height:${this._c.height || "auto"};display:flex;flex-direction:column;gap:8px;overflow:hidden}
      .ev{display:flex;gap:10px;align-items:flex-start;min-width:0}.dot{width:8px;height:8px;border-radius:50%;margin-top:6px;flex:none}
      .tt{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wd{font-size:11px}</style>
      <div class="card press" data-a="nav" data-v="/calendar"><div class="lbl">${esc(t.agenda)}</div>${this._ev ? rows || `<div class="muted">${esc(t.no_events)}</div>` : `<div class="muted">${esc(t.loading)}</div>`}</div>`;
  }
}

/* Battery levels (lowest first), pending updates and repairs. */
class BentoMaintenance extends BentoCard {
  _watch() { return [...(this._c.batteries || []), ...(this._c.updates || [])]; }
  _extra() { return String(this._repairs ?? "-"); }
  _draw() {
    const h = this._hass;
    const t = tr(h);
    if (this._repairs === undefined && h.user?.is_admin) {
      this._repairs = null;
      h.callWS({ type: "repairs/list_issues" }).then((r) => { this._repairs = (r?.issues || []).filter((i) => !i.ignored && !i.dismissed_version).length; this._sig = null; this._update(); }).catch(() => {});
    }
    const level = (id) => {
      const s = st(h, id);
      if (id.startsWith("binary_sensor.")) return s?.state === "on" ? 5 : 100;
      const n = parseFloat(s?.state);
      return Number.isFinite(n) ? n : null;
    };
    const bats = (this._c.batteries || []).map((id) => [id, level(id)]).filter((x) => x[1] !== null).sort((a, b) => a[1] - b[1]);
    const upd = (this._c.updates || []).filter((id) => st(h, id)?.state === "on");
    const batRow = ([id, v]) => {
      const col = v < LOW_BATTERY ? T.co : v < 40 ? T.am : T.mint;
      const ic = id.startsWith("binary_sensor.") ? (v < LOW_BATTERY ? "mdi:battery-alert" : "mdi:battery") : v < 10 ? "mdi:battery-outline" : v >= 95 ? "mdi:battery" : `mdi:battery-${Math.max(10, Math.round(v / 10) * 10)}`;
      const name = entityName(h, id).replace(/\s+(battery|batterie|akku)$/i, "");
      return `<div class="row press" data-a="info" data-v="${esc(id)}">${icon(ic, col, 20)}<div class="nm">${esc(name)}</div>
        <div class="bar"><span style="width:${Math.max(4, Math.min(100, v))}%;background:${col}"></span></div><div class="val" style="color:${col}">${id.startsWith("binary_sensor.") ? (v < LOW_BATTERY ? "!" : "OK") : Math.round(v) + " %"}</div></div>`;
    };
    const updRow = (id) => `<div class="row press" data-a="info" data-v="${esc(id)}">${icon("mdi:package-up", T.vi, 20)}<div class="nm">${esc(st(h, id).attributes.title || entityName(h, id))}</div>
      <div class="val" style="color:${T.vi}">${esc(st(h, id).attributes.latest_version || "")}</div></div>`;
    const part = this._c.part;
    let body = "";
    if (part !== "batteries") {
      body += `<div class="lbl">${esc(t.updates)}</div>` + (upd.length ? upd.map(updRow).join("") : `<div class="muted ok">${esc(t.all_good)}</div>`);
      if (this._repairs) body += `<div class="row press" data-a="nav" data-v="/config/repairs" style="margin-top:6px">${icon("mdi:wrench", T.am, 20)}<div class="nm">${esc(t.repairs)}</div><div class="val" style="color:${T.am}">${this._repairs}</div></div>`;
    }
    if (part !== "updates") body += `<div class="lbl" style="${part !== "batteries" ? "margin-top:12px" : ""}">${esc(t.batteries)}</div>` + (bats.length ? bats.map(batRow).join("") : `<div class="muted ok">–</div>`);
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.card{padding:14px 16px;display:flex;flex-direction:column;gap:4px}
      .row{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid ${T.line}}
      .nm{flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bar{width:70px;height:6px;border-radius:3px;background:${T.c2};overflow:hidden;flex:none}.bar span{display:block;height:100%;border-radius:3px}
      .val{font-size:13px;font-weight:600;min-width:44px;text-align:right}.ok{padding:6px 0 10px}.lbl{margin-bottom:4px}</style>
      <div class="card">${body}</div>`;
  }
}

/* Title bar with a back button, also usable in full screen mode where Home Assistant hides its header. */
class BentoBack extends BentoCard {
  _watch() { return []; }
  _draw() {
    const h = this._hass;
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}.bar{display:flex;align-items:center;gap:14px;padding:4px 2px}
      .btn{display:flex;align-items:center;gap:4px;padding:8px 14px 8px 8px;border-radius:16px;background:${T.c};border:1px solid ${T.line3};font-size:14px;font-weight:600}
      .tt{font-size:22px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>
      <div class="bar"><div class="btn press" data-a="nav" data-v="${esc(this._c.path)}">${icon("mdi:chevron-left", T.t, 22)}${esc(lang(h) === "de" ? "Start" : "Home")}</div>
      ${this._c.icon ? chip(this._c.icon, this._c.color || T.sky, 18) : ""}<div class="tt">${esc(this._c.name || "")}</div></div>`;
  }
}

class BentoMessage extends BentoCard {
  _watch() { return []; }
  _draw() { this.shadowRoot.innerHTML = `<style>${BASE_CSS}</style><div class="card" style="padding:20px;font-size:15px;line-height:1.5">${esc(this._c.text)}</div>`; }
}

/* Tablet start page: everything on one screen, no scrolling. */
class BentoTabletHome extends HTMLElement {
  setConfig(c) { this._c = c; this._built = false; }
  set hass(h) {
    this._hass = h;
    if (!this._built) this._build();
    for (const el of this._kids || []) el.hass = h;
  }
  getCardSize() { return 12; }
  connectedCallback() {
    // Turning the tablet or resizing the window can need a different layout.
    this._ro = this._ro || new ResizeObserver(() => {
      const key = this._shape();
      if (this._built && key !== this._shapeKey) this._build();
    });
    this._ro.observe(this);
  }
  disconnectedCallback() { this._ro?.disconnect(); }
  _shape() {
    const w = this.clientWidth || innerWidth;
    return (innerHeight > innerWidth * 1.1 ? "p" : "l") + (w < 1100 ? "n" : "w");
  }
  _mk(conf, area) {
    const el = document.createElement(conf.type.replace("custom:", ""));
    el.setConfig(conf);
    el.style.gridArea = area || "";
    this._kids.push(el);
    return el;
  }
  _build() {
    if (!this._c) return;
    this._built = true;
    this._kids = [];
    const c = this._c;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    // Rows and columns follow what the user chose to show, so the screen always looks full.
    const showRooms = Array.isArray(c.rooms);
    const floors = showRooms ? c.floors || [] : [];
    const hasBar = floors.length >= 2 || !!c.hints;
    const dock = (c.dock || []).slice(0, 12);
    const hasBottom = !!c.flow || dock.length > 0;
    this._shapeKey = this._shape();
    // Upright tablets stack the energy flow above the buttons instead of beside them.
    const portrait = this._shapeKey[0] === "p";
    this._maxCols = portrait ? 4 : this._shapeKey[1] === "n" ? 5 : 7;
    // Without grid, solar or battery the energy part is only a short list of running devices.
    const light = !!c.flow?.light;
    const stacked = portrait && !!c.flow && dock.length > 0;
    const wideDock = !c.flow || light || stacked;
    const dockCols = !wideDock ? (dock.length > 8 ? 3 : 2) : dock.length <= 4 ? Math.max(dock.length, 1) : dock.length <= 8 ? 4 : 6;
    const dockRows = Math.max(1, Math.ceil(dock.length / dockCols));
    const bottomSize = stacked ? `${(light ? 120 : 270) + dockRows * 72}px`
      : light || !c.flow ? `minmax(${dockRows > 1 ? 150 : 96}px,${dockRows > 1 ? 23 : 15}%)` : "minmax(250px,36%)";
    const sideItems = [c.media, ...(c.side || [])].filter(Boolean).slice(0, 3);
    // Upright: clock and side column on top, waste and appointments in a second row below.
    const two = portrait && ((c.waste && c.agenda) || ((c.waste || c.agenda) && sideItems.length));
    const topSize = two ? "minmax(290px,25%)" : "minmax(150px,20%)";
    const rowSizes = showRooms
      ? (hasBottom ? `${topSize} 1fr ${bottomSize}` : `${two ? topSize : "minmax(150px,24%)"} 1fr`)
      : (hasBottom ? `minmax(170px,32%)${hasBar ? " auto" : ""} 1fr` : `1fr${hasBar ? " auto" : ""}`);
    const bottomCols = stacked ? "minmax(0,1fr)"
      : c.flow && dock.length ? (light ? "minmax(230px,0.9fr) minmax(0,2.6fr)" : `minmax(0,1.6fr) minmax(0,${dockCols === 3 ? "1.4fr" : "1fr"})`) : "minmax(0,1fr)";
    let topCols = ["minmax(0,1.5fr)", c.waste ? "minmax(0,1fr)" : "", c.agenda ? "minmax(0,1fr)" : "", sideItems.length ? "minmax(0,1fr)" : ""].filter(Boolean).join(" ");
    let topAreas = "";
    if (two) {
      const s2 = sideItems.length ? "s" : null;
      topAreas = c.waste && c.agenda ? (s2 ? `"c s" "w a"` : `"c c" "w a"`) : `"c s" "${c.waste ? "w" : "a"} s"`;
      topCols = "minmax(0,1.2fr) minmax(0,1fr)";
    }
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;position:relative;${DARK_VARS}}
      .alert{position:absolute;z-index:5;top:16px;left:50%;transform:translateX(-50%);width:min(640px,80%)}
      .page{height:calc(100vh - var(--header-height, 56px) - 8px);min-height:560px;display:grid;gap:10px;padding:12px;grid-template-columns:minmax(0,1fr);
        grid-template-rows:${rowSizes}}
      .top{display:grid;gap:10px;grid-template-columns:${topCols};${topAreas ? `grid-template-areas:${topAreas};grid-template-rows:minmax(0,1fr) minmax(0,1fr);` : ""}min-height:0}
      .side{display:flex;flex-direction:column;gap:8px;min-height:0}
      .side>*{flex:1;min-height:0}
      .mid{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0}
      .bar{display:flex;align-items:center;gap:10px;min-height:0;min-width:0}
      .bar[hidden]{display:none}
      .tabs{display:flex;gap:6px;flex:none}
      .tab{padding:7px 14px;border-radius:14px;font:600 13px Inter,Roboto,"Segoe UI",Arial,sans-serif;color:${T.m};background:${T.c};border:1px solid ${T.line};cursor:pointer}
      .tab.on{background:${T.sky};color:#0b0f14;border-color:transparent}
      .bar bento-hints{flex:1;min-width:0}
      .rooms{display:grid;gap:10px;flex:1;min-height:0}
      .bottom{display:grid;gap:10px;grid-template-columns:${bottomCols};${stacked ? `grid-template-rows:minmax(0,1fr) ${dockRows * 64 + (dockRows - 1) * 8}px;` : ""}min-height:0}
      .dock{display:grid;gap:8px;grid-template-columns:repeat(${dockCols},minmax(0,1fr));align-content:stretch;min-height:0}
      .top>*,.rooms>*,.bottom>*{min-height:0}
    </style><div class="page"><div class="top"></div>${showRooms || hasBar ? `<div class="mid">${hasBar ? `<div class="bar"></div>` : ""}${showRooms ? `<div class="rooms"></div>` : ""}</div>` : ""}${hasBottom ? `<div class="bottom"></div>` : ""}</div>`;
    const R = this.shadowRoot;
    const top = R.querySelector(".top");
    const ar = (k) => (two ? k : "");
    top.append(this._mk({ type: "bento-clock", weather: c.weather, persons: c.persons, height: "100%", size: "large" }, ar("c")));
    if (c.waste) top.append(this._mk({ type: "bento-waste", calendar: c.waste, height: "100%" }, ar("w")));
    if (c.agenda) top.append(this._mk({ ...c.agenda, height: "100%", max: two ? 2 : 3 }, ar("a")));
    if (sideItems.length) {
      const side = document.createElement("div");
      side.className = "side";
      if (two) side.style.gridArea = "s";
      sideItems.forEach((s) => side.append(this._mk({ ...s, height: "100%", max: 1 })));
      top.append(side);
    }
    if (c.alert) { const a = this._mk(c.alert); a.classList.add("alert"); R.append(a); }
    if (hasBar) {
      const bar = R.querySelector(".bar");
      let hintCount = 0;
      const sync = () => { bar.hidden = floors.length < 2 && hintCount === 0; };
      if (floors.length >= 2) {
        const tabs = document.createElement("div");
        tabs.className = "tabs";
        const key = (f) => f.id || "__none";
        const t = tr(this._hass);
        tabs.innerHTML = [`<div class="tab" data-f="all">${esc(t.all_floors)}</div>`,
          ...floors.map((f) => `<div class="tab" data-f="${esc(key(f))}">${esc(f.name || t.other_floor)}</div>`)].join("");
        tabs.addEventListener("click", (ev) => {
          const el = ev.target.closest("[data-f]");
          if (!el) return;
          this._floor = el.dataset.f;
          try { localStorage.setItem("bento-floor", this._floor); } catch (e) { /* private mode */ }
          this._renderRooms();
        });
        bar.append(tabs);
      }
      if (c.hints) {
        const hints = this._mk({ ...c.hints, max: 3, oneLine: true });
        hints.addEventListener("bento-hints", (ev) => { hintCount = ev.detail; sync(); });
        bar.append(hints);
      }
      sync();
    }
    if (showRooms) {
      let saved = "all";
      try { saved = localStorage.getItem("bento-floor") || "all"; } catch (e) { /* private mode */ }
      this._floor = saved === "all" || floors.some((f) => (f.id || "__none") === saved) ? saved : "all";
      this._renderRooms();
    }
    if (hasBottom) {
      const bottom = R.querySelector(".bottom");
      if (c.flow) bottom.append(this._mk({ ...c.flow, fill: true }));
      if (dock.length) {
        const box = document.createElement("div");
        box.className = "dock";
        // A single row of shortcuts gets tall tiles, so they are shown upright and larger.
        const tall = !c.flow && dock.length <= dockCols && !light;
        dock.forEach((d) => box.append(this._mk({ ...d, height: "100%", vertical: tall, big: tall })));
        bottom.append(box);
      }
    }
    for (const el of this._kids) el.hass = this._hass;
  }
  _renderRooms() {
    const R = this.shadowRoot;
    const box = R.querySelector(".rooms");
    if (!box) return;
    const all = this._c.rooms || [];
    const sel = this._floor || "all";
    const rooms = sel === "all" ? all : all.filter((r) => (r.room.floor || "__none") === sel);
    R.querySelectorAll(".tab").forEach((el) => el.classList.toggle("on", el.dataset.f === sel));
    for (const el of this._roomKids || []) { el.remove(); this._kids = this._kids.filter((k) => k !== el); }
    this._roomKids = [];
    // As few rows as possible so every tile stays tall enough for its name and heat sources.
    // A narrow or upright screen gets fewer columns and more rows instead.
    const rows = Math.max(rooms.length <= 5 ? 1 : rooms.length <= 14 ? 2 : 3, Math.ceil(rooms.length / (this._maxCols || 7)));
    const cols = Math.max(2, Math.ceil(rooms.length / rows));
    box.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    box.style.gridTemplateRows = `repeat(${rows},minmax(0,1fr))`;
    const add = (conf) => { const el = this._mk(conf); this._roomKids.push(el); box.append(el); el.hass = this._hass; };
    rooms.forEach((r) => add({ type: "bento-room", room: r.room, path: r.path, height: "100%" }));
    if (!rooms.length) add({ type: "bento-message", text: tr(this._hass).no_rooms });
  }
}

define("bento-label", BentoLabel);
define("bento-clock", BentoClock, "Uhr & Wetter");
define("bento-room", BentoRoom);
define("bento-room-head", BentoRoomHead);
define("bento-tile", BentoTile);
define("bento-garage", BentoGarage);
define("bento-appliance", BentoAppliance);
define("bento-flow", BentoFlow);
define("bento-energy-today", BentoEnergyToday);
define("bento-waste", BentoWaste, "Müllabholung", "Next pickups from a calendar");
define("bento-stat", BentoStat);
define("bento-hints", BentoHints);
define("bento-group", BentoGroup);
define("bento-search", BentoSearch, "Gerätesuche", "Search devices by name");
define("bento-message", BentoMessage);
define("bento-alert", BentoAlert);
define("bento-back", BentoBack);
define("bento-media", BentoMedia, "Medien", "What is playing now");
define("bento-robot", BentoRobot);
define("bento-agenda", BentoAgenda, "Termine", "Next appointments");
define("bento-maintenance", BentoMaintenance, "Wartung", "Batteries, updates, repairs");
define("bento-tablet-home", BentoTabletHome);

/* ------------------------------------------------------------------ strategy */

const label = (name, color) => ({ type: "custom:bento-label", name, color });
const grid2 = (cards, columns = 2) => ({ type: "grid", columns, square: false, cards });
const tileFor = (hass, id) => {
  const d = id.split(".")[0];
  const c = { type: "tile", entity: id };
  if (d === "light" && st(hass, id)?.attributes.supported_color_modes?.some((m) => m !== "onoff")) c.features = [{ type: "light-brightness" }];
  if (d === "cover") c.features = [{ type: "cover-open-close" }];
  if (d === "climate") {
    c.features = [{ type: "target-temperature" }];
    if ((st(hass, id)?.attributes.hvac_modes || []).includes("cool")) c.features.push({ type: "climate-hvac-modes", style: "icons" });
  }
  if (d === "lock") c.features = [{ type: "lock-commands" }];
  if (d === "binary_sensor") { c.state_content = ["state", "last_changed"]; c.color = "red"; }
  return c;
};

const hasHeating = (hass, m) => m.modules.has("climate") && (m.rooms.some((r) => r.climates.length) || (m.options.heating_sensors || []).some((id) => hass.states[id]));
const securityWatch = (m) => [...m.openings, ...m.locks.filter((id) => id.startsWith("lock.")), ...m.garages.filter((id) => !m.garageContacts[id]), ...m.safety, ...m.alarms];

function quickTiles(hass, m, path, show = () => true) {
  const t = tr(hass);
  const tiles = [];
  if (show("sc_security") && m.modules.has("security") && securityWatch(m).length) tiles.push({ type: "custom:bento-tile", kind: "security", icon: "mdi:shield-home", name: t.security, color: T.co, watch: securityWatch(m), navigate: `${path}/security` });
  if (show("sc_cameras") && m.modules.has("cameras") && m.cameras.length) tiles.push({ type: "custom:bento-tile", kind: "cameras", icon: "mdi:cctv", name: t.cameras, color: T.sky, watch: m.cameras, navigate: `${path}/cameras` });
  if (show("sc_covers") && m.modules.has("covers") && m.covers.length) {
    tiles.push({ type: "custom:bento-tile", kind: "service", icon: "mdi:arrow-up-bold", name: t.covers_up, color: T.sky, service: "cover.open_cover", data: { entity_id: m.covers }, confirm: t.sure_covers_up });
    tiles.push({ type: "custom:bento-tile", kind: "service", icon: "mdi:arrow-down-bold", name: t.covers_down, color: T.sky, service: "cover.close_cover", data: { entity_id: m.covers }, confirm: t.sure_covers_down });
  }
  if (show("sc_all_off") && m.modules.has("quick") && m.allOff.length) tiles.push({ type: "custom:bento-tile", kind: "alloff", icon: "mdi:power", name: m.options.all_off_name || t.all_off, color: T.co, watch: m.allOff });
  if (show("sc_doors") && m.modules.has("locks") && m.locks.length) tiles.push({ type: "custom:bento-tile", kind: "locks", icon: "mdi:lock", name: t.doors, color: T.mint, watch: m.locks });
  if (show("sc_heating") && hasHeating(hass, m)) tiles.push({ type: "custom:bento-tile", icon: "mdi:radiator", name: t.heating, color: T.am, navigate: `${path}/heating` });
  if (show("sc_maintenance") && m.modules.has("maintenance") && (m.batteries.length || m.updates.length)) tiles.push({ type: "custom:bento-tile", kind: "maintenance", icon: "mdi:wrench-cog", name: t.maintenance, color: T.am, watch: m.batteries, updates: m.updates, navigate: `${path}/maintenance` });
  if (show("sc_quick") && m.modules.has("quick")) for (const id of m.options.quick || []) if (hass.states[id]) tiles.push({ type: "custom:bento-tile", entity: id, color: T.vi });
  return tiles;
}

function roomView(hass, room, max) {
  const t = tr(hass);
  const s1 = [{ type: "custom:bento-room-head", room }];
  if (room.windows.length) s1.push(label(t.windows, T.mint), { type: "custom:bento-group", columns: 2, cards: room.windows.map((id) => tileFor(hass, id)) });
  if (room.climates.length) s1.push(label(t.climate, T.am), { type: "custom:bento-group", columns: 1, cards: room.climates.map((id) => tileFor(hass, id)) });
  const s2 = [];
  if (room.lights.length) s2.push(label(t.lights, T.am), { type: "custom:bento-group", columns: 2, cards: room.lights.map((id) => tileFor(hass, id)) });
  if (room.covers.length) s2.push(label(t.covers, T.sky), { type: "custom:bento-group", columns: 1, cards: room.covers.map((id) => tileFor(hass, id)) });
  const s3 = [];
  if (room.appliances.length) s3.push(label(t.devices, T.vi), grid2(room.appliances.map((a) => ({ type: "custom:bento-appliance", ...a }))));
  if (room.others.length) s3.push(label(room.appliances.length ? t.other : t.devices, T.vi), { type: "custom:bento-group", columns: 2, cards: room.others.map((id) => tileFor(hass, id)) });
  const sections = [s1, s2, s3].filter((s) => s.length).map((cards) => ({ type: "grid", cards }));
  if (max === 1) sections.splice(0, sections.length, { type: "grid", cards: [s1, s2, s3].flat() });
  return { title: room.name, path: "room-" + room.id, subview: true, type: "sections", max_columns: max, background: VIEW_BG, sections };
}

function energyView(hass, m, path, max) {
  const t = tr(hass);
  const o = m.options;
  const flow = { type: "custom:bento-flow", o, consumers: m.consumers, energyPath: `${path}/energy` };
  const sections = [
    { type: "grid", cards: [label(t.energy, T.lime), flow] },
    { type: "grid", cards: [label(t.today, T.lime), { type: "custom:bento-energy-today" }, label(t.consumers_today, T.vi), { type: "custom:bento-energy-today", part: "devices" }] },
    { type: "grid", column_span: max > 1 ? 3 : 1, cards: [label(t.history, T.sky), { type: "custom:bento-group", columns: 1, cards: [{ type: "energy-date-selection" }, { type: "energy-usage-graph" }, { type: "energy-devices-graph" }] }] },
  ];
  return { title: t.energy, path: "energy", subview: true, type: "sections", max_columns: max, background: VIEW_BG, sections };
}

function securityView(hass, m, max) {
  const t = tr(hass);
  const sections = [];
  const top = [];
  if (m.alarms.length) top.push(label(t.alarm, T.co), { type: "custom:bento-group", columns: 1, cards: m.alarms.map((id) => ({ type: "tile", entity: id, features: [{ type: "alarm-modes", modes: ["armed_home", "armed_away", "disarmed"] }] })) });
  if (m.safety.length) top.push(label(t.detectors, T.co), { type: "custom:bento-group", columns: 2, cards: m.safety.map((id) => ({ type: "tile", entity: id, color: "red", state_content: ["state", "last_changed"] })) });
  const locks = [...m.locks.filter((id) => id.startsWith("lock.")), ...m.garages.filter((id) => !m.garageContacts[id])];
  if (locks.length) top.push(label(t.locks_doors, T.mint), { type: "custom:bento-group", columns: 1, cards: locks.map((id) => tileFor(hass, id)) });
  if (top.length) sections.push({ type: "grid", cards: top });
  // Windows and doors grouped by room, rooms with something open first.
  const byRoom = new Map();
  for (const id of m.openings) {
    const area = m.roomOf(id);
    const name = (area && hass.areas?.[area]?.name) || t.other;
    if (!byRoom.has(name)) byRoom.set(name, []);
    byRoom.get(name).push(id);
  }
  const groups = [...byRoom.entries()].sort((a, b) => b[1].some((id) => st(hass, id)?.state === "on") - a[1].some((id) => st(hass, id)?.state === "on"));
  const cards = [];
  for (const [name, ids] of groups) cards.push(label(name, T.mint), { type: "custom:bento-group", columns: 2, cards: ids.map((id) => tileFor(hass, id)) });
  if (cards.length) {
    if (max === 1) sections.push({ type: "grid", cards: [label(t.windows, T.mint), ...cards] });
    else {
      const half = Math.ceil(groups.length / 2) * 2;
      sections.push({ type: "grid", cards: cards.slice(0, half) }, { type: "grid", cards: cards.slice(half) });
    }
  }
  const all = max === 1 ? [{ type: "grid", cards: sections.flatMap((x) => x.cards) }] : sections.filter((x) => x.cards.length);
  return { title: t.security, path: "security", subview: true, type: "sections", max_columns: max, background: VIEW_BG, sections: all };
}

function camerasView(hass, m, max) {
  const t = tr(hass);
  const cards = m.cameras.map((id) => ({ type: "picture-entity", entity: id, camera_view: "live", show_state: false, tap_action: { action: "more-info" } }));
  return { title: t.cameras, path: "cameras", subview: true, type: "sections", max_columns: max, background: VIEW_BG,
    sections: [{ type: "grid", column_span: max, cards: [{ type: "custom:bento-group", columns: max === 1 ? 1 : 2, cards }] }] };
}

function maintenanceView(hass, m, max) {
  const t = tr(hass);
  return { title: t.maintenance, path: "maintenance", subview: true, type: "sections", max_columns: max, background: VIEW_BG,
    sections: max === 1
      ? [{ type: "grid", cards: [{ type: "custom:bento-maintenance", batteries: m.batteries, updates: m.updates }] }]
      : [{ type: "grid", cards: [{ type: "custom:bento-maintenance", part: "updates", updates: m.updates }] }, { type: "grid", column_span: 2, cards: [{ type: "custom:bento-maintenance", part: "batteries", batteries: m.batteries }] }] };
}

function heatingView(hass, m, max) {
  const t = tr(hass);
  const sections = m.rooms.filter((r) => r.climates.length).map((r) => ({
    type: "grid",
    cards: [label(r.name, T.am), { type: "custom:bento-group", columns: 1, cards: r.climates.map((id) => tileFor(hass, id)) }],
  }));
  const extra = (m.options.heating_sensors || []).filter((id) => hass.states[id]);
  if (extra.length) {
    const look = (id) => {
      const cls = st(hass, id)?.attributes.device_class;
      if (/r(ü|ue|u)ck|return/i.test(id)) return ["mdi:thermometer-chevron-down", T.sky];
      if (/vor|flow/i.test(id)) return ["mdi:thermometer-chevron-up", T.co];
      if (cls === "pressure") return ["mdi:gauge", T.vi];
      if (cls === "gas") return ["mdi:fire", T.am];
      if (cls === "power" || cls === "energy") return ["mdi:flash", T.lime];
      if (cls === "temperature") return ["mdi:water-boiler", T.am];
      return [st(hass, id)?.attributes.icon || "mdi:information-outline", T.sky];
    };
    // One history per unit so the scales stay readable.
    const byUnit = new Map();
    for (const id of extra) {
      const u = st(hass, id)?.attributes.unit_of_measurement || "";
      if (!byUnit.has(u)) byUnit.set(u, []);
      byUnit.get(u).push(id);
    }
    sections.push({ type: "grid", cards: [label(t.heating_values, T.co), grid2(extra.map((id) => ({ type: "custom:bento-stat", entity: id, icon: look(id)[0], color: look(id)[1] }))),
      { type: "custom:bento-group", columns: 1, cards: [...byUnit.values()].filter((ids) => num(hass, ids[0]) !== null).map((ids) => ({ type: "history-graph", hours_to_show: 72, entities: ids })) }] });
  }
  return { title: t.heating, path: "heating", subview: true, type: "sections", max_columns: max, background: VIEW_BG, sections };
}

class BentoStrategy extends HTMLElement {
  static async generate(config, hass) {
    const t = tr(hass);
    let cfg;
    try {
      cfg = await loadConfig(hass, true);
    } catch (e) {
      return { views: [{ title: "Bento", type: "panel", background: VIEW_BG, cards: [{ type: "custom:bento-message", text: t.not_set_up }] }] };
    }
    applyTheme(wantedTheme(hass, cfg));
    const mode = config.mode === "tablet" ? "tablet" : "phone";
    const path = dashPath();
    const m = buildModel(hass, cfg);
    const o = m.options;
    const max = mode === "tablet" ? 3 : 1;
    const views = [];
    const roomPaths = m.rooms.map((r) => ({ room: r, path: `${path}/room-${r.id}` }));
    const energyOn = m.modules.has("energy") && (o.grid_power || (o.solar_power || []).length || o.battery_power || m.consumers.length);
    const flowNodes = !!(o.grid_power || (o.solar_power || []).length || o.battery_power || o.ev_power);
    const flow = energyOn ? { type: "custom:bento-flow", o, consumers: m.consumers, energyPath: `${path}/energy`, light: !flowNodes } : null;
    const garages = m.modules.has("covers") ? m.garages.map((id) => ({ type: "custom:bento-garage", entity: id, contact: m.garageContacts[id] })) : [];
    const apps = m.modules.has("appliances") ? m.appliances.map((a) => ({ type: "custom:bento-appliance", ...a })) : [];
    // Start page items the user picked for this dashboard; nothing saved yet means everything.
    const picked = mode === "tablet" ? o.home_tablet : o.home_phone;
    const show = (key) => !Array.isArray(picked) || picked.includes(key);
    const waste = show("waste") && m.modules.has("waste") && o.waste_calendar ? o.waste_calendar : null;
    const persons = show("persons") && m.modules.has("persons") ? m.persons : [];
    const robots = show("devices") && m.modules.has("robots") ? m.robots.map((id) => ({ type: "custom:bento-robot", entity: id })) : [];
    const media = show("media") && m.modules.has("media") && m.players.length ? { type: "custom:bento-media", players: m.players } : null;
    const agenda = show("agenda") && m.modules.has("agenda") && m.calendars.length ? { type: "custom:bento-agenda", calendars: m.calendars } : null;
    const homeFlow = show("energy") ? flow : null;
    const homeGarages = show("garages") ? garages : [];
    const homeApps = show("devices") ? apps : [];
    const homeRooms = show("rooms") && m.modules.has("rooms");
    const alert = m.modules.has("security") && (m.safety.length || m.alarms.length) ? { type: "custom:bento-alert", watch: [...m.safety, ...m.alarms] } : null;
    const roomsOn = m.modules.has("rooms");
    const hasMaint = m.modules.has("maintenance") && (m.batteries.length || m.updates.length);
    const hints = show("hints") ? {
      type: "custom:bento-hints",
      rooms: m.modules.has("climate") ? m.rooms.filter((r) => r.climates.length && r.windows.length)
        .map((r) => ({ id: r.id, name: r.name, windows: r.windows, climates: r.climates, path: roomsOn ? `${path}/room-${r.id}` : null })) : [],
      batteries: m.modules.has("maintenance") ? m.batteries : [],
      appliances: m.modules.has("appliances") ? m.appliances : [],
      waste: m.modules.has("waste") ? o.waste_calendar || null : null,
      o: energyOn ? { grid_power: o.grid_power, grid_export_power: o.grid_export_power, price_entity: o.price_entity } : {},
      energy: !!energyOn, energyPath: energyOn ? `${path}/energy` : null, maintenancePath: hasMaint ? `${path}/maintenance` : null,
    } : null;

    if (mode === "phone") {
      const cards = [];
      if (alert) cards.push(alert);
      cards.push({ type: "custom:bento-clock", weather: o.weather, persons });
      if (hints) cards.push(hints);
      if (show("search") && m.modules.has("search")) cards.push({ type: "custom:bento-search" });
      if (agenda) cards.push(agenda);
      if (homeGarages.length) cards.push(grid2(homeGarages));
      if (homeRooms) {
        const tiles = (list) => grid2(list.map((r) => ({ type: "custom:bento-room", room: r.room, path: r.path })));
        if (!roomPaths.length) cards.push(label(t.rooms, T.sky), { type: "custom:bento-message", text: t.no_rooms });
        else if (m.floorList.length) {
          // Rooms on two or more floors are grouped by floor.
          for (const f of m.floorList) {
            const list = roomPaths.filter((r) => r.room.floor === f.id);
            if (list.length) cards.push(label(f.name || t.other_floor, T.sky), tiles(list));
          }
        } else cards.push(label(t.rooms, T.sky), tiles(roomPaths));
      }
      if (media) cards.push(media);
      if (homeApps.length || robots.length) cards.push(label(t.devices, T.vi), grid2([...homeApps, ...robots]));
      if (homeFlow) cards.push(label(t.energy, T.lime), { ...homeFlow, layout: "narrow" });
      if (waste) cards.push({ type: "custom:bento-waste", calendar: waste });
      const quick = quickTiles(hass, m, path, show);
      if (quick.length) cards.push(label(t.quick, T.vi), grid2(quick));
      views.push({ title: "Home", path: "home", icon: "mdi:home-variant", type: "sections", max_columns: 1, background: VIEW_BG, sections: [{ type: "grid", cards }] });
    } else {
      const side = [...homeGarages, ...homeApps, ...robots].slice(0, 3);
      const dock = quickTiles(hass, m, path, show);
      views.push({
        title: "Home", path: "home", icon: "mdi:home-variant", type: "panel", background: VIEW_BG,
        cards: [{ type: "custom:bento-tablet-home", weather: o.weather, persons, waste, agenda, media, alert, side, rooms: homeRooms ? roomPaths : null, floors: m.floorList, hints, flow: homeFlow, dock }],
      });
    }
    if (m.modules.has("rooms")) for (const r of m.rooms) views.push(roomView(hass, r, max));
    if (energyOn) views.push(energyView(hass, m, path, max));
    if (hasHeating(hass, m)) views.push(heatingView(hass, m, max));
    if (m.modules.has("security") && securityWatch(m).length) views.push(securityView(hass, m, max));
    if (m.modules.has("cameras") && m.cameras.length) views.push(camerasView(hass, m, max));
    if (m.modules.has("maintenance") && (m.batteries.length || m.updates.length)) views.push(maintenanceView(hass, m, max));
    // Every page except the start page gets its own back button on top.
    const home = `${path}/home`;
    for (const v of views) {
      if (!v.subview) continue;
      v.back_path = home;
      const bar = { type: "custom:bento-back", name: v.title, path: home };
      if (max === 1 || !v.sections?.length) v.sections?.[0]?.cards.unshift(bar);
      else v.sections.unshift({ type: "grid", column_span: max, cards: [bar] });
    }
    return { title: (mode === "tablet" ? o.title_tablet : o.title_phone) || (mode === "tablet" ? t.dash_tablet : t.dash_phone), views };
  }
}
if (!customElements.get("ll-strategy-dashboard-" + STRATEGY)) customElements.define("ll-strategy-dashboard-" + STRATEGY, BentoStrategy);
window.customStrategies = window.customStrategies || [];
if (!window.customStrategies.some((s) => s.type === STRATEGY)) {
  window.customStrategies.push({ type: STRATEGY, strategyType: "dashboard", name: "Bento Home", description: "Phone and tablet dashboards that set themselves up" });
}

/* ------------------------------------------------------------------ notices */

/* A small bar at the bottom. Nothing happens until someone taps its button. */
const notices = {};
function hideNotice(id) {
  notices[id]?.remove();
  delete notices[id];
}
function notice(id, text, action, run) {
  if (notices[id]?.dataset.text === text) return;
  hideNotice(id);
  let box = document.getElementById("bento-notices");
  if (!box) {
    box = document.createElement("div");
    box.id = "bento-notices";
    box.style.cssText = "position:fixed;z-index:8000;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none";
    document.body.appendChild(box);
  }
  const t = tr(getHass());
  const host = document.createElement("div");
  host.dataset.text = text;
  host.style.cssText = "pointer-events:auto;max-width:520px;width:100%";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
    .n{${DARK_VARS}display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;background:${T.c};color:${T.t};border:1px solid ${T.line2};border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:14px/1.4 Inter,Roboto,Arial,sans-serif}
    span{flex:1 1 220px}
    .b{display:flex;gap:8px}
    button{font:inherit;font-weight:600;border:0;border-radius:12px;padding:9px 14px;cursor:pointer;color:${T.t};background:${T.c2}}
    button.go{background:${T.lime};color:#0b0f14}
  </style><div class="n" role="status"><span>${esc(text)}</span><div class="b"><button class="no">${esc(t.later)}</button><button class="go">${esc(action)}</button></div></div>`;
  root.querySelector(".no").addEventListener("click", () => { host.style.display = "none"; });
  root.querySelector(".go").addEventListener("click", () => { hideNotice(id); run(); });
  notices[id] = host;
  box.appendChild(host);
}
const offerReload = (id = "reload") => {
  const t = tr(getHass());
  notice(id, t.reload_text, t.reload_btn, () => location.reload());
};

/* ------------------------------------------------------------------ create, rename and remove dashboards (admins only) */

const DASH_URLS = { phone: "bento-phone", tablet: "bento-tablet" };
const SETUP_PATH = "bento-home";
const isEmpty = async (hass, url) => {
  try {
    await hass.callWS({ type: "lovelace/config", url_path: url });
    return false;
  } catch (e) {
    return e?.code === "config_not_found";
  }
};
const isOurs = async (hass, url) => {
  try {
    const conf = await hass.callWS({ type: "lovelace/config", url_path: url });
    return conf?.strategy?.type === "custom:" + STRATEGY;
  } catch (e) {
    return false;
  }
};

/*
 * With apply = false nothing about any dashboard changes; it only reports what is waiting.
 * With apply = true (the admin tapped the button) it does it, through Home Assistant's own commands.
 */
async function syncDashboards(hass, apply = false) {
  const pending = { create: false, change: false, loaded: true };
  if (!hass?.user?.is_admin) return pending;
  const status = await hass.callWS({ type: "bento_home/dashboards/status" });
  if (!status.loaded) return { ...pending, loaded: false };
  const list = await hass.callWS({ type: "lovelace/dashboards/list" });
  const mark = (mode, created, title) =>
    hass.callWS({ type: "bento_home/dashboards/mark", mode, created, ...(title ? { title } : {}) });
  for (const mode of ["phone", "tablet"]) {
    const url = status.urls[mode];
    const title = status.titles[mode];
    const applied = status.applied[mode];
    const existing = list.find((d) => d.url_path === url);
    const wanted = status.wanted.includes(mode);
    const created = status.created.includes(mode);
    // "Created but still empty" happens when saving the layout failed last time.
    const empty = wanted && existing && !created && (await isEmpty(hass, url));
    if (wanted && !created && (!existing || empty)) {
      if (!apply) { pending.create = true; continue; }
      if (!existing) await hass.callWS({ type: "lovelace/dashboards/create", url_path: url, title, icon: mode === "tablet" ? "mdi:tablet-dashboard" : "mdi:cellphone", mode: "storage", show_in_sidebar: true, require_admin: false });
      await hass.callWS({ type: "lovelace/config/save", url_path: url, config: { strategy: { type: "custom:" + STRATEGY, mode } } });
      await mark(mode, true, title);
    } else if (wanted && existing && !created) {
      // Already there, e.g. after setting Bento up again. Its name stays as it is.
      await mark(mode, true, existing.title === title ? title : null);
    } else if (wanted && existing && applied === existing.title && applied !== title) {
      // The name was changed in the Bento options and nobody renamed the dashboard since.
      if (!apply) { pending.change = true; continue; }
      await hass.callWS({ type: "lovelace/dashboards/update", dashboard_id: existing.id, title });
      await mark(mode, true, title);
    } else if (!wanted && existing && (await isOurs(hass, url))) {
      // Only ever remove it while it is still ours, never a dashboard the user took over.
      if (!apply) { pending.change = true; continue; }
      await hass.callWS({ type: "lovelace/dashboards/delete", dashboard_id: existing.id });
      if (created) await mark(mode, false);
    } else if (!wanted && created) {
      await mark(mode, false);
    }
  }
  return pending;
}

async function offerDashboards(tries = 0) {
  // The menu entry creates them itself, so there is nothing to ask there.
  if (location.pathname === "/" + SETUP_PATH) return;
  const hass = getHass();
  try {
    const pending = await syncDashboards(hass);
    if (!pending.loaded) {
      // Bento is still starting up.
      if (tries < 10) setTimeout(() => offerDashboards(tries + 1), 3000);
      return;
    }
    // Missing dashboards are created through the "Bento Home" menu entry; ask only about changes.
    if (!pending.change) return hideNotice("dashboards");
    const t = tr(hass);
    notice("dashboards", t.apply_text, t.apply_btn, () => {
      syncDashboards(getHass(), true).catch((e) => console.warn("Bento Home: could not sync dashboards", e)).then(() => offerDashboards());
    });
  } catch (e) {
    console.warn("Bento Home: could not check dashboards", e);
  }
}

/* Opening the "Bento Home" menu entry creates the chosen dashboards and shows the first one. */
let setupRun = null;

async function createAndOpen(narrow) {
  hideNotice("dashboards");
  const hass = getHass();
  const result = await syncDashboards(hass, true);
  if (!result.loaded) throw new Error("Bento Home is still starting");
  const status = await hass.callWS({ type: "bento_home/dashboards/status" });
  const mode = [narrow ? "phone" : "tablet", "phone", "tablet"].find((m) => status.wanted.includes(m));
  const url = mode ? status.urls[mode] : "";
  // The new dashboard reaches the menu a moment after it was saved.
  for (let i = 0; i < 40 && url && !getHass().panels?.[url]; i++) await new Promise((r) => setTimeout(r, 250));
  history.replaceState(null, "", "/" + url);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: true } }));
}

class BentoSetup extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    if (!this._started) {
      this._started = true;
      // "narrow" is set together with hass.
      Promise.resolve().then(() => this._run());
    }
  }

  _show(text, retry) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>
      :host{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;height:100%;min-height:60vh;padding:24px;box-sizing:border-box;text-align:center;font:16px/1.5 Inter,Roboto,Arial,sans-serif;color:var(--primary-text-color)}
      button{font:inherit;font-weight:600;border:0;border-radius:12px;padding:10px 18px;cursor:pointer;background:var(--primary-color);color:var(--text-primary-color)}
    </style><div role="status">${esc(text)}</div>${retry ? `<button>${esc(retry)}</button>` : ""}`;
    this.shadowRoot.querySelector("button")?.addEventListener("click", () => this._run());
  }

  async _run() {
    const t = tr(this._hass);
    this._show(t.setup_busy);
    try {
      setupRun = setupRun || createAndOpen(this.narrow).finally(() => { setupRun = null; });
      await setupRun;
    } catch (e) {
      console.warn("Bento Home: could not create the dashboards", e);
      this._show(t.setup_failed, t.setup_retry);
    }
  }
}
if (!customElements.get("bento-home-setup")) customElements.define("bento-home-setup", BentoSetup);

/* The integration was deleted: offer to remove the dashboards that are still Bento's own. */
async function offerRemoval() {
  const hass = getHass();
  hideNotice("dashboards");
  hideNotice("reload");
  hideNotice("theme");
  const list = await hass.callWS({ type: "lovelace/dashboards/list" });
  const ours = [];
  for (const d of list) if (Object.values(DASH_URLS).includes(d.url_path) && (await isOurs(hass, d.url_path))) ours.push(d);
  if (!ours.length) return;
  const t = tr(hass);
  notice("removed", t.removed_text, t.delete_btn, async () => {
    for (const d of ours) await getHass().callWS({ type: "lovelace/dashboards/delete", dashboard_id: d.id });
  });
}

/* ------------------------------------------------------------------ kiosk mode for wall tablets */

function startKiosk() {
  const P = { down: "M7.41 8.58 12 13.17l4.59-4.59L18 10l-6 6-6-6z", up: "M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z", right: "M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z", left: "M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6z" };
  let headerOpen = false, sideOpen = false, lastPath = location.pathname, openAt = 0, top, side;
  const active = () => {
    const h = getHass();
    const users = cfgCache?.options?.kiosk_users || [];
    const url = cfgCache?.urls?.tablet;
    return !!h?.user && users.includes(h.user.id) && !!url && location.pathname.startsWith("/" + url);
  };
  const setStyle = (root, id, txt) => {
    if (!root) return;
    let s = root.querySelector("#" + id);
    if (!txt) { if (s) s.remove(); return; }
    if (!s) { s = document.createElement("style"); s.id = id; root.appendChild(s); }
    if (s.textContent !== txt) s.textContent = txt;
  };
  const parts = () => {
    const main = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main");
    const mr = main?.shadowRoot;
    const drawer = mr?.querySelector("ha-drawer");
    const res = mr?.querySelector("partial-panel-resolver");
    const pan = res?.shadowRoot?.querySelector("ha-panel-lovelace") || res?.querySelector("ha-panel-lovelace");
    const hui = pan?.shadowRoot?.querySelector("hui-root");
    return { mr, drawer, hr: hui?.shadowRoot };
  };
  const btn = (id) => {
    const b = document.createElement("div");
    b.id = id;
    b.style.cssText = "position:fixed;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(20,28,44,.78);backdrop-filter:blur(6px);color:#cfe6ff;cursor:pointer;opacity:.7;box-shadow:0 2px 8px rgba(0,0,0,.35)";
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d=""></path></svg>';
    document.body.appendChild(b);
    return b;
  };
  const tick = () => {
    if (!document.body) return;
    if (!top) {
      top = btn("bento-k-top"); side = btn("bento-k-side");
      top.addEventListener("click", (e) => { e.stopPropagation(); headerOpen = !headerOpen; openAt = Date.now(); tick(); });
      side.addEventListener("click", (e) => { e.stopPropagation(); sideOpen = !sideOpen; openAt = Date.now(); tick(); });
    }
    if (location.pathname !== lastPath) { lastPath = location.pathname; headerOpen = sideOpen = false; }
    if ((headerOpen || sideOpen) && Date.now() - openAt > 5000) headerOpen = sideOpen = false;
    const { mr, drawer, hr } = parts();
    if (!active()) {
      top.style.display = side.style.display = "none";
      setStyle(mr, "bk-main", ""); setStyle(hr, "bk-hui", "");
      if (drawer?.shadowRoot) setStyle(drawer.shadowRoot, "bk-drawer", "");
      return;
    }
    setStyle(mr, "bk-main", sideOpen ? "" : ":host{--mdc-drawer-width:0px !important}ha-drawer{--mdc-drawer-width:0px !important}ha-sidebar{display:none !important}");
    if (drawer?.shadowRoot) setStyle(drawer.shadowRoot, "bk-drawer", sideOpen ? "" : ".mdc-drawer{display:none !important}.mdc-drawer-app-content{margin-left:0 !important;margin-inline-start:0 !important}");
    setStyle(hr, "bk-hui", headerOpen ? "" : ".header{display:none !important}:host{--header-height:0px !important}#view{min-height:100vh !important}");
    let topPx = 0;
    if (headerOpen && hr) { const hd = hr.querySelector(".header"); if (hd) topPx = Math.round(hd.getBoundingClientRect().bottom); }
    Object.assign(top.style, { display: "flex", top: topPx + "px", left: "50%", transform: "translateX(-50%)", width: "60px", height: "18px", borderRadius: "0 0 14px 14px" });
    top.querySelector("path").setAttribute("d", headerOpen ? P.up : P.down);
    let leftPx = 0;
    if (sideOpen) { const sb = mr?.querySelector("ha-sidebar"); if (sb) leftPx = Math.round(sb.getBoundingClientRect().width); }
    Object.assign(side.style, { display: "flex", left: leftPx + "px", top: "50%", transform: "translateY(-50%)", width: "18px", height: "60px", borderRadius: "0 14px 14px 0" });
    side.querySelector("path").setAttribute("d", sideOpen ? P.left : P.right);
  };
  document.addEventListener("pointerdown", () => { if (headerOpen || sideOpen) openAt = Date.now(); }, true);
  setInterval(tick, 500);
  window.addEventListener("location-changed", () => setTimeout(tick, 50));
}

/* ------------------------------------------------------------------ doorbell: show the camera on open Bento dashboards */

function startDoorbell() {
  let last;
  let showing = false;
  setInterval(() => {
    const h = getHass();
    const o = cfgCache?.options;
    if (!h || !o?.doorbell || !(o.modules || []).includes("cameras")) return;
    const s = h.states[o.doorbell];
    if (!s) return;
    const key = s.state;
    if (last === undefined) { last = key; return; }
    const isEvent = o.doorbell.startsWith("event.");
    const rang = isEvent ? key !== last && !["unavailable", "unknown"].includes(key) : key === "on" && last !== "on";
    last = key;
    const onBento = Object.values(cfgCache.urls || {}).some((u) => location.pathname.startsWith("/" + u));
    if (!rang || !onBento || showing || document.hidden) return;
    showing = true;
    const cam = o.doorbell_camera && h.states[o.doorbell_camera] ? o.doorbell_camera : null;
    dialog({
      hass: h, title: tr(h).doorbell, wide: true, timeout: 90000,
      cards: cam ? [{ type: "picture-entity", entity: cam, camera_view: "live", show_state: false, show_name: false, tap_action: { action: "more-info" } }] : [],
    }).then(() => { showing = false; });
  }, 1000);
}

/* ------------------------------------------------------------------ start */

(function boot(tries = 0) {
  const hass = getHass();
  if (!hass?.connection || !hass.user) {
    if (tries < 600) setTimeout(() => boot(tries + 1), 500);
    return;
  }
  loadConfig(hass).then((cfg) => { applyTheme(wantedTheme(hass, cfg)); startKiosk(); startDoorbell(); }).catch(() => {});
  // "Automatic" colours: offer to rebuild an open Bento dashboard when dark mode flips.
  setInterval(() => {
    if (!cfgCache) return;
    const onBento = Object.values(cfgCache.urls || {}).some((u) => location.pathname.startsWith("/" + u));
    if (onBento && wantedTheme(getHass(), cfgCache) !== THEME) offerReload("theme");
    else hideNotice("theme");
  }, 2000);
  if (hass.user.is_admin) {
    offerDashboards();
    hass.connection.subscribeEvents(async () => {
      cfgPromise = null;
      // A new change is a new question, also after "Later".
      hideNotice("dashboards");
      hideNotice("reload");
      try { await loadConfig(getHass(), true); } catch (e) { /* reloading */ }
      await offerDashboards();
      const urls = Object.values(cfgCache?.urls || {});
      if (urls.some((u) => location.pathname.startsWith("/" + u))) offerReload();
    }, "bento_home_updated").catch(() => {});
    hass.connection.subscribeEvents(() => offerRemoval().catch(() => {}), "bento_home_removed").catch(() => {});
  }
})();

console.info(`%c BENTO HOME %c ${VERSION} `, "background:#c8f560;color:#0b0f14;font-weight:700;border-radius:4px 0 0 4px;padding:2px 6px", "background:#10141b;color:#c8f560;border-radius:0 4px 4px 0;padding:2px 6px");
})();
