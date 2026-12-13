# Bento Home Dashboard

**Fertige Dashboards für Handy und Wandtablet, die sich selbst aus deinen Geräten aufbauen.**
Räume, Heizung, Energie, Sicherheit, Kameras, Müll, Termine und mehr – im dunklen Bento-Design, ohne YAML und ohne zusätzliche Karten.

*English version: [docs/README.en.md](docs/README.en.md)*

| Tablet | Handy |
|---|---|
| ![Tablet](docs/images/tablet.png) | ![Handy](docs/images/handy.png) |

*Bilder mit Beispieldaten.*

---

## Inhalt

1. [Was Bento Home macht](#was-bento-home-macht)
2. [Voraussetzungen](#voraussetzungen)
3. [Installation](#installation)
4. [Einrichtung Schritt für Schritt](#einrichtung-schritt-für-schritt)
5. [Was danach in Home Assistant entsteht](#was-danach-in-home-assistant-entsteht)
6. [Bedienung: was die Kacheln zeigen](#bedienung-was-die-kacheln-zeigen)
7. [Fertig-Meldung für Waschmaschine & Co.](#fertig-meldung-für-waschmaschine--co)
8. [Später etwas ändern](#später-etwas-ändern)
9. [Häufige Fragen](#häufige-fragen)
10. [Entfernen](#entfernen)

---

## Was Bento Home macht

Bento Home Dashboard ist eine Integration. Sie legt **zwei Dashboards** an – eins fürs Handy, eins fürs Wandtablet – und baut sie bei jedem Öffnen neu aus deinem System auf:

- **Räume** kommen aus deinen Home-Assistant-Bereichen. Kommt ein neues Thermostat oder ein Fensterkontakt dazu, erscheint es von selbst.
- **Was nicht automatisch erkannt wird**, wählst du einmal im Einrichtungsassistenten aus. Unter jedem Feld steht, welcher Sensor passt.
- **Alles ist modular.** Was du nicht hast oder nicht willst, schaltest du ab, und es nimmt keinen Platz weg.
- **Updates kommen über den Marketplace.** Weil die Dashboards nicht als feste Kopie gespeichert werden, bekommst du Verbesserungen automatisch.

Alles läuft lokal in deinem Home Assistant. Es werden keine Daten verschickt.

## Voraussetzungen

- Home Assistant **2026.1** oder neuer
- Deine Geräte sind **Bereichen** zugeordnet (*Einstellungen → Bereiche*). Ohne Bereiche gibt es keine Raumkacheln, alles andere funktioniert trotzdem.
- Optional, aber empfohlen:
  - das **Energie-Dashboard** von Home Assistant ist eingerichtet (für Tageswerte in kWh)
  - die Integration **[Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule)** für die Müllabholung

## Installation

1. **Einstellungen → Marketplace** öffnen.
2. Oben rechts **⋮ → Aus Link hinzufügen**, Adresse `https://github.com/yunusp01/bento-home`, Typ **Integration**.
3. **Bento Home Dashboard** öffnen und **Herunterladen**.
4. Home Assistant **neu starten** (*Einstellungen → System → Neustart*).
5. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Bento Home Dashboard**.

Der Assistent startet. Er dauert etwa zwei Minuten.

## Einrichtung Schritt für Schritt

Bento Home sucht vorher alles, was es findet, und trägt es schon ein. Du prüfst nur noch und ergänzt, was fehlt. **Jedes Feld kann leer bleiben**, wenn du die Sache nicht hast.

### Schritt 1 – Dashboards und Module

**Dashboards**

| Auswahl | Wofür |
|---|---|
| **Handy** | Eine Spalte zum Scrollen, gemacht für die Home-Assistant-App. |
| **Tablet** | Passt **ohne Scrollen** auf einen Bildschirm, gemacht für ein Wandtablet (z. B. mit Fully Kiosk). |

Du kannst eins oder beide wählen. Jedes ist für sich vollständig.

**Module** – jedes Modul ist ein Baustein des Dashboards:

| Modul | Was es zeigt | Woher die Daten kommen |
|---|---|---|
| **Räume** | Eine Kachel pro Raum mit Temperatur, Feuchte, offenen Fenstern, Licht und **allen Heizquellen** des Raums. Tipp öffnet die Raumseite. | Bereiche, automatisch |
| **Energie** | Energiefluss (Netz, Solar, Akku, Haus, Wallbox) mit Tageswerten und „Läuft gerade“ mit deinen Großverbrauchern | Schritt 3 |
| **Heizung & Klima** | Seite mit allen Thermostaten nach Raum, dazu Vorlauf, Rücklauf usw. mit Verlauf | automatisch + Schritt 5 |
| **Müllabholung** | Nächste Abholung je Tonne, mit farbigen Tonnen | Kalender aus Schritt 5 |
| **Geräte** | Waschmaschine, Trockner, Spülmaschine: aus / läuft / fertig | Schritt 4 |
| **Rollläden & Garage** | Tasten „Alle hoch / runter“, Garagentore | Tore automatisch, Rollläden Schritt 5 |
| **Türen & Schlösser** | Alle Schlösser und Türöffner in einem Fenster | Schlösser automatisch, Türöffner Schritt 5 |
| **Schnellzugriff** | Taste „Alles aus“ und eigene Tasten | Schritt 5 |
| **Gerätesuche** (nur Handy) | Gerät per Namen finden und seine Seite öffnen | automatisch |
| **Sicherheit** | Status „Alles sicher“ / „2 offen“, Seite mit Alarmanlage, Meldern, Schlössern und allen Fenstern | automatisch |
| **Kameras** | Alle Kameras live, beim Klingeln öffnet sich die Klingelkamera | automatisch + Schritt 5 |
| **Medien** | Was gerade läuft, mit Play/Pause – nur sichtbar, wenn etwas läuft | automatisch |
| **Wer ist zuhause** | Kleine Personen-Symbole neben der Uhr, grün umrandet = zuhause | automatisch |
| **Wartung** | Leere Batterien, offene Updates, Reparaturhinweise | automatisch |
| **Roboter** | Saug- und Mähroboter mit Status und Akku | automatisch |
| **Termine** | Die nächsten Kalendereinträge | automatisch + Schritt 5 |

**Wetter** – erscheint neben der Uhr. Tipp darauf öffnet die Vorhersage.

### Schritt 2 – Räume

Hier stehen alle Bereiche, in denen Geräte sind – **alle vorausgewählt**. Wähle ab, was du nicht auf dem Dashboard sehen willst, z. B. Technikraum, Abstellkammer oder Dachboden.

- Die **Reihenfolge** auf dem Dashboard ist die Reihenfolge in dieser Liste.
- Ein Raum erscheint nur, wenn er etwas zum Anzeigen hat (Temperatur, Thermostat, Licht, Fenster, Rollladen …).
- **Neue Bereiche**, die du später anlegst, musst du hier hinzufügen.

### Schritt 3 – Energie

Wenn dein Energie-Dashboard eingerichtet ist, übernimmt Bento Home die Sensoren daraus. Sonst sucht es am selben Gerät und nach Namen. **Prüfe die Vorschläge** – bei Vorzeichen kann eine automatische Suche danebenliegen.

| Feld | Was eintragen | Hinweis |
|---|---|---|
| **Netzleistung (W)** | Aktueller Bezug aus dem Netz in Watt | Geht dein Sensor beim Einspeisen ins Minus, reicht dieser eine. |
| **Einspeiseleistung (W)** | Nur wenn die Einspeisung ein **eigener** Sensor ist (positive Werte) | Dann rechnet Bento Netz = Bezug − Einspeisung. |
| **Solarleistung (W)** | Aktuelle PV-Leistung | Mehrere Sensoren (Dach + Balkon) werden **addiert**. Nicht denselben Wert doppelt eintragen, z. B. Wechselrichter **und** Speicher, die beide die PV messen. |
| **Akkuleistung (W)** | Positiv = Entladen, negativ = Laden | Hast du getrennte Sensoren: hier den Entlade-Sensor. |
| **Akku-Ladeleistung (W)** | Nur bei getrenntem Lade-Sensor | |
| **Akkustand (%)** | Ladestand des Hausakkus | |
| **Hausverbrauch (W)** | Optional | Leer = wird aus Netz, Solar und Akku berechnet. |
| **Wallbox (W)** | Optional, Ladeleistung | Leer = kein Auto-Kreis. |
| **Großverbraucher** | Leistungssensoren von Geräten mit viel Verbrauch: Klimaanlagen, Wärmepumpe, Sauna, 3D-Drucker … | Jedes erscheint unter **„Läuft gerade“ nur, solange es läuft**. |
| **Großverbraucher anzeigen ab** | Schwelle in Watt (Standard 20 W) | Darunter gilt ein Gerät als aus, so verschwindet Standby. |

**Wozu das gut ist:** Der Energiefluss zeigt mit Punkten, wohin der Strom gerade fließt. Jeder Kreis erscheint **nur, wenn es den Sensor gibt** – ohne PV keine Sonne, ohne Wallbox kein Auto. Ohne Netz, Solar und Akku bleibt nur ein schmaler Streifen „Läuft gerade“.

Die **Tageswerte in kWh** über den Kreisen kommen aus dem Energie-Dashboard von Home Assistant. Ohne Energie-Dashboard gibt es nur die Momentanwerte.

### Schritt 4 – Geräte

Für Waschmaschine, Trockner und Spülmaschine. Brauchst du das nicht, lass die Felder leer.

| Feld | Was eintragen | Sinn |
|---|---|---|
| **Leistungssensor (W)** | Aktuelle Leistung, z. B. von einer Zwischensteckdose | Daraus erkennt Bento, ob ein Programm läuft. |
| **Energiesensor (kWh)** | Optional, ein Zähler, der nur steigt | Zeigt den Verbrauch von heute auf der Gerätekachel. |
| **Fertig nach (Min.)** | Wie lange das Gerät fast keinen Strom ziehen muss, bis es als fertig gilt | Waschmaschinen machen Pausen (Einweichen, Schleudern). Ist die Zeit zu kurz, kommt „fertig“ zu früh. Zu lang heißt nur, die Meldung kommt später. **Spülmaschinen** trocknen lange fast ohne Strom, daher 15 Min. |

So entscheidet Bento:

- **Läuft**: über 8 W für mindestens 20 Sekunden – kurze Spitzen (z. B. Display geht an) zählen nicht.
- **Fertig**: unter 4 W für die eingestellte Zeit. Steigt die Leistung zwischendurch wieder, war es nur eine Pause.
- **Aus**: 3 Stunden nach „fertig“ oder beim nächsten Start.

Für jedes Gerät entsteht ein **Status-Sensor** (aus / läuft / fertig) – siehe [Fertig-Meldung](#fertig-meldung-für-waschmaschine--co).

### Schritt 5 – Weiteres

Welche Felder hier stehen, hängt von deinen Modulen ab.

| Feld | Sinn und Zweck |
|---|---|
| **Müllkalender** | Kalender mit den Abholterminen. Am besten von *Waste Collection Schedule*; jeder andere Kalender (z. B. eine ICS-Datei deiner Gemeinde) geht auch. Jeder Termin-Name wird zu einer Tonne, die Farbe ergibt sich aus dem Namen (Bio = braun, Papier = blau, Gelb/Wertstoff = gelb, Rest = grau, Glas = grün). |
| **Rollläden für „Alle hoch / runter“** | Diese Rollläden fahren gemeinsam, wenn du die Taste drückst. Vorher wird nachgefragt. Garagentore werden automatisch erkannt und gehören nicht hierher. |
| **Türöffner** | Schlösser werden automatisch erkannt. Hier ergänzt du Schalter oder Taster, die eine Tür **öffnen**, z. B. den Summer der Haustür. Sie erscheinen im Fenster „Türen“. |
| **Eigene Tasten** | Zusätzliche große Tasten auf der Startseite für Dinge, die du oft schaltest: z. B. Kaffeemaschine, Außenbeleuchtung, eine Szene „Filmabend“ oder ein Skript. Ein Tipp schaltet um bzw. startet die Szene. Leer lassen, wenn du keine brauchst. |
| **Name für „Alles aus“** | Wie die Taste heißt, z. B. „Wohnung aus“ oder „Haus aus“. |
| **„Alles aus“ schaltet aus** | Welche Geräte die Taste ausschaltet: Licht, Steckdosen, TV, Klimaanlagen, Rollläden … **Leer = alle Lichter.** Vor dem Ausschalten siehst du, was gerade an ist, und bestätigst. |
| **Heizungswerte** | Beliebige Sensoren für die Heizungsseite, z. B. Vorlauf, Rücklauf, Warmwasser, Druck, Gaszähler. Bento zeigt sie als Kacheln und als Verlauf der letzten 72 Stunden. Leer = die Heizungsseite zeigt nur die Thermostate. |
| **Kameras** | Welche Kameras die Kameraseite zeigt. Leer = alle. |
| **Klingel** | Klingel-Ereignis oder -Sensor. Beim Klingeln öffnet sich das Kamerabild auf allen **geöffneten** Bento-Dashboards (z. B. am Wandtablet) und schließt sich nach 90 Sekunden. |
| **Kamera an der Klingel** | Diese Kamera erscheint beim Klingeln. |
| **Kalender** | Für „Termine“. Leer = alle Kalender außer dem Müllkalender. |
| **Vollbild für diese Benutzer** | Für das Wandtablet: Diese Benutzer sehen im Tablet-Dashboard **keine Seitenleiste und keine Kopfzeile**. Zwei kleine Pfeile am Rand holen sie für 5 Sekunden zurück. Wähle hier den Benutzer, mit dem das Tablet angemeldet ist – nicht dich selbst. |

### Schritt 6 – Startseite

Für **Handy und Tablet getrennt** wählst du, was auf der Startseite steht: Wer ist zuhause, Gerätesuche, Termine, Müll, Garagentore, Räume, Medien, Geräte, Energiefluss und jede Taste einzeln (Sicherheit, Kameras, Wartung, Heizung, Rollläden, „Alles aus“, Türen, eigene Tasten).

**Wozu?** Das Tablet hat nur einen Bildschirm. Was du abwählst, macht Platz, und die übrigen Kacheln werden größer. Abgewähltes bleibt erreichbar – die Kameraseite gibt es z. B. weiterhin, nur ohne Taste auf der Startseite.

So teilt das Tablet den Platz auf:

- **Oben**: Uhr, dann Müll, Termine und eine Spalte mit Medien, Garagen und Geräten – je nachdem, was gewählt ist.
- **Mitte**: Räume in höchstens 2 Reihen (bis 14 Räume), bei sehr vielen 3.
- **Unten**: Energiefluss und Tasten. Ohne Energiefluss bekommen die Tasten die ganze Breite.

### Schritt 7 – Namen

Wie die Dashboards in der Seitenleiste heißen. Standard: **Bento Home Handy** und **Bento Home Tablet**.

## Was danach in Home Assistant entsteht

| Was | Wo | Hinweis |
|---|---|---|
| Handy-Dashboard | Seitenleiste, Adresse `/bento-phone` | |
| Tablet-Dashboard | Seitenleiste, Adresse `/bento-tablet` | |
| Status-Sensoren für Geräte | *Bento Home Dashboard → Entitäten* | Nur für eingetragene Geräte |
| Dashboard-Ressource | *Einstellungen → Dashboards → Ressourcen* | Wird von Bento verwaltet, nicht von Hand ändern |

Deine bestehenden Dashboards, Automationen und Entitäten werden **nicht verändert**.

Wählst du später ein Dashboard ab oder löschst die Integration, entfernt Bento seine Dashboards wieder – aber nur, solange du sie nicht selbst übernommen hast (siehe [Häufige Fragen](#häufige-fragen)).

## Bedienung: was die Kacheln zeigen

### Raumkachel

| Symbol | Bedeutung |
|---|---|
| Heizkörper grau / orange | Heizung (Thermostat, Fußbodenheizung) mit Solltemperatur; orange = heizt gerade |
| Flamme / Schneeflocke / Ventilator | Klimaanlage im Modus Heizen / Kühlen / Lüften, leuchtet wenn an |
| Waschmaschine lila | Ein Gerät im Raum läuft, mit Leistung |
| Häkchen grün | Gerät fertig |
| Fenster rot | Fenster oder Tür offen – die ganze Kachel wird rot umrandet |
| CO₂ „Lüften“ | CO₂ über 1000 ppm (rot ab 1400) |
| Tropfen „Feucht“ | Luftfeuchte über 70 % in einem beheizten Raum |
| Glühbirne | Licht an – Tipp öffnet die Liste der Lichter |

Ein Raum mit **mehreren Heizquellen** (z. B. Fußbodenheizung und Klimaanlage) zeigt **jede** davon. Tipp auf ein Symbol öffnet das Thermostat, Tipp auf die Kachel die Raumseite.

**Offenes Fenster oder offene Tür:** Meldet ein Kontakt im Raum „offen“, bekommt die ganze Kachel einen roten Rand und einen rötlichen Hintergrund, das Raumsymbol wird rot, und unten steht „offen“ (bei mehreren z. B. „2 offen“). Sobald alles zu ist, wird die Kachel wieder normal. Gezählt werden alle Kontakte im Bereich mit der Geräteklasse **Fenster, Tür, Öffnung oder Garagentor** – ein offenes Garagentor färbt also auch die Kachel „Garage“. Zählt ein Kontakt nicht mit, stelle in den Einstellungen der Entität unter *Anzeigen als* „Fenster“ oder „Tür“ ein.

### Sicherheit

Die Kachel zählt offene Fenster und Türen, offene Schlösser, offene Garagentore und ausgelöste Melder. Bei einem ausgelösten Rauch-, CO-, Gas- oder Wassermelder erscheint oben ein **roter, blinkender Hinweis**.

**Garagentore**: Hat ein Tor einen eigenen Torkontakt (am selben Gerät oder im selben Raum mit passendem Namen), gilt der Kontakt – Torantriebe melden ihren Zustand oft unzuverlässig.

### Wartung

Batterien unter 20 %, offene Updates und – für Admins – Reparaturhinweise. Der Ladestand des Hausakkus zählt nicht dazu.

### Unterseiten

Jede Unterseite (Raum, Energie, Heizung, Sicherheit, Kameras, Wartung) hat oben einen **„Start“-Knopf**, auch im Vollbild ohne Kopfzeile.

![Sicherheit](docs/images/sicherheit.png)

## Fertig-Meldung für Waschmaschine & Co.

Lege eine Automation an (*Einstellungen → Automationen → Neu*, dann *In YAML bearbeiten*):

```yaml
alias: Waschmaschine fertig
triggers:
  - trigger: state
    entity_id: sensor.bento_home_dashboard_waschmaschine  # deinen Status-Sensor auswählen
    to: finished
actions:
  - action: notify.notify
    data:
      message: Die Waschmaschine ist fertig.
mode: single
```

Alternativ gibt es das Ereignis `bento_home_appliance_finished` mit `entity_id`, `kind` und `duration_min`.

## Später etwas ändern

*Einstellungen → Geräte & Dienste → Bento Home Dashboard → Konfigurieren*. Ein Menü führt zu jedem Schritt einzeln: Dashboards und Module, Räume, Energie, Geräte, Weiteres, Startseite, Namen. Änderungen gelten sofort; offene Dashboards laden sich neu.

## Häufige Fragen

**Ein Raum fehlt.**
Ist er in Schritt 2 ausgewählt? Hat er Geräte mit einem Bereich? Neue Bereiche musst du unter *Konfigurieren → Räume* hinzufügen.

**Mein Licht hängt an einem Schalter und wird nicht als Licht erkannt.**
Mit dem Helfer *Schalter als x* (*Einstellungen → Geräte & Dienste → Helfer*) machst du aus dem Schalter ein Licht.

**Ein Garagentor wird nicht erkannt.**
In den Einstellungen der Entität unter *Anzeigen als* „Garagentor“ wählen.

**Die Werte im Energiefluss haben das falsche Vorzeichen.**
Unter *Konfigurieren → Energie* prüfen. Am sichersten sind getrennte Sensoren für Bezug und Einspeisung bzw. Laden und Entladen.

**Das Dashboard zeigt „Error loading the dashboard strategy“.**
Home Assistant einmal neu starten und den Browser-Cache leeren (Companion-App: *Einstellungen → Companion App → Problembehebung → Frontend-Cache zurücksetzen*).

**Ich will das Dashboard selbst verändern.**
Im Dashboard *⋮ → Bearbeiten → Übernehmen* erzeugt eine bearbeitbare Kopie. **Achtung:** Die passt sich danach nicht mehr automatisch an neue Geräte an und bekommt keine Bento-Updates. Bento löscht ein übernommenes Dashboard nie.

**Funktioniert das neben meinen eigenen Dashboards?**
Ja. Bento legt nur eigene, neue Dashboards an und braucht keine weiteren Karten (button-card, card-mod usw.).

## Entfernen

1. *Einstellungen → Geräte & Dienste → Bento Home Dashboard → ⋮ → Löschen*.
   Dabei wird alles entfernt, was Bento angelegt hat: die beiden Dashboards, die Status-Sensoren, die Dashboard-Ressource und die gespeicherten Einstellungen. Nur ein Dashboard, das du über *Übernehmen* selbst bearbeitet hast, bleibt stehen.
2. Im Marketplace *Bento Home Dashboard → Entfernen*. Das geht erst nach Schritt 1.

Deine eigenen Dashboards, Automationen, Helfer und Geräte werden nie angefasst.

---

## Entwicklung

```bash
pip install -r requirements_test.txt
python -m pytest
```

Das Dashboard ist eine einzige Datei ohne Build-Schritt: `custom_components/bento_home/frontend/bento-home.js`.

Lizenz: MIT
