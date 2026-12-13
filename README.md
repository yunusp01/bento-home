# Bento Home

Fertige Dashboards für Handy und Wandtablet, die sich selbst aus deinen Geräten aufbauen. Dunkles Bento-Design, keine weiteren Karten nötig.

*Ready-made phone and wall-tablet dashboards that build themselves from your devices. English below.*

![Icon](custom_components/bento_home/brand/icon.png)

## Was du bekommst

- **Handy-Dashboard**: eine Spalte, für die Home-Assistant-App
- **Tablet-Dashboard**: passt ohne Scrollen auf ein Wandtablet, optional im Vollbild
- Eins oder beide, jederzeit umschaltbar

Inhalt (jedes Modul lässt sich abschalten):

| Modul | Was es zeigt | Woher die Daten kommen |
|---|---|---|
| Räume | Temperatur, Luftfeuchte, offene Fenster, Licht und **jede Heizquelle des Raums** (Heizkörper, Fußbodenheizung, Klimaanlage) | Bereiche in Home Assistant, automatisch |
| Energie | Energiefluss Netz/Solar/Akku/Haus/Wallbox mit Tageswerten, „Läuft gerade“ mit deinen Großverbrauchern | Energie-Einstellungen von HA, im Assistenten anpassbar |
| Heizung & Klima | Alle Thermostate nach Raum, Vorlauf/Rücklauf/Warmwasser mit Verlauf | automatisch |
| Geräte | Waschmaschine, Trockner, Spülmaschine: aus / läuft / fertig | Leistungssensor, z. B. Zwischensteckdose |
| Müllabholung | Nächste Termine je Tonne | Kalender, am besten von [Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule) |
| Rollläden & Garage | Alle hoch/runter, Garagentore | Garagentore automatisch, Rollläden auswählbar |
| Türen & Schlösser | Schlösser und Türöffner in einem Dialog | Schlösser automatisch, Türöffner auswählbar |
| Schnellzugriff | Deine Schalter und Modi, „Alles aus“ mit Rückfrage | auswählbar |
| Gerätesuche | Gerät per Name finden und öffnen | automatisch |
| Sicherheit | Status-Kachel „Alles sicher“ / „2 offen“, Seite mit Alarmanlage, Rauch-/CO-/Gas-/Wassermeldern, Schlössern, Toren und allen Fenstern nach Raum; roter Hinweis bei Alarm | automatisch |
| Kameras | Alle Kameras live, Tipp für Großansicht; beim Klingeln öffnet sich die Klingelkamera | automatisch, Auswahl und Klingel einstellbar |
| Medien | Was gerade läuft, mit Play/Pause und Weiter | automatisch |
| Wer ist zuhause | Personen als kleine Symbole neben der Uhr | automatisch |
| Wartung | Leere Batterien, offene Updates, Reparaturhinweise | automatisch |
| Roboter | Saug- und Mähroboter mit Status und Akku | automatisch |
| Termine | Nächste Termine auf der Startseite | alle Kalender außer dem Müllkalender, auswählbar |

Außerdem: Raumkacheln zeigen „Lüften“, wenn ein CO₂-Sensor im Raum über 1000 ppm liegt. Gas und Wasser erscheinen im Energiebereich, wenn sie in den Energie-Einstellungen von HA eingetragen sind. Jeder Kreis im Energiefluss (Solar, Akku, Wallbox) erscheint nur, wenn es dafür einen Sensor gibt.

## Installation

1. **Einstellungen → Marketplace → ⋮ → Aus Link hinzufügen**, Adresse dieses Repositorys eintragen, Typ **Integration**.
2. **Bento Home** installieren.
3. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Bento Home**.
4. Der Assistent zeigt, was er gefunden hat. Fehlt etwas, wählst du den Sensor aus, unter jedem Feld steht, welcher passt (Leistung in W, Energie in kWh …).

Im letzten Schritt gibst du den Dashboards ihre Namen (Standard: **Bento Home Handy** und **Bento Home Tablet**). Danach stehen sie in der Seitenleiste. Ändern kannst du alles unter **Bento Home → Konfigurieren**.

## Startseite selbst zusammenstellen

Im letzten Schritt der Einrichtung (und später unter *Konfigurieren → Startseite*) wählst du für Handy und Tablet getrennt, was auf der Startseite steht: Termine, Müll, Räume, Energiefluss, Geräte, Medien und jede einzelne Kachel (Sicherheit, Kameras, Wartung, Heizung, Rollläden, „Alles aus“, Türen). Abgewähltes bleibt über seine Seite erreichbar. Auf dem Tablet teilen sich die übrigen Kacheln den Platz, alles passt ohne Scrollen auf einen Bildschirm.

Jede Unterseite hat oben einen „Start“-Knopf, auch im Vollbild ohne Kopfzeile.

„Alles aus“ kannst du umbenennen (z. B. „Wohnung aus“) und selbst festlegen, welche Geräte es ausschaltet.

## Tipps

- **Räume**: Im Schritt *Räume* sind alle gefundenen Bereiche vorausgewählt; was du abwählst, erscheint nicht. Räume ohne Geräte werden nie gezeigt.
- **Licht an einem Schalter** (z. B. `switch.bad_licht`) wird nicht als Licht erkannt. Mit dem Helfer *Schalter als x* (Switch as X) machst du daraus ein Licht.
- **Fertig-Meldung**: Bento Home legt pro Gerät einen Status-Sensor an (`aus`, `läuft`, `fertig`), zu finden unter *Bento Home → Entitäten*. Beispiel:

  ```yaml
  triggers:
    - trigger: state
      entity_id: sensor.bento_home_waschmaschine  # deinen Status-Sensor eintragen
      to: finished
  actions:
    - action: notify.notify
      data:
        message: Die Waschmaschine ist fertig.
  ```

  Zusätzlich gibt es das Ereignis `bento_home_appliance_finished`.
- **Vollbild am Tablet**: Im Schritt *Weiteres* die Benutzer wählen, die das Tablet nutzen. Zwei kleine Pfeile holen Kopfzeile und Seitenleiste zurück.
- **Selbst anpassen**: Im Dashboard ⋮ → *Bearbeiten* → *Übernehmen* macht eine bearbeitbare Kopie. Die passt sich dann aber nicht mehr automatisch an neue Geräte an.

## Entfernen

Integration löschen. Die beiden Bento-Home-Dashboards löschst du unter *Einstellungen → Dashboards*.

---

## English

Bento Home adds a phone dashboard and/or a wall-tablet dashboard that build themselves from your areas and devices. Everything is found automatically where possible; the setup wizard shows what was found and lets you pick sensors that were missed, with a hint under each field (power in W, energy in kWh …).

**Install:** Settings → Marketplace → ⋮ → Add from link → this repository, type *Integration*. Then Settings → Devices & services → Add integration → *Bento Home*.

Modules: rooms (with every heat source and an air-quality hint per room), security (status tile, alarm, detectors, locks, windows by room), cameras (live grid, doorbell pop-up), media, people at home, maintenance (batteries, updates, repairs), robots, appointments, energy flow with today's totals and your big consumers, heating, washer/dryer/dish washer status (creates a status sensor with `off`/`running`/`finished` and fires `bento_home_appliance_finished`), waste collection (any calendar, Waste Collection Schedule recommended), shutters and garage doors, locks and door openers, quick access with "all off", device search, optional full screen for wall-tablet users.

Pick your rooms in the *Rooms* step and name the dashboards in the last step. Change anything later under *Bento Home → Configure*.

## Development

```bash
pip install -r requirements_test.txt
python -m pytest
```

The frontend is a single file without a build step: `custom_components/bento_home/frontend/bento-home.js`.
