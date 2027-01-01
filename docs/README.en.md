# Bento Home Dashboard

**Ready-made phone and wall-tablet dashboards for Home Assistant that build themselves from your devices.**
Rooms, heating, energy, security, cameras, waste collection, appointments and more, in a bento design, light or dark. No YAML and no extra cards needed.

**▶ [Try it online](https://yunusp01.github.io/bento-home/demo/?lang=en)** – phone and tablet with sample data, right in your browser.

*Deutsche Anleitung: [README.md](../README.md)*

![Tablet](images/tablet.png)

## What it does

Bento Home is an integration. It creates **two dashboards**, one for your phone and one for a wall tablet, and builds them from your system every time they open:

- **Rooms** come from your Home Assistant areas. New thermostats or window sensors appear on their own.
- **Anything that can't be detected** you pick once in the setup wizard. Each field says which kind of sensor fits.
- **Everything is modular.** What you don't have or don't want takes no space.
- **Updates come through the Marketplace.** The dashboards are not stored as a fixed copy, so improvements reach you automatically.

Everything runs locally. No data leaves your Home Assistant.

## Requirements

- Home Assistant **2026.1** or newer
- Devices assigned to **areas**
- Recommended: the Home Assistant **energy dashboard** (for daily kWh) and **[Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule)**

## Installation

1. Go to **Settings → Marketplace** and search for **Bento Home Dashboard**.
2. Download **Bento Home Dashboard** and **restart** Home Assistant.
3. Go to **Settings → Devices & services → Add integration → Bento Home Dashboard**.
4. Open **Bento Home** in the menu: the dashboards you chose are created and opened.

If the search doesn't show Bento Home yet, add it via **⋮ → Add from link**: enter `https://github.com/yunusp01/bento-home` and choose type **Integration**.

## Setup, step by step

Bento Home prefills everything it finds. Every field may stay empty.

1. **Dashboards and modules.** Choose *Phone* (one scrolling column) and/or *Tablet* (fits one screen without scrolling). Then choose modules: rooms, energy, heating, waste, appliances, shutters & garage, doors & locks, quick access, device search, security, cameras, media, people at home, maintenance, robots, appointments. Also pick a weather entity for the clock and the **colours**: *Automatic* (follows Home Assistant's light/dark mode), *Dark* or *Light*.
2. **Rooms.** All areas with devices are preselected. Deselect the ones you don't want. **Order:** drag a room by its handle. As long as you don't move anything, the order from *Settings → Areas* applies. Before Home Assistant 2026.4 there are no handles; choose between *Like Home Assistant* and *Like the selection* instead. With floors, the order applies within each floor.
3. **Energy.**
   - **Grid power:** positive means import. One signed sensor is enough. Use the export field only if export is a separate sensor.
   - **Solar:** several sensors are added up. Don't enter the same PV value twice.
   - **Battery:** positive means discharging. Optionally add a separate charging sensor and the state of charge.
   - **House consumption:** optional, otherwise calculated.
   - **EV charger:** optional.
   - **Big consumers:** power sensors shown under "Running now" only while they draw more than the threshold.

   Each circle of the flow only appears if its sensor exists. Daily kWh come from the HA energy dashboard.
   - **Electricity price and feed-in tariff:** only needed if the energy dashboard has no price. Pick a price sensor (Tibber, aWATTar …) or a number helper, or type a fixed price. Sensors in ct/kWh are converted automatically. Bento then shows today's cost under the grid circle and on the energy page.

   **Where costs come from, in this order:** the prices or cost entities of the HA energy dashboard; otherwise Bento multiplies each hour's energy by that hour's price; with no price anywhere, no money is shown. With a dynamic tariff the energy page also shows a **price light**: green (≥ 10 % below today's average), yellow, red (≥ 10 % above). With **Show solar forecast** switched on (needs a forecast such as Forecast.Solar or Solcast in the energy dashboard; already on if one exists) it shows how many kWh are still expected today and when the sun is strongest.
4. **Appliances.** Choose a power sensor for the washer, dryer and dish washer, and optionally an energy sensor for today's kWh. "Finished after" is how long the power must stay near zero before the programme counts as finished, so pauses don't trigger it. Each appliance gets a status sensor (`off` / `running` / `finished`).
   - **Running:** above 8 W for 20 s.
   - **Finished:** below 4 W for the set time.
   - **Off:** 3 h after finishing.
5. **More.**
   - **Waste calendar:** each event name becomes a coloured bin.
   - **Shutters:** moved together by "all up / all down".
   - **Door openers:** switches that open a door. Locks are found automatically.
   - **Your own buttons:** large start-page buttons, e.g. the coffee machine or a scene.
   - **"All off" name and devices:** empty means all lights. You always confirm first.
   - **Heating values:** any sensors, shown with a 72 h history.
   - **Cameras, doorbell and doorbell camera:** the camera pops up on open Bento dashboards when the doorbell rings and closes after 90 s.
   - **Calendars:** for appointments.
   - **Full-screen users:** for a wall tablet, no sidebar and no header, with two small arrows to bring them back.
6. **Notifications.** Pick one or more phones with the Home Assistant app and what to report – no automation needed:
   - **Appliance done**, with its run time.
   - **Waste the evening before** at the time you choose (default 18:00).
   - **Window open while the heating in the same room is on** for longer than the set minutes (default 15).
   - **Smoke, CO, gas, water or heat detector** goes off – immediately.
   - **Batteries** newly below 20 %, once a day at 10:00. The home battery and phones with the Home Assistant app don't count.
7. **Start page.** Choose separately for phone and tablet what the start page shows. On the tablet, the remaining tiles share the screen. Upright and small tablets get their own arrangement (more room rows, buttons below the energy flow) and rearrange instantly when turned.
8. **Names.** What the dashboards are called in the sidebar.

Change anything later under **Bento Home Dashboard → Configure**, which opens a menu with one entry per step.

## Room tiles

A room tile shows temperature, humidity, every heat source (each thermostat and air conditioner separately), running appliances, CO₂ ("air out" above 1000 ppm) and lights that are on. **When a window or door in the room is open**, the whole tile turns red with an "open" badge. All contacts in the area with the device class window, door, opening or garage door count. If one doesn't, set *Show as* to window or door in the entity settings.

## Hints and floors

**Hints** are a slim strip under the clock (tablet: above the rooms) that only appears when there is something to say: a window open while the room heats, an appliance that finished, tomorrow's waste (from 14:00), at least 1 kW solar surplus while a machine is idle, cheap or expensive electricity with a dynamic tariff, low batteries, and – in the morning, with a solar forecast – when the sun will be strongest. Tap a hint to open the room, device, calendar, energy or maintenance page.

**Floors:** if your rooms are on two or more Home Assistant floors, the tablet shows floor tabs above the rooms (it remembers your choice) and the phone groups rooms by floor.

## When something is wrong

- **Repair "sensor not found":** if an entity chosen in Bento disappears, *Settings → System → Repairs* lists it. Pick a replacement under *Configure* or clear the field; the repair goes away by itself.
- **Diagnostics:** *Bento Home Dashboard → ⋮ → Download diagnostics* contains your Bento settings, the state of every chosen entity and what detection would find today. Attach it to GitHub issues.

## Your own notifications

The built-in notifications need nothing else. For your own (e.g. a voice announcement), use the status sensor as the trigger:

```yaml
triggers:
  - trigger: state
    entity_id: sensor.bento_home_dashboard_washing_machine  # pick your status sensor
    to: finished
actions:
  - action: notify.notify
    data:
      message: The washing machine is done.
```

There is also an event, `bento_home_appliance_finished`.

## FAQ

- **A room is missing:** check it under *Configure → Rooms* and make sure it has devices.
- **A light on a switch isn't shown as a light:** use the *Switch as X* helper.
- **A garage door isn't detected:** set *Show as → Garage door* in the entity settings. If a door contact exists, Bento uses it instead of the drive's own state.
- **"Error loading the dashboard strategy":** restart Home Assistant and clear the browser or app cache.
- **You want to edit the dashboard yourself:** use *⋮ → Edit → Take control*. That copy no longer updates automatically.

## Removing

1. Delete the integration. The status sensors, the dashboard resource and the stored settings go with it. A notice appears at the bottom: tap **Delete** to remove both dashboards too. No notice? Delete them under *Settings → Dashboards*. A dashboard you took over and edited stays.
2. Remove Bento Home Dashboard in the Marketplace. This only works after step 1.

License: MIT
