# Bento Home Dashboard

**Fertige Dashboards für Handy und Wandtablet, die sich selbst aus deinen Geräten aufbauen.**
Räume, Heizung, Energie, Sicherheit, Kameras, Müll, Termine und mehr – im Bento-Design, hell oder dunkel, ohne YAML und ohne zusätzliche Karten.

**▶ [Online ausprobieren](https://yunusp01.github.io/bento-home/demo/)** – Handy und Tablet mit Beispieldaten, direkt im Browser.

*English version: [docs/README.en.md](docs/README.en.md)*

| Tablet | Handy |
|---|---|
| ![Tablet](docs/images/tablet.png) ![Tablet hell](docs/images/tablet-hell.png) | ![Handy](docs/images/handy.png) |

*Bilder mit Beispieldaten.*

---

## Inhalt

1. [Was Bento Home macht](#was-bento-home-macht)
2. [Voraussetzungen](#voraussetzungen)
3. [Installation](#installation)
4. [Einrichtung Schritt für Schritt](#einrichtung-schritt-für-schritt)
5. [Was danach in Home Assistant entsteht](#was-danach-in-home-assistant-entsteht)
6. [Was wann angezeigt wird](#was-wann-angezeigt-wird)
7. [Wohin ein Tipp führt](#wohin-ein-tipp-führt) – inkl. Raum-, Energie-, Heizungs-, Sicherheits-, Kamera- und Wartungsseite
8. [Benachrichtigungen](#benachrichtigungen)
9. [Später etwas ändern](#später-etwas-ändern)
10. [Wenn etwas nicht stimmt](#wenn-etwas-nicht-stimmt)
11. [Häufige Fragen](#häufige-fragen)
12. [Entfernen](#entfernen)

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
2. Nach **Bento Home Dashboard** suchen.
3. Den Eintrag öffnen und **Herunterladen**.
4. Home Assistant **neu starten** (*Einstellungen → System → Neustart*).
5. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Bento Home Dashboard**.
6. Im Menü **Bento Home** öffnen: Die gewählten Dashboards werden angelegt und geöffnet.

Der Assistent startet. Er dauert etwa zwei Minuten.

Taucht Bento Home bei der Suche noch nicht auf, füge es über **⋮ → Aus Link hinzufügen** hinzu: Adresse `https://github.com/yunusp01/bento-home`, Typ **Integration**.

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

**Farben** – **Automatisch** (Standard), **Dunkel** oder **Hell**. Automatisch folgt dem Hell/Dunkel-Modus von Home Assistant, der normalerweise dem Gerät folgt: Das Handy ist tagsüber hell und abends dunkel, wenn du es so eingestellt hast. Ändert sich der Modus, baut sich ein offenes Bento-Dashboard von selbst neu auf. Wer Bento schon vor Version 0.5 hatte, bleibt nach dem Update bei **Dunkel** und kann es hier umstellen.

### Schritt 2 – Räume

Hier stehen alle Bereiche, in denen Geräte sind – **alle vorausgewählt**. Wähle ab, was du nicht auf dem Dashboard sehen willst, z. B. Technikraum, Abstellkammer oder Dachboden.

- **Reihenfolge** – zwei Möglichkeiten:
  - **Wie in Home Assistant** (Standard): Die Räume stehen so wie unter *Einstellungen → Bereiche*. Dort kannst du Etagen und Bereiche **mit der Maus verschieben**. Nach dem Verschieben das Dashboard einmal neu laden.
  - **Wie in der Auswahl oben**: in der Reihenfolge, in der du die Räume ausgewählt hast. Verschieben lässt sich ein Raum in der Auswahl nicht – ein entfernter und wieder hinzugefügter Raum landet am Ende.
- Liegen die Räume auf mehreren Etagen, gilt die Reihenfolge innerhalb jeder Etage.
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

**Strompreis und Einspeisevergütung** – damit Bento Kosten in Euro zeigen kann:

| Feld | Was eintragen | Hinweis |
|---|---|---|
| **PV-Prognose anzeigen** | Schalter | Zeigt auf der Energieseite „Sonne noch erwartet“ und morgens den Hinweis, wann sich Waschen lohnt. Braucht eine Prognose im Energie-Dashboard (z. B. Forecast.Solar oder Solcast). Ist dort eine eingerichtet, ist der Schalter schon an; aus = keine Prognose. |
| **Strompreis (Sensor oder Helfer)** | Bei dynamischem Tarif (Tibber, aWATTar, EPEX …) den Preis-Sensor, sonst einen Zahlen-Helfer in €/kWh | Nur nötig, wenn im **Energie-Dashboard kein Preis** hinterlegt ist. Sensoren in **ct/kWh** werden automatisch in €/kWh umgerechnet. |
| **Fester Strompreis** | Dein Arbeitspreis, z. B. `0,32` | Statt Sensor. |
| **Einspeisevergütung (Sensor oder Helfer)** | Optional, nur mit PV | |
| **Feste Einspeisevergütung** | z. B. `0,082` | Statt Sensor. |

**Woher Bento die Kosten nimmt – in dieser Reihenfolge:**

1. Hast du im **Energie-Dashboard** von Home Assistant beim Netz einen Preis eingetragen (fest, als Sensor oder als Kosten-Entität), nimmt Bento genau diese Kosten. Die Felder hier bleiben dann leer und werden ignoriert.
2. Sonst rechnet Bento selbst: **Verbrauch jeder Stunde × Preis dieser Stunde**. Bei einem dynamischen Tarif stimmt das also auch, wenn der Preis über den Tag schwankt (dafür muss der Preis-Sensor Statistiken haben – das haben fast alle Tarif-Integrationen). Bei festem Preis einfach kWh × Preis.
3. Ist nirgends ein Preis eingetragen, zeigt Bento **keine Euro-Beträge** – sonst ändert sich nichts.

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

### Schritt 6 – Benachrichtigungen

Bento schickt dir Nachrichten aufs Handy, **ohne dass du eine Automation schreibst**.

| Feld | Sinn und Zweck |
|---|---|
| **An diese Handys** | Alle Geräte mit der Home-Assistant-App erscheinen hier. Mehrere möglich. **Kein Handy gewählt = keine Nachrichten.** |
| **Worüber** | Was gemeldet wird (siehe unten). Alles ist vorausgewählt, abwählen geht jederzeit. |
| **Müll-Erinnerung um** | Uhrzeit am Abend **vor** der Abholung, Standard 18:00. |
| **Fenster-Meldung nach** | So viele Minuten muss ein Fenster offen sein, während die Heizung im **selben Raum** läuft. Standard 15. |

| Meldung | Wann sie kommt |
|---|---|
| **Gerät fertig** | Sobald der Status einer Maschine aus Schritt 4 auf „Fertig“ springt, mit Laufzeit: „Waschmaschine ist fertig nach 1 h 32 min“. |
| **Müll am Vorabend** | Zur eingestellten Uhrzeit, wenn morgen etwas im Müllkalender steht: „Morgen: Biotonne, Gelber Sack rausstellen“. |
| **Fenster offen bei Heizung** | Ein Fenster- oder Öffnungskontakt ist länger als die eingestellte Zeit offen **und** ein Thermostat im selben Raum heizt. Wird das Fenster vorher geschlossen, kommt nichts. |
| **Melder** | Sofort, wenn ein Rauch-, CO-, Gas-, Wasser- oder Hitzemelder auslöst. |
| **Batterien** | Einmal täglich um 10 Uhr, wenn eine Batterie **neu** unter 20 % gefallen ist. Dieselbe Batterie wird nicht jeden Tag wieder gemeldet. Der **Hausakku** und die **Handys** mit der Home-Assistant-App zählen nicht dazu. |

### Schritt 7 – Startseite

Für **Handy und Tablet getrennt** wählst du, was auf der Startseite steht: Wer ist zuhause, Hinweise, Gerätesuche, Termine, Müll, Garagentore, Räume, Medien, Geräte, Energiefluss und jede Taste einzeln (Sicherheit, Kameras, Wartung, Heizung, Rollläden, „Alles aus“, Türen, eigene Tasten).

**Wozu?** Das Tablet hat nur einen Bildschirm. Was du abwählst, macht Platz, und die übrigen Kacheln werden größer. Abgewähltes bleibt erreichbar – die Kameraseite gibt es z. B. weiterhin, nur ohne Taste auf der Startseite.

So teilt das Tablet den Platz auf:

- **Oben**: Uhr, dann Müll, Termine und eine Spalte mit Medien, Garagen und Geräten – je nachdem, was gewählt ist.
- **Mitte**: Räume in höchstens 2 Reihen (bis 14 Räume), bei sehr vielen 3. Darüber eine schmale Leiste mit den **Etagen** (nur wenn deine Räume auf mindestens zwei Etagen liegen) und rechts daneben die **Hinweise**.
- **Unten**: Energiefluss und Tasten. Ohne Energiefluss bekommen die Tasten die ganze Breite.
- **Hochformat und kleine Tablets** werden erkannt: Im Hochformat stehen Müll und Termine unter der Uhr, die Räume bekommen mehr Reihen und die Tasten liegen unter dem Energiefluss. Dreht man das Tablet, ordnet sich die Seite sofort neu.

### Schritt 8 – Namen

Wie die Dashboards in der Seitenleiste heißen. Standard: **Bento Home Handy** und **Bento Home Tablet**.

## Was danach in Home Assistant entsteht

| Was | Wo | Hinweis |
|---|---|---|
| Handy-Dashboard | Seitenleiste, Adresse `/bento-phone` | |
| Tablet-Dashboard | Seitenleiste, Adresse `/bento-tablet` | |
| Status-Sensoren für Geräte | *Bento Home Dashboard → Entitäten* | Nur für eingetragene Geräte |
| Dashboard-Ressource | *Einstellungen → Dashboards → Ressourcen* | Wird von Bento verwaltet, nicht von Hand ändern |

Deine bestehenden Dashboards, Automationen und Entitäten werden **nicht verändert**.

**Anlegen:** Nach der Einrichtung steht im Menü sofort **Bento Home**. Sobald du den Eintrag als Administrator öffnest, werden die gewählten Dashboards angelegt und der Eintrag verschwindet wieder. Umbenannt oder gelöscht wird ein Dashboard **nur, wenn du als Administrator im Hinweis unten auf den Knopf tippst** (*Übernehmen*, *Löschen*). Ein Dashboard, das du selbst übernommen hast, wird nie gelöscht, und ein selbst vergebener Name wird nie überschrieben (siehe [Häufige Fragen](#häufige-fragen)).

## Was wann angezeigt wird

Bento zeigt nur, was gerade wichtig ist. Hier steht für jede Kachel, **wann** sie **was** zeigt.

### Uhr, Wetter und Personen

- **Begrüßung** je nach Uhrzeit: „Guten Morgen“ (5–11 Uhr), „Guten Tag“ (11–17 Uhr), „Guten Abend“ (17–22 Uhr), sonst „Gute Nacht“.
- **Wetter**: aktuelle Temperatur und Zustand. Ein Tipp öffnet die Vorhersage.
- **Personen** (oben rechts in der Uhr): ein Kreis pro Person, mit Bild oder Anfangsbuchstabe. **Grün umrandet = zuhause**, blass = unterwegs.

### Roter Alarm-Hinweis

Erscheint **nur**, wenn ein Rauch-, CO-, Gas-, Wasser- oder Sicherheitsmelder auslöst oder die Alarmanlage ausgelöst ist. Er blinkt rot, nennt die Melder und verschwindet von selbst, sobald alles wieder ruhig ist. Auf dem Tablet liegt er oben über der Seite.

### Hinweise

Ein schmaler Streifen unter der Uhr (Tablet: über den Räumen). Er erscheint **nur, wenn es etwas zu sagen gibt**, sonst ist er weg. Höchstens 4 Hinweise (Tablet 3), der wichtigste zuerst:

| Hinweis | Wann |
|---|---|
| „Bad: Fenster offen, Heizung läuft“ | Fenster offen und ein Thermostat im Raum heizt gerade |
| „Spülmaschine ist fertig“ | Status „Fertig“ (verschwindet nach 3 Stunden oder beim nächsten Start) |
| „Morgen: Biotonne rausstellen“ | ab 14 Uhr am Tag vor der Abholung |
| „1,2 kW Überschuss – guter Moment für den Trockner“ | mindestens 1 kW Einspeisung und eine Maschine aus Schritt 4 ist aus |
| „Strom gerade günstig (21 ct/kWh)“ | nur bei dynamischem Tarif: Preis mindestens 10 % unter dem Tagesschnitt (bzw. „teuer“ 10 % darüber) |
| „Batterie fast leer: Fenster Küche“ | eine Batterie unter 20 % (nur mit Modul Wartung) |
| „Sonne heute 12–15 Uhr am stärksten – gut für die Waschmaschine“ | nur mit eingeschalteter PV-Prognose (Schritt 3), morgens vor der sonnigsten Zeit und wenn noch mindestens 3 kWh erwartet werden |

Tipp auf einen Hinweis öffnet den Raum, das Gerät, den Kalender, die Energie- oder die Wartungsseite.

### Etagen

Hast du in Home Assistant **Etagen** angelegt und liegen deine Räume auf mindestens zwei davon:

- **Tablet:** Über den Räumen stehen Reiter „Alle · Erdgeschoss · Obergeschoss · Keller“. Ein Tipp zeigt nur diese Etage, die Kacheln werden größer. Das Tablet merkt sich die Auswahl.
- **Handy:** Die Räume werden nach Etage gruppiert, jede mit eigener Überschrift.

Ohne Etagen oder mit nur einer bleibt alles wie gewohnt.

### Raumkachel

**Temperatur** oben rechts:
- normal weiß
- **orange** ab 26 °C
- **blau** bis 17 °C

Hat ein Raum keinen Temperatursensor, nimmt Bento die Ist-Temperatur des ersten Thermostats.

**Symbole unten** – jedes erscheint nur, wenn es zutrifft:

| Symbol | Wann | Was es zeigt |
|---|---|---|
| Heizkörper | Raum hat ein Thermostat (Heizkörper, Fußbodenheizung) | Solltemperatur oder „Aus“. **Grau** = wartet, **orange** = heizt gerade. Ein Symbol pro Thermostat. |
| Klimaanlage | Raum hat eine Klimaanlage | Flamme = Heizen (rot), Schneeflocke = Kühlen (blau), Ventilator = Lüften, Tropfen = Entfeuchten, Auto = gelb. **Leuchtet, solange sie läuft**, grau mit „Aus“, wenn sie aus ist. |
| Gerät läuft (lila) | Waschmaschine, Trockner oder Spülmaschine in diesem Bereich läuft | aktuelle Leistung |
| Häkchen (grün) | das Gerät ist fertig | „Fertig“, bis es 3 Stunden später wieder auf „aus“ springt |
| CO₂ | CO₂-Sensor im Raum über **1000 ppm** | „Lüften“, ab **1400 ppm** rot |
| Tropfen | Luftfeuchte über **70 %** in einem **beheizten** Raum und kein Fenster offen | „Feucht“ |
| Fenster (rot) | ein Fenster-, Tür-, Öffnungs- oder Torkontakt ist offen | „offen“ bzw. „2 offen“ – und die **ganze Kachel wird rot** |
| Glühbirne | mindestens ein Licht im Raum ist an | Tipp öffnet die Liste aller Lichter des Raums zum Schalten |

Damit nichts überläuft, haben nur die **ersten zwei** Symbole Text, weitere erscheinen als Symbol allein. Tipp auf ein Symbol öffnet das Gerät, Tipp auf die übrige Kachel die Raumseite.

### Geräte: Waschmaschine, Trockner, Spülmaschine

Die Gerätekachel folgt dem Status-Sensor:

| Zustand | Wann | Anzeige |
|---|---|---|
| **Aus** | kein Programm | grau „Aus“, mit Energiesensor zusätzlich „heute 0,8 kWh“ |
| **Läuft** | über 8 W für mindestens 20 Sekunden | lila, Symbol pulsiert, „1,8 kW · seit 47 Min.“ |
| **Fertig** | unter 4 W für die eingestellte Zeit („Fertig nach“) | grün „Fertig · vor 12 Min.“ |
| zurück auf **Aus** | 3 Stunden nach „Fertig“ oder beim nächsten Start | |

**Pausen im Programm** (Einweichen, Abpumpen) beenden es nicht: Steigt die Leistung innerhalb der Wartezeit wieder, läuft es einfach weiter.

### Roboter

Saug- und Mähroboter zeigen ihren Zustand und den Akku. **Grün und pulsierend**, solange sie saugen, mähen oder zurückfahren, **rot** bei einem Fehler, sonst grau.

### Medien

Erscheint **nur, solange etwas spielt oder pausiert** – Fernseher, Lautsprecher, Spotify. Zeigt Titel, Interpret und Gerät mit Play/Pause und Weiter, auf dem Handy bis zu 2 Geräte (spielende zuerst), auf dem Tablet 1. Läuft nichts, verschwindet die Kachel.

### Termine

Die nächsten Einträge der kommenden 7 Tage (Handy 4, Tablet 3) mit „Heute“, „Morgen“ oder Datum und Uhrzeit bzw. „Ganztägig“. Ein Tipp öffnet den Kalender.

### Müllabholung

- Bento liest die Termine der nächsten 60 Tage und zeigt **pro Tonne den nächsten** – bis zu 4 Tonnen, die nächste zuerst.
- **„Heute“ (rot)** gilt bis 12 Uhr, danach verschwindet der heutige Termin.
- **„Morgen“ (orange)**, sonst die Anzahl der Tage.
- Die **Farbe** der Tonne kommt aus dem Namen des Termins: Bio braun, Papier blau, Gelb/Wertstoff gelb, Rest grau, Glas grün, Sperrmüll lila.

### Garagentore

„Zu“ (grün), „Offen“ (rot), „öffnet …“/„schließt …“ (orange), solange das Tor fährt. Gibt es einen **Torkontakt**, gilt dessen Zustand – Torantriebe melden oft falsch. Ein Tipp fragt nach und bewegt dann das Tor.

### Energiefluss

**Kreise** erscheinen nur, wenn es den Sensor gibt:

| Kreis | Anzeige |
|---|---|
| Solar | aktuelle Leistung, darunter der Ertrag von heute |
| Netz | **blau „Netzbezug“** beim Kaufen, **grün „Einspeisung“** beim Verkaufen, darüber ↓ Bezug und ↑ Einspeisung von heute, darunter die **Stromkosten von heute** in € (nur mit Preis, siehe Schritt 3) |
| Akku | Ladestand, „lädt 1,5 kW“ oder „entlädt 800 W“; das Symbol füllt sich mit dem Ladestand, **rot unter 15 %** |
| Haus | aktueller Verbrauch (gemessen oder berechnet), darüber der Verbrauch von heute |
| Auto | Ladeleistung der Wallbox, aktiv ab 100 W |

**Die Punkte auf den Linien** laufen, sobald mehr als 15 W fließen:
- Sonne → Haus, wenn die PV mehr liefert als Akku und Einspeisung abnehmen
- Sonne → Akku beim Laden mit PV, Sonne → Netz beim Einspeisen
- Netz → Haus beim Bezug, Akku → Haus beim Entladen
- Netz → Akku, wenn ohne PV geladen wird
- Haus → Auto, wenn die Wallbox lädt

Die **Tageswerte** kommen aus dem Energie-Dashboard von Home Assistant und werden alle 5 Minuten aktualisiert. Ein Tipp auf das Haus öffnet die Energieseite.

**„Läuft gerade“** zeigt deine Großverbraucher und die Geräte aus Schritt 4 – aber **nur solange sie mehr als die eingestellte Schwelle** ziehen (Standard 20 W), sortiert nach Leistung, mit pulsierendem Symbol. Fällt ein Gerät unter die Schwelle, verschwindet es. Ohne Netz, Solar und Akku ist das der einzige Teil der Energie-Kachel – als schmaler Streifen. Läuft dann nichts, steht dort „Gerade läuft nichts Großes“.

### Tasten

| Taste | Anzeige | Bei Tipp |
|---|---|---|
| **Sicherheit** | grünes Schild „Alles sicher“ (mit Zustand der Alarmanlage, falls vorhanden). **Rot** mit „2 offen“, sobald ein Fenster, eine Tür, ein Schloss oder ein Tor offen ist. Bei ausgelöstem Melder „Achtung: 1 ausgelöst“. | öffnet die Sicherheitsseite |
| **Kameras** | Anzahl der Kameras | öffnet die Kameraseite |
| **Wartung** | **Gelb** mit z. B. „3 Batt. · 1 Upd.“, sobald eine Batterie unter 20 % ist oder ein Update wartet, sonst „Alles in Ordnung“ | öffnet die Wartungsseite |
| **Heizung** | – | öffnet die Heizungsseite |
| **Rollläden hoch / runter** | – | fragt nach, dann fahren alle gewählten Rollläden |
| **Alles aus** (oder dein Name) | „4 an“ bzw. „Aus“ | zeigt, was an ist, und schaltet nach Bestätigung aus |
| **Türen** | „2 zu“ bzw. „1 offen“ | Fenster mit allen Schlössern und Türöffnern; Türöffner fragen vorher nach |
| **Eigene Tasten** | **farbig, solange eingeschaltet** | schaltet um, startet Szenen und Skripte |

### Sicherheitsseite

Oben die Alarmanlage mit Scharf/Unscharf, die Melder sowie Schlösser und Tore. Darunter **alle Fenster und Türen nach Raum** – Räume mit etwas Offenem stehen zuerst.

### Wartungsseite

- **Updates**: alle wartenden Updates mit neuer Version; Tipp öffnet das Update.
- **Reparaturhinweise** (nur für Admins): Anzahl, Tipp öffnet die Liste.
- **Batteriestände**: alle Geräte, **niedrigster zuerst**, als Balken – **rot unter 20 %**, **orange unter 40 %**, sonst grün. Der Hausakku und die Akkus der Handys (Home-Assistant-App) zählen nicht dazu.

### Klingel

Klingelt es, öffnet sich **auf jedem gerade geöffneten Bento-Dashboard** (z. B. dem Wandtablet) das Livebild der Klingelkamera. Es schließt sich nach 90 Sekunden von selbst oder per Tipp daneben. Auf anderen Seiten von Home Assistant erscheint es nicht.

## Wohin ein Tipp führt

Fast alles auf dem Dashboard lässt sich antippen. Tippt man auf ein Gerät, öffnet sich das **Detailfenster von Home Assistant** mit Steuerung und Verlauf. Tippt man auf eine Kachel, die für einen Bereich steht, öffnet sich dessen **Unterseite**.

### Startseite

| Wo du tippst | Was passiert |
|---|---|
| **Wetter** in der Uhr | Wettervorhersage der nächsten Tage |
| **Person** (Kreis oben rechts) | Wo die Person ist, mit Verlauf |
| **Roter Alarm-Hinweis** | Der auslösende Melder |
| **Gerätesuche** | Namen eintippen, Treffer antippen → Geräteseite in Home Assistant. Mit Enter öffnet sich der erste Treffer. |
| **Termine** | Kalender von Home Assistant |
| **Müllabholung** | Der Müllkalender mit allen Terminen |
| **Garagentor** | Rückfrage, dann fährt das Tor |
| **Raumkachel** (freie Fläche) | **Raumseite** mit allem aus diesem Raum |
| Heizkörper- oder Klima-Symbol in der Raumkachel | **Thermostat** – Temperatur und Modus direkt ändern |
| Fenster-Symbol | Der offene Kontakt mit Verlauf (seit wann offen) |
| Glühbirne | **Liste aller Lichter** des Raums – an/aus und Helligkeit direkt im Fenster |
| CO₂- oder Feuchte-Symbol | Der Sensor mit Verlauf |
| Gerät läuft / Fertig | Status-Sensor mit Start- und Endzeit |
| **Gerätekachel** (Waschmaschine usw.) | Status-Sensor mit Verlauf |
| **Roboter** | Roboter-Steuerung: starten, anhalten, zur Station schicken |
| **Medien**: Bild oder Titel | Mediaplayer mit Lautstärke, Quelle usw. |
| Medien: ⏯ / ⏭ | Play/Pause bzw. nächster Titel, ohne Fenster |
| **Energiefluss: Haus** in der Mitte | **Energieseite** |
| Energiefluss: Solar, Netz, Akku oder Auto | Der Sensor mit Verlauf |
| Ein Gerät unter „Läuft gerade“ | Dessen Leistungssensor mit Verlauf |
| Streifen „Läuft gerade“ (ohne Energiefluss) | **Energieseite** |
| Tasten | siehe [Tasten](#tasten) |

### Raumseite

Oben Name, Temperatur, Luftfeuchte und ob alles zu ist (Tipp auf einen Wert → Verlauf). Darunter alles aus dem Raum, sortiert nach Art:

- **Fenster & Türen** – Zustand und seit wann; Tipp → Verlauf.
- **Heizung & Klima** – jedes Thermostat mit **− / +** für die Solltemperatur direkt auf der Kachel; Klimaanlagen zusätzlich mit Tasten für den **Modus** (Heizen, Kühlen, Lüften …). Tipp auf die Kachel → alle Einstellungen.
- **Licht** – Tipp aufs Symbol schaltet, der **Schieberegler** stellt die Helligkeit, Tipp auf die Kachel öffnet Farbe usw.
- **Rollläden** – Tasten **hoch / stopp / runter**.
- **Geräte** – Steckdosen, Lüfter, Fernseher, Saugroboter … Tipp aufs Symbol schaltet.

### Energieseite

| Bereich | Was du siehst | Antippen |
|---|---|---|
| **Energiefluss** | Wie auf der Startseite, groß | Kreise → Sensor mit Verlauf |
| **Heute** | Netzbezug, Einspeisung, Solar-Ertrag, Hausverbrauch, Akku geladen/entladen – sowie Gas und Wasser, falls im Energie-Dashboard eingerichtet | – |
| **Stromkosten heute** | Betrag in € und darunter der **Durchschnittspreis** pro kWh, den du heute bezahlt hast | – |
| **Vergütung heute** | Was die Einspeisung heute gebracht hat | – |
| **Strompreis jetzt** | Aktueller Preis. Bei dynamischem Tarif mit **Ampel**: grün „günstig“ (≥ 10 % unter dem Tagesschnitt), gelb „normal“, rot „teuer“ (≥ 10 % darüber), daneben der Tagesschnitt | Preis-Sensor mit Verlauf |
| **Sonne noch erwartet** | Nur wenn „PV-Prognose anzeigen“ in Schritt 3 an ist: wie viele kWh heute noch kommen und wann die Sonne am stärksten ist | – |
| **Verbrauch heute** | Jedes Gerät aus dem Energie-Dashboard mit seinem Verbrauch von heute, größter zuerst | Gerät → Verlauf |
| **Verlauf** | Diagramme von Home Assistant: Verbrauch nach Stunden bzw. Tagen und nach Geräten | Oben den **Zeitraum** wählen (Tag, Woche, Monat, Jahr) und mit den Pfeilen blättern |

Die Werte unter „Heute“ und „Verbrauch heute“ kommen aus dem **Energie-Dashboard** von Home Assistant (*Einstellungen → Dashboards → Energie*). Ist es nicht eingerichtet, bleiben diese Bereiche leer.

### Heizungsseite

- **Ein Abschnitt pro Raum** mit allen Thermostaten und Klimaanlagen – Solltemperatur mit **− / +**, Klimaanlagen mit Modus-Tasten.
- **Heizungswerte** (aus Schritt 5) als Kacheln – Tipp → Verlauf – und darunter ein **Verlauf der letzten 72 Stunden**, getrennt nach Einheit (°C, bar …).

### Sicherheitsseite

- **Alarmanlage** mit Tasten **Zuhause / Abwesend / Unscharf**.
- **Melder** mit Zustand und letzter Änderung.
- **Schlösser & Tore** – Schlösser **auf- und zusperren** direkt auf der Kachel.
- **Fenster & Türen nach Raum** – Räume mit etwas Offenem zuerst; Tipp → seit wann offen.

### Kameraseite

Alle Kameras als **Livebild**. Ein Tipp öffnet die Kamera **groß**, mit Vollbild und – je nach Kamera – Aufnahme- oder Steuerfunktionen.

### Wartungsseite

- **Update** antippen → Fenster mit **Installieren**.
- **Reparaturhinweise** → Liste in den Einstellungen.
- **Batterie** antippen → Gerät mit Verlauf (wie schnell sie sich leert).

### Überall

- **„Start“** oben links auf jeder Unterseite führt zurück zur Startseite.
- **Klingelbild**: Tipp aufs Bild → Kamera groß, Tipp daneben → schließen.
- **Rückfragen** (Rollläden, Garage, Alles aus, Türöffner) lassen sich mit „Abbrechen“ oder Tipp daneben abbrechen.

![Sicherheit](docs/images/sicherheit.png)

## Benachrichtigungen

Für die eingebauten Meldungen brauchst du nichts weiter – siehe [Schritt 6](#schritt-6--benachrichtigungen). Wer eigene Meldungen bauen will (z. B. per Alexa-Ansage), nimmt den Status-Sensor als Auslöser:

```yaml
alias: Waschmaschine fertig – Ansage
triggers:
  - trigger: state
    entity_id: sensor.bento_home_dashboard_waschmaschine  # deinen Status-Sensor auswählen
    to: finished
actions:
  - action: notify.alexa_media_wohnzimmer
    data:
      message: Die Waschmaschine ist fertig.
mode: single
```

Alternativ gibt es das Ereignis `bento_home_appliance_finished` mit `entity_id`, `kind` und `duration_min`.

## Später etwas ändern

*Einstellungen → Geräte & Dienste → Bento Home Dashboard → Konfigurieren*. Ein Menü führt zu jedem Schritt einzeln: Dashboards und Module, Räume, Energie, Geräte, Weiteres, Benachrichtigungen, Startseite, Namen. Änderungen gelten sofort; in offenen Dashboards erscheint bei Administratoren ein Hinweis mit **Neu laden**. Wechselt Hell/Dunkel bei „Automatisch“, erscheint derselbe Hinweis.

## Wenn etwas nicht stimmt

**Reparaturhinweis „Sensor nicht gefunden“.** Hast du ein Gerät entfernt oder umbenannt, das in Bento eingetragen war, erscheint unter *Einstellungen → System → Reparaturen* ein Hinweis mit der Liste der fehlenden Entitäten. Unter *Konfigurieren* den Ersatz wählen oder das Feld leeren – der Hinweis verschwindet dann von selbst. Bento prüft das zwei Minuten nach jedem Start, damit langsame Integrationen nicht fälschlich als fehlend gelten.

**Diagnose herunterladen.** *Einstellungen → Geräte & Dienste → Bento Home Dashboard → ⋮ → Diagnose herunterladen*. Die Datei enthält deine Bento-Einstellungen, den Zustand jedes eingetragenen Sensors und was die automatische Erkennung heute finden würde. Hänge sie an, wenn du auf GitHub ein Problem meldest – Passwörter oder Standortdaten sind nicht enthalten.

## Häufige Fragen

**Wie ändere ich die Reihenfolge der Räume?**
Am einfachsten unter *Einstellungen → Bereiche*: Etagen und Bereiche mit der Maus an die richtige Stelle ziehen, dann das Dashboard neu laden. Das gilt, solange unter *Konfigurieren → Räume* die Reihenfolge „Wie in Home Assistant“ gewählt ist (Standard) – siehe [Schritt 2](#schritt-2--räume).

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
   Dabei werden die Status-Sensoren, die Dashboard-Ressource und die gespeicherten Einstellungen entfernt. Unten erscheint ein Hinweis: Tippe auf **Löschen**, um auch die beiden Dashboards zu entfernen. Kommt kein Hinweis, lösche sie unter *Einstellungen → Dashboards*. Ein Dashboard, das du selbst bearbeitet hast, bleibt stehen.
2. Im Marketplace *Bento Home Dashboard → Entfernen*. Das geht erst nach Schritt 1.

Deine eigenen Dashboards, Automationen, Helfer und Geräte werden nie angefasst.

---

## Entwicklung

```bash
pip install -r requirements_test.txt
python -m pytest
```

Das Dashboard ist eine einzige Datei ohne Build-Schritt: `custom_components/bento_home/frontend/bento-home.js`.

**Online-Demo** (`docs/demo`): Nach Änderungen am Dashboard neu bauen mit

```bash
node tools/build_demo.mjs <Pfad zu node_modules/@mdi/js/mdi.js>
```

Die Seite läuft über GitHub Pages (*Settings → Pages → Branch `main`, Ordner `/docs`*).

Lizenz: MIT
