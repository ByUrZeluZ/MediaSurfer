// „Mein Fortschritt“ (#fortschritt) und die Gruppen-Rangliste (#gruppe).
import { icon } from '../icons.js';
import { esc, announce } from '../dom.js';
import { state, save } from '../store.js';
import { boxCounts, dueIds } from '../leitner.js';
import { MODULES } from '../../content/modules.js';
import { starsHtml } from './scenario.js';
import { syncConfigured, sendProgress, fetchGroup, shareActive } from '../sync.js';

function topbar(title) {
  return `<header class="topbar"><div class="wrap"><div class="topbar-inner">
    <a class="btn btn-ghost" href="#start" aria-label="Zur Übersicht">${icon('arrowLeft')} Übersicht</a><h1>${esc(title)}</h1></div></div></header>`;
}

function stationRows() {
  return MODULES.map((m) => {
    const scens = (m.data ? m.data.steps : []).filter((s) => s.type === 'scenario').map((s) => s.sc.id);
    const got = scens.map((id) => (state.scen[id] && state.scen[id].best) || 0);
    const solved = got.filter((n) => n > 0).length;
    const tr = state.tries[`${m.id}-transfer`];
    const done = !!state.done[m.id];
    return `<li class="card" style="display:flex;gap:.75rem;align-items:flex-start;padding:.75rem">
      <span class="stamp${done ? ' on' : ''}" style="width:2.8rem;height:2.8rem;flex:none;font-size:.95rem" aria-hidden="true">${done ? icon('check') : m.n}</span>
      <div style="min-width:0"><b>${m.n}. ${esc(m.title)}</b>
        <div class="note">${done ? 'Geschafft' : 'Noch offen'} · Übungen: ${solved} von ${scens.length}${solved ? ` · ${starsHtml(Math.round(got.filter((n) => n).reduce((a, b) => a + b, 0) / solved))}` : ''}
        · Am eigenen Handy: ${tr === 'done' ? 'erledigt' : tr === 'later' ? 'später' : '–'}</div></div></li>`;
  }).join('');
}

export function renderProgress(root) {
  const doneCount = MODULES.filter((m) => state.done[m.id]).length;
  const starSum = Object.values(state.scen).reduce((a, s) => a + (s.best || 0), 0);
  const counts = boxCounts(state.cards);
  const cards = counts.reduce((a, b) => a + b, 0);
  const share = state.share || (state.share = { on: false, name: state.name || '', group: '' });
  const configured = syncConfigured();

  root.innerHTML = `${topbar('Mein Fortschritt')}<main id="main" class="wrap page" tabindex="-1" style="max-width:48rem">
    <div class="summary-stats" style="margin-top:1rem">
      <div class="stat"><b>${doneCount} / 8</b>Stationen</div>
      <div class="stat"><b>${starSum}</b>Sterne</div>
      <div class="stat"><b>${state.lic ? '✓' : '–'}</b>${state.lic ? `Führerschein seit ${esc(state.lic.date)}` : 'Führerschein'}</div>
    </div>
    <h2>Stationen</h2>
    <ol style="list-style:none;padding:0;display:grid;gap:.5rem">${stationRows()}</ol>
    <h2>Karteikasten</h2>
    <p>${cards ? `${cards} Karten, heute fällig: ${dueIds(state.cards).length}. In Fach 5 (sitzt sicher): ${counts[4]}.` : 'Noch keine Karten. Sie entstehen, wenn du die Fragen einer Station beantwortest.'}</p>

    <section class="card" style="margin-top:1rem" aria-labelledby="share-h">
      <h2 id="share-h">${icon('people').replace('<svg', '<svg style="width:1.4rem;height:1.4rem;vertical-align:-3px"')} Mit der Gruppe teilen</h2>
      ${configured ? `
      <p>Freiwillig: Deine Gruppe sieht dann, wie weit du bist. Geteilt werden <b>nur</b> Spitzname, Zahl der Stationen, Sterne und das Führerschein-Datum. Keine Antworten, keine Eingaben, keine Telefonnummern.</p>
      <form id="share-form">
        <div class="field"><label for="sh-name">Spitzname</label><input id="sh-name" name="name" maxlength="30" autocomplete="nickname" value="${esc(share.name || '')}"></div>
        <div class="field"><label for="sh-group">Gruppen-Code (von der Person, die die Gruppe eingerichtet hat)</label><input id="sh-group" name="group" maxlength="40" autocomplete="off" value="${esc(share.group || '')}"></div>
        <label class="wcheck" style="min-height:3rem"><input type="checkbox" name="on" ${share.on ? 'checked' : ''} style="width:1.4rem;height:1.4rem"> <span>Ja, meinen Fortschritt mit dieser Gruppe teilen</span></label>
        <div class="btn-row"><button class="btn btn-primary" type="submit">${icon('check')} Speichern und senden</button>
          ${share.group ? `<a class="btn" href="#gruppe">${icon('people')} Gruppe ansehen</a>` : ''}</div>
      </form>
      <p class="note" id="share-status">${share.last ? `Zuletzt gesendet: ${new Date(share.last).toLocaleString('de-DE')}` : ''}</p>`
      : '<p class="note">Das Teilen mit einer Gruppe ist in dieser Version nicht eingerichtet.</p>'}
    </section>
  </main>`;

  const form = root.querySelector('#share-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      state.share = { ...state.share, name: String(f.get('name') || '').trim(), group: String(f.get('group') || '').trim(), on: f.get('on') === 'on' };
      save();
      const st = root.querySelector('#share-status');
      if (!state.share.on) { st.textContent = 'Teilen ist aus. Es wird nichts gesendet.'; announce(st.textContent); return; }
      if (!state.share.name || !state.share.group) { st.textContent = 'Bitte Spitzname und Gruppen-Code eintragen.'; announce(st.textContent); return; }
      st.textContent = 'Wird gesendet …';
      const r = await sendProgress();
      st.textContent = r.ok ? 'Gesendet. Deine Gruppe sieht jetzt deinen Stand.' : (r.error === 'offline' ? 'Gerade kein Internet. Es wird beim nächsten Stationsende erneut versucht.' : `Senden hat nicht geklappt (${r.error}). Stimmt der Gruppen-Code?`);
      announce(st.textContent);
      if (r.ok && !root.querySelector('a[href="#gruppe"]')) form.querySelector('.btn-row').insertAdjacentHTML('beforeend', `<a class="btn" href="#gruppe">${icon('people')} Gruppe ansehen</a>`);
    });
  }
}

export function renderGroup(root) {
  const group = (state.share && state.share.group) || '';
  root.innerHTML = `${topbar('Unsere Fahrschule')}<main id="main" class="wrap page" tabindex="-1" style="max-width:48rem">
    <p style="margin-top:1rem">Gruppe: <b>${esc(group || '–')}</b></p><div id="grp"><p>Wird geladen …</p></div>
    <p class="note">Jede Person entscheidet selbst, ob sie teilt. Geteilt werden nur Spitzname, Stationen, Sterne und Führerschein-Datum.</p>
    <a class="btn" href="#fortschritt">${icon('arrowLeft')} Mein Fortschritt</a></main>`;
  const box = root.querySelector('#grp');
  if (!group || !syncConfigured()) {
    box.innerHTML = '<p>Trag zuerst unter „Mein Fortschritt“ einen Gruppen-Code ein.</p>';
    return;
  }
  fetchGroup(group).then((r) => {
    if (!r.ok) { box.innerHTML = `<p>${r.error === 'offline' ? 'Gerade kein Internet.' : 'Die Gruppe konnte nicht geladen werden.'}</p>`; return; }
    if (!r.rows.length) { box.innerHTML = '<p>In dieser Gruppe hat noch niemand geteilt.</p>'; return; }
    const rows = r.rows.slice().sort((a, b) => (b.license ? 1 : 0) - (a.license ? 1 : 0) || b.stations - a.stations || b.stars - a.stars);
    box.innerHTML = `<ol style="list-style:none;padding:0;display:grid;gap:.5rem">${rows.map((x) => `
      <li class="card" style="padding:.75rem;display:flex;gap:.75rem;align-items:center">
        <span class="stamp${x.license ? ' on' : ''}" style="width:2.8rem;height:2.8rem;flex:none;font-size:.95rem" aria-hidden="true">${x.license ? icon('idcard') : esc(String(x.stations))}</span>
        <div style="min-width:0;flex:1"><b>${esc(x.name)}</b>${state.share && x.name === state.share.name ? ' (du)' : ''}
          <div class="progress" aria-hidden="true" style="margin:.35rem 0"><span style="width:${(Number(x.stations) / 8) * 100}%"></span></div>
          <div class="note">${esc(String(x.stations))} von 8 Stationen · ${esc(String(x.stars))} Sterne${x.license ? ` · Führerschein seit ${esc(x.license)}` : ''}</div></div></li>`).join('')}</ol>`;
  });
}

export function shareHint() {
  return shareActive();
}
