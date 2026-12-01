// Station 8: erfundene Übungs-Seite „Online-Anzeige – Übung“ für den Browser im Übungshandy.
// Nichts wird gespeichert oder verschickt: Die Eingaben leben nur im Arbeitsspeicher der Übung (P.w.anz).
import { PAGE_TYPES, PAGE_ACTIONS } from './pages.js';
import { icon, esc } from './ui.js';

// Fakten aus dem Fall-Blatt (content/m8.js, App „Dokumente“)
export const ANZ_FACTS = { date: '14.11.2026', time: '15:02', num: '447700900461', amount: 1850 };

const LABEL = { date: 'Datum', time: 'Uhrzeit', num: 'Nummer des Täters', amount: 'Schaden in Euro', what: 'Was ist passiert?', att: 'Beweis', ok: 'Bestätigung' };

function normDate(v) {
  const m = String(v || '').trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  return m ? `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}.${m[3]}` : null;
}
function normTime(v) {
  const m = String(v || '').trim().match(/^(\d{1,2})[:.](\d{2})(\s*uhr)?$/i);
  return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? `${m[1].padStart(2, '0')}:${m[2]}` : null;
}
function normNum(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  return d;
}
export function parseEuro(v) {
  let s = String(v || '').replace(/€|euro|eur/gi, '').replace(/\s/g, '');
  if (!s) return null;
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); // 1.850,00
  else s = s.replace(/[.,](?=\d{3}(\D|$))/g, ''); // 1.850 oder 1,850
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Formatfehler je Feld (Pflichtfelder). Leerer String = in Ordnung. */
function fieldErrors(a, gallery) {
  const att = (gallery || []).find((g) => g.id === a.att);
  return {
    date: normDate(a.date) ? '' : 'Bitte so eingeben: Tag.Monat.Jahr, z. B. 03.05.2026',
    time: normTime(a.time) ? '' : 'Bitte so eingeben: Stunde:Minute, z. B. 09:30',
    num: normNum(a.num).length >= 6 ? '' : 'Bitte die Telefonnummer des Täters eintragen.',
    amount: parseEuro(a.amount) ? '' : 'Bitte nur den Betrag in Euro eintragen, z. B. 250',
    what: String(a.what || '').trim().length >= 10 ? '' : 'Bitte in ein, zwei Sätzen beschreiben, was passiert ist.',
    att: att ? '' : 'Bitte einen Beweis anhängen.',
    ok: a.ok ? '' : 'Bitte das Häkchen setzen.',
  };
}

function field(a, errs, key, label, inner) {
  const show = errs[key] && (a.touched || {})[key];
  return `<div class="wf${show ? ' bad' : ''}">${label}${inner}${show ? `<span class="err" role="alert" id="pi-anz-${key}-err">${icon('warn').replace('<svg', '<svg style="width:.9rem;height:.9rem;vertical-align:-2px"')} ${esc(errs[key])}</span>` : ''}</div>`;
}

function input(a, key, extra = '') {
  return `<input id="pi-anz-${key}" data-bind="anz.${key}" data-live="1" autocomplete="off" ${extra} value="${esc(a[key] || '')}">`;
}

PAGE_TYPES.anzeige = (P) => {
  const w = P.w;
  const a = (w.anz = w.anz || { touched: {} });
  const head = `<div class="site-head" style="background:#3b5a7a">${icon('shield')} Online-Anzeige – Übung</div>`;
  if (a.sent) {
    return `<div class="web">${head}
      <div style="border:2px solid #23784b;background:#e8f5ec;border-radius:.6rem;padding:.8rem;margin:.6rem 0">
        <h3 style="margin:0 0 .3rem">${icon('checkCircle').replace('<svg', '<svg style="width:1.2rem;height:1.2rem;vertical-align:-3px;color:#23784b"')} Übung abgeschlossen</h3>
        <p style="margin:0">Im Ernstfall nutzt du die echte Onlinewache deines Bundeslandes.</p></div>
      <p style="font-size:.85rem">Deine Angaben: ${esc(normDate(a.date) || '')}, ${esc(normTime(a.time) || '')} Uhr · ${esc(a.num || '')} · ${esc(a.amount || '')}</p>
      <p style="font-size:.85rem">Im Ernstfall bekommst du eine Bestätigung mit einer Vorgangsnummer. Heb sie gut auf – die Bank fragt oft danach.</p>
      <p style="font-size:.78rem;color:var(--p-muted)">Übung: Es wurde nichts gespeichert und nichts verschickt.</p></div>`;
  }
  const errs = fieldErrors(a, w.gallery);
  const open = Object.keys(errs).filter((k) => errs[k]);
  const att = (w.gallery || []).find((g) => g.id === a.att);
  return `<div class="web">${head}
    <h3>Anzeige erstatten: Betrug</h3>
    <div class="fake-warn">Übung: Hier wird nichts gespeichert und nichts verschickt. Übertrage nur die Angaben aus dem Fall-Blatt.</div>
    <p style="font-size:.78rem;color:var(--p-muted)">Felder mit * müssen ausgefüllt werden. Im echten Formular kommen noch Fragen zu deiner Person dazu.</p>
    ${field(a, errs, 'date', '<label for="pi-anz-date">Datum der Tat * <span style="font-weight:400">(TT.MM.JJJJ)</span></label>', input(a, 'date', 'inputmode="numeric" placeholder="z. B. 03.05.2026"'))}
    ${field(a, errs, 'time', '<label for="pi-anz-time">Uhrzeit * <span style="font-weight:400">(SS:MM)</span></label>', input(a, 'time', 'inputmode="numeric" placeholder="z. B. 09:30"'))}
    ${field(a, errs, 'num', '<label for="pi-anz-num">Telefonnummer des Täters *</label>', input(a, 'num', 'type="tel" inputmode="tel" placeholder="z. B. +44 …"'))}
    ${field(a, errs, 'amount', '<label for="pi-anz-amount">Schaden in Euro *</label>', input(a, 'amount', 'inputmode="decimal" placeholder="z. B. 250"'))}
    ${field(a, errs, 'what', '<label for="pi-anz-what">Was ist passiert? *</label>',
    `<textarea id="pi-anz-what" data-bind="anz.what" data-live="1" rows="3" style="border:1.5px solid #b7c0ca;border-radius:.5rem;padding:.4rem .6rem;font:inherit;font-size:.9rem;width:100%;min-height:4.5rem" placeholder="Ein, zwei Sätze reichen.">${esc(a.what || '')}</textarea>`)}
    ${field(a, errs, 'att', '<span style="font-weight:700;font-size:.82rem">Beweise (Screenshot) *</span>', att
    ? `<div style="display:flex;align-items:center;gap:.5rem"><span class="pic-${esc(att.scene)}" style="display:block;width:2.6rem;height:2.6rem;border-radius:.3rem;flex:none" aria-hidden="true"></span>
        <span style="flex:1;font-size:.85rem">Angehängt: <b>${esc(att.title)}</b></span>
        <button class="tbtn" data-t="anz:attach" data-do="browser.anzAttach">Ändern</button></div>`
    : `<button class="tbtn" data-t="anz:attach" data-do="browser.anzAttach" style="justify-self:start;display:inline-flex;align-items:center;gap:.35rem">${icon('clip').replace('<svg', '<svg style="width:1.1rem;height:1.1rem;flex:none" aria-hidden="true"')} Screenshot anhängen</button>`)}
    <label class="wcheck"><input type="checkbox" id="pi-anz-ok" data-bind="anz.ok" ${a.ok ? 'checked' : ''}> <span>Ich habe alles nach bestem Wissen angegeben. *</span></label>
    ${a.wrong && a.wrong.length ? `<div class="fake-warn" role="alert">Das passt noch nicht zum Fall-Blatt: <b>${a.wrong.map((k) => esc(LABEL[k])).join(', ')}</b>. Vergleiche Feld für Feld.</div>` : ''}
    <button class="pbtn" style="width:100%" data-t="anz:submit" data-do="browser.anzSubmit">Anzeige absenden (Übung)</button>
    ${a.tried && open.length ? `<p role="alert" style="font-size:.78rem;color:var(--p-red);margin-top:.4rem">${icon('warn').replace('<svg', '<svg style="width:.9rem;height:.9rem;vertical-align:-2px"')} Noch nicht abgeschickt. Bitte noch ausfüllen: ${open.map((k) => esc(LABEL[k])).join(', ')}</p>` : ''}
  </div>`;
};

PAGE_ACTIONS.anzAttach = (P) => {
  const pics = P.w.gallery || [];
  P.sheet({
    title: 'Bild aus der Galerie anhängen',
    html: `<div style="display:grid;gap:.4rem">${pics.map((g) => `<button class="li" data-t="anz:pick:${esc(g.id)}" data-do="browser.anzPick" data-arg="${esc(g.id)}">
      <span class="pic-${esc(g.scene)}" style="display:block;width:2.6rem;height:2.6rem;border-radius:.3rem;flex:none" aria-hidden="true"></span>
      <span class="li-main"><span class="li-title">${esc(g.title)}</span></span></button>`).join('')}</div>`,
  });
};

PAGE_ACTIONS.anzPick = (P, id) => {
  const a = (P.w.anz = P.w.anz || {});
  a.touched = a.touched || {};
  a.att = id;
  a.touched.att = true;
  a.wrong = null;
  P.closeOv();
  P.emit('attach', 'anz:att', id);
};

PAGE_ACTIONS.anzSubmit = (P) => {
  const a = (P.w.anz = P.w.anz || {});
  const errs = fieldErrors(a, P.w.gallery);
  const missing = Object.keys(errs).filter((k) => errs[k]);
  if (missing.length) {
    // Pflichtfelder: alle Fehlermeldungen zeigen (wie Station 2) – keine Falle, nur Hinweise am Feld
    a.tried = true;
    a.touched = Object.fromEntries(Object.keys(errs).map((k) => [k, true]));
    a.wrong = null;
    P.emit('submit', 'anz:form', { ok: false, missing, wrong: [] });
    return;
  }
  const att = (P.w.gallery || []).find((g) => g.id === a.att);
  const wrong = [];
  if (normDate(a.date) !== ANZ_FACTS.date) wrong.push('date');
  if (normTime(a.time) !== ANZ_FACTS.time) wrong.push('time');
  if (normNum(a.num) !== ANZ_FACTS.num) wrong.push('num');
  if (Math.abs(parseEuro(a.amount) - ANZ_FACTS.amount) > 0.001) wrong.push('amount');
  if (!att || !att.shot) wrong.push('att');
  a.wrong = wrong;
  if (!wrong.length) a.sent = true;
  P.emit('submit', 'anz:form', { ok: !wrong.length, missing: [], wrong });
};
