// Kommunikations-Apps: Chat (funktioniert wie WhatsApp), Nachrichten (SMS), Telefon.
import { icon, esc, ib, abar, backBtn, scroll, avatar, ticks, linkify } from './ui.js';

const nowTime = () => {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};
let uid = 0;
const newId = (p) => `${p}${Date.now().toString(36)}${(uid++).toString(36)}`;

function contactName(P, idOrNum) {
  const c = (P.w.contacts || []).find((x) => x.id === idOrNum || x.tel === idOrNum);
  return c ? c.name : idOrNum;
}

// =====================================================================
// CHAT
// =====================================================================
function chatById(P, id) {
  return (P.w.chats || []).find((c) => c.id === id);
}

function chatTitle(c) {
  return c.unknown ? c.number : c.name;
}

function bubble(P, c, m) {
  if (m.sys) return `<div class="bubble sys">${esc(m.text)}</div>`;
  const sel = P.w.chatSel && P.w.chatSel.msg === m.id;
  const who = c.group && !m.me ? `<span class="who">${esc(m.who || '')}</span>` : '';
  const fwd = m.fwd ? `<span class="fwd">${icon('forward')} Weitergeleitet</span>` : '';
  const pic = m.img ? `<span class="pic pic-${esc(m.img)}" style="display:block" role="img" aria-label="Foto"></span>` : '';
  const text = m.text ? linkify(m.text, `chat:link:${m.id}`, 'chat.link') : '';
  return `<div class="bubble${m.me ? ' me' : ''}${sel ? ' selected' : ''}" role="button" tabindex="0"
      data-t="msg:${m.id}" data-do="chat.tapMsg" data-lp="chat.select" data-arg="${m.id}"
      aria-label="${m.me ? 'Deine Nachricht' : `Nachricht von ${esc(m.who || chatTitle(c))}`}: ${esc(m.text || 'Foto')}">
      ${who}${fwd}${pic}${text}<span class="meta">${esc(m.time || '')}${m.me ? ticks(m.ticks) : ''}</span></div>`;
}

function dialogNode(c) {
  if (!c.dialog || c.blocked) return null;
  const id = c.dnode || c.dialog.start;
  return c.dialog.nodes[id] || null;
}

const chat = {
  name: 'Chat', icon: 'chat', color: '#5b47b8',
  badge: (P) => (P.w.chats || []).reduce((n, c) => n + (c.unread || 0), 0),
  onBack(P) {
    if (P.w.chatSel) { P.w.chatSel = null; return true; }
    return false;
  },
  render(P, s) {
    const w = P.w;
    if (s.view === 'thread') {
      const c = chatById(P, s.id);
      if (!c) return '<p class="empty">Chat nicht gefunden</p>';
      c.unread = 0;
      const sel = w.chatSel && w.chatSel.chat === c.id;
      const head = sel
        ? abar(`${ib('close', 'Auswahl aufheben', 'sel:close', 'chat.unselect')}<span class="ttl">1</span>
            ${ib('reply', 'Antworten', 'sel:reply', 'chat.reply')}${ib('star', 'Markieren', 'sel:star', 'chat.star')}
            ${ib('trash', 'Löschen', 'sel:delete', 'chat.del')}${ib('forward', 'Weiterleiten', 'sel:forward', 'chat.forward')}
            ${ib('more', 'Weitere Optionen', 'sel:more', 'chat.selMore')}`, 'colored selbar')
        : abar(`${backBtn('chat:back')}${avatar(chatTitle(c), { unknown: c.unknown, group: c.group })}
            <span class="ttl" data-t="chat:title" data-do="chat.info">${esc(chatTitle(c))}<small>${c.group ? esc((c.members || []).join(', ')) : c.unknown ? 'nicht gespeichert' : 'online'}</small></span>
            ${ib('camera', 'Videoanruf', 'chat:video', 'chat.video')}${ib('phone', 'Anrufen', `chat:call:${c.id}`, 'chat.call', c.id)}${ib('more', 'Weitere Optionen', 'chat:more', 'chat.more', c.id)}`, 'colored');
      const banner = c.unknown && !c.blocked && !c.saved ? `<div class="bubble sys" style="max-width:95%">Diese Nummer ist nicht in deinen Kontakten gespeichert.
          <span style="display:flex;gap:.4rem;justify-content:center;margin-top:.3rem">
          <button class="tbtn danger" data-t="chat:banner:block" data-do="chat.blockAsk" data-arg="${c.id}">Blockieren</button>
          <button class="tbtn" data-t="chat:banner:add" data-do="chat.saveAsk" data-arg="${c.id}">Hinzufügen</button></span></div>` : '';
      const node = dialogNode(c);
      const replies = node && node.opts && node.opts.length ? `<div class="replies"><span class="r-ttl">Antwort auswählen:</span>${node.opts.map((o) =>
        `<button class="reply-opt" data-t="opt:${o.id}" data-do="chat.choose" data-arg="${o.id}">${esc(o.text)}</button>`).join('')}</div>` : '';
      const blocked = c.blocked ? `<div class="replies"><span class="r-ttl" style="text-align:center">Du hast diesen Kontakt blockiert.</span></div>` : '';
      const composer = c.blocked ? '' : `<div class="composer">
          <div class="field-wrap"><input id="pi-draft-${c.id}" data-bind="drafts.${c.id}" placeholder="Nachricht" aria-label="Nachricht schreiben" autocomplete="off" value="${esc((w.drafts || {})[c.id] || '')}" data-enter="chat.send" data-arg="${c.id}">
          ${ib('clip', 'Anhang', 'chat:attach', 'chat.attach', c.id)}${ib('camera', 'Kamera', 'chat:camera', 'chat.camera')}</div>
          <button class="send" aria-label="${(w.drafts || {})[c.id] ? 'Senden' : 'Sprachnachricht (gedrückt halten)'}" data-t="chat:send" data-do="chat.send" data-arg="${c.id}">${icon((w.drafts || {})[c.id] ? 'send' : 'mic')}</button></div>`;
      return `${head}${scroll(`<div class="msgs">${banner}${c.msgs.map((m) => bubble(P, c, m)).join('')}</div>`, { cls: 'chat-bg', bottom: true })}${replies}${blocked}${composer}`;
    }
    if (s.view === 'pick') {
      const pick = w.pick || { sel: [] };
      const list = (w.chats || []).filter((c) => !c.unknown);
      return `${abar(`${backBtn('pick:back')}<span class="ttl">${pick.mode === 'share' ? 'Senden an …' : 'Weiterleiten an …'}<small>${pick.sel.length ? `${pick.sel.length} ausgewählt` : 'Kontakt antippen'}</small></span>${ib('search', 'Suchen', 'pick:search', 'chat.noop')}`, 'colored')}
        ${scroll(`<div class="sect">Zuletzt</div>${list.map((c) => {
          const on = pick.sel.includes(c.id);
          return `<button class="li${on ? ' selected' : ''}" data-t="pick:${c.contact || c.id}" data-do="chat.pickToggle" data-arg="${c.id}" aria-pressed="${on}">
            ${avatar(chatTitle(c), { group: c.group })}<span class="li-main"><span class="li-title">${esc(chatTitle(c))}</span></span>${on ? `<span style="color:var(--p-chat)">${icon('checkCircle')}</span>` : ''}</button>`;
        }).join('')}`)}
        ${pick.sel.length ? `<button class="fab" style="--fab:var(--p-chat)" data-t="pick:send" data-do="chat.pickSend" aria-label="Senden">${icon('send')}</button>` : ''}`;
    }
    if (s.view === 'info') {
      const c = chatById(P, s.chat);
      const m = c && c.msgs.find((x) => x.id === s.msg);
      if (!m) return '<p class="empty">Nicht gefunden</p>';
      const row = ([n, t]) => `<div class="li" style="cursor:default">${avatar(n)}<span class="li-main"><span class="li-title">${esc(n)}</span><span class="li-sub">${esc(t)}</span></span></div>`;
      return `${abar(`${backBtn('info:back')}<span class="ttl">Nachrichteninfo</span>`, 'colored')}
        ${scroll(`<div class="msgs chat-bg" style="padding:1rem">${bubble(P, c, { ...m, id: `${m.id}-copy` }).replace(/data-(t|do|lp)="[^"]*"/g, '')}</div>
          <div class="sect">${ticks(3)} Gelesen von</div>${(m.readBy || []).map(row).join('') || '<p class="empty" style="padding:.6rem">Noch von niemandem</p>'}
          <div class="sect">${ticks(2)} Zugestellt an</div>${(m.deliveredTo || []).map(row).join('') || '<p class="empty" style="padding:.6rem">–</p>'}`)}`;
    }
    if (s.view === 'gallerypick') {
      return `${abar(`${backBtn()}<span class="ttl">Foto auswählen</span>`, 'colored')}
        ${scroll(`<div class="gal">${(w.gallery || []).map((g) => `<button class="pic-${esc(g.scene)}" data-t="chatpick:${g.id}" data-do="chat.sendPhoto" data-arg="${g.id}" aria-label="${esc(g.title)}"></button>`).join('')}</div>`)}`;
    }
    if (s.view === 'csettings') {
      return `${abar(`${backBtn()}<span class="ttl">Einstellungen</span>`, 'colored')}
        ${scroll([['account', 'Konto', 'Sicherheitshinweise, Nummer ändern', 'person'], ['privacy', 'Datenschutz', 'Blockierte Kontakte, Lesebestätigungen', 'lock'], ['chats', 'Chats', 'Hintergrund, Verlauf', 'chat'], ['notif', 'Benachrichtigungen', 'Töne', 'bell'], ['help', 'Hilfe', 'Hilfebereich', 'help']]
          .map(([k, l, sub, ic]) => `<button class="li" data-t="chat:set:${k}" data-do="chat.setGo" data-arg="${k}"><span class="li-ico" style="color:var(--p-chat)">${icon(ic)}</span><span class="li-main"><span class="li-title">${l}</span><span class="li-sub">${sub}</span></span></button>`).join(''))}`;
    }
    if (s.view === 'caccount') {
      return `${abar(`${backBtn()}<span class="ttl">Konto</span>`, 'colored')}
        ${scroll(['Sicherheitshinweise', 'Verifizierung in zwei Schritten', 'Nummer ändern', 'Kontoinformationen anfordern', 'Konto löschen']
          .map((l) => `<button class="li" data-t="chat:acc:${l === 'Verifizierung in zwei Schritten' ? '2fa' : l}" data-do="chat.accGo" data-arg="${l}"><span class="li-main"><span class="li-title" style="font-weight:400">${l}</span></span></button>`).join(''))}`;
    }
    if (s.view === 'c2fa') {
      const on = w.chat2fa;
      const stepPin = s.step === 1;
      return `${abar(`${backBtn()}<span class="ttl">Verifizierung in zwei Schritten</span>`, 'colored')}
        ${scroll(`<div class="web" style="text-align:center">
          <div style="width:4rem;height:4rem;margin:1rem auto;color:var(--p-chat)">${icon('shield')}</div>
          ${on ? '<p><b>Eingeschaltet.</b> Wer deinen Chat auf einem neuen Handy einrichten will, braucht jetzt zusätzlich deine PIN.</p>'
            : stepPin ? `<p>Lege eine 6-stellige PIN fest. Du wirst ab und zu danach gefragt.</p>
              <input id="pi-chatpin" data-bind="chatPin" inputmode="numeric" type="password" maxlength="6" autocomplete="off" aria-label="Neue Chat-PIN" style="font-size:1.5rem;letter-spacing:.4rem;text-align:center;width:11rem;min-height:3rem;border:0;border-bottom:2px solid var(--p-chat);outline:none" value="${esc(w.chatPin || '')}">
              ${w.chatPinErr ? `<p style="color:var(--p-red);font-size:.85rem">${esc(w.chatPinErr)}</p>` : ''}
              <div style="margin-top:1rem"><button class="pbtn" style="background:var(--p-chat)" data-t="chat:2fa:save" data-do="chat.save2fa">Weiter</button></div>`
            : `<p>Für zusätzliche Sicherheit: Schalte die Verifizierung in zwei Schritten ein. Dann kann niemand deinen Chat übernehmen, auch wenn er deinen SMS-Code hat.</p>
              <button class="pbtn" style="background:var(--p-chat)" data-t="chat:2fa:on" data-do="chat.start2fa">Einschalten</button>`}
        </div>`)}`;
    }
    // Chat-Liste
    return `${abar(`<span class="ttl" style="color:#fff">Chat</span>${ib('camera', 'Kamera', 'chat:cam', 'chat.camera')}${ib('search', 'Suchen', 'chat:search', 'chat.noop')}${ib('more', 'Weitere Optionen', 'chat:listmore', 'chat.listMore')}`, 'colored')}
      ${scroll((w.chats || []).map((c) => {
        const last = c.msgs[c.msgs.length - 1] || {};
        return `<button class="li" data-t="chat:open:${c.id}" data-do="chat.open" data-arg="${c.id}">
          ${avatar(chatTitle(c), { unknown: c.unknown, group: c.group })}
          <span class="li-main"><span class="li-title">${esc(chatTitle(c))}</span><span class="li-sub">${last.me ? ticks(last.ticks) : ''} ${esc(last.text || (last.img ? 'Foto' : ''))}</span></span>
          <span class="li-meta">${esc(last.time || '')}${c.unread ? `<br><span class="badge-n">${c.unread}</span>` : ''}</span></button>`;
      }).join(''))}
      <button class="fab" style="--fab:var(--p-chat)" data-t="chat:new" data-do="chat.noop" aria-label="Neuer Chat">${icon('chat')}</button>`;
  },
  A: {
    noop(P) { P.snack('Im Übungshandy nicht nötig'); },
    open(P, id) { P.w.chatSel = null; P.push('thread', { id }); },
    tapMsg(P) {
      if (P.w.chatSel) P.w.chatSel = null;
    },
    select(P, msgId) {
      const c = chatById(P, P.scr.id);
      P.w.chatSel = { chat: c && c.id, msg: msgId };
    },
    unselect(P) { P.w.chatSel = null; },
    reply(P) { P.w.chatSel = null; P.snack('Antworten: Schreib unten deine Nachricht'); },
    star(P) { P.w.chatSel = null; P.snack('Nachricht markiert'); },
    del(P) {
      P.dialog({
        title: 'Nachricht löschen?',
        buttons: [{ label: 'Abbrechen' }, { label: 'Für mich löschen', t: 'sel:deleteok', do: 'chat.delOk', cls: 'tbtn danger' }],
      });
    },
    delOk(P) {
      const sel = P.w.chatSel;
      const c = sel && chatById(P, sel.chat);
      if (c) c.msgs = c.msgs.filter((m) => m.id !== sel.msg);
      P.w.chatSel = null;
      P.closeOv();
      P.snack('Nachricht gelöscht');
      P.emit('delete', 'msg');
    },
    forward(P) {
      const sel = P.w.chatSel;
      P.w.pick = { mode: 'forward', sel: [], from: sel };
      P.push('pick');
    },
    selMore(P) {
      P.menu([{ label: 'Info', t: 'sel:info', do: 'chat.showInfo' }, { label: 'Kopieren', t: 'sel:copy', do: 'chat.copy' }, { label: 'Anheften', t: 'sel:pin', do: 'chat.copy' }]);
    },
    copy(P) { P.closeOv(); P.w.chatSel = null; P.snack('Kopiert'); },
    showInfo(P) {
      const sel = P.w.chatSel;
      P.closeOv();
      P.w.chatSel = null;
      P.push('info', { chat: sel.chat, msg: sel.msg });
    },
    pickToggle(P, id) {
      const pick = P.w.pick;
      pick.sel = pick.sel.includes(id) ? pick.sel.filter((x) => x !== id) : [...pick.sel, id];
    },
    pickSend(P) {
      const pick = P.w.pick;
      let srcMsg = null;
      if (pick.mode === 'forward' && pick.from) {
        const src = chatById(P, pick.from.chat);
        srcMsg = src && src.msgs.find((m) => m.id === pick.from.msg);
      }
      for (const id of pick.sel) {
        const c = chatById(P, id);
        const m = { id: newId('m'), me: true, time: nowTime(), ticks: 1 };
        if (pick.mode === 'share') { m.img = pick.photo; } else if (srcMsg) { m.text = srcMsg.text; m.img = srcMsg.img; m.fwd = true; }
        c.msgs.push(m);
        P.later(() => { m.ticks = 2; P.draw(); }, 1200);
        P.emit('send', `${pick.mode}:${c.contact || c.id}`, pick.mode === 'share' ? pick.photo : srcMsg && srcMsg.id);
      }
      P.w.chatSel = null;
      const first = pick.sel[0];
      const mode = pick.mode;
      P.w.pick = null;
      P.pop();
      if (mode === 'share') {
        P.ps.stacks.chat = [{ view: 'main' }, { view: 'thread', id: first }];
      }
      P.snack('Gesendet');
    },
    send(P, id) {
      const w = P.w;
      const text = ((w.drafts || {})[id] || '').trim();
      const c = chatById(P, id);
      if (!text) { P.snack('Zum Aufnehmen gedrückt halten'); return; }
      const m = { id: newId('m'), me: true, text, time: nowTime(), ticks: 1 };
      c.msgs.push(m);
      w.drafts[id] = '';
      P.later(() => { m.ticks = 2; P.draw(); }, 1200);
      P.emit('send', `chat:${c.contact || c.id}`, text);
    },
    attach(P, id) {
      P.sheet({
        title: 'Anhängen',
        html: `<div class="share-grid">${[['file', 'Dokument', 'doc'], ['camera', 'Kamera', 'cam'], ['image', 'Galerie', 'gal'], ['location', 'Standort', 'loc'], ['person', 'Kontakt', 'con']].map(([ic, l, k]) =>
          `<button class="appicon" data-t="attach:${k}" data-do="chat.attachPick" data-arg="${k}|${id}"><span class="tile" style="background:#5b47b8">${icon(ic)}</span><span class="nm">${l}</span></button>`).join('')}</div>`,
      });
    },
    attachPick(P, arg) {
      const [k, id] = arg.split('|');
      P.closeOv();
      if (k === 'gal') { P.w.pickTarget = id; P.push('gallerypick'); } else P.snack('Im Übungshandy nicht verfügbar');
    },
    sendPhoto(P, photoId) {
      const id = P.w.pickTarget;
      const c = chatById(P, id);
      const g = (P.w.gallery || []).find((x) => x.id === photoId);
      if (c && g) {
        const m = { id: newId('m'), me: true, img: g.scene, time: nowTime(), ticks: 1 };
        c.msgs.push(m);
        P.later(() => { m.ticks = 2; P.draw(); }, 1200);
        P.emit('send', `share:${c.contact || c.id}`, photoId);
      }
      P.pop();
    },
    camera(P) { P.snack('Kamera ist im Übungshandy ausgeschaltet'); },
    video(P) { P.snack('Videoanrufe gibt es im Übungshandy nicht'); },
    info(P) {
      const c = chatById(P, P.scr.id);
      if (c) P.sheet({ title: chatTitle(c), html: `<p class="empty" style="text-align:left">${c.unknown ? `Nummer: ${esc(c.number)}<br>Nicht in deinen Kontakten gespeichert.` : c.group ? `Gruppe mit ${esc((c.members || []).join(', '))}` : `Gespeichert als „${esc(c.name)}“`}</p>` });
    },
    more(P, id) {
      const c = chatById(P, id);
      const items = [];
      if (c.unknown && !c.saved) items.push({ label: 'Zu Kontakten hinzufügen', t: 'chat:add', do: 'chat.saveAsk', arg: id });
      items.push({ label: 'Kontakt anzeigen', t: 'chat:showcontact', do: 'chat.info' });
      items.push({ label: 'Suchen', t: 'chat:find', do: 'chat.copy' });
      items.push({ label: 'Stummschalten', t: 'chat:mute', do: 'chat.copy' });
      if (!c.group) items.push({ label: c.blocked ? 'Nicht mehr blockieren' : 'Blockieren', t: 'chat:block', do: 'chat.blockAsk', arg: id });
      items.push({ label: 'Melden', t: 'chat:report', do: 'chat.blockAsk', arg: id });
      P.menu(items);
    },
    listMore(P) {
      P.menu([{ label: 'Neue Gruppe', do: 'chat.copy' }, { label: 'Einstellungen', t: 'chat:settings', do: 'chat.settings' }]);
    },
    settings(P) { P.closeOv(); P.push('csettings'); },
    setGo(P, k) { if (k === 'account') P.push('caccount'); else P.snack('Im Übungshandy nicht nötig'); },
    accGo(P, l) { if (l === 'Verifizierung in zwei Schritten') P.push('c2fa', { step: 0 }); else P.snack('Im Übungshandy nicht nötig'); },
    start2fa(P) { P.w.chatPin = ''; P.w.chatPinErr = ''; P.scr.step = 1; },
    save2fa(P) {
      const v = String(P.w.chatPin || '');
      if (!/^\d{6}$/.test(v)) { P.w.chatPinErr = 'Die PIN muss genau 6 Ziffern haben.'; return; }
      P.w.chat2fa = true;
      P.w.chatPin = '';
      P.scr.step = 0;
      P.emit('enable', 'chat:2fa');
      P.snack('Verifizierung in zwei Schritten ist eingeschaltet');
    },
    blockAsk(P, id) {
      const c = chatById(P, id);
      if (c.blocked) {
        c.blocked = false;
        P.closeOv();
        P.emit('unblock', `chat:${id}`);
        return;
      }
      P.dialog({
        title: `${chatTitle(c)} blockieren?`,
        text: 'Blockierte Kontakte können dich nicht mehr anrufen und dir keine Nachrichten mehr schicken.',
        buttons: [{ label: 'Abbrechen' }, { label: 'Blockieren', t: 'chat:blockok', do: 'chat.blockOk', arg: id, cls: 'tbtn danger' }],
      });
    },
    blockOk(P, id) {
      const c = chatById(P, id);
      c.blocked = true;
      c.msgs.push({ id: newId('s'), sys: true, text: 'Du hast diesen Kontakt blockiert.' });
      P.closeOv();
      P.emit('block', `chat:${id}`);
    },
    saveAsk(P, id) {
      const c = chatById(P, id);
      P.w.newContactName = '';
      P.dialog({
        title: 'Kontakt speichern',
        html: `<p>Nummer: ${esc(c.number)}</p><div class="wf"><label for="pi-newContactName">Name</label>
          <input id="pi-newContactName" data-bind="newContactName" placeholder="Name" autocomplete="off"></div>`,
        buttons: [{ label: 'Abbrechen' }, { label: 'Speichern', t: 'chat:saveok', do: 'chat.saveOk', arg: id }],
      });
    },
    saveOk(P, id) {
      const c = chatById(P, id);
      const name = (P.w.newContactName || '').trim() || c.number;
      c.saved = true;
      c.name = name;
      c.unknown = false;
      P.closeOv();
      P.emit('save', `contact:${id}`, name);
    },
    choose(P, optId) {
      const c = chatById(P, P.scr.id);
      const node = dialogNode(c);
      const opt = node && node.opts.find((o) => o.id === optId);
      if (!opt) return;
      c.msgs.push({ id: newId('m'), me: true, text: opt.text, time: nowTime(), ticks: 3 });
      c.dnode = opt.next || null;
      P.emit('choose', `opt:${opt.id}`);
      const next = c.dnode && c.dialog.nodes[c.dnode];
      if (next && next.msgs) {
        // In Gruppen: Absendername aus dem Dialog (who) oder vom letzten fremden Absender übernehmen
        const lastWho = [...c.msgs].reverse().find((m) => !m.me && m.who);
        const who = next.who || (c.group ? (c.dialog.who || (lastWho && lastWho.who)) : undefined);
        for (const t of next.msgs) c.msgs.push({ id: newId('m'), me: false, who, text: t, time: nowTime() });
      }
      if (!next) c.dialog = null;
    },
    link(P, url) {
      P.open('browser', 'page', { url });
      P.emit('tap', `link:${url}`);
    },
    call(P, id) {
      const c = chatById(P, id);
      const key = `chat:${id}`;
      P.emit('call', key);
      startCall(P, key, chatTitle(c), c.unknown ? '' : c.number || '');
    },
  },
};

// =====================================================================
// NACHRICHTEN (SMS)
// =====================================================================
function smsById(P, id) {
  return (P.w.sms || []).find((c) => c.id === id);
}

const sms = {
  name: 'Nachrichten', icon: 'sms', color: '#2b6fb8',
  badge: (P) => (P.w.sms || []).filter((c) => c.unread).length,
  onBack(P) {
    if (P.w.smsSel) { P.w.smsSel = null; return true; }
    return false;
  },
  render(P, s) {
    const w = P.w;
    if (s.view === 'thread') {
      const c = smsById(P, s.id);
      if (!c) return `${abar(backBtn())}<p class="empty">Diese Unterhaltung wurde gelöscht.</p>`;
      c.unread = false;
      return `${abar(`${backBtn('sms:back')}${avatar(c.name, { unknown: !c.contact })}<span class="ttl">${esc(c.name)}</span>
          ${ib('phone', 'Anrufen', 'sms:call', 'sms.call', c.id)}${ib('more', 'Weitere Optionen', 'sms:more', 'sms.more', c.id)}`)}
        ${scroll(`<div class="msgs">${c.blocked ? '<div class="bubble sys">Blockiert und als Spam gemeldet</div>' : ''}${c.msgs.map((m, i) => `
          <div class="bubble${m.me ? ' me' : ''}" role="note" data-t="sms:msg:${c.id}:${i}">${linkify(m.text, `link:${c.id}`, 'sms.link')}<span class="meta">${esc(m.time || '')}</span></div>`).join('')}</div>`, { bottom: true })}
        <div class="composer" style="background:#fff"><div class="field-wrap" style="background:var(--p-bg2)"><input id="pi-smsdraft" data-bind="smsDraft" placeholder="SMS schreiben" aria-label="SMS schreiben" autocomplete="off" value="${esc(w.smsDraft || '')}"></div>
        <button class="send" style="background:#2b6fb8" aria-label="Senden" data-t="sms:send" data-do="sms.send" data-arg="${c.id}">${icon('send')}</button></div>`;
    }
    const selId = w.smsSel;
    const head = selId
      ? abar(`${ib('close', 'Auswahl aufheben', 'sms:unselect', 'sms.unselect')}<span class="ttl">1</span>
          ${ib('block', 'Blockieren', 'sms:block', 'sms.blockAsk', selId)}${ib('trash', 'Löschen', 'sms:delete', 'sms.delAsk', selId)}${ib('more', 'Weitere Optionen', 'sms:selmore', 'sms.selMore', selId)}`, 'selbar colored')
      : abar(`<span class="ttl">Nachrichten</span>${ib('search', 'Suchen', 'sms:search', 'sms.noop')}${ib('more', 'Weitere Optionen', 'sms:listmore', 'sms.listMore')}`);
    return `${head}${scroll((w.sms || []).map((c) => {
      const last = c.msgs[c.msgs.length - 1] || {};
      return `<button class="li${c.unread ? ' unread' : ''}${selId === c.id ? ' selected' : ''}" data-t="sms:conv:${c.id}" data-do="sms.open" data-lp="sms.select" data-arg="${c.id}">
        ${avatar(c.name, { unknown: !c.contact })}<span class="li-main"><span class="li-title">${esc(c.name)}</span><span class="li-sub">${esc(last.text || '')}</span></span>
        <span class="li-meta">${esc(last.time || '')}</span></button>`;
    }).join('') || '<p class="empty">Keine Unterhaltungen</p>')}
      <button class="fab" style="--fab:#2b6fb8" data-t="sms:new" data-do="sms.noop" aria-label="Neue Unterhaltung">${icon('chat')}</button>`;
  },
  A: {
    noop(P) { P.snack('Im Übungshandy nicht nötig'); },
    open(P, id) {
      if (P.w.smsSel) { P.w.smsSel = P.w.smsSel === id ? null : id; return; }
      P.push('thread', { id });
    },
    select(P, id) { P.w.smsSel = id; },
    unselect(P) { P.w.smsSel = null; },
    listMore(P) { P.menu([{ label: 'Spam und blockiert', do: 'sms.noopClose' }, { label: 'Einstellungen', do: 'sms.noopClose' }]); },
    noopClose(P) { P.closeOv(); P.snack('Im Übungshandy nicht nötig'); },
    selMore(P, id) { P.menu([{ label: 'Als gelesen markieren', do: 'sms.noopClose' }, { label: 'Archivieren', t: 'sms:archive', do: 'sms.noopClose' }, { label: 'Blockieren', t: 'sms:block', do: 'sms.blockAsk', arg: id }]); },
    more(P, id) {
      P.menu([{ label: 'Details', do: 'sms.noopClose' }, { label: 'Blockieren und Spam melden', t: 'sms:block', do: 'sms.blockAsk', arg: id }, { label: 'Löschen', t: 'sms:delete', do: 'sms.delAsk', arg: id }]);
    },
    blockAsk(P, id) {
      const c = smsById(P, id);
      P.w.smsSpam = true;
      P.dialog({
        title: `${c.name} blockieren?`,
        html: `<p>Du bekommst von dieser Nummer keine Anrufe und Nachrichten mehr.</p>
          <label class="wcheck"><input type="checkbox" id="pi-smsSpam" data-bind="smsSpam" checked> Als Spam melden</label>`,
        buttons: [{ label: 'Abbrechen' }, { label: 'OK', t: 'sms:blockok', do: 'sms.blockOk', arg: id }],
      });
    },
    blockOk(P, id) {
      const c = smsById(P, id);
      c.blocked = true;
      P.closeOv();
      P.emit('block', `sms:${id}`, !!P.w.smsSpam);
      if (P.w.smsSpam) P.emit('spam', `sms:${id}`);
      P.snack(P.w.smsSpam ? 'Blockiert und als Spam gemeldet' : 'Blockiert');
    },
    delAsk(P, id) {
      P.dialog({
        title: 'Unterhaltung löschen?',
        buttons: [{ label: 'Abbrechen' }, { label: 'Löschen', t: 'sms:deleteok', do: 'sms.delOk', arg: id, cls: 'tbtn danger' }],
      });
    },
    delOk(P, id) {
      P.w.sms = (P.w.sms || []).filter((c) => c.id !== id);
      P.w.smsSel = null;
      P.closeOv();
      if (P.scr.view === 'thread') P.pop();
      P.emit('delete', `sms:${id}`);
      P.snack('Unterhaltung gelöscht');
    },
    link(P, url) {
      P.open('browser', 'page', { url });
    },
    call(P, id) {
      const c = smsById(P, id);
      P.emit('call', `sms:${id}`);
      startCall(P, `sms:${id}`, c.name, '');
    },
    send(P, id) {
      const c = smsById(P, id);
      const t = (P.w.smsDraft || '').trim();
      if (!t) return;
      c.msgs.push({ me: true, text: t, time: nowTime() });
      P.w.smsDraft = '';
      P.emit('send', `sms:${id}`, t);
    },
  },
};

// =====================================================================
// TELEFON
// =====================================================================
function script(P, key) {
  return (P.w.scripts || {})[key];
}

function startCall(P, key, name, number) {
  P.open('phone', 'call', { key, name, number, dir: 'out', state: 'ringing', talk: [] });
  const s = P.scr;
  const sc = script(P, key);
  (P.w.callLog = P.w.callLog || []).unshift({ name, dir: 'out', time: nowTime() });
  if (sc && !sc.unreachable) {
    P.later(() => {
      if (s.state !== 'ringing') return;
      s.state = 'talk';
      enterNode(P, s, sc.start);
      P.draw();
    }, sc.ringMs || 1300);
  } else {
    P.later(() => {
      if (s.state !== 'ringing') return;
      s.state = 'ended';
      s.talk.push({ text: 'Der Teilnehmer ist zurzeit nicht erreichbar.' });
      if (sc && sc.after) sc.after.forEach((a) => {
        const c = (P.w.chats || []).find((x) => x.id === a.chat);
        if (c) a.msgs.forEach((t) => c.msgs.push({ id: newId('m'), text: t, time: nowTime() }));
      });
      P.emit('unreachable', `call:${key}`);
      P.draw();
    }, 2200);
  }
}

function enterNode(P, s, nodeId) {
  const sc = script(P, s.key);
  const node = sc && sc.nodes[nodeId];
  s.node = nodeId;
  if (!node) return;
  for (const line of node.lines || []) s.talk.push({ who: s.name, text: line });
  if (node.push) P.ps.push = JSON.parse(JSON.stringify(node.push));
  P.emit('callnode', `${s.key}:${nodeId}`);
  if (node.theyHangup) {
    s.state = 'ended';
    s.talk.push({ text: 'Anruf beendet.' });
  }
}

const phone = {
  name: 'Telefon', icon: 'phone', color: '#1e8f5a',
  render(P, s) {
    const w = P.w;
    if (s.view === 'call') {
      const sc = script(P, s.key);
      const node = sc && s.node && sc.nodes[s.node];
      const opts = s.state === 'talk' && node && node.opts ? node.opts : [];
      const status = s.state === 'ringing' ? (s.dir === 'in' ? 'Eingehender Anruf' : 'Wird angerufen …') : s.state === 'talk' ? 'Im Gespräch' : 'Anruf beendet';
      const actions = s.state === 'ringing' && s.dir === 'in'
        ? `<span class="round-lbl"><button class="round red" data-t="call:decline" data-do="phone.hangup" aria-label="Ablehnen">${icon('phoneDown')}</button>Ablehnen</span>
           <span class="round-lbl"><button class="round green" data-t="call:accept" data-do="phone.accept" aria-label="Annehmen">${icon('phone')}</button>Annehmen</span>`
        : s.state === 'ended'
          ? `<span class="round-lbl"><button class="round grey" data-t="call:close" data-do="phone.close" aria-label="Schließen">${icon('close')}</button>Schließen</span>`
          : `<span class="round-lbl"><button class="round red" data-t="call:hangup" data-do="phone.hangup" aria-label="Auflegen">${icon('phoneDown')}</button>Auflegen</span>`;
      return {
        dark: true,
        html: `<div class="call">
          <div class="call-top">${avatar(s.name || '?', { unknown: !s.contact })}<b>${esc(s.name)}</b><span>${esc(s.number || '')}${s.number ? ' · ' : ''}${status}</span></div>
          <div class="call-talk" aria-live="polite">${s.talk.map((t) => `<div class="say${t.me ? ' me' : ''}">${t.who && !t.me ? `<b>${esc(t.who)}</b>` : ''}${t.me ? '<b>Du</b>' : ''}${esc(t.text)}</div>`).join('')}</div>
          ${opts.length ? `<div class="call-opts">${opts.map((o) => `<button class="reply-opt" data-t="opt:${o.id}" data-do="phone.choose" data-arg="${o.id}">${esc(o.text)}</button>`).join('')}</div>` : ''}
          <div class="call-actions">${actions}</div></div>`,
      };
    }
    if (s.view === 'contact') {
      const c = (w.contacts || []).find((x) => x.id === s.id) || {};
      return `${abar(`${backBtn()}<span class="ttl"></span>${ib('pencil', 'Bearbeiten', 'contact:edit', 'phone.noop')}${ib('more', 'Weitere Optionen', 'contact:more', 'phone.noop')}`)}
        ${scroll(`<div style="text-align:center;padding:1.2rem 0">${avatar(c.name || '?', { color: c.color }).replace('class="avatar"', 'class="avatar" style="width:4.5rem;height:4.5rem;margin:0 auto;font-size:1.6rem;background:' + (c.color || '#3d6fb6') + '"')}
            <div style="font-size:1.3rem;font-weight:700;margin-top:.5rem">${esc(c.name || '')}</div></div>
          <div style="display:flex;justify-content:center;gap:1.6rem;padding-bottom:1rem;border-bottom:1px solid var(--p-line)">
            <span class="round-lbl" style="color:var(--p-green)"><button class="round green" data-t="call:contact:${c.id}" data-do="phone.callContact" data-arg="${c.id}" aria-label="${esc(c.name)} anrufen">${icon('phone')}</button>Anrufen</span>
            <span class="round-lbl" style="color:var(--p-accent)"><button class="round" style="background:#2b6fb8" data-t="contact:sms" data-do="phone.noop" aria-label="SMS">${icon('sms')}</button>SMS</span>
          </div>
          <div class="li" style="cursor:default"><span class="li-ico">${icon('phone')}</span><span class="li-main"><span class="li-title">${esc(c.tel || '')}</span><span class="li-sub">Mobil</span></span></div>`)}`;
    }
    const tab = s.tab || 'contacts';
    let body;
    if (tab === 'keypad') {
      body = `<div class="dial-num" aria-live="polite">${esc(w.dial || '')}</div>
        <div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => `<button data-t="key:${k}" data-do="phone.key" data-arg="${k}">${k}</button>`).join('')}</div>
        <div style="display:flex;justify-content:center;gap:1.5rem;align-items:center;padding:.4rem 0">
          <button class="round green" data-t="call:dial" data-do="phone.dial" aria-label="Anrufen">${icon('phone')}</button>
          ${ib('arrowLeft', 'Ziffer löschen', 'key:del', 'phone.del')}</div>`;
    } else if (tab === 'recent') {
      body = (w.callLog || []).map((l) => `<div class="li" style="cursor:default">${avatar(l.name)}<span class="li-main"><span class="li-title">${esc(l.name)}</span><span class="li-sub">${l.dir === 'in' ? 'Eingehend' : 'Ausgehend'} · ${esc(l.time)}</span></span></div>`).join('') || '<p class="empty">Keine Anrufe</p>';
    } else {
      body = `<div class="sect">Kontakte</div>${(w.contacts || []).map((c) => `<button class="li" data-t="contact:${c.id}" data-do="phone.contact" data-arg="${c.id}">
        ${avatar(c.name, { color: c.color })}<span class="li-main"><span class="li-title">${esc(c.name)}</span></span></button>`).join('')}`;
    }
    const tabBtn = (id, ic, l) => `<button role="tab" aria-selected="${tab === id}" data-t="phone:tab:${id}" data-do="phone.tab" data-arg="${id}">${icon(ic)}${l}</button>`;
    return `${abar(`<div class="set-search" style="flex:1;margin:.3rem">${icon('search')}<span style="color:var(--p-muted)">Kontakte durchsuchen</span></div>${ib('more', 'Weitere Optionen', 'phone:more', 'phone.noop')}`)}
      ${scroll(body)}
      <div class="tabs" role="tablist">${tabBtn('recent', 'clock', 'Anrufliste')}${tabBtn('contacts', 'people', 'Kontakte')}${tabBtn('keypad', 'dialpad', 'Tastenfeld')}</div>`;
  },
  A: {
    noop(P) { P.snack('Im Übungshandy nicht nötig'); },
    tab(P, id) { P.scr.tab = id; },
    contact(P, id) { P.push('contact', { id }); },
    key(P, k) { P.w.dial = (P.w.dial || '') + k; },
    del(P) { P.w.dial = (P.w.dial || '').slice(0, -1); },
    dial(P) {
      const num = (P.w.dial || '').replace(/\s/g, '');
      if (!num) return;
      const c = (P.w.contacts || []).find((x) => (x.tel || '').replace(/\s/g, '') === num);
      const key = c ? `contact:${c.id}` : `num:${num}`;
      P.emit('call', key);
      P.w.dial = '';
      startCall(P, key, c ? c.name : num, c ? c.tel : '');
    },
    callContact(P, id) {
      const c = (P.w.contacts || []).find((x) => x.id === id);
      P.emit('call', `contact:${id}`);
      startCall(P, `contact:${id}`, c.name, c.tel);
      P.scr.contact = true;
    },
    accept(P) {
      const s = P.scr;
      s.state = 'talk';
      P.emit('answer', `call:${s.key}`);
      const sc = script(P, s.key);
      if (sc) enterNode(P, s, sc.start);
    },
    hangup(P) {
      const s = P.scr;
      if (s.state === 'ended') return;
      const wasRinging = s.state === 'ringing';
      s.state = 'ended';
      s.talk.push({ text: wasRinging && s.dir === 'in' ? 'Anruf abgelehnt.' : 'Du hast aufgelegt.' });
      P.emit('hangup', `call:${s.key}`);
    },
    close(P) { P.pop(); },
    choose(P, optId) {
      const s = P.scr;
      const sc = script(P, s.key);
      const node = sc && sc.nodes[s.node];
      const opt = node && node.opts.find((o) => o.id === optId);
      if (!opt) return;
      s.talk.push({ me: true, text: opt.text });
      P.emit('choose', `opt:${opt.id}`);
      if (opt.hangup) {
        s.state = 'ended';
        s.talk.push({ text: 'Du hast aufgelegt.' });
        P.emit('hangup', `call:${s.key}`);
        return;
      }
      if (opt.next) enterNode(P, s, opt.next);
    },
  },
};

export const COMM = { chat, sms, phone };
export { startCall };
