# Fortschritt mit einer Gruppe teilen – Einrichtung (einmalig, ca. 10 Minuten)

Die App schickt – nur wenn jemand das unter „Mein Fortschritt“ selbst einschaltet – Spitzname,
Zahl der Stationen, Sterne und das Führerschein-Datum an **deine** Google-Tabelle.
Keine Antworten, keine Eingaben aus dem Übungshandy, keine Telefonnummern.

## 1. Tabelle anlegen
1. Auf https://sheets.google.com eine neue, leere Tabelle anlegen, z. B. „Handy-Führerschein“.

## 2. Skript einfügen
1. In der Tabelle: **Erweiterungen → Apps Script**.
2. Den vorhandenen Code komplett löschen und den Inhalt von `apps-script/Code.gs` aus diesem Repository einfügen.
3. Oben auf **Speichern** (Diskette) klicken.

## 3. Als Web-App bereitstellen
1. Oben rechts **Bereitstellen → Neue Bereitstellung**.
2. Beim Zahnrad „Typ auswählen“ **Web-App** wählen.
3. „Ausführen als“: **Ich**. „Zugriff“: **Jeder**.
4. **Bereitstellen** klicken und den Zugriff für dein Google-Konto erlauben
   (Google warnt, weil das Skript nicht geprüft ist: „Erweitert“ → „Weiter zu …“ – es ist ja dein eigenes Skript).
5. Die **Web-App-URL** kopieren (beginnt mit `https://script.google.com/macros/s/…/exec`).

## 4. Adresse in die App eintragen
Die URL in `js/config.js` bei `SYNC_URL` eintragen (oder sie Claude schicken), committen und nach `main` bringen.

## 5. Gruppe benutzen
- Denk dir einen **Gruppen-Code** aus, der nicht leicht zu erraten ist, z. B. `Sonnenblume-7342`.
  Wer den Code kennt, sieht die Rangliste der Gruppe.
- Auf jedem Handy: Startseite → **Mein Fortschritt** → Spitzname und Gruppen-Code eintragen,
  Häkchen „teilen“ setzen → **Speichern und senden**.
- Danach sendet die App automatisch nach jeder geschafften Station und nach der Prüfung.
- Die Rangliste: **Mein Fortschritt → Gruppe ansehen**. Du siehst alles auch direkt in der Tabelle.

## Löschen
Eine Zeile in der Tabelle löschen entfernt diese Person aus der Rangliste.
Auf dem Handy das Häkchen „teilen“ entfernen – dann wird nichts mehr gesendet.
