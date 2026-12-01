# Handy-Führerschein

Interaktives Medientraining im Browser für Android-Einsteiger. Ein Lernpfad aus 8 Stationen, ein **Übungshandy** mit erfundenen Apps und Websites, in dem echte Alltagssituationen gefahrlos geübt werden, und am Ende ein Führerschein.

- Installierbare Web-App: in Chrome öffnen → ⋮ → „App installieren“. Läuft danach auch offline.
- Kein Backend, keine Konten, kein Netzwerkverkehr außer Google Fonts. Der Fortschritt bleibt nur auf dem Gerät (`localStorage`, Schlüssel `handyfs.v1`).
- Alle Firmen, Banken, Shops, Domains, Telefonnummern und Personen (außer „Urs“) sind erfunden.

## Stand

| Station | Inhalt | Status |
|---|---|---|
| 1 Handy bedienen | 5 Lernkarten, 4 Übungen, Transfer, 4 Fragen | fertig |
| 2 Symbole, Anzeigen, Alltags-Digitales | 6 Lernkarten, 7 Übungen (inkl. „Wo ist der Knopf?“), Transfer, 7 Fragen | fertig |
| 3 Apps sicher nutzen | | Etappe 2 |
| 4 Passwörter und Konten | | Etappe 2 |
| 5 Phishing und Betrug | 5 Lernkarten, 6 Übungen, Transfer, 6 Fragen | fertig |
| 6 Einkaufen und Banking | | Etappe 2 |
| 7 Fake News und KI | | Etappe 2 |
| 8 Notfallplan | | Etappe 2 |

Notfall-Seite, Karteikasten (Leitner, 1/3/7/14/30 Tage) und Einstellungen sind fertig. Die Abschlussprüfung kommt mit Etappe 2.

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
