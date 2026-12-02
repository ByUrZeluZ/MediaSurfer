// Startseite: Kopfband, Führerschein-Karte, Lernpfad als Straße, Karteikasten, Prüfung, Notfall.
import { icon } from '../icons.js';
import { esc, FICTION } from '../dom.js';
import { state, canStore } from '../store.js';
import { dueIds, boxCounts } from '../leitner.js';
import { MODULES, stationStatus, prerequisite } from '../../content/modules.js';

export function licenseCard(big = false) {
  const allDone = MODULES.every((m) => state.done[m.id]);
  return `<div class="license${big ? ' license-big' : ''}" role="group" aria-label="Führerschein-Karte">
    <div class="license-head"><span class="license-eu" aria-hidden="true">MK</span>
      <div><div class="license-title">Handy-Führerschein</div><div class="license-sub">Klasse MK – Medienkompetenz${state.name ? ` · ${esc(state.name)}` : ''}</div></div></div>
    <div class="stamps">${MODULES.map((m) => `<div class="stamp${state.done[m.id] ? ' on' : ''}" title="Station ${m.n}: ${esc(m.title)}" aria-label="Station ${m.n} ${state.done[m.id] ? 'geschafft' : 'offen'}">${state.done[m.id] ? icon('check') : m.n}</div>`).join('')}</div>
    ${allDone && state.lic ? `<p style="margin:.75rem 0 0"><b>Bestanden am ${esc(state.lic.date)}</b></p>` : ''}
  </div>`;
}

export function renderHome(root) {
  const st = stationStatus(state);
  const next = MODULES.find((m) => st[m.id] === 'current');
  const due = dueIds(state.cards).length;
  const counts = boxCounts(state.cards);
  const maxBox = Math.max(1, ...counts);
  const totalCards = counts.reduce((a, b) => a + b, 0);
  const allDone = MODULES.every((m) => state.done[m.id]);
  const readyDone = MODULES.filter((m) => m.ready).every((m) => state.done[m.id]);

  root.innerHTML = `
    <header class="band"><div class="wrap">
      <h1>Handy-Führerschein</h1>
      <p class="sub">${state.name ? `Schön, dass du da bist, ${esc(state.name)}!` : 'Sicher unterwegs mit Handy, Apps und Internet.'}</p>
      ${next ? `<a class="btn btn-light btn-big" href="#${next.id}">${icon('arrowRight')} ${Object.keys(state.done).length ? 'Weiterlernen' : 'Los geht’s'}: Station ${next.n}</a>`
        : readyDone && !allDone ? `<p class="sub"><b>Alle verfügbaren Stationen geschafft!</b> Weitere Stationen kommen bald.</p>` : ''}
    </div></header>
    <main id="main" class="wrap page" tabindex="-1">
      ${canStore() ? '' : `<div class="feedback info" role="status" style="margin-top:1rem">${icon('info')}<p>Dein Browser speichert gerade nichts (zum Beispiel im privaten Modus). Du kannst trotzdem lernen – der Fortschritt geht nur beim Schließen verloren.</p></div>`}
      <div class="grid-home">
        <div class="stack">
          ${licenseCard()}
          <section aria-labelledby="path-h">
            <h2 id="path-h" style="margin-top:1rem">Dein Lernpfad</h2>
            <ol class="road">${MODULES.map((m) => stationHtml(m, st[m.id])).join('')}</ol>
          </section>
        </div>
        <aside class="stack" aria-label="Wiederholen, Prüfung, Notfall">
          <section class="card" aria-labelledby="box-h">
            <h2 id="box-h">${icon('cards').replace('<svg', '<svg style="width:1.4rem;height:1.4rem;vertical-align:-3px"')} Karteikasten</h2>
            ${totalCards ? `<p class="due-big">Heute fällig: ${due} ${due === 1 ? 'Karte' : 'Karten'}</p>
              <div class="boxes" role="img" aria-label="Karten in den Fächern: ${counts.map((c, i) => `Fach ${i + 1}: ${c}`).join(', ')}">${counts.map((c) => `<span class="bar" style="height:${(c / maxBox) * 100}%"></span>`).join('')}</div>
              <div class="boxes-labels" aria-hidden="true">${counts.map((c, i) => `<span>Fach ${i + 1}<br>${c}</span>`).join('')}</div>
              <p class="note">Richtig beantwortete Karten wandern ein Fach weiter und kommen seltener.</p>
              <a class="btn btn-block ${due ? 'btn-primary' : ''}" href="#wiederholen">${icon('refresh')} ${due ? 'Jetzt wiederholen' : 'Zum Karteikasten'}</a>`
              : '<p>Nach der ersten Station landen die Fragen hier. Dann wiederholst du sie in den nächsten Tagen – so bleibt alles im Kopf.</p>'}
          </section>
          <section class="card" aria-labelledby="exam-h">
            <h2 id="exam-h">${icon('idcard').replace('<svg', '<svg style="width:1.4rem;height:1.4rem;vertical-align:-3px"')} Abschlussprüfung</h2>
            ${allDone ? `<a class="btn btn-primary btn-block" href="#pruefung">Zur Prüfung</a>`
              : `<p>${icon('lock').replace('<svg', '<svg style="width:1.1rem;height:1.1rem;vertical-align:-2px"')} Gesperrt, bis alle 8 Stationen geschafft sind.</p>`}
          </section>
          <a class="btn btn-danger btn-block btn-big" href="#notfall">${icon('lifebuoy')} Notfall: Was tun?</a>
          <a class="btn btn-block" href="#fortschritt">${icon('star')} Mein Fortschritt</a>
          <a class="btn btn-block" href="#einstellungen">${icon('gear')} Einstellungen</a>
          <section class="card" aria-labelledby="how-h">
            <h2 id="how-h">So lernst du hier</h2>
            <div class="how">
              <div>1. Verstehen<small>kurze Lernkarten</small></div>
              <div>2. Üben<small>im Übungshandy</small></div>
              <div>3. Ausprobieren<small>am eigenen Handy</small></div>
              <div>4. Wiederholen<small>im Karteikasten</small></div>
            </div>
            <p style="margin:0"><b>Lieber täglich 10 Minuten als einmal 2 Stunden.</b></p>
          </section>
        </aside>
      </div>
      <p class="fiction">${FICTION} Dein Fortschritt wird nur auf diesem Gerät gespeichert.</p>
    </main>`;
}

function stationHtml(m, status) {
  const labels = {
    done: [icon('checkCircle'), 'Geschafft – nochmal ansehen'],
    current: [icon('arrowRight'), 'Jetzt dran'],
    open: [icon('arrowRight'), 'Offen'],
    locked: [icon('lock'), ''],
    soon: [icon('clock'), 'Kommt bald'],
  };
  const [ic, label] = labels[status];
  let state2 = label;
  if (status === 'locked') {
    const pre = prerequisite(m.id);
    state2 = `Erst Station ${pre ? pre.n : ''} schaffen`;
  }
  const inner = `<span class="station-title">${m.n}. ${esc(m.title)}</span><span class="station-state">${ic} ${esc(state2)}</span>`;
  const link = status === 'done' || status === 'current' || status === 'open';
  return `<li class="station ${status}">
    <span class="sign" aria-hidden="true">${status === 'done' ? icon('check') : m.n}</span>
    <div class="station-body">${link ? `<a class="station-link" href="#${m.id}">${inner}</a>` : `<div class="station-link" aria-disabled="true">${inner}</div>`}</div>
  </li>`;
}
