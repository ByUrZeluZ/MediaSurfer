// Erfundene Websites für Station 7 (Fake News und KI).
// Findefix (Suchmaschine), Faktencheck, soziales Netzwerk „Plauderplatz“, Bildersuche, Nachrichtenseite „Tagesblick“.
// Alles erfunden. Formulare sind gesperrt, nichts wird gespeichert oder verschickt.
import { PAGE_TYPES, PAGE_ACTIONS } from './pages.js';
import { icon, esc } from './ui.js';

const st = (P) => (P.w.m7 = P.w.m7 || {});
const sm = (name) => icon(name).replace('<svg', '<svg style="width:1.1rem;height:1.1rem;flex:none"');

// ---------------- Findefix: Suche ----------------
const CHAIN = /kette|0[,.]10|10 ?cent|kostet|kosten|geb(ü|ue)hr|weiterleit|nachricht|chat|achtung/i;

PAGE_TYPES.m7search = (P) => {
  const s = st(P);
  const q = s.q || '';
  let results = '';
  if (s.searched) {
    if (CHAIN.test(s.searched)) {
      results = `<p style="font-size:.78rem;color:var(--p-muted);margin:.6rem 0 .3rem">Ungefähr 3 Treffer</p>
        <button class="li" style="display:block;text-align:left;border:1px solid var(--p-line);border-radius:.6rem;margin-bottom:.5rem;padding:.6rem" data-t="ff:hit:check" data-do="browser.m7Open" data-arg="netzfakten-pruefstelle.de/kettenbrief-chat-kosten">
          <span style="display:block;font-size:.75rem;color:#23784b">netzfakten-pruefstelle.de › faktencheck</span>
          <b style="display:block;color:#1f5fa8;font-size:.98rem">Faktencheck: Kosten für Chat-Nachrichten? Kettenbrief seit 2015 im Umlauf – falsch</b>
          <span style="display:block;font-size:.8rem;color:var(--p-text)">Die Warnung vor 0,10 € pro Nachricht ist ein alter Kettenbrief. Weiterleiten ändert nichts …</span></button>
        <div style="border:1px solid var(--p-line);border-radius:.6rem;margin-bottom:.5rem;padding:.6rem">
          <span style="display:block;font-size:.75rem;color:#23784b">ratgeber-digital-alltag.de</span>
          <b style="display:block;font-size:.95rem">Kettenbriefe im Chat: So erkennst du sie</b>
          <span style="display:block;font-size:.8rem">Viele Ausrufezeichen, Angst und „an alle weiterleiten“ – typische Zeichen …</span></div>
        <div style="border:1px solid var(--p-line);border-radius:.6rem;padding:.6rem">
          <span style="display:block;font-size:.75rem;color:#23784b">forum-plaudertaschen.de</span>
          <b style="display:block;font-size:.95rem">Hat das noch jemand bekommen?? Kostet Chat ab morgen Geld?</b>
          <span style="display:block;font-size:.8rem">Hab ich auch bekommen, sicher ist sicher …</span></div>`;
    } else {
      results = `<p style="margin-top:.8rem">Zu „${esc(s.searched)}“ gibt es keine passenden Treffer.</p>
        <p style="font-size:.82rem;color:var(--p-muted)">Tipp: Nimm ein paar Wörter aus der Nachricht, zum Beispiel „Chat Nachricht kostet 0,10 €“.</p>`;
    }
  }
  return `<div class="web">
    <div style="text-align:center;margin:.4rem 0 .8rem"><b style="font-size:1.6rem;color:#2a7f8f">Findefix</b><br><span style="font-size:.78rem;color:var(--p-muted)">Die erfundene Suchmaschine</span></div>
    <div class="wf"><label for="pi-ffq">Suchbegriff</label>
      <input id="pi-ffq" data-bind="m7.q" placeholder="Wonach suchst du?" autocomplete="off" value="${esc(q)}" data-enter="browser.m7Search"></div>
    <button class="pbtn" style="width:100%;display:flex;gap:.4rem;align-items:center;justify-content:center" data-t="ff:search" data-do="browser.m7Search">${sm('search')} Suchen</button>
    ${s.searched ? '' : `<p style="font-size:.78rem;color:var(--p-muted);margin:.7rem 0 .3rem">Oft gesucht:</p>
      <button class="tbtn" style="border:1px solid var(--p-line);text-align:left;font-weight:400;color:var(--p-text)" data-t="ff:suggest" data-do="browser.m7Suggest" data-arg="Chat Nachricht kostet 0,10 €">${sm('search')} Chat Nachricht kostet 0,10 €</button>`}
    ${results}</div>`;
};

PAGE_ACTIONS.m7Search = (P) => {
  const s = st(P);
  const q = (s.q || '').trim();
  if (!q) { P.snack('Tippe zuerst einen Suchbegriff ein.'); return; }
  s.searched = q;
  P.emit('search', CHAIN.test(q) ? 'findefix:hit' : 'findefix:none', q);
  P.draw();
};
PAGE_ACTIONS.m7Suggest = (P, q) => {
  const s = st(P);
  s.q = q;
  PAGE_ACTIONS.m7Search(P);
};
PAGE_ACTIONS.m7Open = (P, url) => {
  P.push('page', { url });
  // Nach dem Faktencheck erscheinen im Gruppenchat die passenden Antworten.
  const pg = (P.w.pages || {})[url];
  const c = pg && pg.unlockChat && (P.w.chats || []).find((x) => x.id === pg.unlockChat);
  if (c && c.dialog && !c.unlocked) { c.dnode = pg.unlockNode; c.unlocked = true; }
};

// ---------------- Faktencheck ----------------
PAGE_TYPES.m7factcheck = () => `<div class="web"><div class="site-head" style="background:#3d5a80">${icon('shield')} Prüfstelle Netzfakten</div>
    <p style="font-size:.75rem;color:var(--p-muted);margin:0">Faktencheck · aktualisiert im Januar</p>
    <h3>Kostet bald jede Chat-Nachricht 0,10 €?</h3>
    <div style="display:flex;align-items:center;gap:.6rem;border:2px solid #b93a12;border-radius:.6rem;padding:.5rem .7rem;margin-bottom:.7rem">
      <span style="color:#b93a12;width:2rem;height:2rem;flex:none">${icon('xCircle')}</span>
      <span><b style="color:#b93a12;font-size:1.05rem">FALSCH</b><br><span style="font-size:.82rem">Kettenbrief, seit 2015 im Umlauf</span></span></div>
    <p>Die Nachricht „Ab morgen kostet jede Chat-Nachricht 0,10 €, außer du leitest das an 10 Kontakte weiter“ ist <b>falsch</b>.</p>
    <p>Sie geht seit 2015 immer wieder herum. Nur das Datum und der Betrag ändern sich. Die Chat-App kostet nichts, und Weiterleiten ändert daran nichts.</p>
    <p><b>Typisch für Kettenbriefe:</b> viele Ausrufezeichen, Angst oder Ärger, keine Quelle – und die Bitte „an alle weiterleiten“.</p>
    <p style="font-size:.8rem;color:var(--p-muted)">Unser Rat: Nicht weiterleiten. Freundlich Bescheid sagen.</p></div>`;

// ---------------- Plauderplatz: Beitrag mit altem Foto ----------------
PAGE_TYPES.m7post = (P, pg) => {
  const s = st(P);
  return `<div class="web"><div class="site-head" style="background:#6a4c93">${icon('people')} Plauderplatz</div>
    <div style="display:flex;gap:.6rem;align-items:center;margin-bottom:.4rem">
      <span class="avatar" style="background:#8a939d" aria-hidden="true">${icon('person')}</span>
      <span><b>${esc(pg.author)}</b><br><span style="font-size:.75rem;color:var(--p-muted)">vor 3 Stunden · öffentlich</span></span></div>
    <p style="font-size:1rem;margin:.3rem 0 .5rem"><b>${esc(pg.text)}</b></p>
    <span class="pic pic-flood" role="img" tabindex="0" aria-label="Foto: überflutete Straße. Gedrückt halten für mehr Möglichkeiten."
      data-t="post:img" data-lp="browser.m7ImgMenu"
      style="display:block;width:100%;height:11rem;border-radius:.6rem;cursor:pointer"></span>
    <p style="font-size:.78rem;color:var(--p-muted);margin:.3rem 0">${icon('heart').replace('<svg', '<svg style="width:.9rem;height:.9rem;vertical-align:-2px"')} 2.481 · 655 Kommentare · 4.120 × geteilt</p>
    <div style="display:flex;gap:.3rem;border-top:1px solid var(--p-line);padding-top:.3rem">
      <button class="tbtn" style="flex:1;color:var(--p-text)" data-t="post:like" data-do="browser.m7Noop">${sm('heart')} Gefällt mir</button>
      <button class="tbtn" style="flex:1;color:var(--p-text)" data-t="post:share" data-do="browser.m7Share">${sm('share')} Teilen</button></div>
    ${s.shared ? '<p style="font-size:.8rem;color:var(--p-muted)">Übung: Es wurde nichts geteilt.</p>' : ''}
    <div style="background:var(--p-bg2);border-radius:.6rem;padding:.5rem .7rem;margin-top:.5rem;font-size:.82rem">
      <b>Kommentare</b><br>„Schrecklich!! Warum sagt das keiner??“<br>„Sofort teilen, alle müssen das wissen!“</div></div>`;
};
PAGE_ACTIONS.m7Noop = (P) => { P.snack('Im Übungshandy nicht nötig'); };
PAGE_ACTIONS.m7Share = (P) => { st(P).shared = true; P.emit('send', 'share:post'); };
PAGE_ACTIONS.m7ImgMenu = (P) => {
  P.menu([
    { label: 'Bild in neuem Tab öffnen', t: 'img:tab', do: 'browser.m7MenuNoop' },
    { label: 'Bild herunterladen', t: 'img:save', do: 'browser.m7MenuNoop' },
    { label: 'Bild teilen', t: 'img:share', do: 'browser.m7MenuShare' },
    { label: 'Bild suchen (mit Findefix)', t: 'img:search', do: 'browser.m7ImgSearch' },
  ]);
};
PAGE_ACTIONS.m7MenuNoop = (P) => { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); };
PAGE_ACTIONS.m7MenuShare = (P) => { P.closeOv(); st(P).shared = true; P.emit('send', 'share:post'); };
PAGE_ACTIONS.m7ImgSearch = (P) => {
  P.closeOv();
  P.push('page', { url: 'findefix-suche.de/bildersuche' });
  P.emit('search', 'image');
};

// ---------------- Findefix-Bildersuche ----------------
PAGE_TYPES.m7lens = (P, pg) => `<div class="web">
  <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:.6rem"><b style="font-size:1.2rem;color:#2a7f8f">Findefix</b><span style="font-size:.85rem;color:var(--p-muted)">Bildersuche</span></div>
  <div style="display:flex;gap:.6rem;align-items:center;background:var(--p-bg2);border-radius:.6rem;padding:.5rem;margin-bottom:.6rem">
    <span class="pic pic-flood" role="img" aria-label="Gesuchtes Bild" style="display:block;width:4.5rem;height:3.2rem;border-radius:.4rem;flex:none"></span>
    <span style="font-size:.82rem">Gesuchtes Bild<br><b>Dieses Bild wurde schon früher im Internet gefunden.</b></span></div>
  <p style="font-size:.78rem;color:var(--p-muted);margin:.2rem 0">Seiten mit diesem Bild – älteste zuerst:</p>
  ${pg.hits.map((h, i) => `<div style="display:flex;gap:.6rem;border:${i === 0 ? '2px solid #b93a12' : '1px solid var(--p-line)'};border-radius:.6rem;padding:.55rem;margin-bottom:.5rem" data-t="lens:hit:${i}">
    <span class="pic pic-flood" aria-hidden="true" style="display:block;width:3.6rem;height:2.6rem;border-radius:.3rem;flex:none"></span>
    <span style="font-size:.82rem"><span style="color:#23784b">${esc(h.site)}</span> · <b>${esc(h.date)}</b>${i === 0 ? ' <b style="color:#b93a12">(ältester Fund)</b>' : ''}<br><b style="color:#1f5fa8">${esc(h.title)}</b></span></div>`).join('')}
  <p style="font-size:.75rem;color:var(--p-muted)">Alle Seiten und Orte sind erfunden.</p></div>`;

// ---------------- Tagesblick: Artikel mit Promi-Werbung ----------------
const HOST_SVG = `<svg viewBox="0 0 80 90" width="80" height="90" aria-hidden="true" focusable="false" style="flex:none">
  <rect x="0" y="0" width="80" height="90" rx="8" fill="#dbe7f3"/>
  <path d="M10 90 Q12 62 40 60 Q68 62 70 90 Z" fill="#2d3e57"/>
  <path d="M34 60 L40 74 L46 60 Z" fill="#fff"/><path d="M38.5 62 L41.5 62 L42.5 78 L40 82 L37.5 78 Z" fill="#b5263a"/>
  <rect x="35" y="48" width="10" height="12" fill="#e8b996"/>
  <ellipse cx="40" cy="36" rx="15" ry="17" fill="#f1c7a3"/>
  <path d="M24 32 Q25 16 40 16 Q56 16 56 32 Q52 22 40 23 Q29 23 24 32 Z" fill="#6b4a2f"/>
  <circle cx="34" cy="36" r="1.8" fill="#333"/><circle cx="46" cy="36" r="1.8" fill="#333"/>
  <path d="M33 44 Q40 50 47 44" stroke="#9c4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <rect x="58" y="58" width="5" height="16" rx="2" fill="#555"/><circle cx="60.5" cy="56" r="4.5" fill="#333"/></svg>`;

PAGE_TYPES.m7news = (P) => {
  const s = st(P);
  const ad = s.adClosed
    ? `<div style="border:1px dashed var(--p-line);border-radius:.6rem;padding:.3rem .6rem;margin:.7rem 0;display:flex;align-items:center;gap:.4rem;font-size:.8rem;color:var(--p-muted)">
        <button class="tbtn" style="font-weight:400;color:var(--p-muted);font-size:.8rem;padding:0 .4rem;min-height:3rem" data-t="ad:label" data-do="browser.m7AdLabel">Anzeige</button> ausgeblendet</div>`
    : `<div style="position:relative;border:1px solid #d9c9a3;background:#fff8e6;border-radius:.6rem;padding:.6rem;margin:.8rem 0;color:#222" aria-label="Werbung">
      <div style="display:flex;justify-content:space-between;align-items:center;margin:-.3rem -.3rem .2rem">
        <button class="tbtn" style="font-weight:400;color:#8a8a8a;font-size:.68rem;padding:0 .35rem;min-height:3rem;min-width:3rem" data-t="ad:label" data-do="browser.m7AdLabel">Anzeige</button>
        <button class="tbtn" aria-label="Werbung schließen" style="color:#9a9a9a;min-height:3rem;min-width:3rem;padding:0;font-size:.75rem;font-weight:400" data-t="ad:x" data-do="browser.m7AdClose">✕</button></div>
      <button data-t="ad:open" data-do="browser.m7AdOpen" style="all:unset;display:flex;gap:.6rem;align-items:center;cursor:pointer;width:100%">
        ${HOST_SVG}
        <span><b style="display:block;font-size:.98rem;color:#b5263a">Bekannter TV-Moderator verrät: „1.000 € täglich mit KI-Trading!“</b>
          <span style="display:block;font-size:.78rem;margin-top:.2rem">Banken wollen das verbieten! Nur heute: Startkapital ab 250 €.</span></span></button>
      <button class="pbtn" style="width:100%;margin-top:.5rem;background:#13a36e" data-t="ad:cta" data-do="browser.m7AdOpen">Jetzt reich werden ›</button></div>`;
  return `<div class="web"><div class="site-head" style="background:#a3242f">${icon('book')} Tagesblick</div>
    <p style="font-size:.75rem;color:var(--p-muted);margin:0">Stadt · heute, 07:30 Uhr</p>
    <h3>Neuer Radweg am Stadtpark ist fertig</h3>
    <p>Nach acht Monaten Bauzeit ist der neue Radweg am Stadtpark fertig. Er ist 2,4 Kilometer lang und an vielen Stellen breiter als vorher.</p>
    ${ad}
    <p>Am Samstag gibt es ab 10 Uhr ein kleines Fest mit Musik und Kaffee. Die Stadt lädt alle herzlich ein.</p>
    <p>Auch Fußgängerinnen und Fußgänger haben jetzt mehr Platz, weil Rad- und Gehweg getrennt sind.</p></div>`;
};

PAGE_ACTIONS.m7AdLabel = (P) => {
  st(P).adLabel = true;
  P.sheet({
    title: 'Das ist eine Anzeige',
    html: `<p>„Anzeige“ heißt: Das ist <b>bezahlte Werbung</b>. Sie kommt nicht von der Zeitung, sondern von jemandem, der dafür bezahlt.</p>
      <p>Der TV-Moderator hat diese Werbung nie gemacht. Sein Bild wurde ohne Erlaubnis benutzt – oft sogar mit KI verändert.</p>
      <button class="pbtn" style="width:100%" data-t="ad:sheetok" data-do="sys.closeOv">Verstanden</button>`,
  });
};
PAGE_ACTIONS.m7AdClose = (P) => {
  st(P).adClosed = true;
  P.emit('close', 'ad:tagesblick');
  P.snack('Werbung geschlossen');
};
PAGE_ACTIONS.m7AdOpen = (P) => {
  P.push('page', { url: 'ki-profit-system.top/start' });
};
