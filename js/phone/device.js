// Das Übungshandy: Rahmen, Systemleisten, Gesten, Überlagerungen.
// Apps liegen in apps.js. Jede Bedienung wird als Ereignis an den Spieler gemeldet.

import { icon } from '../icons.js';
import { esc } from '../dom.js';
import { APPS, appTile, prepareWorld } from './apps.js';
import { resetSecrets, PAGE_ACTIONS } from './pages.js';

const LONG_MS = 500;
const SWIPE_PX = 36;

function clone(o) {
  return o === undefined ? undefined : JSON.parse(JSON.stringify(o));
}

function clock() {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function createPhone(host, sc, hooks = {}) {
  const P = {
    sc,
    level: sc.level || 2,
    timers: new Set(),
    destroyed: false,
  };

  // ---------- Zustand ----------
  function initState() {
    const start = sc.start || {};
    const ps = {
      cur: 'home',
      stacks: {},
      recents: [],
      recentsOpen: false,
      shade: 0,
      ov: null,
      snack: null,
      push: null,
      lp: false,
      flash: false,
      qs: { wifi: true, data: true, bt: false, torch: false, airplane: false, dnd: false, loc: true, rotate: false, ...(start.qs || {}) },
      w: clone(sc.world || {}),
      flags: {},
      log: [],
    };
    ps.w.flags = ps.w.flags || {};
    for (const a of start.recents || []) {
      ps.recents.push(a);
      ps.stacks[a] = [{ view: 'main' }];
    }
    if (start.app && start.app !== 'home') {
      ps.cur = start.app;
      ps.stacks[start.app] = clone(start.stack) || [{ view: 'main' }];
      ps.recents = [start.app, ...ps.recents.filter((a) => a !== start.app)];
    }
    if (start.push) ps.push = clone(start.push);
    return ps;
  }
  resetSecrets();
  P.ps = initState();
  Object.defineProperty(P, 'w', { get: () => P.ps.w });
  Object.defineProperty(P, 'scr', {
    get: () => {
      const st = P.ps.stacks[P.ps.cur];
      return st ? st[st.length - 1] : { view: 'main' };
    },
  });
  prepareWorld(P);

  // ---------- Ereignisse ----------
  P.emit = (type, target, value) => {
    const ev = { type, target, value };
    P.ps.log.push(ev);
    if (hooks.onEvent) hooks.onEvent(ev);
  };
  P.later = (fn, ms) => {
    const id = setTimeout(() => {
      P.timers.delete(id);
      if (!P.destroyed) fn();
    }, ms);
    P.timers.add(id);
    return id;
  };

  // ---------- Navigation ----------
  P.open = (app, view, params = {}) => {
    const ps = P.ps;
    ps.recentsOpen = false;
    ps.shade = 0;
    ps.ov = null;
    ps.cur = app;
    if (!ps.stacks[app]) ps.stacks[app] = [{ view: 'main' }];
    if (view) ps.stacks[app].push({ view, ...params });
    ps.recents = [app, ...ps.recents.filter((a) => a !== app)];
    if (APPS[app] && APPS[app].onOpen) APPS[app].onOpen(P);
    P.emit('open', `app:${app}`);
  };
  P.push = (view, params = {}) => {
    P.ps.ov = null;
    P.ps.stacks[P.ps.cur].push({ view, ...params });
  };
  P.replace = (view, params = {}) => {
    const st = P.ps.stacks[P.ps.cur];
    st[st.length - 1] = { view, ...params };
  };
  P.pop = () => {
    const ps = P.ps;
    const st = ps.stacks[ps.cur];
    if (st && st.length > 1) st.pop();
    else ps.cur = 'home';
  };
  P.home = () => {
    const ps = P.ps;
    ps.ov = null;
    ps.shade = 0;
    ps.recentsOpen = false;
    ps.cur = 'home';
    P.emit('home', 'system');
  };
  P.back = () => {
    const ps = P.ps;
    if (ps.ov) { ps.ov = null; return; }
    if (ps.shade) { ps.shade = 0; return; }
    if (ps.recentsOpen) { ps.recentsOpen = false; return; }
    if (ps.cur === 'home') return;
    const app = APPS[ps.cur];
    if (app && app.onBack && app.onBack(P)) return;
    P.pop();
    P.emit('back', 'system');
  };
  P.kill = (app) => {
    const ps = P.ps;
    ps.recents = ps.recents.filter((a) => a !== app);
    delete ps.stacks[app];
    if (APPS[app] && APPS[app].onKill) APPS[app].onKill(P);
    P.emit('close', `recent:${app}`);
  };

  // ---------- Überlagerungen ----------
  P.menu = (items) => { P.ps.ov = { type: 'menu', items }; };
  P.dialog = (d) => { P.ps.ov = { type: 'dialog', ...d }; };
  P.sheet = (d) => { P.ps.ov = { type: 'sheet', ...d }; };
  P.closeOv = () => { P.ps.ov = null; };
  P.snack = (text, act, ms = 5000) => {
    const id = Math.random();
    P.ps.snack = { text, act, id };
    P.later(() => {
      if (P.ps.snack && P.ps.snack.id === id) {
        P.ps.snack = null;
        draw();
      }
    }, ms);
  };
  P.flashScreen = () => {
    P.ps.flash = true;
    P.later(() => { P.ps.flash = false; draw(); }, 550);
  };

  // ---------- Systemaktionen ----------
  const SYS = {
    back: () => P.back(),
    home: () => P.home(),
    recents: () => {
      const ps = P.ps;
      ps.shade = 0;
      ps.ov = null;
      ps.recentsOpen = !ps.recentsOpen;
      if (ps.recentsOpen) P.emit('recents', 'system');
    },
    openShade: () => {
      const ps = P.ps;
      ps.shade = Math.min(2, ps.shade + 1);
      ps.ov = null;
      P.emit('swipe', `shade:${ps.shade}`);
    },
    closeShade: () => { P.ps.shade = 0; },
    qs: (arg) => {
      const qs = P.ps.qs;
      qs[arg] = !qs[arg];
      if (arg === 'airplane' && qs.airplane) { qs.wifi = false; qs.data = false; }
      if (arg === 'airplane' && !qs.airplane) { qs.data = true; qs.wifi = true; }
      P.emit('toggle', `qs:${arg}`, qs[arg]);
    },
    notif: (arg) => {
      const n = (P.w.notifs || [])[Number(arg)];
      P.ps.shade = 0;
      if (n && n.open) {
        P.open(n.open.app);
        if (n.open.view) P.push(n.open.view, n.open.params || {});
      }
    },
    recentOpen: (arg) => P.open(arg),
    recentKill: (arg) => P.kill(arg),
    recentKillAll: () => { for (const a of [...P.ps.recents]) P.kill(a); },
    openApp: (arg) => P.open(arg),
    closeOv: () => P.closeOv(),
    closeSnack: () => { P.ps.snack = null; },
    pushClose: () => { P.ps.push = null; },
  };

  let sideLog = [];
  P.side = (key) => {
    const now = Date.now();
    sideLog = sideLog.filter((s) => now - s.t < 1000);
    sideLog.push({ key, t: now });
    P.emit('side', `side:${key}`);
    const keys = sideLog.map((s) => s.key);
    if (keys.includes('power') && keys.includes('voldown')) {
      sideLog = [];
      takeScreenshot();
      return;
    }
    if (key === 'volup' || key === 'voldown') flashNote(key === 'volup' ? 'Lauter' : 'Leiser');
  };
  function takeScreenshot() {
    P.flashScreen();
    const g = (P.w.gallery = P.w.gallery || []);
    g.unshift({ id: `shot${g.length}`, title: 'Bildschirmfoto', scene: 'shot', shot: true });
    P.snack('Screenshot gespeichert', null, 2500);
    P.emit('screenshot', 'system');
  }
  let noteTimer;
  function flashNote(text) {
    P.ps.sideNote = text;
    clearTimeout(noteTimer);
    noteTimer = P.later(() => { P.ps.sideNote = null; draw(); }, 900);
  }

  // ---------- Darstellung ----------
  host.innerHTML = `
    <div class="phone-wrap">
      <div class="phone-label" aria-hidden="true">Übungshandy</div>
      <div class="phone-bumps" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="phone" role="region" aria-label="Übungshandy (Simulation, keine echten Daten)">
        <div class="screen"></div>
      </div>
      <div class="phone-over"></div>
    </div>
    <div class="alts" role="group" aria-label="Ersatz-Bedienung, falls eine Geste nicht klappt"></div>`;
  const screenEl = host.querySelector('.screen');
  const altsEl = host.querySelector('.alts');
  P.overEl = host.querySelector('.phone-over');

  function statusBar(dark) {
    const ps = P.ps;
    const qs = ps.qs;
    const notifs = (P.w.notifs || []).slice(0, 3)
      .map((n) => (APPS[n.app] ? `<span style="color:${dark ? '#fff' : APPS[n.app].color}">${icon(APPS[n.app].icon)}</span>` : '')).join('');
    return `<div class="sb${dark ? ' dark' : ''}" data-t="shade:open" data-do="sys.openShade" data-swipe="shade" aria-label="Statusleiste. Nach unten wischen öffnet die Leiste.">
      <div class="sb-left"><span>${clock()}</span>${notifs}</div>
      <div class="sb-right">
        ${qs.dnd ? icon('moon') : ''}
        ${qs.bt ? icon('bluetooth') : ''}
        ${qs.airplane ? icon('airplane') : `${qs.wifi ? icon('wifi') : ''}${icon('signal')}`}
        <span class="bat">${icon('battery')}<span>76 %</span></span>
      </div>
      <span class="sb-handle"></span>
    </div>`;
  }

  function navBar(dark) {
    return `<div class="nb${dark ? ' dark' : ''}" data-swipe="nav">
      <button class="ib" data-t="nav:back" data-do="sys.back" aria-label="Zurück">${icon('navBack')}</button>
      <button class="ib" data-t="nav:home" data-do="sys.home" aria-label="Startbildschirm">${icon('navHome')}</button>
      <button class="ib" data-t="nav:recent" data-do="sys.recents" aria-label="Übersicht der offenen Apps">${icon('navRecent')}</button>
    </div>`;
  }

  function shadeHtml() {
    const ps = P.ps;
    const qs = ps.qs;
    const tiles = [
      ['wifi', 'wifi', 'WLAN', qs.wifi ? 'Heimnetz' : 'Aus'],
      ['data', 'signal', 'Mobile Daten', qs.data ? 'An' : 'Aus'],
      ['torch', 'torch', 'Taschenlampe', qs.torch ? 'An' : 'Aus'],
      ['airplane', 'airplane', 'Flugmodus', qs.airplane ? 'An' : 'Aus'],
      ['bt', 'bluetooth', 'Bluetooth', qs.bt ? 'An' : 'Aus'],
      ['dnd', 'moon', 'Nicht stören', qs.dnd ? 'An' : 'Aus'],
      ['loc', 'location', 'Standort', qs.loc ? 'An' : 'Aus'],
      ['rotate', 'rotate', 'Auto-Drehen', qs.rotate ? 'An' : 'Aus'],
    ];
    const notifs = P.w.notifs || [];
    let inner;
    if (ps.shade === 1) {
      inner = `
        <div class="qs-mini" aria-hidden="true">${tiles.slice(0, 6).map(([k, ic]) => `<span class="${qs[k] ? 'on' : ''}">${icon(ic)}</span>`).join('')}</div>
        ${notifs.length ? notifs.map((n, i) => {
          const a = APPS[n.app] || { color: '#777', icon: 'bell', name: '' };
          return `<button class="notif" data-t="notif:${i}" data-do="sys.notif" data-arg="${i}">
            <span class="n-ico" style="background:${a.color}">${icon(a.icon)}</span>
            <span><b>${esc(n.title)}</b><span>${esc(n.text)}</span></span></button>`;
        }).join('') : '<p class="shade-hint">Keine Benachrichtigungen</p>'}
        <div class="shade-grip"><button data-t="shade:open" data-do="sys.openShade" aria-label="Weiter herunterziehen für alle Schalter"><i></i></button></div>
        <p class="shade-hint">Nochmal nach unten ziehen: alle Schalter</p>`;
    } else {
      inner = `
        <div class="qs-grid">${tiles.map(([k, ic, l, s]) => `
          <button class="qs" data-t="qs:${k}" data-do="sys.qs" data-arg="${k}" aria-pressed="${qs[k]}">
            ${icon(ic)}<span class="qs-l">${l}<span class="qs-s">${s}</span></span></button>`).join('')}</div>
        <div class="shade-grip"><button data-t="shade:close" data-do="sys.closeShade" aria-label="Leiste schließen"><i></i></button></div>`;
    }
    return `<button class="shade-scrim" data-t="shade:close" data-do="sys.closeShade" aria-label="Leiste schließen" tabindex="-1"></button>
      <div class="shade" data-swipe="shadein" role="dialog" aria-label="${ps.shade === 1 ? 'Benachrichtigungen' : 'Schnelleinstellungen'}">${inner}</div>`;
  }

  function recentsHtml() {
    const ps = P.ps;
    const cards = ps.recents.map((a) => {
      const app = APPS[a];
      if (!app) return '';
      return `<div class="rcard" data-swipe="rcard" data-arg="${a}">
        <div class="rcard-head"><span class="tile" style="background:${app.color}">${icon(app.icon)}</span>${esc(app.name)}</div>
        <button class="rcard-shot" style="--tc:${app.color}" data-t="recent:open:${a}" data-do="sys.recentOpen" data-arg="${a}" aria-label="${esc(app.name)} öffnen">
          <span class="mini-bar"></span><span class="mini-body">${esc(app.name)}</span></button>
        <button class="swipe-btn" data-t="recent:${a}" data-do="sys.recentKill" data-arg="${a}" aria-label="${esc(app.name)} schließen (wegwischen)">${icon('arrowUp')} Wegwischen</button>
      </div>`;
    }).join('');
    return `<div class="recents">
      ${cards ? `<div class="recents-row">${cards}</div>
        <div class="recents-foot"><button data-t="recent:all" data-do="sys.recentKillAll">Alle schließen</button></div>`
      : '<div class="empty" style="color:#fff;margin:auto">Keine offenen Apps</div>'}
    </div>`;
  }

  function ovHtml() {
    const ov = P.ps.ov;
    if (!ov) return '';
    const scrim = `<button class="p-scrim" data-t="ov:close" data-do="sys.closeOv" aria-label="Schließen" tabindex="-1"></button>`;
    if (ov.type === 'menu') {
      return `${scrim}<div class="p-menu" role="menu">${ov.items.map((it) =>
        `<button role="menuitem" data-t="${it.t || ''}" data-do="${it.do || 'sys.closeOv'}" data-arg="${esc(it.arg ?? '')}">${esc(it.label)}</button>`).join('')}</div>`;
    }
    if (ov.type === 'dialog') {
      return `${scrim}<div class="p-dialog" role="dialog" aria-label="${esc(ov.title || 'Hinweis')}">
        ${ov.title ? `<h4>${esc(ov.title)}</h4>` : ''}${ov.html || (ov.text ? `<p>${esc(ov.text)}</p>` : '')}
        <div class="p-actions">${(ov.buttons || []).map((b) =>
          `<button class="${b.cls || 'tbtn'}" data-t="${b.t || ''}" data-do="${b.do || 'sys.closeOv'}" data-arg="${esc(b.arg ?? '')}">${esc(b.label)}</button>`).join('')}</div></div>`;
    }
    if (ov.type === 'sheet') {
      return `${scrim}<div class="p-sheet" role="dialog" aria-label="${esc(ov.title || '')}">${ov.title ? `<h4>${esc(ov.title)}</h4>` : ''}${ov.html}</div>`;
    }
    return '';
  }

  function snackHtml() {
    const s = P.ps.snack;
    if (!s) return '';
    return `<div class="snack" role="status"><span>${esc(s.text)}</span>${s.act ? `<button class="tbtn" data-t="${s.act.t || ''}" data-do="${s.act.do}" data-arg="${esc(s.act.arg ?? '')}">${esc(s.act.label)}</button>` : ''}</div>`;
  }

  function pushHtml() {
    const p = P.ps.push;
    if (!p) return '';
    const a = APPS[p.app] || { color: '#555', icon: 'bell', name: '' };
    return `<div class="headsup" role="alertdialog" aria-label="${esc(p.title)}">
      <div class="hu-top"><span class="n-ico" style="background:${a.color}">${icon(a.icon)}</span>${esc(p.appName || a.name)} · jetzt</div>
      <b>${esc(p.title)}</b><span>${esc(p.text)}</span>
      <div class="hu-actions">${(p.actions || []).map((b) =>
        `<button class="${b.cls || 'tbtn'}" data-t="${b.t}" data-do="${b.do}" data-arg="${esc(b.arg ?? '')}">${esc(b.label)}</button>`).join('')}</div>
    </div>`;
  }

  function altsHtml() {
    const ps = P.ps;
    const side = sc.sideKeys ? `
      <span class="alts-ttl">Seitentasten des Übungshandys</span>
      <button class="btn" data-t="side:volup" data-side="volup">${icon('volUp')} Lauter</button>
      <button class="btn" data-t="side:voldown" data-side="voldown">${icon('volDown')} Leiser</button>
      <button class="btn" data-t="side:power" data-side="power">${icon('power')} Ein/Aus</button>
      <button class="btn" data-t="side:combo" data-side="combo">Ein/Aus + Leiser gleichzeitig</button>` : '';
    return `
      <span class="alts-ttl">Klappt eine Geste nicht? Dann hier:</span>
      <button class="btn" data-t="shade:open" data-alt="shade">${icon('swipeDown')} Leiste herunterziehen</button>
      <button class="btn" data-alt="lp" aria-pressed="${ps.lp}">${icon('hand')} ${ps.lp ? 'Jetzt tippen = gedrückt halten' : 'Nächstes Tippen = gedrückt halten'}</button>
      ${side}`;
  }

  function draw() {
    if (P.destroyed) return;
    const ps = P.ps;
    // Fokus merken (Eingabefelder behalten Cursor beim Neuzeichnen)
    const act = document.activeElement;
    let focusId = null;
    let selS = null;
    let selE = null;
    if (act && screenEl.contains(act) && act.id) {
      focusId = act.id;
      try { selS = act.selectionStart; selE = act.selectionEnd; } catch (e) { /* select */ }
    }
    const scrollEl = screenEl.querySelector('.app-scroll');
    const scrollTop = scrollEl ? scrollEl.scrollTop : 0;
    const prevKey = screenEl.dataset.key;

    let body;
    let dark = false;
    let key;
    if (ps.recentsOpen) {
      body = recentsHtml();
      dark = true;
      key = 'recents';
    } else if (ps.cur === 'home') {
      body = APPS.home.render(P, { view: 'main' });
      key = 'home';
    } else {
      const app = APPS[ps.cur];
      const r = app.render(P, P.scr);
      body = typeof r === 'string' ? r : r.html;
      dark = typeof r === 'object' && r.dark;
      key = `${ps.cur}:${P.ps.stacks[ps.cur].length}:${P.scr.view}`;
    }
    screenEl.innerHTML = `
      ${statusBar(dark)}
      ${ps.qs.torch ? '<div class="torch-glow"></div>' : ''}
      <div class="app" aria-live="off">${body}</div>
      ${navBar(dark)}
      ${pushHtml()}
      ${ps.shade ? shadeHtml() : ''}
      ${ovHtml()}
      ${snackHtml()}
      ${ps.sideNote ? `<div class="snack" style="top:2.4rem;bottom:auto;left:30%;right:30%;justify-content:center"><span style="text-align:center">${esc(ps.sideNote)}</span></div>` : ''}
      ${ps.flash ? '<div class="flash"></div>' : ''}`;
    screenEl.dataset.key = key;
    altsEl.innerHTML = altsHtml();

    const newScroll = screenEl.querySelector('.app-scroll');
    if (newScroll) {
      if (prevKey === key) newScroll.scrollTop = scrollTop;
      else if (newScroll.dataset.bottom) newScroll.scrollTop = newScroll.scrollHeight;
    }
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) {
        el.focus({ preventScroll: true });
        try { if (selS !== null) el.setSelectionRange(selS, selE); } catch (e) { /* ignore */ }
      }
    }
    applyHighlight();
    if (hooks.afterDraw) hooks.afterDraw();
  }
  P.draw = draw;

  function applyHighlight() {
    const path = hooks.highlight ? hooks.highlight() : [];
    const scope = host;
    scope.querySelectorAll('.hl').forEach((el) => el.classList.remove('hl'));
    for (let i = path.length - 1; i >= 0; i--) {
      const found = Array.from(scope.querySelectorAll('[data-t]')).filter((el) => el.dataset.t === path[i]);
      if (found.length) {
        found.forEach((el) => el.classList.add('hl'));
        break;
      }
    }
  }
  P.applyHighlight = applyHighlight;

  // ---------- Bedienung ----------
  function getAction(ns, name) {
    const app = APPS[ns];
    if (app && app.A && app.A[name]) return app.A[name];
    if (ns === 'browser' && PAGE_ACTIONS[name]) return PAGE_ACTIONS[name];
    return null;
  }
  P.getAction = getAction;

  function runAction(el) {
    const spec = el.dataset.do;
    if (!spec) return;
    const [ns, name] = spec.split('.');
    const arg = el.dataset.arg;
    if (ns === 'sys') SYS[name] && SYS[name](arg, el);
    else { const fn = getAction(ns, name); if (fn) fn(P, arg, el); }
  }

  function tap(el) {
    if (P.ps.lp) {
      P.ps.lp = false;
      longpress(el);
      return;
    }
    runAction(el);
    if (el.dataset.t) P.emit('tap', el.dataset.t);
    draw();
  }

  function longpress(el) {
    if (el.dataset.lp) {
      const [ns, name] = el.dataset.lp.split('.');
      const arg = el.dataset.arg;
      const fn = getAction(ns, name);
      if (fn) fn(P, arg, el);
      if (el.dataset.t) P.emit('longpress', el.dataset.t);
      draw();
    } else {
      if (el.dataset.t) P.emit('longpress', el.dataset.t);
      tap(el);
    }
  }

  function swipe(zone, dir, el) {
    const ps = P.ps;
    if (zone === 'shade' && dir === 'down') SYS.openShade();
    else if (zone === 'shadein' && dir === 'down') SYS.openShade();
    else if (zone === 'shadein' && dir === 'up') SYS.closeShade();
    else if (zone === 'nav' && dir === 'up') { P.emit('swipe', 'gesture:home'); P.home(); }
    else if (zone === 'rcard' && dir === 'up') P.kill(el.dataset.arg);
    else return false;
    if (ps) draw();
    return true;
  }

  let g = null;
  const isField = (el) => el && /^(INPUT|SELECT|TEXTAREA|LABEL|OPTION)$/.test(el.tagName);

  screenEl.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    const el = e.target.closest('[data-do],[data-lp],[data-t]');
    const zoneEl = e.target.closest('[data-swipe]');
    if (isField(e.target)) { g = null; return; }
    g = { el, zoneEl, x: e.clientX, y: e.clientY, fired: false, moved: false, id: e.pointerId };
    if (zoneEl) { try { zoneEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    if (el && (el.dataset.do || el.dataset.lp || el.dataset.t)) {
      el.classList.add('pressing');
      g.timer = setTimeout(() => {
        if (!g || g.moved) return;
        g.fired = true;
        el.classList.remove('pressing');
        longpress(el);
      }, LONG_MS);
    }
  });
  screenEl.addEventListener('pointermove', (e) => {
    if (!g) return;
    if (Math.abs(e.clientX - g.x) > 10 || Math.abs(e.clientY - g.y) > 10) {
      if (!g.moved && g.el) g.el.classList.remove('pressing');
      g.moved = true;
      clearTimeout(g.timer);
    }
  });
  const endPointer = (e, cancelled) => {
    if (!g) return;
    const cur = g;
    g = null;
    clearTimeout(cur.timer);
    if (cur.el) cur.el.classList.remove('pressing');
    if (cancelled || cur.fired) return;
    const dy = e.clientY - cur.y;
    const dx = e.clientX - cur.x;
    if (cur.zoneEl && Math.abs(dy) > SWIPE_PX && Math.abs(dy) > Math.abs(dx)) {
      if (swipe(cur.zoneEl.dataset.swipe, dy > 0 ? 'down' : 'up', cur.zoneEl)) return;
    }
    if (cur.moved) return;
    if (cur.el) tap(cur.el);
  };
  screenEl.addEventListener('pointerup', (e) => endPointer(e, false));
  screenEl.addEventListener('pointercancel', (e) => endPointer(e, true));
  screenEl.addEventListener('click', (e) => {
    // Zeiger-Bedienung läuft über pointerup. Hier nur Tastatur (detail === 0).
    const el = e.target.closest('[data-do],[data-lp],[data-t]');
    if (!el || isField(e.target)) return;
    e.preventDefault();
    if (e.detail === 0) tap(el);
  });
  screenEl.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const el = e.target.closest('[data-do],[data-lp],[data-t]');
    if (el && !(g && g.fired)) {
      if (g) { clearTimeout(g.timer); g = null; }
      el.classList.remove('pressing');
      longpress(el);
    }
  });
  screenEl.addEventListener('keydown', (e) => {
    const el = e.target.closest('[data-do],[data-lp],[data-t]');
    if (el && (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) {
      e.preventDefault();
      longpress(el);
    }
    if (e.key === 'Enter' && e.target.dataset.enter) {
      e.preventDefault();
      const [ns, name] = e.target.dataset.enter.split('.');
      getAction(ns, name)(P, e.target.dataset.arg, e.target);
      draw();
    }
  });
  const onField = (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.secret && e.type === 'input') {
      // Geheime Eingaben (Passwörter): nicht im Zustand, nicht im Protokoll
      const [ns, name] = el.dataset.secret.split('.');
      getAction(ns, name)(P, el.value, el);
      P.emit('input', 'secret', '');
      draw();
      return;
    }
    if (!el.dataset || !el.dataset.bind) return;
    const value = el.type === 'checkbox' ? el.checked : el.value;
    setPath(P.w, el.dataset.bind, value);
    // PIN-Felder: Wert nicht ins Protokoll schreiben
    P.emit('input', el.dataset.bind, el.type === 'password' ? '' : value);
    if (el.dataset.onchange) {
      const [ns, name] = el.dataset.onchange.split('.');
      getAction(ns, name)(P, el.dataset.arg, el);
    }
    let redraw = !!el.dataset.live && e.type === 'input';
    if (e.type === 'change' && el.dataset.oncommit) {
      const [ns, name] = el.dataset.oncommit.split('.');
      getAction(ns, name)(P, el.dataset.arg, el);
      redraw = true;
    }
    // Textfelder beim Verlassen nicht neu zeichnen (sonst geht Text im nächsten Feld verloren)
    if (e.type === 'change' && (el.type === 'checkbox' || el.tagName === 'SELECT')) redraw = true;
    if (redraw) draw();
  };
  screenEl.addEventListener('input', onField);
  screenEl.addEventListener('change', onField);
  // Live-Felder werden beim Tippen neu gezeichnet und bekommen dann kein „change“ mehr.
  // Darum „Feld verlassen“ zusätzlich über focusout auslösen (nach dem Fokuswechsel).
  screenEl.addEventListener('focusout', (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.oncommit || !el.dataset.live) return;
    const [ns, name] = el.dataset.oncommit.split('.');
    setTimeout(() => {
      // Wurde das Feld nur durch Neuzeichnen ersetzt, ist es nicht mehr im Dokument: nichts tun.
      if (P.destroyed || !el.isConnected) return;
      const fn = getAction(ns, name);
      if (fn) { fn(P, el.dataset.arg, el); draw(); }
    }, 0);
  });

  altsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.alt === 'shade') { SYS.openShade(); P.emit('tap', 'alt:shade'); }
    if (b.dataset.alt === 'lp') { P.ps.lp = !P.ps.lp; }
    if (b.dataset.side) {
      if (b.dataset.side === 'combo') { P.side('power'); P.side('voldown'); } else P.side(b.dataset.side);
    }
    draw();
    const again = altsEl.querySelector(`[data-alt="${b.dataset.alt}"],[data-side="${b.dataset.side}"]`);
    if (again) again.focus();
  });

  P.reset = () => {
    for (const t of P.timers) clearTimeout(t);
    P.timers.clear();
    resetSecrets();
    P.ps = initState();
    prepareWorld(P);
    if (sc.onStart) sc.onStart(P);
    draw();
  };
  P.destroy = () => {
    P.destroyed = true;
    resetSecrets();
    for (const t of P.timers) clearTimeout(t);
  };

  if (sc.onStart) sc.onStart(P);
  draw();
  return P;
}

export function setPath(obj, path, value) {
  const parts = path.split('.');
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (o[parts[i]] === undefined) o[parts[i]] = {};
    o = o[parts[i]];
  }
  o[parts[parts.length - 1]] = value;
}

export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

export { appTile };
