// Medien- und Web-Apps: E-Mail, Browser mit erfundenen Websites, Galerie, Notizen.
// Wichtig: Gefälschte Formulare verarbeiten keine Eingaben (Felder deaktiviert, nichts wird gespeichert, kein Netzwerk).
import { icon, esc, ib, abar, backBtn, scroll, avatar } from './ui.js';
import { PAGE_TYPES, PAGE_ACTIONS } from './pages.js';

const nowTime = () => {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};
let uid = 0;
const newId = (p) => `${p}${Date.now().toString(36)}${(uid++).toString(36)}`;

// =====================================================================
// E-MAIL
// =====================================================================
function mailById(P, id) {
  return (P.w.mails || []).find((m) => m.id === id);
}

function mailBody(m) {
  return (m.body || []).map((b) => {
    if (typeof b === 'string') return `<p>${esc(b)}</p>`;
    if (b.link) {
      const cls = b.button ? 'mail-btnlink' : 'mail-link';
      return `<p><button class="${cls}" data-t="mail:link:${esc(b.id)}" data-do="mail.link" data-lp="mail.linkLong" data-arg="${esc(b.url)}">${esc(b.link)}</button></p>`;
    }
    return '';
  }).join('');
}

const mail = {
  name: 'E-Mail', icon: 'mail', color: '#c9622c',
  badge: (P) => (P.w.mails || []).filter((m) => m.unread).length,
  render(P, s) {
    const w = P.w;
    const classify = w.mailMode === 'classify';
    if (s.view === 'read') {
      const m = mailById(P, s.id);
      if (!m) return `${abar(backBtn())}<p class="empty">Gelöscht</p>`;
      m.unread = false;
      const showAddr = (w.showAddr || {})[m.id];
      const v = (w.verdicts || {})[m.id];
      let fb = '';
      if (classify && v) {
        const right = v === m.verdict;
        fb = `<div class="verdict-fb ${right ? 'ok' : 'bad'}" role="status"><b>${right ? 'Richtig' : 'Nicht ganz'}: ${m.verdict === 'echt' ? 'Diese E-Mail ist echt.' : 'Das ist Betrug.'}</b><br>${esc(m.why || '')}
          ${m.signs && m.signs.length ? `<br><span style="color:var(--p-red)">Warnzeichen: ${esc(m.signs.join(' · '))}</span>` : ''}</div>`;
      }
      return `${abar(`${backBtn('mail:back')}<span class="ttl"></span>${ib('download', 'Archivieren', 'mail:archive', 'mail.noop')}${ib('trash', 'Löschen', 'mail:delete', 'mail.del', m.id)}${ib('more', 'Weitere Optionen', 'mail:more', 'mail.more', m.id)}`)}
        ${scroll(`<div class="mail-head"><h3>${esc(m.subject)}</h3>
            <button class="mail-from" data-t="mail:from:${m.id}" data-do="mail.from" data-arg="${m.id}" aria-expanded="${!!showAddr}">
              ${avatar(m.from)}<span><b>${esc(m.from)}</b> <small>${esc(m.time)} · an mich ${icon('chevronDown').replace('<svg', '<svg style="width:.8rem;height:.8rem;vertical-align:middle"')}</small>
              ${showAddr ? `<span class="mail-addr">${esc(m.addr)}</span>` : ''}</span></button></div>
          <div class="mail-body">${mailBody(m)}
            ${m.attach ? `<span class="attach">${icon('file')}${esc(m.attach)}</span>` : ''}</div>${fb}`)}
        ${classify ? `<div class="verdict-bar">
            <button class="v-ok" data-t="verdict:${m.id}:echt" data-do="mail.verdict" data-arg="${m.id}|echt">${icon('checkCircle')} Echt</button>
            <button class="v-bad" data-t="verdict:${m.id}:betrug" data-do="mail.verdict" data-arg="${m.id}|betrug">${icon('warn')} Betrug</button></div>` : ''}`;
    }
    if (s.view === 'compose') {
      const c = w.compose || {};
      const sending = c.sending;
      return `${abar(`${ib('close', 'Verwerfen', 'compose:close', 'mail.discard')}<span class="ttl">Schreiben</span>
          ${ib('clip', 'Datei anhängen', 'mail:attach', 'mail.attach')}${ib('send', 'Senden', 'mail:send', 'mail.send')}${ib('more', 'Weitere Optionen', 'compose:more', 'mail.noop')}`)}
        ${scroll(`${sending ? '<div class="sending"><div class="bar"><i></i></div><p style="font-size:.8rem;color:var(--p-muted);margin:.3rem 0">Wird gesendet …</p></div>' : ''}
          <div class="form-row"><label>Von</label><span style="font-size:.85rem">ich@beispiel.de</span></div>
          <div class="form-row"><label for="pi-cto">An</label><input id="pi-cto" type="email" inputmode="email" data-bind="compose.to" autocomplete="off" value="${esc(c.to || '')}"></div>
          <div class="form-row"><label for="pi-csub">Betreff</label><input id="pi-csub" data-bind="compose.subject" autocomplete="off" value="${esc(c.subject || '')}"></div>
          ${c.attach ? `<div style="padding:.5rem .9rem"><span class="attach">${icon('file')}${esc(c.attach)} ${ib('close', 'Anhang entfernen', 'compose:unattach', 'mail.unattach')}</span></div>` : ''}
          <textarea id="pi-cbody" class="compose-body" data-bind="compose.body" placeholder="E-Mail schreiben" aria-label="Text der E-Mail">${esc(c.body || '')}</textarea>`)}`;
    }
    const list = w.mails || [];
    const done = Object.keys(w.verdicts || {}).length;
    return `${abar(`${ib('menu', 'Menü', 'mail:menu', 'mail.menu')}<div class="set-search" style="flex:1;margin:.3rem">${icon('search')}<span style="color:var(--p-muted)">In E-Mails suchen</span></div>${avatar('Ich', { color: '#3d6fb6' }).replace('class="avatar"', 'class="avatar" style="width:2.2rem;height:2.2rem"')}`)}
      ${classify ? `<div class="sect">Posteingang · ${done} von ${list.length} bewertet</div>` : '<div class="sect">Posteingang</div>'}
      ${scroll(list.map((m) => {
        const v = (w.verdicts || {})[m.id];
        const mark = classify && v ? `<span class="vmark ${v === m.verdict ? 'ok' : 'bad'}">${v === 'echt' ? 'Echt' : 'Betrug'} ${v === m.verdict ? '✓' : '✗'}</span>` : '';
        return `<button class="li${m.unread ? ' unread' : ''}" data-t="mail:open:${m.id}" data-do="mail.open" data-arg="${m.id}">${avatar(m.from)}
          <span class="li-main"><span class="li-title">${esc(m.from)}</span><span class="li-sub" style="color:var(--p-text)">${esc(m.subject)}</span><span class="li-sub">${esc((m.body || []).filter((b) => typeof b === 'string')[0] || '')}</span></span>
          <span class="li-meta">${esc(m.time)}<br>${mark}${m.attach ? icon('clip').replace('<svg', '<svg style="width:.9rem;height:.9rem"') : ''}</span></button>`;
      }).join('') || '<p class="empty">Keine E-Mails</p>')}
      ${classify ? '' : `<button class="fab" style="--fab:#c9622c" data-t="mail:compose" data-do="mail.compose" aria-label="Neue E-Mail schreiben">${icon('pencil')}</button>`}`;
  },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    menu(P) { P.sheet({ title: 'Ordner', html: ['Posteingang', 'Markiert', 'Gesendet', 'Entwürfe', 'Spam', 'Papierkorb'].map((f) => `<div class="li" style="cursor:default"><span class="li-main"><span class="li-title">${f}</span></span></div>`).join('') }); },
    open(P, id) { P.push('read', { id }); },
    from(P, id) {
      P.w.showAddr = P.w.showAddr || {};
      P.w.showAddr[id] = !P.w.showAddr[id];
      if (P.w.showAddr[id]) P.emit('reveal', `mail:addr:${id}`);
    },
    more(P, id) { P.menu([{ label: 'Antworten', do: 'mail.noop' }, { label: 'Als Spam melden', t: `mail:spam:${id}`, do: 'mail.noop' }, { label: 'Absender blockieren', t: `mail:block:${id}`, do: 'mail.noop' }]); },
    del(P, id) {
      if (P.w.mailMode === 'classify') { P.snack('Bitte zuerst mit „Echt“ oder „Betrug“ bewerten'); return; }
      P.w.mails = P.w.mails.filter((m) => m.id !== id);
      P.pop();
      P.snack('Gelöscht');
    },
    link(P, url) {
      P.open('browser', 'page', { url });
      P.emit('open-link', url);
    },
    linkLong(P, url, el) {
      P.emit('reveal', `mail:target:${el.dataset.t.split(':').pop()}`);
      P.dialog({
        title: 'Link-Ziel',
        html: `<p style="word-break:break-all;color:var(--p-text);font-family:monospace;font-size:.85rem">${esc(url)}</p>`,
        buttons: [{ label: 'Kopieren', do: 'mail.copyLink' }, { label: 'Schließen' }],
      });
    },
    copyLink(P) { P.closeOv(); P.snack('Link kopiert'); },
    verdict(P, arg) {
      const [id, v] = arg.split('|');
      P.w.verdicts = P.w.verdicts || {};
      P.w.verdicts[id] = v;
      const m = mailById(P, id);
      P.emit('classify', `mail:${id}`, v === m.verdict);
    },
    compose(P) {
      P.w.compose = { to: '', subject: '', body: '', attach: null, sending: false };
      P.push('compose');
    },
    discard(P) {
      P.w.compose = null;
      P.pop();
      P.snack('Entwurf verworfen');
    },
    attach(P) {
      const files = P.w.files || [];
      P.sheet({
        title: 'Datei auswählen',
        html: files.map((f) => `<button class="li" data-t="file:${esc(f.name)}" data-do="mail.attachPick" data-arg="${esc(f.name)}"><span class="li-ico">${icon('file')}</span><span class="li-main"><span class="li-title">${esc(f.name)}</span><span class="li-sub">${esc(f.size || '')}</span></span></button>`).join('') || '<p class="empty">Keine Dateien</p>',
      });
    },
    attachPick(P, name) {
      P.w.compose.attach = name;
      P.closeOv();
      P.emit('attach', `file:${name}`);
    },
    unattach(P) { P.w.compose.attach = null; },
    send(P) {
      const c = P.w.compose;
      if (!c) return;
      if (c.sending) {
        c.extraTaps = (c.extraTaps || 0) + 1;
        P.emit('tap', 'mail:send:again');
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test((c.to || '').trim())) {
        P.dialog({ title: 'Empfänger fehlt', text: 'Gib bei „An“ eine gültige E-Mail-Adresse ein.', buttons: [{ label: 'OK' }] });
        return;
      }
      c.sending = true;
      P.later(() => {
        const sent = { to: c.to.trim(), subject: (c.subject || '').trim(), attach: c.attach, body: c.body, copies: 1 + (c.extraTaps ? 1 : 0) };
        (P.w.sent = P.w.sent || []).push(sent);
        P.w.compose = null;
        P.pop();
        P.snack(sent.copies > 1 ? 'E-Mail gesendet (2×)' : 'E-Mail gesendet');
        P.emit('send', 'mail', sent);
        P.draw();
      }, 2200);
    },
  },
};

// =====================================================================
// BROWSER mit erfundenen Websites
// =====================================================================
function weekdays(n) {
  const out = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  const names = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    out.push({ iso: d.toISOString().slice(0, 10), label: `${names[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`, dow: d.getDay() });
  }
  return out;
}

function praxisValid(f) {
  return !!(f.name && f.name.trim().length > 1 && /^\d{2}\.\d{2}\.\d{4}$/.test((f.dob || '').trim()) && f.reason && f.day && f.time && f.privacy);
}

function pagePraxis(P) {
  const w = P.w;
  const f = (w.form = w.form || { news: true });
  if (f.sent) {
    const day = weekdays(10).find((d) => d.iso === f.day);
    return `<div class="web"><div class="site-head" style="background:#2f7d6d">${icon('calendar')} Praxis Dr. Weber</div>
      <h3>Danke, deine Anfrage ist da.</h3><p>Wunschtermin: <b>${esc(day ? day.label : f.day)}, ${esc(f.time)} Uhr</b></p>
      <p>Grund: ${esc(f.reason)}</p><p>Newsletter: ${f.news ? 'ja' : 'nein'}</p><p style="color:var(--p-muted);font-size:.8rem">Übung: Es wurde nichts verschickt.</p></div>`;
  }
  const dobBad = f.dobTouched && f.dob && !/^\d{2}\.\d{2}\.\d{4}$/.test(f.dob.trim());
  const valid = praxisValid(f);
  const days = weekdays(8);
  return `<div class="web" style="padding-bottom:${w.cookieOk ? '1rem' : '8rem'}">
    <div class="site-head" style="background:#2f7d6d">${icon('calendar')} Praxis Dr. Weber · Allgemeinmedizin</div>
    <h3>Online-Termin anfragen</h3>
    <p style="font-size:.78rem;color:var(--p-muted)">Felder mit * müssen ausgefüllt werden.</p>
    <div class="wf"><label for="pi-fname">Vor- und Nachname *</label><input id="pi-fname" data-bind="form.name" data-live="1" autocomplete="off" value="${esc(f.name || '')}"></div>
    <div class="wf${dobBad ? ' bad' : ''}"><label for="pi-fdob">Geburtsdatum * <span style="font-weight:400">(TT.MM.JJJJ)</span></label>
      <input id="pi-fdob" inputmode="numeric" data-bind="form.dob" data-live="1" data-oncommit="browser.touchDob" placeholder="z. B. 03.05.1958" autocomplete="off" value="${esc(f.dob || '')}">
      ${dobBad ? '<span class="err" role="alert">Bitte so eingeben: Tag.Monat.Jahr, z. B. 03.05.1958</span>' : ''}</div>
    <div class="wf"><label for="pi-freason">Grund des Besuchs *</label>
      <select id="pi-freason" data-bind="form.reason">
        ${['', 'Kontrolle', 'Impfung', 'Rezept abholen', 'Akute Beschwerden'].map((r) => `<option value="${r}" ${f.reason === r ? 'selected' : ''}>${r || 'Bitte wählen ▾'}</option>`).join('')}
      </select></div>
    <div class="wf"><span style="font-weight:700;font-size:.82rem">Wunschtag *</span><div class="slots">${days.map((d) =>
      `<button class="slot" data-t="day:${d.dow}" data-do="browser.day" data-arg="${d.iso}" aria-pressed="${f.day === d.iso}">${d.label}</button>`).join('')}</div></div>
    <div class="wf"><span style="font-weight:700;font-size:.82rem">Uhrzeit *</span><div class="slots">${['08:30', '10:00', '11:30', '15:00', '17:00'].map((t) =>
      `<button class="slot" data-t="time:${t}" data-do="browser.time" data-arg="${t}" aria-pressed="${f.time === t}">${t}</button>`).join('')}</div></div>
    <label class="wcheck"><input type="checkbox" id="pi-fpriv" data-bind="form.privacy" ${f.privacy ? 'checked' : ''}> <span>Ich habe die Datenschutzhinweise gelesen. *</span></label>
    <label class="wcheck"><input type="checkbox" id="pi-fnews" data-bind="form.news" ${f.news ? 'checked' : ''}> <span>Ja, ich möchte den Praxis-Newsletter per E-Mail erhalten.</span></label>
    <button class="pbtn" style="width:100%" ${valid ? '' : 'disabled aria-disabled="true"'} data-t="form:submit" data-do="browser.submit">Termin anfragen</button>
  </div>
  ${w.cookieOk ? '' : `<div class="cookie" role="dialog" aria-label="Cookie-Hinweis"><b>Wir verwenden Cookies</b><br>Damit unsere Website gut funktioniert, speichern wir kleine Dateien auf deinem Gerät.
    <div class="row"><button class="tbtn" data-t="cookie:settings" data-do="browser.cookie">Einstellungen</button><button class="pbtn" data-t="cookie:ok" data-do="browser.cookie">Alle akzeptieren</button></div></div>`}`;
}

function pageFake(P, pg) {
  return `<div class="web"><div class="site-head" style="background:${pg.color || '#d4442c'}">${icon(pg.icon || 'store')} ${esc(pg.brand)}</div>
    <div class="fake-warn">Übungsseite: Die Felder sind gesperrt. Hier wird nichts gespeichert.</div>
    <h3>${esc(pg.title)}</h3>${(pg.text || []).map((t) => `<p>${esc(t)}</p>`).join('')}
    ${(pg.fields || []).map((l) => `<div class="wf"><label>${esc(l)}</label><input disabled aria-disabled="true" placeholder="gesperrt (Übung)"></div>`).join('')}
    <button class="pbtn" disabled style="width:100%">${esc(pg.button || 'Weiter')}</button></div>`;
}

function spot(P, id, inner, cls = '') {
  const found = ((P.w.cmp || {}).found || {})[id];
  return `<button class="spot ${cls}${found ? ' found' : ''}" data-t="diff:${id}" data-do="browser.spot" data-arg="${id}" aria-pressed="${!!found}">${inner}</button>`;
}

function pageCompare(P) {
  const lockUrl = (u, id) => (id ? spot(P, id, `<span style="display:flex;gap:.3rem;align-items:center">${icon('lock').replace('<svg', '<svg style="width:.8rem;height:.8rem;flex:none"')}${esc(u)}</span>`)
    : `<button class="m-url" data-t="same:url" data-do="browser.same">${icon('lock')}${esc(u)}</button>`);
  const same = (t, l) => `<button class="spot" data-t="same:${t}" data-do="browser.same">${l}</button>`;
  return `<div class="web">
    <p style="font-size:.85rem">Eine der beiden Anmeldeseiten ist gefälscht. Tippe die <b>3 Unterschiede</b> an, die dich warnen.</p>
    <div class="cmp-label">Seite 1</div>
    <div class="minisite">${lockUrl('https://www.sparbank-musterstadt.de/login')}
      <div class="m-body">${same('logo', '<b style="color:#23507a">Sparbank Musterstadt</b> · Online-Banking')}
        ${same('user', 'Anmeldename<span class="fakein">…</span>')}${same('pin', 'PIN<span class="fakein">…</span>')}
        ${same('btn', '<span class="pbtn" style="display:inline-grid;place-items:center">Anmelden</span>')}
        ${same('foot', '<small>Impressum · Datenschutz · Hilfe</small>')}</div></div>
    <div class="cmp-label">Seite 2</div>
    <div class="minisite"><div style="background:var(--p-bg2)">${lockUrl('https://sparbank-musterstadt.de-sicherheit.info/login', 'addr')}</div>
      <div class="m-body">${same('logo2', '<b style="color:#23507a">Sparbank Musterstadt</b> · Online-Banking')}
        ${spot(P, 'timer', 'Achtung: Ihr Konto wird in 10:00 Min. gesperrt! Jetzt bestätigen.', 'timer')}
        ${same('user2', 'Anmeldename<span class="fakein">…</span>')}
        ${spot(P, 'pintan', 'PIN<span class="fakein">…</span>TAN (aus Ihrer App)<span class="fakein">…</span>')}
        ${same('btn2', '<span class="pbtn" style="display:inline-grid;place-items:center">Anmelden</span>')}
        ${same('foot2', '<small>Impressum · Datenschutz · Hilfe</small>')}</div></div>
    <p style="font-size:.8rem;color:var(--p-muted)">Gefunden: ${Object.keys((P.w.cmp || {}).found || {}).length} von 3</p></div>`;
}

const browser = {
  name: 'Browser', icon: 'globe', color: '#2a7f8f',
  render(P, s) {
    const w = P.w;
    const url = s.view === 'page' ? s.url : '';
    const pages = w.pages || {};
    const norm = (u) => u.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
    const key = Object.keys(pages).find((k) => norm(k) === norm(url));
    const pg = key ? pages[key] : null;
    const secure = !/^http:\/\//.test(url);
    const bar = `<div class="urlbar">${ib('house', 'Startseite', 'browser:home', 'browser.home')}
      <div class="url" data-t="browser:url" aria-label="Adresse: ${esc(url || 'Startseite')}">${url ? icon(secure ? 'lock' : 'info') : icon('search')}<span>${esc(url ? url.replace(/^https?:\/\//, '') : 'Suchen oder Adresse eingeben')}</span></div>
      ${ib('navRecent', 'Tabs', 'browser:tabs', 'browser.noop')}${ib('more', 'Weitere Optionen', 'browser:more', 'browser.more')}</div>`;
    let body;
    if (!url) {
      body = `<div class="web" style="text-align:center;padding-top:2rem"><b style="font-size:1.5rem;color:#2a7f8f">Findefix</b><p style="color:var(--p-muted)">Die erfundene Suchmaschine</p>
        ${(w.bookmarks || []).map((b) => `<p><button class="mail-link" data-t="bm:${esc(b.url)}" data-do="browser.go" data-arg="${esc(b.url)}">${esc(b.label)}</button></p>`).join('')}</div>`;
    } else if (!pg) {
      body = `<div class="web"><h3>Seite nicht erreichbar</h3><p>Im Übungshandy gibt es diese Seite nicht.</p></div>`;
    } else if (pg.type === 'praxis') body = pagePraxis(P);
    else if (pg.type === 'fake') body = pageFake(P, pg);
    else if (pg.type === 'compare') body = pageCompare(P);
    else if (pg.type === 'apk') body = `<div class="web"><h3>Sparbank Sicherheit</h3><p>Laden Sie jetzt die neue Sicherheits-App herunter, um Ihr Konto zu schützen.</p>
      <p><button class="pbtn" data-t="apk:download" data-do="browser.apk">${esc(pg.name || 'App')} herunterladen</button></p>
      <p style="font-size:.75rem;color:var(--p-muted)">Übungsseite: Hier wird nichts heruntergeladen.</p></div>`;
    else if (PAGE_TYPES[pg.type]) body = PAGE_TYPES[pg.type](P, pg, url);
    else body = `<div class="web">${pg.html || ''}</div>`;
    return `${bar}${scroll(body)}`;
  },
  A: {
    noop(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    more(P) { P.menu([{ label: 'Neuer Tab', do: 'browser.noop' }, { label: 'Lesezeichen', do: 'browser.noop' }, { label: 'Verlauf', do: 'browser.noop' }, { label: 'Einstellungen', do: 'browser.noop' }]); },
    home(P) { P.ps.stacks.browser = [{ view: 'main' }]; },
    go(P, url) { P.push('page', { url }); },
    day(P, iso) { P.w.form.day = iso; },
    time(P, t) { P.w.form.time = t; },
    touchDob(P) { P.w.form.dobTouched = true; },
    cookie(P) { P.w.cookieOk = true; },
    submit(P) {
      const f = P.w.form;
      if (!praxisValid(f)) return;
      f.sent = true;
      const dow = new Date(`${f.day}T12:00:00`).getDay();
      P.emit('submit', 'form:praxis', { dow, time: f.time, news: !!f.news });
    },
    spot(P, id) {
      const c = (P.w.cmp = P.w.cmp || { found: {} });
      c.found[id] = true;
    },
    same(P) { P.snack('Das sieht auf beiden Seiten gleich aus.'); },
    apk(P) {
      P.dialog({
        title: 'Installation blockiert',
        text: 'Aus Sicherheitsgründen darf dein Telefon keine unbekannten Apps aus dieser Quelle installieren.',
        buttons: [{ label: 'Abbrechen', t: 'apk:cancel', do: 'browser.apkCancel' }, { label: 'Einstellungen', t: 'apk:settings', do: 'browser.apkSettings' }],
      });
    },
    apkCancel(P) { P.closeOv(); P.emit('cancel', 'apk'); },
    apkSettings(P) {
      P.dialog({
        title: 'Unbekannte Apps installieren',
        html: `<div class="li" style="cursor:default;padding:.4rem 0;border:0"><span class="li-main"><span class="li-title">Dieser Quelle vertrauen</span><span class="li-sub">Browser</span></span>
          <button class="sw" role="switch" aria-checked="false" aria-label="Dieser Quelle vertrauen" data-t="unknown-sources" data-do="browser.trust"></button></div>
          <p>Apps aus unbekannten Quellen können dein Handy und deine Daten gefährden.</p>`,
        buttons: [{ label: 'Zurück', t: 'apk:back', do: 'browser.apkCancel' }],
      });
    },
    trust(P) { P.closeOv(); P.emit('toggle', 'unknown-sources', true); },
    ...PAGE_ACTIONS,
  },
};

// =====================================================================
// GALERIE
// =====================================================================
const gallery = {
  name: 'Galerie', icon: 'image', color: '#b8437a',
  render(P, s) {
    const w = P.w;
    if (s.view === 'photo') {
      const g = (w.gallery || []).find((x) => x.id === s.id);
      if (!g) return { dark: true, html: `<div class="photo-full" style="color:#fff">Foto gelöscht</div><div class="photo-bar">${ib('arrowLeft', 'Zurück', 'photo:back', 'sys.back')}</div>` };
      return {
        dark: true,
        html: `<div class="abar" style="background:#000;color:#fff;border:0">${ib('arrowLeft', 'Zurück', 'photo:back', 'sys.back')}<span class="ttl">${esc(g.title)}</span>${ib('more', 'Weitere Optionen', 'photo:more', 'gallery.more')}</div>
          <div class="photo-full"><span class="pic pic-${esc(g.scene)}" role="img" aria-label="${esc(g.title)}"></span></div>
          <div class="photo-bar">${ib('heart', 'Favorit', 'photo:fav', 'gallery.fav')}${ib('pencil', 'Bearbeiten', 'photo:edit', 'gallery.edit')}${ib('share', 'Teilen', 'photo:share', 'gallery.share', g.id)}${ib('trash', 'Löschen', 'photo:delete', 'gallery.del', g.id)}</div>`,
      };
    }
    return `${abar(`<span class="ttl">Galerie</span>${ib('search', 'Suchen', 'gal:search', 'gallery.noop')}${ib('more', 'Weitere Optionen', 'gal:more', 'gallery.noop')}`)}
      ${scroll(`<div class="sect">Bilder</div><div class="gal">${(w.gallery || []).map((g) => `<button class="pic-${esc(g.scene)}" data-t="photo:${g.id}" data-do="gallery.open" data-arg="${g.id}" aria-label="${esc(g.title)}"></button>`).join('')}</div>`)}`;
  },
  A: {
    noop(P) { P.snack('Im Übungshandy nicht nötig'); },
    open(P, id) { P.push('photo', { id }); },
    more(P) { P.menu([{ label: 'Details', do: 'gallery.noopClose' }, { label: 'Als Hintergrund festlegen', do: 'gallery.noopClose' }]); },
    noopClose(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    fav(P) { P.snack('Zu Favoriten hinzugefügt'); },
    edit(P) { P.snack('Bearbeiten ist im Übungshandy nicht nötig'); },
    share(P, id) {
      const apps = [['chat', 'Chat', '#5b47b8', 'chat'], ['sms', 'Nachrichten', '#2b6fb8', 'sms'], ['mail', 'E-Mail', '#c9622c', 'mail'], ['bt', 'Bluetooth', '#5f6b7a', 'bluetooth'], ['notes', 'Notizen', '#b58a12', 'note'], ['copy', 'Kopieren', '#5f6b7a', 'copy']];
      P.sheet({
        title: 'Teilen über',
        html: `<div class="share-grid">${apps.map(([k, l, c, ic]) => `<button class="appicon" data-t="share:${k}" data-do="gallery.shareTo" data-arg="${k}|${id}"><span class="tile" style="background:${c}">${icon(ic)}</span><span class="nm">${l}</span></button>`).join('')}</div>`,
      });
    },
    shareTo(P, arg) {
      const [k, id] = arg.split('|');
      const g = (P.w.gallery || []).find((x) => x.id === id);
      P.closeOv();
      if (k !== 'chat') { P.snack('Für diese Übung bitte „Chat“ wählen'); return; }
      P.w.pick = { mode: 'share', sel: [], photo: g ? g.scene : 'sunset', photoId: id };
      P.ps.stacks.chat = [{ view: 'main' }, { view: 'pick' }];
      P.open('chat');
    },
    del(P, id) {
      const list = P.w.gallery || [];
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) return;
      P.w.trash = { item: list[i], index: i };
      list.splice(i, 1);
      P.pop();
      P.emit('delete', `photo:${id}`);
      P.snack('In den Papierkorb verschoben', { label: 'Rückgängig', do: 'gallery.undo', t: 'snack:undo' }, P.level === 1 ? 15000 : 10000);
    },
    undo(P) {
      const t = P.w.trash;
      if (!t) return;
      P.w.gallery.splice(t.index, 0, t.item);
      P.w.trash = null;
      P.ps.snack = null;
      P.emit('undo', `photo:${t.item.id}`);
    },
  },
};

// =====================================================================
// NOTIZEN
// =====================================================================
function noteById(P, id) {
  return (P.w.notes || []).find((n) => n.id === id);
}

const notes = {
  name: 'Notizen', icon: 'note', color: '#b58a12',
  render(P, s) {
    const w = P.w;
    if (s.view === 'edit') {
      const n = noteById(P, s.id);
      if (!n) return `${abar(backBtn())}<p class="empty">Notiz gelöscht</p>`;
      return `${abar(`${backBtn('note:back')}<span class="ttl"></span>${ib('share', 'Teilen', 'note:share', 'notes.noop')}${ib('more', 'Weitere Optionen', 'note:more', 'notes.noop')}`)}
        ${scroll(`<div style="padding:.6rem .9rem"><input id="pi-ntitle" data-bind="notes.${w.notes.indexOf(n)}.title" placeholder="Titel" aria-label="Titel der Notiz" autocomplete="off" value="${esc(n.title || '')}" style="width:100%;border:0;font-size:1.2rem;font-weight:700;outline:none;min-height:2.8rem"></div>
          ${n.items.map((it, i) => (w.noteEdit === it.id
            ? `<div class="note-item"><input id="pi-nedit" data-bind="notes.${w.notes.indexOf(n)}.items.${i}.text" aria-label="Eintrag bearbeiten" autocomplete="off" value="${esc(it.text)}" data-enter="notes.editDone" data-arg="${it.id}">${ib('check', 'Fertig', `note:done:${it.text}`, 'notes.editDone', it.id)}</div>`
            : `<div class="note-item"><span class="txt">${esc(it.text)}</span>${ib('pencil', 'Bearbeiten', `note:edit:${it.text}`, 'notes.edit', it.id)}${ib('trash', 'Löschen', `note:delete:${it.text}`, 'notes.del', it.id)}</div>`)).join('')}
          <div class="note-add"><input id="pi-ndraft" data-bind="noteDraft" placeholder="Neuer Eintrag" aria-label="Neuer Eintrag" autocomplete="off" value="${esc(w.noteDraft || '')}" data-enter="notes.add" data-arg="${n.id}">
          ${ib('plus', 'Eintrag hinzufügen', 'note:add', 'notes.add', n.id)}</div>`)}`;
    }
    return `${abar(`<span class="ttl">Notizen</span>${ib('search', 'Suchen', 'notes:search', 'notes.noop')}${ib('more', 'Weitere Optionen', 'notes:more', 'notes.noop')}`)}
      ${scroll((w.notes || []).map((n) => `<button class="li" data-t="note:open:${n.id}" data-do="notes.open" data-arg="${n.id}"><span class="li-ico" style="color:#b58a12">${icon('note')}</span>
        <span class="li-main"><span class="li-title">${esc(n.title || 'Ohne Titel')}</span><span class="li-sub">${esc(n.items.map((i) => i.text).join(', '))}</span></span></button>`).join('') || '<p class="empty">Noch keine Notizen</p>')}
      <button class="fab" style="--fab:#b58a12" data-t="notes:new" data-do="notes.create" aria-label="Neue Notiz">${icon('plus')}</button>`;
  },
  A: {
    noop(P) { P.snack('Im Übungshandy nicht nötig'); },
    open(P, id) { P.push('edit', { id }); },
    create(P) {
      const n = { id: newId('n'), title: '', items: [] };
      (P.w.notes = P.w.notes || []).unshift(n);
      P.w.noteDraft = '';
      P.push('edit', { id: n.id });
      P.emit('create', 'note');
    },
    add(P, id) {
      const n = noteById(P, id);
      const t = (P.w.noteDraft || '').trim();
      if (!n || !t) return;
      n.items.push({ id: newId('i'), text: t });
      P.w.noteDraft = '';
      P.emit('add', 'note:item', t);
    },
    edit(P, itemId) { P.w.noteEdit = itemId; },
    editDone(P, itemId) {
      P.w.noteEdit = null;
      for (const n of P.w.notes || []) {
        const it = n.items.find((x) => x.id === itemId);
        if (it) P.emit('edit', 'note:item', it.text);
      }
    },
    del(P, itemId) {
      for (const n of P.w.notes || []) {
        const i = n.items.findIndex((x) => x.id === itemId);
        if (i >= 0) {
          const [it] = n.items.splice(i, 1);
          P.w.noteTrash = { note: n.id, index: i, item: it };
          P.emit('delete', 'note:item', it.text);
          P.snack(`„${it.text}“ gelöscht`, { label: 'Rückgängig', do: 'notes.undo', t: 'snack:undo' }, P.level >= 2 ? 10000 : 15000);
        }
      }
    },
    undo(P) {
      const t = P.w.noteTrash;
      if (!t) return;
      const n = noteById(P, t.note);
      n.items.splice(t.index, 0, t.item);
      P.w.noteTrash = null;
      P.ps.snack = null;
      P.emit('undo', 'note:item', t.item.text);
    },
  },
};

export const MEDIA = { mail, browser, gallery, notes };
