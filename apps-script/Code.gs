/**
 * Handy-Führerschein – Fortschritt einer Gruppe in einer Google-Tabelle sammeln.
 * Einrichtung: docs/fortschritt-teilen.md
 *
 * Gespeichert wird pro Gerät eine Zeile: Gruppe, Spitzname, Geräte-ID, Stationen, Sterne, Führerschein, Zuletzt.
 * Keine Antworten, keine Eingaben, keine Telefonnummern.
 */
const SHEET = 'Fortschritt';
const HEAD = ['Gruppe', 'Spitzname', 'Geräte-ID', 'Stationen', 'Stationen (Liste)', 'Sterne', 'Führerschein', 'Zuletzt'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse(e.postData.contents);
    const group = clean_(d.group, 40);
    const name = clean_(d.name, 30);
    const id = clean_(d.id, 40);
    if (!group || !name || !/^d[a-z0-9]{6,40}$/.test(id)) return out_({ ok: false, error: 'ungueltig' });
    const stations = Math.max(0, Math.min(8, parseInt(d.stations, 10) || 0));
    const list = clean_(d.list, 20).replace(/[^0-9,]/g, '');
    const stars = Math.max(0, Math.min(200, parseInt(d.stars, 10) || 0));
    const license = /^\d{2}\.\d{2}\.\d{4}$/.test(String(d.license)) ? String(d.license) : '';
    const row = [group, name, id, stations, list ? "'" + list : '', stars, license, new Date()];
    const sh = sheet_();
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().map((r) => r[0]) : [];
    const i = ids.indexOf(id);
    if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: 'fehler' });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const group = clean_(e && e.parameter && e.parameter.group, 40);
  if (!group) return out_({ ok: false, error: 'kein-code' });
  const sh = sheet_();
  const data = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, HEAD.length).getValues() : [];
  const rows = data.filter((r) => String(r[0]) === group).map((r) => ({
    name: r[1], stations: r[3], stars: r[5],
    license: r[6] instanceof Date ? Utilities.formatDate(r[6], 'Europe/Berlin', 'dd.MM.yyyy') : String(r[6] || ''),
  }));
  return out_({ ok: true, rows });
}
