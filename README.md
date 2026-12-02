# Handy-Führerschein

Interaktives Medientraining im Browser für Android-Einsteiger. Ein Lernpfad aus 8 Stationen, ein **Übungshandy** mit erfundenen Apps und Websites, in dem echte Alltagssituationen gefahrlos geübt werden, und am Ende ein Führerschein.

- Installierbare Web-App: in Chrome öffnen → ⋮ → „App installieren“. Läuft danach auch offline.
- Kein Backend, keine Konten, kein Netzwerkverkehr außer Google Fonts. Der Fortschritt bleibt auf dem Gerät (`localStorage`, Schlüssel `handyfs.v1`).
- Ausnahme, nur wenn man es unter „Mein Fortschritt“ selbst einschaltet: Spitzname, Stationen, Sterne und Führerschein-Datum gehen an eine eigene Google-Tabelle (Gruppen-Rangliste). Einrichtung: `docs/fortschritt-teilen.md`.
- Alle Firmen, Banken, Shops, Domains, Telefonnummern und Personen (außer „Urs“) sind erfunden.

## Stand

| Station | Übungen im Übungshandy |
|---|---|
| 1 Handy bedienen | 4 |
| 2 Symbole, Anzeigen und Alltags-Digitales | 7 (inkl. „Wo ist der Knopf?“) |
| 3 Apps sicher nutzen | 5 |
| 4 Passwörter und Konten | 3 |
| 5 Phishing und Betrug | 6 |
| 6 Einkaufen und Banking | 7 |
| 7 Fake News und KI | 4 |
| 8 Notfallplan | 2 + Sortier-Übung + Notfallkarte |

Dazu je Station Lernkarten mit Merksätzen, eine Aufgabe für das eigene Handy und ein Quiz,
der Karteikasten (Leitner, 1/3/7/14/30 Tage), die Notfall-Seite und die Abschlussprüfung
(19 gemischte Aufgaben, bestanden ab 16) mit Führerschein.

Online: https://byurzeluz.github.io/MediaSurfer/ (veröffentlicht wird nur der Branch `main`).

## Lokal starten

```bash
python3 -m http.server 8080
```

Dann `http://localhost:8080` öffnen. Im selben WLAN auf dem Handy: `http://<PC-IP>:8080`.

## Tests

```bash
npm test
```

Unit-Tests für den Karteikasten (`js/leitner.js`) und die Szenario-Engine (`js/phone/engine.js`). Keine Abhängigkeiten nötig.

## Aufbau

```
index.html, manifest.webmanifest, sw.js   Einstieg, installierbare Web-App, Offline-Speicher
css/app.css, css/phone.css                Gestaltung (hell/dunkel, 3 Schriftgrößen), Übungshandy
js/main.js                                Hash-Routing (#start, #m1 … #m8, #wiederholen, #notfall, #einstellungen, #pruefung)
js/store.js, js/leitner.js                Speicher mit Fallback, Karteikasten
js/views/                                 Startseite, Modul-Ablauf, Fragen, Lernkarten-Schaubilder, Szenario-Spieler
js/phone/engine.js                        Szenario-Zustandsautomat: Ziele, Fallen, zweistufige Hilfe, Sterne
js/phone/device.js                        Übungshandy: Statusleiste, Navigationsleiste, Leiste von oben, Übersicht, Gesten mit Ersatz-Knöpfen
js/phone/apps*.js                         Erfundene Apps: Chat, Nachrichten, Telefon, E-Mail, Browser, Galerie, Notizen, Einstellungen, Energie-App …
content/                                  Stationen als Daten (Lernkarten, Szenarien, Fragen) und die erfundene Übungswelt
```

Ein Szenario ist reine Daten: Startzustand, Ziele (`event`/`target` oder `check`), Fallen (hart = Neustart, weich = Hinweis), Hilfen und Nachbesprechung. Siehe `content/m1.js`.
