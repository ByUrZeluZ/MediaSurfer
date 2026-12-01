// Schaubilder für die Lernkarten (Microlearning: ein Gedanke, ein Bild, ein Merksatz).
import { icon } from '../icons.js';
import { esc } from '../dom.js';

const LEXICON = [
  ['menu', 'Menü', 'Öffnet eine Liste mit allen Bereichen der App. Meist oben links.'],
  ['more', 'Mehr', 'Weitere Möglichkeiten, oft oben rechts. Hier versteckt sich viel.'],
  ['arrowLeft', 'Zurück', 'Einen Schritt zurück, wie die Zurück-Taste unten.'],
  ['close', 'Schließen', 'Macht ein Fenster oder eine Werbung zu.'],
  ['search', 'Suchen', 'Die Lupe: Hier kannst du ein Wort eintippen und suchen.'],
  ['gear', 'Einstellungen', 'Das Zahnrad: Hier stellst du die App oder das Handy ein.'],
  ['share', 'Teilen', 'Schickt ein Foto, einen Link oder eine Datei an andere.'],
  ['plus', 'Hinzufügen', 'Etwas Neues anlegen: Notiz, Kontakt, Termin.'],
  ['pencil', 'Bearbeiten', 'Der Stift: Text ändern oder etwas Neues schreiben.'],
  ['trash', 'Löschen', 'Der Papierkorb: Weg damit. Oft kann man es kurz zurückholen.'],
  ['bell', 'Benachrichtigungen', 'Die Glocke: Mitteilungen der App ansehen oder einstellen.'],
  ['refresh', 'Neu laden', 'Lädt die Seite oder Liste noch einmal.'],
  ['download', 'Herunterladen', 'Speichert etwas auf deinem Handy.'],
  ['send', 'Senden', 'Der Papierflieger: Nachricht abschicken.'],
  ['clip', 'Anhang', 'Die Büroklammer: Datei oder Foto an eine Nachricht hängen.'],
  ['mic', 'Mikrofon', 'Im Chat gedrückt halten = Sprachnachricht aufnehmen.'],
  ['camera', 'Kamera', 'Foto machen oder Foto schicken.'],
  ['lock', 'Schloss', 'Heißt nur „verschlüsselt“. Es heißt NICHT, dass die Seite seriös ist.'],
  ['heart', 'Herz', '„Gefällt mir“ oder Favorit.'],
  ['star', 'Stern', 'Markieren, um es schnell wiederzufinden.'],
];

const V = {
  navbar: () => `<div class="navdemo" role="img" aria-label="Navigationsleiste mit Zurück, Start und Übersicht">
      <div>${icon('navBack')}<span>Zurück</span></div><div>${icon('navHome')}<span>Start</span></div><div>${icon('navRecent')}<span>Übersicht</span></div></div>
    <p class="viz-cap">Bei manchen Handys ist die Reihenfolge umgekehrt, und die Übersicht sieht aus wie drei Striche: ${icon('navRecentLines').replace('<svg', '<svg style="width:1.1rem;height:1.1rem;vertical-align:middle"')}</p>`,
  gestures: () => `<table class="mini-table"><tbody>
      <tr><td>${icon('swipeUp').replace('<svg', '<svg style="width:1.6rem;height:1.6rem"')}</td><td><b>Von unten nach oben wischen</b><br>zum Startbildschirm</td></tr>
      <tr><td>${icon('hand').replace('<svg', '<svg style="width:1.6rem;height:1.6rem"')}</td><td><b>Hochwischen und kurz festhalten</b><br>Übersicht der offenen Apps</td></tr>
      <tr><td>${icon('arrowRight').replace('<svg', '<svg style="width:1.6rem;height:1.6rem"')}</td><td><b>Vom linken oder rechten Rand zur Mitte</b><br>einen Schritt zurück</td></tr></tbody></table>`,
  shade: () => `<div class="flow"><span class="box">1× von oben wischen</span><span class="arr">→</span><span class="box">Benachrichtigungen</span></div>
    <div class="flow" style="margin-top:.5rem"><span class="box">2× von oben wischen</span><span class="arr">→</span><span class="box">Schalter: WLAN, Taschenlampe, Flugmodus</span></div>
    <p class="viz-cap">Bei manchen Handys liegen die Schalter in einer eigenen Leiste: dann von oben <b>rechts</b> nach unten wischen.</p>`,
  touch: () => `<table class="mini-table"><tbody>
      <tr><td><b>Tippen</b></td><td>kurz berühren: öffnen, auswählen</td></tr>
      <tr><td><b>Gedrückt halten</b></td><td>Finger liegen lassen, bis etwas erscheint: versteckte Möglichkeiten</td></tr>
      <tr><td><b>Wischen</b></td><td>blättern, Leisten öffnen, Apps wegschieben</td></tr>
      <tr><td><b>Zwei Finger auseinander</b></td><td>vergrößern (zoomen)</td></tr></tbody></table>`,
  hang: () => `<div class="flow"><span class="box">Übersicht ${icon('navRecent').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:middle"')}</span><span class="arr">→</span><span class="box">App nach oben wegwischen</span><span class="arr">→</span><span class="box">neu öffnen</span><span class="arr">→</span><span class="box">notfalls Neustart</span></div>`,
  lexicon: () => `<p class="note" style="margin-top:0">Tippe ein Symbol an. Dann siehst du, was es bedeutet.</p>
    <div class="lex">${LEXICON.map(([ic, n, d], i) => `<button class="lex-card" data-lex="${i}" aria-expanded="false" aria-label="Symbol ${i + 1}">
      <span class="sym">${icon(ic)}</span><span class="lbl" data-name="${esc(n)}" data-desc="${esc(d)}">antippen</span></button>`).join('')}</div>`,
  indicators: () => `<div class="stack">
      <div class="demo-row"><span class="spinner" style="border-color:var(--surface-2);border-top-color:var(--primary);width:2rem;height:2rem;margin:0"></span><span><b>Ladekreis:</b> warten, nicht nochmal tippen.</span></div>
      <div class="demo-row"><span style="position:relative;display:inline-block">${icon('chat').replace('<svg', '<svg style="width:2rem;height:2rem"')}<span class="badge-n" style="position:absolute;top:-6px;right:-10px;background:#d93025">3</span></span><span><b>Rote Zahl:</b> 3 neue Nachrichten.</span></div>
      <div class="demo-row"><button class="sw" role="switch" aria-checked="false" data-demo="switch" aria-label="Beispiel-Schalter" style="--p-accent:var(--primary)"></button><span data-demo-label="switch"><b>Schalter:</b> grau und links = <b>aus</b>. Tipp ihn an!</span></div>
      <div class="demo-row" style="flex-wrap:wrap"><input data-demo="req" aria-label="Pflichtfeld Name" placeholder="Name *" style="min-height:3rem;border:2px solid var(--border);border-radius:.6rem;padding:0 .7rem;background:var(--bg)">
        <button class="btn" data-demo="reqbtn" disabled>Absenden</button><span class="note">Grauer Knopf: Es fehlt noch etwas. Schreib einen Namen!</span></div>
      <div class="demo-row"><button class="btn" data-demo="del">${icon('trash')} Foto löschen</button><span data-demo-label="undo" class="note"></span></div>
    </div>`,
  ticks: () => `<table class="mini-table"><tbody>
      <tr><td><span style="color:#8a939d">${icon('check').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}</span></td><td>1 grauer Haken: gesendet</td></tr>
      <tr><td><span style="color:#8a939d">${icon('check').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}${icon('check').replace('<svg', '<svg style="width:1.2rem;height:1.2rem;margin-left:-.7rem"')}</span></td><td>2 graue Haken: angekommen, noch nicht gelesen</td></tr>
      <tr><td><span style="color:#2f8fe0">${icon('check').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}${icon('check').replace('<svg', '<svg style="width:1.2rem;height:1.2rem;margin-left:-.7rem"')}</span></td><td>2 blaue Haken: gelesen</td></tr></tbody></table>`,
  statusbar: () => `<div style="display:flex;justify-content:space-between;align-items:center;background:#fff;color:#1b1f24;border-radius:.6rem;padding:.4rem .8rem;font-weight:700;font-size:.9rem;border:1px solid var(--border)">
      <span style="display:flex;gap:.4rem;align-items:center">10:42 ${icon('chat').replace('<svg', '<svg style="width:1rem;height:1rem;color:#5b47b8"')}</span>
      <span style="display:flex;gap:.3rem;align-items:center">${['wifi', 'signal', 'airplane', 'battery'].map((i) => icon(i).replace('<svg', '<svg style="width:1.1rem;height:1.1rem"')).join('')}</span></div>
    <table class="mini-table" style="margin-top:.5rem"><tbody>
      <tr><td>${icon('wifi').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}</td><td>WLAN-Fächer: Internet über WLAN</td></tr>
      <tr><td>${icon('signal').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}</td><td>Balken: Empfang im Mobilfunknetz</td></tr>
      <tr><td>${icon('airplane').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}</td><td>Flugzeug: Flugmodus – kein Telefon, kein Internet</td></tr>
      <tr><td>${icon('chat').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}</td><td>Kleine App-Symbole links: neue Benachrichtigungen</td></tr></tbody></table>`,
  form: () => `<div class="field"><label>Name *</label><input disabled value="Erika Beispiel"></div>
    <div class="field"><label>Geburtsdatum * (TT.MM.JJJJ)</label><input disabled value="3.5.58" style="border-color:var(--red)"><span style="color:var(--red);font-size:.85rem">${icon('warn').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:-2px"')} Bitte so eingeben: 03.05.1958</span></div>
    <div class="field"><label>Grund ▾</label><input disabled value="Bitte wählen ▾"></div>
    <p class="viz-cap">* = Pflichtfeld · ▾ = Auswahlliste · Rote Schrift = hier stimmt etwas nicht</p>`,
  findbutton: () => `<div style="display:grid;grid-template-columns:1fr auto;gap:1rem;align-items:center">
      <div style="border:3px solid var(--text);border-radius:1.2rem;height:13rem;width:8.5rem;position:relative;background:var(--bg)" role="img" aria-label="Handy-Umriss mit Stellen, an denen oft Knöpfe versteckt sind">
        <span style="position:absolute;left:.4rem;top:.5rem;color:var(--red)">${icon('menu').replace('<svg', '<svg style="width:1.4rem;height:1.4rem"')}</span>
        <span style="position:absolute;right:.4rem;top:.5rem;color:var(--red)">${icon('more').replace('<svg', '<svg style="width:1.4rem;height:1.4rem"')}</span>
        <span style="position:absolute;right:2.2rem;top:.5rem;color:var(--red)">${icon('search').replace('<svg', '<svg style="width:1.3rem;height:1.3rem"')}</span>
        <span style="position:absolute;right:.5rem;bottom:.6rem;background:var(--red);color:#fff;border-radius:.6rem;width:2rem;height:2rem;display:grid;place-items:center">${icon('plus').replace('<svg', '<svg style="width:1.2rem;height:1.2rem"')}</span>
        <span style="position:absolute;left:.5rem;right:.5rem;top:3.5rem;height:3.2rem;background:var(--green-soft);border:2px dashed var(--green);border-radius:.5rem;font-size:.7rem;display:grid;place-items:center;text-align:center">große bunte Werbung</span>
      </div>
      <ol style="margin:0;padding-left:1.2rem">
        <li><b>Ecken absuchen:</b> oben links ☰, oben rechts ⋮ oder ✓, unten rechts +.</li>
        <li><b>Lange drücken</b> auf das, was du ändern willst.</li>
        <li><b>Wischen:</b> nach unten oder zur Seite gibt es oft mehr.</li>
        <li><b>Lupe</b> benutzen und das Wort eintippen.</li>
        <li><b>Große bunte Knöpfe</b> sind oft Werbung, nicht das Gesuchte.</li>
      </ol></div>`,
  storecheck: () => `<table class="mini-table"><thead><tr><th>App</th><th>Anbieter</th><th>Downloads</th><th></th></tr></thead><tbody>
      <tr><td>Sparbank Musterstadt</td><td><b>Sparbank Musterstadt eG</b></td><td>1 Mio.+</td><td style="color:var(--green)">${icon('checkCircle').replace('<svg', '<svg style="width:1.3rem;height:1.3rem"')}</td></tr>
      <tr><td>SparBank Mobile</td><td>AppTools Ltd.</td><td>500+</td><td style="color:var(--red)">${icon('warn').replace('<svg', '<svg style="width:1.3rem;height:1.3rem"')}</td></tr>
      <tr><td>Sparbank Musterstadt Pro</td><td>Banking Helper</td><td>1.000+</td><td style="color:var(--red)">${icon('warn').replace('<svg', '<svg style="width:1.3rem;height:1.3rem"')}</td></tr></tbody></table>
    <p class="viz-cap">Beispiel: Nur die erste App kommt wirklich von der Bank.</p>`,
  updates: () => `<div class="flow"><span class="box">App-Laden</span><span class="arr">→</span><span class="box">Profilbild oben rechts</span><span class="arr">→</span><span class="box">Apps und Gerät verwalten</span><span class="arr">→</span><span class="box">Alle aktualisieren</span></div>`,
  perms: () => `<table class="mini-table"><thead><tr><th>App</th><th>Passt</th><th>Passt nicht</th></tr></thead><tbody>
      <tr><td>Navi</td><td>Standort</td><td>Kontakte</td></tr>
      <tr><td>Taschenlampe</td><td>Kamera (für den Blitz)</td><td>Kontakte, Standort</td></tr>
      <tr><td>Chat</td><td>Kontakte, Mikrofon, Kamera</td><td>–</td></tr>
      <tr><td>Spiel</td><td>–</td><td>Mikrofon, Kontakte, Standort</td></tr></tbody></table>`,
  adtrap: () => `<div style="position:relative;max-width:16rem;margin:0 auto;border-radius:1rem;background:linear-gradient(160deg,#0f7b5f,#13a36e);color:#fff;text-align:center;padding:1.4rem 1rem 1rem">
      <span style="position:absolute;top:.3rem;right:.4rem;border:3px solid var(--accent);border-radius:50%;width:1.9rem;height:1.9rem;display:grid;place-items:center;background:rgb(255 255 255 / .15)">${icon('close').replace('<svg', '<svg style="width:.8rem;height:.8rem"')}</span>
      <b>Mega-Gewinn!</b><div style="margin:.6rem auto 0;background:#fff;color:#0f7b5f;border-radius:99px;padding:.4rem 1rem;font-weight:700;width:max-content;text-decoration:line-through">INSTALLIEREN</div></div>
    <p class="viz-cap">Richtig: das kleine X in der Ecke (umkreist). Falsch: der große Knopf.</p>`,
  pwmeter: () => `<table class="mini-table"><tbody>
      ${[['Erika1958', 'Schwach', 'var(--red)', 25, 'Name + Geburtsjahr'], ['Passwort123!', 'Schwach', 'var(--red)', 25, 'steht in jeder Liste'], ['Qx7!kP', 'Mittel', 'var(--amber)', 55, 'kurz und schwer zu merken'], ['Gartenzwerg trinkt 7 Kakao am Meer', 'Stark', 'var(--green)', 100, 'lang, verrückt, gut zu merken']]
        .map(([pw, l, c, w, why]) => `<tr><td style="font-family:ui-monospace,monospace;word-break:break-all">${pw}</td><td style="min-width:6rem"><span style="display:block;height:.45rem;border-radius:99px;background:var(--surface-2)"><span style="display:block;height:100%;width:${w}%;background:${c};border-radius:99px"></span></span><b style="color:${c};font-size:.85rem">${l}</b><br><span class="note">${why}</span></td></tr>`).join('')}</tbody></table>`,
  keys: () => `<div class="flow"><span class="box">Passwort bei Portal gestohlen</span><span class="arr">→</span><span class="box">automatisch ausprobiert bei E-Mail, Bank, Shops</span></div>
    <p class="viz-cap">Ein eigenes Passwort pro Konto – wie ein eigener Schlüssel für jede Tür.</p>`,
  codes: () => `<div class="msg-mock" style="max-width:20rem;margin:0 auto"><div class="from">SMS von „Chat“</div><p style="margin:.3rem 0 0">Dein Chat-Code: <b>482-913</b>. Gib ihn nicht weiter.</p></div>
    <p class="viz-cap">Wer nach diesem Code fragt, will dein Konto übernehmen – egal wie freundlich.</p>`,
  lockchat: () => `<div class="flow"><span class="box">${icon('lock').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:-2px"')} Bildschirmsperre: 6-stellige PIN</span><span class="arr">+</span><span class="box">${icon('shield').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:-2px"')} Chat: Verifizierung in zwei Schritten</span></div>`,
  hook: () => `<div class="flow"><span class="box">Köder: Mail, SMS, Chat, Anruf</span><span class="arr">→</span><span class="box" style="border-color:var(--red)">Ziel: Daten, Geld oder dein Handy</span></div>`,
  warnsigns: () => `<ol class="warn-signs">${['Eile oder Druck', 'Angst (Sperre, Strafe) oder ein tolles Versprechen (Gewinn)', 'Ein Link oder ein Anhang', 'Bitte um Daten, Codes, Geld oder eine App', 'Unbekannter oder merkwürdiger Absender']
      .map((t, i) => `<li><span class="tri-num">${icon('warnFilled')}<b>${i + 1}</b></span><span>${esc(t)}</span></li>`).join('')}</ol>`,
  url: () => `<p class="note" style="margin-top:0">Entscheidend ist der Teil direkt <b>vor dem ersten einzelnen „/“</b>, ganz am Ende davon:</p>
    <div class="url-anatomy"><span class="dim">https://</span>sparbank-musterstadt.<mark>de-sicherheit.info</mark><span class="dim">/login</span></div>
    <p style="margin:.4rem 0 .9rem">${icon('warn').replace('<svg', '<svg style="width:1.1rem;height:1.1rem;vertical-align:-3px;color:var(--red)"')} Diese Seite gehört <b>de-sicherheit.info</b> – nicht der Bank.</p>
    <div class="url-anatomy"><span class="dim">https://www.</span><mark class="ok">sparbank-musterstadt.de</mark><span class="dim">/login</span></div>
    <p style="margin:.4rem 0 0">${icon('checkCircle').replace('<svg', '<svg style="width:1.1rem;height:1.1rem;vertical-align:-3px;color:var(--green)"')} So sähe die echte Adresse aus (Beispiel).</p>`,
  maschen: () => `<table class="mini-table"><thead><tr><th>Masche</th><th>So erkennst du es</th></tr></thead><tbody>
      <tr><td>Paket-SMS</td><td>Link zu einer fremden Adresse, „Gebühr“ oder „Adresse bestätigen“</td></tr>
      <tr><td>„Neue Nummer“</td><td>Angeblich Bekannte mit neuer Nummer bitten schnell um Geld</td></tr>
      <tr><td>Schockanruf</td><td>Falsche Polizei, Unfall, Kaution – großer Druck, Geld oder Schmuck abholen</td></tr>
      <tr><td>Falscher Bankmitarbeiter</td><td>Konto angeblich „gehackt“, du sollst etwas „zur Sicherheit“ freigeben</td></tr>
      <tr><td>Falscher Support</td><td>Du sollst eine Fernwartungs-App installieren</td></tr>
      <tr><td>QR-Codes</td><td>Aufkleber auf Parkautomaten oder Briefe mit Code zum Bezahlen</td></tr>
      <tr><td>Gewinnspiele</td><td>Du hast gewonnen, ohne mitzumachen – erst Gebühr zahlen</td></tr></tbody></table>`,
  golden: () => `<div class="flow"><span class="box">Nicht reagieren</span><span class="arr">→</span><span class="box">Auflegen oder schließen</span><span class="arr">→</span><span class="box">Selbst prüfen über bekannte Nummer</span><span class="arr">→</span><span class="box">Im Zweifel fragen</span></div>`,
};

/** Weitere Schaubilder aus Inhaltsdateien anmelden: registerVisuals({ id: () => 'html' }) */
export function registerVisuals(obj) { Object.assign(V, obj); }

export function visual(id) {
  return V[id] ? `<div class="learn-visual">${V[id]()}</div>` : '';
}

/** Interaktive Schaubilder (Lexikon, Anzeigen) – Klicks im Modul weiterreichen. */
export function handleVisualClick(e) {
  const lex = e.target.closest('[data-lex]');
  if (lex) {
    const open = lex.getAttribute('aria-expanded') !== 'true';
    lex.setAttribute('aria-expanded', String(open));
    const lbl = lex.querySelector('.lbl');
    lbl.innerHTML = open ? `<b>${lbl.dataset.name}</b>${lbl.dataset.desc}` : 'antippen';
    lex.setAttribute('aria-label', open ? `${lbl.dataset.name}: ${lbl.dataset.desc}` : 'Symbol');
    return true;
  }
  const d = e.target.closest('[data-demo]');
  if (!d) return false;
  if (d.dataset.demo === 'switch') {
    const on = d.getAttribute('aria-checked') !== 'true';
    d.setAttribute('aria-checked', String(on));
    const lbl = document.querySelector('[data-demo-label="switch"]');
    if (lbl) lbl.innerHTML = on ? '<b>Schalter:</b> farbig und rechts = <b>an</b>.' : '<b>Schalter:</b> grau und links = <b>aus</b>.';
    return true;
  }
  if (d.dataset.demo === 'del') {
    const lbl = document.querySelector('[data-demo-label="undo"]');
    if (lbl) {
      lbl.innerHTML = 'Gelöscht <button class="btn" data-demo="undo" style="min-height:2.75rem;padding:.2rem .7rem">Rückgängig</button> – du hast ein paar Sekunden Zeit.';
    }
    return true;
  }
  if (d.dataset.demo === 'undo') {
    const lbl = document.querySelector('[data-demo-label="undo"]');
    if (lbl) lbl.textContent = 'Zurückgeholt! Das Foto ist wieder da.';
    return true;
  }
  return false;
}

export function handleVisualInput(e) {
  if (e.target.dataset && e.target.dataset.demo === 'req') {
    const b = document.querySelector('[data-demo="reqbtn"]');
    if (b) {
      const ok = e.target.value.trim().length > 0;
      b.disabled = !ok;
      b.classList.toggle('btn-primary', ok);
    }
  }
}
