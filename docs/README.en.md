# Bento Home Dashboard

**Ready-made phone and wall-tablet dashboards for Home Assistant that build themselves from your devices.**
Rooms, heating, energy, security, cameras, waste collection, appointments and more, in a dark bento design. No YAML and no extra cards needed.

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

1. **Settings → Marketplace → ⋮ → Add from link**: enter `https://github.com/yunusp01/bento-home` and choose type **Integration**.
2. Download **Bento Home Dashboard** and **restart** Home Assistant.
3. Go to **Settings → Devices & services → Add integration → Bento Home Dashboard**.

## Setup, step by step

Bento Home prefills everything it finds. Every field may stay empty.

1. **Dashboards and modules.** Choose *Phone* (one scrolling column) and/or *Tablet* (fits one screen without scrolling). Then choose modules: rooms, energy, heating, waste, appliances, shutters & garage, doors & locks, quick access, device search, security, cameras, media, people at home, maintenance, robots, appointments. Also pick a weather entity for the clock.
2. **Rooms.** All areas with devices are preselected. Deselect the ones you don't want. The list order is the dashboard order.
3. **Energy.**
   - **Grid power:** positive means import. One signed sensor is enough. Use the export field only if export is a separate sensor.
   - **Solar:** several sensors are added up. Don't enter the same PV value twice.
   - **Battery:** positive means discharging. Optionally add a separate charging sensor and the state of charge.
   - **House consumption:** optional, otherwise calculated.
   - **EV charger:** optional.
   - **Big consumers:** power sensors shown under "Running now" only while they draw more than the threshold.

   Each circle of the flow only appears if its sensor exists. Daily kWh come from the HA energy dashboard.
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
6. **Start page.** Choose separately for phone and tablet what the start page shows. On the tablet, the remaining tiles share the screen.
7. **Names.** What the dashboards are called in the sidebar.

Change anything later under **Bento Home Dashboard → Configure**, which opens a menu with one entry per step.

## Room tiles

A room tile shows temperature, humidity, every heat source (each thermostat and air conditioner separately), running appliances, CO₂ ("air out" above 1000 ppm) and lights that are on. **When a window or door in the room is open**, the whole tile turns red with an "open" badge. All contacts in the area with the device class window, door, opening or garage door count. If one doesn't, set *Show as* to window or door in the entity settings.

## Notifications when an appliance finishes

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

1. Delete the integration. Everything Bento created goes with it: both dashboards, the status sensors, the dashboard resource and the stored settings. Only a dashboard you took over and edited stays.
2. Remove Bento Home Dashboard in the Marketplace. This only works after step 1.

License: MIT
