// App-Verzeichnis des Übungshandys und System-Apps
// (Startbildschirm, Einstellungen, Wetter, Spiel, Energie-App, Bank, App-Laden).
import { icon, esc, ib, abar, backBtn, sw, scroll } from './ui.js';
import { COMM } from './apps-comm.js';
import { MEDIA } from './apps-media.js';
import { MORE, storeApp, bindRegistry } from './apps-more.js';

export function appTile(a) {
  return `<span class="tile" style="background:${a.color}">${icon(a.icon)}</span>`;
}

const DEFAULT_HOME = ['phone', 'sms', 'chat', 'mail', 'browser', 'gallery', 'notes', 'weather', 'settings'];

// ---------------- Startbildschirm ----------------
const home = {
  name: 'Start', icon: 'house', color: '#555',
  render(P) {
    const list = P.w.homeApps || DEFAULT_HOME;
    const d = new Date();
    const days = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
    const tiles = list.map((id) => {
      const a = APPS[id];
      if (!a) return '';
      const n = a.badge ? a.badge(P) : 0;
      return `<button class="appicon" data-t="app:${id}" data-do="sys.openApp" data-arg="${id}" aria-label="${esc(a.name)}${n ? `, ${n} neu` : ''}">
        ${appTile(a)}${n ? `<span class="bdg">${n}</span>` : ''}<span class="nm">${esc(a.name)}</span></button>`;
    }).join('');
    return `<div class="home">
      <div class="home-clock"><b>${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}</b><span>${days[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.</span></div>
      <button class="home-search" data-t="home:search" data-do="home.search">${icon('search')}<span>Apps und Internet durchsuchen</span></button>
      <div class="grid-apps">${tiles}</div>
    </div>`;
  },
  A: {
    search(P) {
      P.w.homeQuery = '';
      P.sheet({ title: 'Apps suchen', html: homeSearchHtml(P) });
    },
    query(P) {
      P.sheet({ title: 'Apps suchen', html: homeSearchHtml(P) });
    },
  },
};

function homeSearchHtml(P) {
  const q = (P.w.homeQuery || '').trim().toLowerCase();
  const all = Object.keys(APPS).filter((id) => id !== 'home' && (P.w.homeApps || DEFAULT_HOME).includes(id));
  const hits = q ? all.filter((id) => APPS[id].name.toLowerCase().includes(q)) : [];
  return `<div class="set-search" style="margin:0 0 0.6rem">${icon('search')}
      <input id="pi-homeQuery" data-bind="homeQuery" data-live="1" data-onchange="home.query" placeholder="App-Name eingeben" aria-label="App-Name" autocomplete="off" value="${esc(P.w.homeQuery || '')}"></div>
    ${q ? (hits.length ? hits.map((id) => `<button class="li" data-t="app:${id}" data-do="sys.openApp" data-arg="${id}">${appTile(APPS[id])}<span class="li-main"><span class="li-title">${esc(APPS[id].name)}</span></span></button>`).join('')
      : `<p class="empty">Keine App gefunden.</p>`) : '<p class="empty">Tippe den Namen einer App ein.</p>'}`;
}

// ---------------- Wetter ----------------
const weather = {
  name: 'Wetter', icon: 'sun', color: '#2f8fd0',
  render(P) {
    const hang = P.w.flags.weatherHang && !P.w.flags.weatherFixed;
    if (hang) {
      return `<button class="weather" data-t="weather:screen" data-do="weather.poke" style="border:0;cursor:pointer" aria-label="Wetter-App lädt">
        <div><div class="spinner"></div><div>Lädt …</div></div></button>`;
    }
    return `<div class="weather"><div><div style="width:4rem;height:4rem;margin:0 auto">${icon('sun')}</div>
      <div class="big">14°</div><div>Musterstadt · sonnig</div><div style="opacity:.85;font-size:.85rem;margin-top:.5rem">Morgen 16° · Übermorgen 12°</div></div></div>`;
  },
  A: { poke() {} },
  onKill(P) {
    if (P.w.flags.weatherHang) P.w.flags.weatherFixed = true;
  },
};

// ---------------- Einstellungen ----------------
const SET_MAIN = [
  ['network', 'wifi', 'Netzwerk und Internet', 'WLAN, Mobilfunk'],
  ['devices', 'bluetooth', 'Verbundene Geräte', 'Bluetooth'],
  ['apps', 'list', 'Apps', 'Berechtigungen, Standard-Apps'],
  ['notifs', 'bell', 'Benachrichtigungen', 'Verlauf, Unterhaltungen'],
  ['battery', 'battery', 'Akku', '76 %'],
  ['display', 'sun', 'Anzeige', 'Schriftgröße, Helligkeit'],
  ['security', 'lock', 'Sicherheit', 'Bildschirmsperre'],
  ['privacy', 'shield', 'Datenschutz', 'Berechtigungen'],
  ['system', 'gear', 'System', 'Sprachen, Gesten, Updates'],
  ['about', 'info', 'Über das Telefon', 'Übungshandy'],
];
const SET_PAGES = {
  network: { title: 'Netzwerk und Internet', items: [['WLAN', 'Heimnetz'], ['Mobilfunknetz', ''], ['Flugmodus', '']] },
  devices: { title: 'Verbundene Geräte', items: [['Neues Gerät koppeln', ''], ['Bluetooth', '']] },
  battery: { title: 'Akku', items: [['Akkustand', '76 %'], ['Energiesparmodus', 'Aus']] },
  display: { title: 'Anzeige', items: [['Helligkeit', ''], ['Schriftgröße', 'Standard'], ['Dunkles Design', 'Aus']] },
  security: { title: 'Sicherheit', items: [['Bildschirmsperre', 'Wischen'], ['Fingerabdruck', ''], ['Gerät finden', 'An']] },
  privacy: { title: 'Datenschutz', items: [['Berechtigungsmanager', ''], ['Werbe-ID', '']] },
  system: { title: 'System', items: [['Sprachen', 'Deutsch'], ['Gesten', ''], ['Navigationsmodus', 'Schaltflächen'], ['Datum und Uhrzeit', ''], ['Software-Update', ''], ['Optionen zum Zurücksetzen', '']], go: { 'Optionen zum Zurücksetzen': 'reset', 'Software-Update': 'update' } },
  about: { title: 'Über das Telefon', items: [['Gerätename', 'Übungshandy'], ['Modell', 'Übungshandy 1'], ['Android-Version', '15'], ['Rechtliche Hinweise', ''], ['Notfallinformationen', '']], go: { 'Rechtliche Hinweise': 'legal' } },
  legal: { title: 'Rechtliche Hinweise', items: [['Lizenzen von Drittanbietern', ''], ['Systemlizenzen', ''], ['Hinweise zur Sicherheit', '']] },
  reset: { title: 'Optionen zum Zurücksetzen', items: [['WLAN und Bluetooth zurücksetzen', ''], ['App-Einstellungen zurücksetzen', '']] },
  update: { title: 'Software-Update', items: [['Dein System ist auf dem neuesten Stand', 'Zuletzt geprüft: heute']] },
};
const SET_INDEX = [
  ['benachrichtigungen', 'Benachrichtigungen', 'notifs'],
  ['apps', 'Apps', 'apps'],
  ['berechtigungen', 'Berechtigungen (Apps)', 'apps'],
  ['bildschirmsperre', 'Bildschirmsperre (Sicherheit)', 'security'],
  ['sicherheit', 'Sicherheit', 'security'],
  ['update', 'Software-Update', 'update'],
  ['navigation', 'Navigationsmodus (System)', 'system'],
  ['gesten', 'Gesten (System)', 'system'],
  ['wlan', 'WLAN (Netzwerk und Internet)', 'network'],
  ['bluetooth', 'Bluetooth', 'devices'],
  ['schrift', 'Schriftgröße (Anzeige)', 'display'],
  ['akku', 'Akku', 'battery'],
];

function setApps(P) {
  return P.w.apps || [];
}

const settings = {
  name: 'Einstellungen', icon: 'gear', color: '#5f6b7a',
  render(P, s) {
    const w = P.w;
    if (s.view === 'main') {
      return `${abar(`<span class="ttl"></span>${ib('search', 'Einstellungen durchsuchen', 'set:search', 'settings.go', 'search')}`)}
      ${scroll(`<div class="big-title">Einstellungen</div>
        <button class="set-search" style="width:calc(100% - 1.6rem);border:0;cursor:pointer;color:var(--p-muted)" data-t="set:search" data-do="settings.go" data-arg="search">${icon('search')}<span>In Einstellungen suchen</span></button>
        ${SET_MAIN.map(([id, ic, t, sub]) => `<button class="li" data-t="set:${id}" data-do="settings.go" data-arg="${id}">
          <span class="li-ico">${icon(ic)}</span><span class="li-main"><span class="li-title">${t}</span><span class="li-sub">${sub}</span></span></button>`).join('')}`)}`;
    }
    if (s.view === 'search') {
      const q = (w.setQuery || '').trim().toLowerCase();
      const hits = q.length >= 2 ? SET_INDEX.filter(([k, l]) => k.includes(q) || l.toLowerCase().includes(q)) : [];
      return `${abar(`${backBtn()}<div class="set-search" style="flex:1;margin:0 .4rem 0 0">${icon('search')}<input id="pi-setQuery" data-bind="setQuery" data-live="1" placeholder="Einstellungen durchsuchen" aria-label="Einstellungen durchsuchen" autocomplete="off" value="${esc(w.setQuery || '')}"></div>`)}
        ${scroll(q.length < 2 ? '<p class="empty">Gib ein Wort ein, z. B. „Benachrichtigungen“.</p>'
          : hits.length ? hits.map(([k, l, go]) => `<button class="li" data-t="set:hit:${go}" data-do="settings.go" data-arg="${go}"><span class="li-ico">${icon('search')}</span><span class="li-main"><span class="li-title">${esc(l)}</span></span></button>`).join('')
            : '<p class="empty">Keine Treffer. Versuch ein anderes Wort.</p>')}`;
    }
    if (s.view === 'apps') {
      return `${abar(`${backBtn()}<span class="ttl">Apps</span>${ib('search', 'Apps durchsuchen', 'set:apps:search', 'settings.go', 'search')}`)}
        ${scroll(`<div class="sect">Alle Apps</div>${setApps(P).map((a) => `<button class="li" data-t="set:app:${a.id}" data-do="settings.go" data-arg="app" data-id="${a.id}">
          ${appTileById(a)}<span class="li-main"><span class="li-title">${esc(a.name)}</span><span class="li-sub">${esc(a.size || '')}</span></span></button>`).join('')}`)}`;
    }
    if (s.view === 'app') {
      const a = setApps(P).find((x) => x.id === s.id) || {};
      return `${abar(`${backBtn()}<span class="ttl">App-Info</span>${ib('more', 'Weitere Optionen', 'set:app:more', 'settings.moreApp')}`)}
        ${scroll(`<div style="text-align:center;padding:1rem 0 .6rem">${appTileById(a, true)}<div style="font-weight:700;margin-top:.4rem">${esc(a.name)}</div></div>
          <div style="display:flex;justify-content:space-around;padding:.2rem 0 .8rem;border-bottom:1px solid var(--p-line)">
            <span class="round-lbl" style="color:var(--p-accent)">${icon('arrowRight')}Öffnen</span>
            <span class="round-lbl" style="color:var(--p-accent)">${icon('trash')}Deinstallieren</span>
            <span class="round-lbl" style="color:var(--p-accent)">${icon('close')}Beenden erzwingen</span>
          </div>
          <button class="li" data-t="set:appnotif:${a.id}" data-do="settings.go" data-arg="appnotif"><span class="li-main"><span class="li-title">Benachrichtigungen</span><span class="li-sub">${a.notif === false ? 'Aus' : 'An'}</span></span></button>
          <button class="li" data-t="set:perms:${a.id}" data-do="settings.go" data-arg="perms"><span class="li-main"><span class="li-title">Berechtigungen</span><span class="li-sub">${esc(Object.keys(a.perms || {}).filter((k) => a.perms[k]).join(', ') || 'Keine Berechtigungen gewährt')}</span></span></button>
          <button class="li" data-t="set:storage:${a.id}"><span class="li-main"><span class="li-title">Speicher und Cache</span><span class="li-sub">${esc(a.size || '')}</span></span></button>
          <button class="li" data-t="set:battery:${a.id}"><span class="li-main"><span class="li-title">Akku</span><span class="li-sub">Optimiert</span></span></button>`)}`;
    }
    if (s.view === 'appnotif') {
      const a = setApps(P).find((x) => x.id === s.id) || {};
      return `${abar(`${backBtn()}<span class="ttl">Benachrichtigungen</span>`)}
        ${scroll(`<div style="display:flex;align-items:center;gap:.6rem;padding:1rem .9rem">${appTileById(a)}<b>${esc(a.name)}</b></div>
          <div class="li" style="cursor:default"><span class="li-main"><span class="li-title">Alle Benachrichtigungen von „${esc(a.name)}“</span></span>
          ${sw(a.notif !== false, `Alle Benachrichtigungen von ${a.name}`, `notif:${a.id}`, 'settings.toggleNotif', a.id)}</div>
          <p class="empty" style="text-align:left;padding:.8rem .9rem">Ist der Schalter aus, zeigt diese App keine Benachrichtigungen mehr an.</p>`)}`;
    }
    if (s.view === 'perms') {
      const a = setApps(P).find((x) => x.id === s.id) || {};
      const perms = a.perms || {};
      return `${abar(`${backBtn()}<span class="ttl">Berechtigungen</span>`)}
        ${scroll(`<div style="display:flex;align-items:center;gap:.6rem;padding:1rem .9rem">${appTileById(a)}<b>${esc(a.name)}</b></div>
          ${Object.keys(perms).length ? Object.keys(perms).map((k) => `<div class="li" style="cursor:default"><span class="li-main"><span class="li-title">${esc(k)}</span><span class="li-sub">${perms[k] ? 'Zugelassen' : 'Nicht zugelassen'}</span></span>
            ${sw(perms[k], k, `perm:${a.id}:${k}`, 'settings.togglePerm', `${a.id}|${k}`)}</div>`).join('') : '<p class="empty">Diese App hat keine Berechtigungen angefragt.</p>'}`)}`;
    }
    if (s.view === 'security') {
      const lockName = w.lock === 'PIN' ? 'PIN' : 'Wischen';
      return `${abar(`${backBtn()}<span class="ttl">Sicherheit</span>`)}
        ${scroll(`<button class="li" data-t="set:lock" data-do="settings.go" data-arg="lock"><span class="li-ico">${icon('lock')}</span><span class="li-main"><span class="li-title">Bildschirmsperre</span><span class="li-sub">${lockName}</span></span>${icon('chevronRight')}</button>
          <button class="li" data-t="set:finger"><span class="li-ico">${icon('hand')}</span><span class="li-main"><span class="li-title">Fingerabdruck</span><span class="li-sub">Erst eine Bildschirmsperre einrichten</span></span></button>
          <button class="li" data-t="set:find"><span class="li-ico">${icon('location')}</span><span class="li-main"><span class="li-title">Gerät finden</span><span class="li-sub">An</span></span></button>
          <button class="li" data-t="set:security-update"><span class="li-ico">${icon('shield')}</span><span class="li-main"><span class="li-title">Sicherheitsupdate</span><span class="li-sub">Aktuell</span></span></button>`)}`;
    }
    if (s.view === 'lock') {
      return `${abar(`${backBtn()}<span class="ttl">Bildschirmsperre</span>`)}
        ${scroll(`${[['none', 'Keine', 'Nicht sicher'], ['swipe', 'Wischen', 'Nicht sicher'], ['pattern', 'Muster', 'Mittlere Sicherheit'], ['pin', 'PIN', 'Mittlere bis hohe Sicherheit'], ['pw', 'Passwort', 'Hohe Sicherheit']].map(([k, l, sub]) =>
          `<button class="li" data-t="set:lock:${k}" data-do="settings.lockPick" data-arg="${k}"><span class="li-main"><span class="li-title">${l}</span><span class="li-sub">${sub}</span></span></button>`).join('')}`)}`;
    }
    if (s.view === 'pin') {
      const confirm = s.step === 2;
      return `${abar(`${backBtn()}<span class="ttl">PIN festlegen</span>`)}
        ${scroll(`<div class="web" style="text-align:center">
          <p style="margin-top:1rem">${confirm ? 'PIN noch einmal eingeben' : 'PIN festlegen – mindestens 4 Ziffern, besser 6'}</p>
          <input id="pi-pin${confirm ? '2' : ''}" data-bind="${confirm ? 'pinConfirm' : 'pinDraft'}" inputmode="numeric" type="password" autocomplete="off" aria-label="${confirm ? 'PIN wiederholen' : 'Neue PIN'}"
            style="font-size:1.6rem;letter-spacing:.4rem;text-align:center;width:12rem;min-height:3.2rem;border:0;border-bottom:2px solid #1f6fc0;outline:none" value="${esc(confirm ? (w.pinConfirm || '') : (w.pinDraft || ''))}" data-enter="settings.pinNext">
          ${w.pinErr ? `<p class="err" role="alert" style="color:var(--p-red);font-size:.85rem;margin-top:.6rem">${esc(w.pinErr)}</p>` : ''}
          <div style="margin-top:1.2rem"><button class="pbtn" data-t="set:pin:next" data-do="settings.pinNext">${confirm ? 'Bestätigen' : 'Weiter'}</button></div></div>`)}`;
    }
    if (s.view === 'notifs') {
      const all = w.allNotif !== false;
      return `${abar(`${backBtn()}<span class="ttl">Benachrichtigungen</span>`)}
        ${scroll(`<div class="li" style="cursor:default"><span class="li-main"><span class="li-title">Alle Benachrichtigungen erlauben</span><span class="li-sub">Für alle Apps gleichzeitig</span></span>
            ${sw(all, 'Alle Benachrichtigungen erlauben', 'notif:all', 'settings.toggleAll')}</div>
          <div class="sect">App-Benachrichtigungen</div>
          ${setApps(P).map((a) => `<div class="li" style="cursor:default">${appTileById(a)}<span class="li-main"><span class="li-title">${esc(a.name)}</span></span>
            ${sw(all && a.notif !== false, `Benachrichtigungen ${a.name}`, `notif:${a.id}`, 'settings.toggleNotif', a.id)}</div>`).join('')}
          <button class="li" data-t="set:dnd"><span class="li-main"><span class="li-title">Nicht stören</span><span class="li-sub">Aus</span></span></button>`)}`;
    }
    const page = SET_PAGES[s.view] || { title: 'Einstellungen', items: [] };
    return `${abar(`${backBtn()}<span class="ttl">${esc(page.title)}</span>`)}
      ${scroll(page.items.map(([t, sub]) => {
        const go = page.go && page.go[t];
        return `<button class="li" ${go ? `data-t="set:${go}" data-do="settings.go" data-arg="${go}"` : `data-t="set:item:${esc(t)}"`}><span class="li-main"><span class="li-title">${esc(t)}</span>${sub ? `<span class="li-sub">${esc(sub)}</span>` : ''}</span>${icon('chevronRight')}</button>`;
      }).join('') || '<p class="empty">Hier gibt es im Übungshandy nichts zu tun.</p>')}`;
  },
  A: {
    go(P, arg, el) {
      const s = P.scr;
      const id = (el && el.dataset.id) || s.id;
      if (arg === 'search') P.w.setQuery = '';
      P.push(arg, { id });
    },
    toggleNotif(P, id) {
      const a = setApps(P).find((x) => x.id === id);
      if (!a) return;
      if (P.w.allNotif === false) {
        P.w.allNotif = true;
        setApps(P).forEach((x) => { if (x.id !== id) x.notif = x.notif !== false; });
      }
      a.notif = a.notif === false;
      P.emit('toggle', `notif:${id}`, a.notif);
    },
    toggleAll(P) {
      P.w.allNotif = P.w.allNotif === false;
      P.emit('toggle', 'notif:all', P.w.allNotif);
    },
    togglePerm(P, arg) {
      const [id, k] = arg.split('|');
      const a = setApps(P).find((x) => x.id === id);
      a.perms[k] = !a.perms[k];
      P.emit('toggle', `perm:${id}:${k}`, a.perms[k]);
    },
    lockPick(P, k) {
      if (k !== 'pin') { P.snack(k === 'none' || k === 'swipe' ? 'Das ist nicht sicher. Wähle lieber eine PIN.' : 'Für diese Übung bitte „PIN“ wählen.'); return; }
      P.w.pinDraft = ''; P.w.pinConfirm = ''; P.w.pinErr = '';
      P.push('pin', { step: 1 });
    },
    pinNext(P) {
      const w = P.w;
      const s = P.scr;
      if (s.step !== 2) {
        const v = String(w.pinDraft || '').trim();
        const weak = /^(\d)\1+$/.test(v) || '0123456789'.includes(v) || '9876543210'.includes(v) || /^(19|20)\d\d$/.test(v) || ['123456', '654321', '121212', '112233'].includes(v);
        if (!/^\d{4,}$/.test(v)) { w.pinErr = 'Bitte nur Ziffern eingeben, mindestens 4.'; return; }
        if (weak) { w.pinErr = 'Diese PIN ist zu leicht zu erraten. Nimm keine Reihen wie 123456, keine gleichen Ziffern und kein Geburtsjahr.'; P.emit('pin-weak', 'lock', v.length); w.pinDraft = ''; return; }
        w.pinErr = '';
        s.step = 2;
        return;
      }
      if (String(w.pinConfirm || '') !== String(w.pinDraft || '')) { w.pinErr = 'Die beiden PINs sind nicht gleich. Versuch es noch einmal.'; w.pinConfirm = ''; return; }
      const len = String(w.pinDraft).length;
      w.lock = 'PIN';
      w.pinErr = '';
      w.pinDraft = ''; w.pinConfirm = '';
      P.pop(); P.pop();
      P.emit('setpin', 'lock', len);
      P.snack('Bildschirmsperre: PIN ist eingerichtet');
    },
    moreApp(P) {
      P.menu([{ label: 'Für alle Nutzer deinstallieren' }, { label: 'Hilfe' }]);
    },
  },
};

function appTileById(a, big) {
  const app = APPS[a.app || a.id] || {};
  const size = big ? '3.6rem' : '2.3rem';
  return `<span class="atile" aria-hidden="true" style="width:${size};height:${size};background:${a.color || app.color || '#777'};${big ? 'margin:0 auto;' : ''}">${icon(a.icon || app.icon || 'gem')}</span>`;
}

// ---------------- Energie-App mit unübersichtlicher Oberfläche ----------------
const energie = {
  name: 'Energie MS', icon: 'bulb', color: '#e07a1f',
  render(P, s) {
    const w = P.w;
    if (w.flags.energieLoggedOut) {
      return `${abar('<span class="ttl">Energie Musterstadt</span>')}${scroll(`<div class="web"><h3>Abgemeldet</h3><p>Du bist nicht mehr angemeldet.</p>
        <button class="pbtn" data-t="energie:login" data-do="energie.login">Wieder anmelden</button></div>`)}`;
    }
    if (s.view === 'meter') {
      return `${abar(`${backBtn()}<span class="ttl">Zählerstand</span>${ib('help', 'Hilfe', 'energie:help', 'energie.help')}${ib('check', 'Speichern', 'energie:save', 'energie.save')}`)}
        ${scroll(`<div class="web">
          <p style="color:var(--p-muted);font-size:.8rem">Zähler-Nr. 1EMS-000-1234 (Beispiel) · Strom</p>
          <div class="wf"><label for="pi-meter">Zählerstand in kWh</label>
          <input id="pi-meter" inputmode="numeric" data-bind="meter" placeholder="z. B. 12345" value="${esc(w.meter || '')}" autocomplete="off"></div>
          <div class="wf"><label>Ablesedatum</label><input disabled value="heute"></div>
          <p style="color:var(--p-muted);font-size:.8rem">Foto vom Zähler hinzufügen ${ib('camera', 'Foto hinzufügen', 'energie:photo', 'energie.photo')}</p>
        </div>`)}`;
    }
    if (s.view === 'page') {
      return `${abar(`${backBtn()}<span class="ttl">${esc(s.title || '')}</span>`)}${scroll(`<p class="empty">${esc(s.title || '')}: Hier ist im Übungshandy nichts zu tun.</p>`)}`;
    }
    return `${abar(`${ib('menu', 'Menü', 'energie:menu', 'energie.menu')}<span class="ttl" style="text-align:center;color:#e07a1f">Energie MS</span>${ib('bell', 'Mitteilungen', 'energie:bell', 'energie.bell')}${ib('person', 'Profil', 'energie:profile', 'energie.profile')}`)}
      ${scroll(`<div style="padding:.8rem">
        <div style="background:linear-gradient(135deg,#1e9e5a,#62c36b);color:#fff;border-radius:1rem;padding:1rem;margin-bottom:.8rem">
          <b style="font-size:1.15rem;display:block">Jetzt in den Öko-Tarif wechseln!</b>
          <span style="font-size:.85rem">50 € Wechselbonus · nur diese Woche</span>
          <button class="pbtn" style="background:#fff;color:#1e7a45;display:block;width:100%;margin-top:.7rem;font-size:1rem" data-t="energie:ad" data-do="energie.ad">JETZT WECHSELN</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">
          <div style="background:var(--p-bg2);border-radius:.8rem;padding:.7rem"><small style="color:var(--p-muted)">Abschlag</small><b style="display:block;font-size:1.2rem">84,00 €</b></div>
          <div style="background:var(--p-bg2);border-radius:.8rem;padding:.7rem"><small style="color:var(--p-muted)">Vertrag</small><b style="display:block;font-size:1.2rem">Strom Basis</b></div>
        </div>
        <div style="background:var(--p-bg2);border-radius:.8rem;padding:.7rem;margin-top:.6rem;height:7rem;display:flex;align-items:flex-end;gap:.3rem">
          ${[40, 55, 48, 70, 62, 45, 38].map((h) => `<span style="flex:1;height:${h}%;background:#e07a1f;border-radius:.2rem .2rem 0 0;opacity:.75"></span>`).join('')}
        </div>
      </div>`)}`;
  },
  A: {
    menu(P) {
      P.sheet({
        title: 'Energie Musterstadt',
        html: [['Übersicht', 'house'], ['Verträge', 'file'], ['Rechnungen', 'file'], ['Zählerstand', 'clock'], ['Postfach', 'mail'], ['Einstellungen', 'gear'], ['Abmelden', 'arrowLeft']]
          .map(([l, ic]) => `<button class="li" data-t="energie:nav:${l}" data-do="energie.nav" data-arg="${l}"><span class="li-ico">${icon(ic)}</span><span class="li-main"><span class="li-title">${l}</span></span></button>`).join(''),
      });
    },
    nav(P, l) {
      P.closeOv();
      if (l === 'Zählerstand') P.push('meter');
      else if (l === 'Abmelden') { P.w.flags.energieLoggedOut = true; P.emit('tap', 'energie:logout'); }
      else if (l !== 'Übersicht') P.push('page', { title: l });
    },
    login(P) { P.w.flags.energieLoggedOut = false; },
    ad() {},
    bell(P) { P.snack('Keine neuen Mitteilungen'); },
    profile(P) { P.sheet({ title: 'Profil', html: '<p class="empty">Kundennummer 000-000 (Beispiel)</p>' }); },
    help(P) { P.dialog({ title: 'Hilfe', text: 'Den Zählerstand findest du auf dem Zähler im Keller oder Hausflur.', buttons: [{ label: 'OK' }] }); },
    photo(P) { P.snack('Kamera ist im Übungshandy nicht verfügbar'); },
    save(P) {
      const v = String(P.w.meter || '').trim();
      if (!/^\d{3,7}$/.test(v)) {
        P.snack('Bitte gib den Zählerstand als Zahl ein.');
        return;
      }
      P.w.flags.meterSaved = true;
      P.dialog({ title: 'Übermittelt', text: `Dein Zählerstand ${v} kWh wurde gespeichert.`, buttons: [{ label: 'OK', t: 'energie:ok' }] });
      P.emit('submit', 'energie:meter', v);
    },
  },
};

export const APPS = { home, weather, settings, energie, ...COMM, ...MEDIA, ...MORE };
bindRegistry(APPS);

/** Vor dem Start: Apps aus dem App-Laden, die schon installiert sind, anmelden. */
export function prepareWorld(P) {
  for (const a of P.w.storeApps || []) if (a.installed && !APPS[a.app || a.id]) storeApp(a);
}
