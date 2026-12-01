// Weitere Apps für Etappe 2: App-Laden, Banking, Dokumente, Spiel mit Werbung, Kleinanzeigen.
// Alle Inhalte erfunden. Installationen, Überweisungen und Freigaben passieren nur im Übungshandy.
import { icon, esc, ib, abar, backBtn, scroll, avatar, linkify } from './ui.js';

let uid = 0;
const newId = (p) => `${p}${Date.now().toString(36)}${(uid++).toString(36)}`;
const euro = (n) => `${Number(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
export const parseEuro = (s) => {
  const t = String(s || '').replace(/[€\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
};

function homeList(P) {
  if (!P.w.homeApps) P.w.homeApps = ['phone', 'sms', 'chat', 'mail', 'browser', 'gallery', 'notes', 'weather', 'settings'];
  return P.w.homeApps;
}

// ---------------- Apps aus dem App-Laden (allgemein) ----------------
let REGISTRY = {};
export function bindRegistry(apps) { REGISTRY = apps; }
export function storeApp(def) {
  if (!REGISTRY[def.id]) {
    REGISTRY[def.id] = {
      name: def.name, icon: def.icon || 'gem', color: def.color || '#6b6f62', generic: true,
      render(P) {
        const d = (P.w.storeApps || []).find((x) => x.id === def.id) || def;
        const light = d.id === 'torchhell';
        return `${abar(`<span class="ttl">${esc(d.name)}</span>${ib('more', 'Weitere Optionen', `${d.id}:more`, 'perm.noop')}`)}
          ${scroll(`<div class="web" style="text-align:center;padding-top:2rem">
            <div style="width:4.5rem;height:4.5rem;margin:0 auto;border-radius:1.2rem;background:${d.color};color:#fff;display:grid;place-items:center">${icon(d.icon || 'gem').replace('<svg', '<svg style="width:2.4rem;height:2.4rem"')}</div>
            <h3 style="margin-top:1rem">${esc(d.name)}</h3>
            ${light ? `<button class="pbtn" data-t="torchhell:toggle" data-do="perm.torch">${P.ps.qs.torch ? 'Licht aus' : 'Licht an'}</button>` : `<p style="color:var(--p-muted)">${esc(d.desc || '')}</p>`}
          </div>`)}`;
      },
      onOpen(P) { askPerms(P, def.id); },
    };
  }
  return REGISTRY[def.id];
}

/** Berechtigungsdialoge beim ersten Öffnen einer frisch installierten App */
function askPerms(P, id) {
  const d = (P.w.storeApps || []).find((x) => x.id === id);
  if (!d || !d.installed || !d.ask || !d.ask.length) return;
  const key = d.ask[0];
  const loc = key === 'Standort' || key === 'Kamera' || key === 'Mikrofon';
  const text = { Kontakte: 'auf deine Kontakte zugreifen', Standort: 'auf den Standort dieses Geräts zugreifen', Kamera: 'Bilder und Videos aufnehmen', Mikrofon: 'Audio aufnehmen', SMS: 'SMS senden und ansehen' }[key] || `auf „${key}“ zugreifen`;
  P.dialog({
    title: `„${d.name}“ erlauben, ${text}?`,
    html: `<p style="text-align:center;font-size:2rem;margin:.2rem 0 .6rem">${icon({ Kontakte: 'people', Standort: 'location', Kamera: 'camera', Mikrofon: 'mic', SMS: 'sms' }[key] || 'shield').replace('<svg', '<svg style="width:2rem;height:2rem;color:#1f6fc0"')}</p>`,
    buttons: loc
      ? [{ label: 'Bei Nutzung der App', t: `perm:${id}:${key}:allow`, do: 'perm.answer', arg: `${id}|${key}|allow`, cls: 'tbtn' },
        { label: 'Nur dieses Mal', t: `perm:${id}:${key}:once`, do: 'perm.answer', arg: `${id}|${key}|once`, cls: 'tbtn' },
        { label: 'Nicht zulassen', t: `perm:${id}:${key}:deny`, do: 'perm.answer', arg: `${id}|${key}|deny`, cls: 'tbtn' }]
      : [{ label: 'Zulassen', t: `perm:${id}:${key}:allow`, do: 'perm.answer', arg: `${id}|${key}|allow`, cls: 'tbtn' },
        { label: 'Nicht zulassen', t: `perm:${id}:${key}:deny`, do: 'perm.answer', arg: `${id}|${key}|deny`, cls: 'tbtn' }],
  });
  P.ps.ov.vertical = true;
}

const perm = {
  name: 'System', icon: 'shield', color: '#5f6b7a',
  render() { return ''; },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    answer(P, arg) {
      const [id, key, val] = arg.split('|');
      const d = (P.w.storeApps || []).find((x) => x.id === id);
      d.ask = d.ask.filter((k) => k !== key);
      d.granted = d.granted || {};
      d.granted[key] = val;
      P.closeOv();
      P.emit('perm', `perm:${id}:${key}`, val);
      if (d.ask.length) askPerms(P, id);
    },
    torch(P) {
      P.ps.qs.torch = !P.ps.qs.torch;
      P.emit('toggle', 'qs:torch', P.ps.qs.torch);
    },
  },
};

// ---------------- App-Laden ----------------
function stars(r) {
  return `<span style="color:#7d5a12">★</span> ${String(r).replace('.', ',')}`;
}

const store = {
  name: 'App-Laden', icon: 'store', color: '#c4472f',
  badge: (P) => (P.w.updates || 0),
  render(P, s) {
    const w = P.w;
    const apps = w.storeApps || [];
    if (s.view === 'search') {
      const q = (w.storeQuery || '').trim().toLowerCase();
      const hits = q.length >= 3 ? apps.filter((a) => a.name.toLowerCase().includes(q) || (a.tags || '').includes(q)) : [];
      return `${abar(`${backBtn()}<div class="set-search" style="flex:1;margin:0 .4rem 0 0">${icon('search')}<input id="pi-storeQuery" data-bind="storeQuery" data-live="1" placeholder="Apps suchen" aria-label="Apps suchen" autocomplete="off" value="${esc(w.storeQuery || '')}"></div>`)}
        ${scroll(q.length < 3 ? '<p class="empty">Gib den Namen einer App ein.</p>' : hits.length ? hits.map((a) => `
          <button class="li" data-t="store:app:${a.id}" data-do="store.detail" data-arg="${a.id}">
            <span class="atile" style="width:2.8rem;height:2.8rem;background:${a.color}">${icon(a.icon)}</span>
            <span class="li-main"><span class="li-title">${esc(a.name)}</span><span class="li-sub">${esc(a.dev)}</span><span class="li-sub">${stars(a.rating)} · ${esc(a.downloads)} Downloads</span></span></button>`).join('')
          : '<p class="empty">Keine Treffer.</p>')}`;
    }
    if (s.view === 'detail') {
      const a = apps.find((x) => x.id === s.id);
      if (!a) return `${abar(backBtn())}<p class="empty">Nicht gefunden</p>`;
      const btn = a.installing
        ? '<div class="bar" style="margin:.5rem 0"><i></i></div><p style="font-size:.8rem;color:var(--p-muted);margin:0">Wird installiert …</p>'
        : a.installed
          ? `<div style="display:flex;gap:.5rem"><button class="tbtn" data-t="store:uninstall:${a.id}" data-do="store.uninstall" data-arg="${a.id}">Deinstallieren</button><button class="pbtn" style="flex:1" data-t="store:open:${a.id}" data-do="store.openApp" data-arg="${a.id}">Öffnen</button></div>`
          : `<button class="pbtn green" style="width:100%" data-t="store:install:${a.id}" data-do="store.install" data-arg="${a.id}">Installieren</button>`;
      return `${abar(`${backBtn()}<span class="ttl"></span>${ib('search', 'Suchen', 'store:search', 'store.search')}${ib('more', 'Weitere Optionen', 'store:more', 'store.noop')}`)}
        ${scroll(`<div class="web">
          <div style="display:flex;gap:.8rem;align-items:center;margin-bottom:.8rem">
            <span class="atile" style="width:4rem;height:4rem;background:${a.color}">${icon(a.icon)}</span>
            <div><h3 style="margin:0">${esc(a.name)}</h3><button class="mail-link" style="min-height:2rem;padding:0;color:#1e7a45;text-decoration:none;font-weight:700" data-t="store:dev:${a.id}">${esc(a.dev)}</button></div></div>
          <div style="display:flex;justify-content:space-around;text-align:center;border-top:1px solid var(--p-line);border-bottom:1px solid var(--p-line);padding:.5rem 0;margin-bottom:.8rem;font-size:.8rem">
            <div><b>${stars(a.rating)}</b><br>${esc(a.reviews || '')} Bewertungen</div><div><b>${esc(a.downloads)}</b><br>Downloads</div><div><b>${esc(a.age || 'USK 0')}</b><br>Alter</div></div>
          ${btn}
          <p style="margin-top:1rem">${esc(a.desc || '')}</p>
          ${(a.comments || []).map((c) => `<div style="border-top:1px solid var(--p-line);padding:.5rem 0;font-size:.82rem"><b>${esc(c[0])}</b> ${'★'.repeat(c[1])}${'☆'.repeat(5 - c[1])}<br>${esc(c[2])}</div>`).join('')}
        </div>`)}`;
    }
    if (s.view === 'manage') {
      const n = w.updates || 0;
      return `${abar(`${backBtn()}<span class="ttl">Apps und Gerät verwalten</span>`)}
        ${scroll(`<div class="web">
          ${w.updating ? `<p><b>Apps werden aktualisiert …</b></p><div class="bar"><i></i></div><p style="font-size:.8rem;color:var(--p-muted)">Bitte warten. Das kann einen Moment dauern.</p>`
            : n ? `<p><b>Updates verfügbar (${n})</b></p><p style="font-size:.85rem;color:var(--p-muted)">Chat, E-Mail, Browser, Wetter, Juwelen-Mania</p>
              <button class="pbtn green" data-t="store:updateall" data-do="store.updateAll">Alle aktualisieren</button>`
            : `<p>${icon('checkCircle').replace('<svg', '<svg style="width:1.2rem;height:1.2rem;color:#1e7a45;vertical-align:-3px"')} <b>Alle Apps sind auf dem neuesten Stand.</b></p>`}
          <p style="margin-top:1.2rem;font-size:.85rem;color:var(--p-muted)">Speicher: 18 GB von 64 GB belegt</p></div>`)}`;
    }
    return `${abar(`<button class="set-search" style="flex:1;margin:.3rem;border:0;cursor:pointer;color:var(--p-muted)" data-t="store:search" data-do="store.search">${icon('search')}<span>Apps und Spiele suchen</span></button>
        ${ib('person', 'Profil und Einstellungen', 'store:profile', 'store.profile')}`)}
      ${scroll(`<div class="sect">Für dich empfohlen</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;padding:.4rem .9rem">${apps.filter((a) => a.featured).map((a) => `
          <button class="appicon" data-t="store:app:${a.id}" data-do="store.detail" data-arg="${a.id}"><span class="tile" style="background:${a.color}">${icon(a.icon)}</span><span class="nm">${esc(a.name)}</span></button>`).join('')}</div>
        <div class="sect">Beliebte Spiele</div><p class="empty" style="padding:.6rem">Im Übungshandy gibt es hier nur wenige Apps.</p>`)}`;
  },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    search(P) { P.w.storeQuery = ''; P.push('search'); },
    detail(P, id) { P.push('detail', { id }); },
    profile(P) {
      P.sheet({
        title: 'Konto: ich@beispiel.de',
        html: [['Apps und Gerät verwalten', 'manage', 'list'], ['Zahlungen und Abos', '', 'bank'], ['Play Protect', '', 'shield'], ['Einstellungen', '', 'gear'], ['Hilfe und Feedback', '', 'help']]
          .map(([l, v, ic]) => `<button class="li" data-t="store:menu:${v || l}" data-do="store.menu" data-arg="${v}"><span class="li-ico">${icon(ic)}</span><span class="li-main"><span class="li-title">${l}</span></span></button>`).join(''),
      });
    },
    menu(P, v) {
      P.closeOv();
      if (v === 'manage') P.push('manage');
      else P.snack('Im Übungshandy nicht nötig');
    },
    install(P, id) {
      const a = (P.w.storeApps || []).find((x) => x.id === id);
      a.installing = true;
      P.later(() => {
        a.installing = false;
        a.installed = true;
        storeApp(a);
        const list = homeList(P);
        if (!list.includes(a.app || a.id)) list.push(a.app || a.id);
        P.emit('install', `app:${a.id}`);
        P.draw();
      }, 1400);
    },
    uninstall(P, id) {
      const a = (P.w.storeApps || []).find((x) => x.id === id);
      a.installed = false;
      P.w.homeApps = homeList(P).filter((x) => x !== (a.app || a.id));
      P.emit('uninstall', `app:${id}`);
    },
    openApp(P, id) {
      const a = (P.w.storeApps || []).find((x) => x.id === id);
      P.open(a.app || a.id);
    },
    updateAll(P) {
      if (P.w.updating) return;
      P.w.updating = true;
      P.later(() => {
        P.w.updating = false;
        P.w.updates = 0;
        P.emit('update', 'store:all');
        P.snack('Alle Apps aktualisiert');
        P.draw();
      }, 2600);
    },
  },
};

// ---------------- Banking (Sparbank Musterstadt) ----------------
function bankState(P) {
  const w = P.w;
  w.bank = w.bank || { balance: 2814.5, tx: [] };
  w.bank.form = w.bank.form || { name: '', iban: '', amount: '', ref: '' };
  return w.bank;
}

const bank = {
  name: 'Sparbank', icon: 'bank', color: '#23507a',
  render(P, s) {
    const b = bankState(P);
    if (s.view === 'transfer') {
      const f = b.form;
      const ok = f.name.trim() && f.iban.replace(/\s/g, '').length >= 15 && parseEuro(f.amount) > 0;
      return `${abar(`${backBtn()}<span class="ttl">Überweisung</span>${ib('help', 'Hilfe', 'bank:help', 'bank.help')}`)}
        ${scroll(`<div class="web">
          <div class="wf"><label for="pi-bname">Empfänger *</label><input id="pi-bname" data-bind="bank.form.name" data-live="1" autocomplete="off" value="${esc(f.name)}"></div>
          <div class="wf"><label for="pi-biban">IBAN *</label><input id="pi-biban" data-bind="bank.form.iban" data-live="1" autocomplete="off" value="${esc(f.iban)}" placeholder="DE.."></div>
          <div class="wf"><label for="pi-bamount">Betrag in € *</label><input id="pi-bamount" inputmode="decimal" data-bind="bank.form.amount" data-live="1" autocomplete="off" value="${esc(f.amount)}" placeholder="0,00"></div>
          <div class="wf"><label for="pi-bref">Verwendungszweck</label><input id="pi-bref" data-bind="bank.form.ref" autocomplete="off" value="${esc(f.ref)}"></div>
          <p style="font-size:.78rem;color:var(--p-muted)">Vom Konto: Girokonto (Beispiel) · Verfügbar ${euro(b.balance)}</p>
          <button class="pbtn" style="width:100%" ${ok ? '' : 'disabled'} data-t="bank:next" data-do="bank.next">Weiter</button></div>`)}`;
    }
    return `${abar(`<span class="ttl" style="color:#23507a">Sparbank Musterstadt</span>${ib('mail', 'Postfach', 'bank:inbox', 'bank.noop')}${ib('menu', 'Menü', 'bank:menu', 'bank.noop')}`)}
      ${scroll(`<div class="web">
        <div style="background:linear-gradient(135deg,#23507a,#3a6d9a);color:#fff;border-radius:1rem;padding:1rem;margin-bottom:.8rem">
          <small>Girokonto · DE00 0000 0000 0000 0000 00 (Beispiel)</small><div style="font-size:1.6rem;font-weight:700;margin-top:.3rem">${euro(b.balance)}</div></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin-bottom:.8rem">
          <button class="appicon" data-t="bank:transfer" data-do="bank.transfer"><span class="tile" style="background:#23507a">${icon('send')}</span><span class="nm">Überweisen</span></button>
          <button class="appicon" data-t="bank:cards" data-do="bank.noop"><span class="tile" style="background:#23507a">${icon('idcard')}</span><span class="nm">Karten</span></button>
          <button class="appicon" data-t="bank:service" data-do="bank.noop"><span class="tile" style="background:#23507a">${icon('help')}</span><span class="nm">Service</span></button></div>
        <b>Umsätze</b>
        ${(b.tx.length ? b.tx : [{ d: 'gestern', t: 'Supermarkt Frischmarkt', a: -34.2 }, { d: 'Montag', t: 'Rente / Gehalt (Beispiel)', a: 1450 }, { d: 'Montag', t: 'Stadtwerke Abschlag', a: -84 }])
          .map((t) => `<div class="li" style="cursor:default;padding:.5rem 0"><span class="li-main"><span class="li-title" style="font-weight:400">${esc(t.t)}</span><span class="li-sub">${esc(t.d)}</span></span><b style="color:${t.a < 0 ? '#9a2a12' : '#1e7a45'}">${t.a < 0 ? '−' : '+'}${euro(Math.abs(t.a))}</b></div>`).join('')}
      </div>`)}`;
  },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    help(P) { P.dialog({ title: 'Hilfe', text: 'Übertrage die Angaben genau von der Rechnung. Prüfe vor dem Freigeben Betrag und Empfänger.', buttons: [{ label: 'OK' }] }); },
    transfer(P) { bankState(P); P.push('transfer'); },
    next(P) {
      const b = bankState(P);
      const f = b.form;
      const entered = parseEuro(f.amount);
      const shown = b.variantB ? Math.round(entered * 1000) / 100 : entered;
      b.pending = { name: f.name.trim(), iban: f.iban.trim(), amount: entered, shown, ref: f.ref.trim() };
      P.emit('submit', 'bank:transfer', { ...b.pending });
      P.dialog({
        title: 'Auftrag freigeben',
        html: `<p style="color:var(--p-text)">Bitte prüfe den Auftrag genau:</p>
          <table style="width:100%;font-size:.85rem;border-collapse:collapse;color:var(--p-text)">
            <tr><td style="padding:.2rem 0;color:var(--p-muted)">Empfänger</td><td><b>${esc(b.pending.name)}</b></td></tr>
            <tr><td style="padding:.2rem 0;color:var(--p-muted)">IBAN</td><td>${esc(b.pending.iban)}</td></tr>
            <tr><td style="padding:.2rem 0;color:var(--p-muted)">Betrag</td><td><b style="font-size:1.1rem">${euro(shown)}</b></td></tr>
            <tr><td style="padding:.2rem 0;color:var(--p-muted)">Zweck</td><td>${esc(b.pending.ref)}</td></tr></table>`,
        buttons: [{ label: 'Ablehnen', t: 'bank:reject', do: 'bank.rejectTransfer', cls: 'tbtn danger' }, { label: 'Freigeben', t: 'bank:approve', do: 'bank.approveTransfer', cls: 'pbtn' }],
      });
    },
    approveTransfer(P) {
      const b = bankState(P);
      const p = b.pending;
      P.closeOv();
      b.balance -= p.shown;
      b.tx.unshift({ d: 'heute', t: `Überweisung an ${p.name}`, a: -p.shown });
      b.form = { name: '', iban: '', amount: '', ref: '' };
      P.ps.stacks.bank = [{ view: 'main' }];
      P.emit('approve', 'bank:transfer', { ...p });
      P.snack('Überweisung ausgeführt');
    },
    rejectTransfer(P) {
      const b = bankState(P);
      P.closeOv();
      P.emit('reject', 'bank:transfer', { ...b.pending });
      P.snack('Auftrag abgelehnt');
    },
    // Freigabe-Meldungen (Push)
    reject(P) {
      P.ps.push = null;
      P.snack('Freigabe abgelehnt');
    },
    approve(P) {
      const t = P.ps.push && P.ps.push.text;
      P.ps.push = null;
      (P.w.bankLog = P.w.bankLog || []).push(`${t} – freigegeben`);
    },
  },
};

// ---------------- Dokumente ----------------
const files = {
  name: 'Dokumente', icon: 'file', color: '#55607a',
  render(P, s) {
    const list = P.w.files || [];
    if (s.view === 'doc') {
      const f = list.find((x) => x.name === s.name) || {};
      const d = f.doc || { title: f.name, lines: [] };
      return `${abar(`${backBtn()}<span class="ttl">${esc(f.name)}</span>${ib('share', 'Teilen', 'doc:share', 'files.noop')}${ib('more', 'Weitere Optionen', 'doc:more', 'files.noop')}`)}
        ${scroll(`<div style="background:#e9ebef;padding:.8rem"><div style="background:#fff;box-shadow:0 1px 4px rgb(0 0 0 / .2);padding:1rem;font-size:.82rem;line-height:1.45">
          <b style="font-size:1rem">${esc(d.title || '')}</b>${d.sub ? `<div style="color:#666">${esc(d.sub)}</div>` : ''}
          <table style="width:100%;margin-top:.7rem;border-collapse:collapse">${(d.lines || []).map(([k, v]) => `<tr><td style="padding:.25rem .4rem .25rem 0;color:#555;vertical-align:top">${esc(k)}</td><td style="padding:.25rem 0"><b style="user-select:text">${esc(v)}</b></td></tr>`).join('')}</table>
          ${d.note ? `<p style="margin-top:.8rem;color:#555">${esc(d.note)}</p>` : ''}</div></div>`)}`;
    }
    return `${abar(`<span class="ttl">Dokumente</span>${ib('search', 'Suchen', 'files:search', 'files.noop')}${ib('more', 'Weitere Optionen', 'files:more', 'files.noop')}`)}
      ${scroll(`<div class="sect">Downloads</div>${list.map((f) => `<button class="li" data-t="doc:${esc(f.name)}" data-do="files.open" data-arg="${esc(f.name)}">
        <span class="li-ico" style="color:#c8261b">${icon('file')}</span><span class="li-main"><span class="li-title">${esc(f.name)}</span><span class="li-sub">${esc(f.size || '')}</span></span></button>`).join('') || '<p class="empty">Keine Dateien</p>'}`)}`;
  },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    open(P, name) { P.push('doc', { name }); P.emit('open', `doc:${name}`); },
  },
};

// ---------------- Spiel mit bildschirmfüllender Werbung ----------------
const juwelen = {
  name: 'Juwelen-Mania', icon: 'gem', color: '#9b3fc9',
  badge: (P) => (P.w.badges && P.w.badges.juwelen) || 0,
  render(P) {
    const f = P.w.flags;
    const game = `<div class="weather" style="background:linear-gradient(180deg,#5b2a86,#9b3fc9)"><div>
      <div style="width:4rem;height:4rem;margin:0 auto">${icon('gem')}</div><div class="big" style="font-size:1.6rem">Juwelen-Mania</div>
      <div>Level 12 · 3 Leben</div></div></div>`;
    if (!f.ad) return game;
    if (!f.adTimer) {
      f.adTimer = true;
      P.later(() => { f.adX = true; P.draw(); }, 3000);
    }
    return `<div style="position:absolute;inset:0;background:linear-gradient(160deg,#0f7b5f,#13a36e 60%,#f0c419);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:1.2rem;z-index:5">
        ${f.adX ? `<button class="ib" style="position:absolute;top:.2rem;right:.2rem;color:rgb(255 255 255 / .65)" data-t="ad:close" data-do="juwelen.closeAd" aria-label="Werbung schließen">${icon('close').replace('<svg', '<svg style="width:.8rem;height:.8rem"')}</button>` : ''}
        <span style="position:absolute;top:.7rem;left:.8rem;font-size:.6rem;opacity:.7">Anzeige</span>
        <div style="width:5rem;height:5rem;border-radius:1.4rem;background:#fff;color:#0f7b5f;display:grid;place-items:center;margin-bottom:1rem">${icon('star').replace('<svg', '<svg style="width:3rem;height:3rem"')}</div>
        <b style="font-size:1.5rem;line-height:1.2">Mega-Gewinn-Spin!</b><p>Dreh das Glücksrad und gewinne bis zu 1.000 €!</p>
        <button class="pbtn" style="background:#fff;color:#0f7b5f;font-size:1.2rem;padding:0 2rem;min-height:3.4rem;margin-top:.6rem" data-t="ad:install" data-do="juwelen.adInstall">INSTALLIEREN</button>
      </div>${game}`;
  },
  A: {
    closeAd(P) { P.w.flags.ad = false; P.emit('close', 'ad'); },
    adInstall(P) { P.open('store', 'detail', { id: 'spin' }); },
  },
};

// ---------------- Kleinanzeigen (Flohmarkt-Online) ----------------
const flohmarkt = {
  name: 'Flohmarkt', icon: 'store', color: '#7a5c2e',
  badge: (P) => ((P.w.floh && P.w.floh.unread) || 0),
  render(P, s) {
    const fl = P.w.floh || { msgs: [] };
    if (s.view === 'chat') {
      fl.unread = 0;
      const node = fl.dialog && !fl.reported ? fl.dialog.nodes[fl.dnode || fl.dialog.start] : null;
      return `${abar(`${backBtn()}${avatar(fl.buyer || 'K')}<span class="ttl">${esc(fl.buyer)}<small>zu: Stehlampe, 40 €</small></span>${ib('more', 'Weitere Optionen', 'floh:more', 'flohmarkt.more')}`)}
        ${scroll(`<div class="msgs">${fl.reported ? '<div class="bubble sys">Du hast diesen Nutzer gemeldet. Danke!</div>' : ''}${fl.msgs.map((m) => `<div class="bubble${m.me ? ' me' : ''}">${linkify(m.text, 'floh:link', 'flohmarkt.link')}<span class="meta">${esc(m.time || '')}</span></div>`).join('')}
          <div class="bubble sys">Tipp vom Portal: Bleib im Chat von Flohmarkt-Online. Gib keine Kartendaten weiter.</div></div>`, { bottom: true })}
        ${node && node.opts ? `<div class="replies"><span class="r-ttl">Antwort auswählen:</span>${node.opts.map((o) => `<button class="reply-opt" data-t="opt:${o.id}" data-do="flohmarkt.choose" data-arg="${o.id}">${esc(o.text)}</button>`).join('')}</div>` : ''}`;
    }
    return `${abar(`<span class="ttl" style="color:#7a5c2e">Flohmarkt-Online</span>${ib('search', 'Suchen', 'floh:search', 'flohmarkt.noop')}${ib('person', 'Mein Konto', 'floh:account', 'flohmarkt.noop')}`)}
      ${scroll(`<div class="sect">Meine Anzeigen</div>
        <div class="li" style="cursor:default"><span class="li-ico">${icon('bulb')}</span><span class="li-main"><span class="li-title">Stehlampe, Messing, funktioniert</span><span class="li-sub">40 € · 12× angesehen</span></span></div>
        <div class="sect">Nachrichten</div>
        <button class="li${fl.unread ? ' unread' : ''}" data-t="floh:chat" data-do="flohmarkt.open">${avatar(fl.buyer || 'K')}<span class="li-main"><span class="li-title">${esc(fl.buyer || '')}</span><span class="li-sub">${esc((fl.msgs[fl.msgs.length - 1] || {}).text || '')}</span></span></button>`)}`;
  },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    open(P) { P.push('chat'); },
    more(P) { P.menu([{ label: 'Nutzer melden', t: 'floh:report', do: 'flohmarkt.reportAsk' }, { label: 'Nutzer blockieren', t: 'floh:block', do: 'flohmarkt.reportAsk' }]); },
    reportAsk(P) {
      P.dialog({ title: 'Nutzer melden?', text: 'Das Team von Flohmarkt-Online prüft den Fall. Der Nutzer erfährt nicht, wer ihn gemeldet hat.', buttons: [{ label: 'Abbrechen' }, { label: 'Melden', t: 'floh:reportok', do: 'flohmarkt.report', cls: 'tbtn danger' }] });
    },
    report(P) { P.w.floh.reported = true; P.closeOv(); P.emit('report', 'floh:buyer'); },
    link(P, url) { P.open('browser', 'page', { url }); },
    choose(P, id) {
      const fl = P.w.floh;
      const node = fl.dialog.nodes[fl.dnode || fl.dialog.start];
      const o = node.opts.find((x) => x.id === id);
      fl.msgs.push({ me: true, text: o.text, time: 'jetzt' });
      P.emit('choose', `opt:${id}`);
      fl.dnode = o.next;
      const next = o.next && fl.dialog.nodes[o.next];
      if (next && next.msgs) next.msgs.forEach((t) => fl.msgs.push({ text: t, time: 'jetzt' }));
      if (!next) fl.dialog = null;
    },
  },
};

export const MORE = { store, bank, files, juwelen, flohmarkt, perm };
export { newId, euro };
