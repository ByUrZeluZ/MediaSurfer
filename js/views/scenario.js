// Szenario-Spieler: verbindet Engine (Ziele/Fallen/Hilfen) mit dem Übungshandy.
import { icon } from '../icons.js';
import { esc, FICTION, announce } from '../dom.js';
import { createPhone } from '../phone/device.js';
import { createRun, handle, useHint, highlightPath, stars as calcStars, restart, answerAsk, onGoalProgress, nextGoal } from '../phone/engine.js';

const LEVEL = {
  1: ['Geführt', 'Die orange Markierung zeigt dir, wo du tippen kannst.'],
  2: ['Mit Tipps', 'Wenn du nicht weiterkommst, tippe auf „Hilfe“.'],
  3: ['Frei', 'Jetzt ganz ohne Hilfe – du schaffst das.'],
};

export function starsHtml(n, label = true) {
  return `<span class="stars" ${label ? `aria-label="${n} von 3 Sternen"` : 'aria-hidden="true"'}>${[1, 2, 3].map((i) => icon(i <= n ? 'starFilled' : 'star', i <= n ? '' : 'off')).join('')}</span>`;
}

/**
 * Baut ein Szenario in `host` auf. onDone({stars, hints}) wird beim Erfolg aufgerufen.
 */
export function mountScenario(host, sc, { onDone } = {}) {
  const run = createRun(sc);
  let hintText = '';
  let askFeedback = null;
  let lastTrap = null;
  let multiSel = [];
  let phone;

  host.innerHTML = `
    <div class="sim">
      <div class="sim-panel card"></div>
      <div class="sim-col"><div class="sim-mini" role="status"></div><div class="sim-device"></div></div>
    </div>`;
  const panel = host.querySelector('.sim-panel');
  const dev = host.querySelector('.sim-device');
  const mini = host.querySelector('.sim-mini');

  function goalsHtml() {
    const show = run.level === 1;
    const total = sc.goals.length;
    const done = run.done.size;
    const nextG = nextGoal(run);
    const items = sc.goals.filter((g) => !g.ask).map((g) => {
      const ok = run.done.has(g.id);
      if (!show && !ok) return '';
      const cls = ok ? 'g-done' : (nextG && nextG.id === g.id ? 'g-next' : 'g-later');
      return `<li class="${cls}">${icon(ok ? 'checkCircle' : 'target', ok ? 'ok' : 'open')}<span>${esc(ok ? (g.doneLabel || g.label) : g.label)}</span></li>`;
    }).join('');
    return `<p class="note" style="margin:0.5rem 0 0"><b>${done} von ${total} erledigt</b></p>
      <div class="progress" aria-hidden="true"><span style="width:${(done / total) * 100}%"></span></div>
      ${items ? `<ul class="sim-goals">${items}</ul>` : ''}`;
  }

  function askHtml() {
    const g = nextGoal(run);
    if (!g || !g.ask || run.finished) return '';
    if (g.ask.multi) {
      return `<div class="sim-ask"><p class="q-text" style="font-size:1rem">${esc(g.ask.q)}</p>
        <div class="opts">${g.ask.opts.map((o, i) => `<button class="opt" data-askmulti="${g.id}" data-i="${i}" aria-pressed="${multiSel.includes(i)}"><span class="mark" aria-hidden="true">${multiSel.includes(i) ? icon('check') : ''}</span><span>${esc(o)}</span></button>`).join('')}</div>
        <button class="btn btn-primary" style="margin-top:.6rem" data-askcheck="${g.id}">Auswahl prüfen</button>
        ${askFeedback ? `<div class="feedback bad" role="status">${icon('info')}<p>${esc(askFeedback)}</p></div>` : ''}</div>`;
    }
    return `<div class="sim-ask"><p class="q-text" style="font-size:1rem">${esc(g.ask.q)}</p>
      <div class="opts">${g.ask.opts.map((o, i) => `<button class="opt" data-ask="${g.id}" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      ${askFeedback ? `<div class="feedback bad" role="status">${icon('info')}<p>${esc(askFeedback)}</p></div>` : ''}</div>`;
  }

  function debriefHtml() {
    const d = sc.debrief || {};
    const n = calcStars(run);
    return `<div class="feedback ok" role="status" tabindex="-1" id="sim-success">${icon('checkCircle')}<div>
        <p><b>Geschafft!</b> ${starsHtml(n)}</p>
        ${(d.good || []).length ? `<p>Gut erkannt: ${esc(d.good.join(' '))}</p>` : ''}
        ${(d.signs || []).length ? `<p><b>Warnzeichen:</b> ${esc(d.signs.join(' · '))}</p>` : ''}
        ${d.extra ? `<p>${esc(typeof d.extra === 'function' ? d.extra(phone.ps) : d.extra)}</p>` : ''}
      </div></div>
      ${d.merke ? `<div class="merke">${icon('bulb')}<div><b>Merke</b><span>${esc(d.merke)}</span></div></div>` : ''}
      ${sc.uses && sc.uses.length ? `<p class="note">Hier hast du Wissen aus früheren Stationen genutzt: ${esc(sc.uses.join(' · '))}</p>` : ''}
      <button class="linkbtn" data-sim="again">Szenario nochmal spielen</button>`;
  }

  function drawPanel() {
    const [lvName, lvHelp] = LEVEL[run.level];
    panel.innerHTML = `
      <div class="step-kicker">${icon('target')} Übung im Übungshandy <span class="level-badge">${icon(run.level === 1 ? 'hand' : run.level === 2 ? 'help' : 'star')} Stufe ${run.level}: ${lvName}</span></div>
      <h2>${esc(sc.title)}</h2>
      ${sc.story ? `<p class="sim-story">${esc(sc.story)}</p>` : ''}
      <p class="task">${esc(sc.task)}</p>
      ${run.finished ? debriefHtml() : `
        ${goalsHtml()}
        ${askHtml()}
        <p class="note lv-help">${esc(lvHelp)}</p>
        <div class="btn-row">
          ${run.level === 2 ? `<button class="btn" data-sim="hint">${icon('help')} Hilfe${run.hintsUsed ? ` (${run.hintsUsed})` : ''}</button>` : ''}
          <button class="btn btn-ghost" data-sim="restart">${icon('refresh')} Neu starten</button>
        </div>
        ${hintText ? `<div class="feedback info sim-hint" role="status">${icon('bulb')}<p>${esc(hintText)}</p></div>` : ''}`}
      <p class="fiction">${FICTION} Nichts, was du hier eingibst, wird gespeichert oder verschickt.</p>`;
    drawMini();
  }

  // Auf dem Handy: die aktuelle Aufgabe bleibt direkt über dem Übungshandy sichtbar.
  function drawMini() {
    if (run.finished) { mini.innerHTML = `<p class="mini-line">${icon('checkCircle')} <b>Geschafft!</b> Die Auswertung steht oben.</p>`; return; }
    const g = nextGoal(run);
    const line = run.level === 1 && g && !g.ask ? g.label : sc.task;
    mini.innerHTML = `<div class="mini-top"><span class="mini-count">${run.done.size}/${sc.goals.length}</span><span class="mini-text">${esc(line)}</span>
        ${run.level === 2 ? `<button class="btn" data-sim="hint" aria-label="Hilfe">${icon('help')}</button>` : ''}</div>
      ${hintText ? `<p class="mini-hint">${icon('bulb')} ${esc(hintText)}</p>` : ''}`;
  }

  function trapHtml(t) {
    const soft = t.soft;
    return `<div class="trap" role="alertdialog" aria-modal="true" aria-labelledby="trap-h">
      <div class="trap-card${soft ? ' soft' : ''}">
        <h3 id="trap-h">${icon(soft ? 'info' : 'warn')}<span>${soft ? 'Gut zu wissen:' : 'Gut, dass das hier passiert ist und nicht in echt:'}</span></h3>
        <p>${esc(t.msg)}</p>
        ${t.tip ? `<div class="merke" style="margin:.5rem 0">${icon('bulb')}<div><b>Merke</b><span>${esc(t.tip)}</span></div></div>` : ''}
        <button class="btn btn-primary btn-block" data-trap="${soft ? 'continue' : 'retry'}">${soft ? 'Weiter üben' : 'Nochmal versuchen'}</button>
      </div></div>`;
  }

  function showTrap(t) {
    lastTrap = t;
    phone.overEl.innerHTML = trapHtml(t);
    const b = phone.overEl.querySelector('button');
    if (b) setTimeout(() => b.focus(), 50);
    announce(t.soft ? `Gut zu wissen: ${t.msg}` : `Achtung: ${t.msg}`);
  }

  function onEvent(ev) {
    if (run.finished || lastTrap) return;
    const r = handle(run, ev, phone.ps);
    if (r.trap) {
      // Falle erst nach dem Neuzeichnen anzeigen
      setTimeout(() => showTrap(r.trap), 0);
    }
    if (r.newGoals.length) {
      hintText = '';
      onGoalProgress(run);
      announce(`Erledigt: ${r.newGoals.map((id) => (sc.goals.find((g) => g.id === id) || {}).label).join(', ')}`);
    }
    if (r.newGoals.length || r.finished) {
      setTimeout(() => {
        drawPanel();
        if (run.finished) finish();
      }, 0);
    }
  }

  function finish() {
    const n = calcStars(run);
    phone.applyHighlight();
    if (onDone) onDone({ stars: n, hints: run.hintsUsed });
    const el = panel.querySelector('#sim-success');
    if (el) {
      el.focus({ preventScroll: true });
      if (window.matchMedia('(max-width: 899px)').matches) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  phone = createPhone(dev, sc, {
    onEvent,
    highlight: () => highlightPath(run),
  });

  host.querySelector('.sim').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.sim === 'hint') {
      const h = useHint(run);
      if (h) {
        hintText = h.highlight ? `${h.text ? `${h.text} ` : ''}Die orange Markierung zeigt dir die Stelle.` : h.text;
        drawPanel();
        phone.applyHighlight();
      }
    }
    if (b.dataset.sim === 'restart' || b.dataset.sim === 'again') {
      if (b.dataset.sim === 'again') {
        run.finished = false;
        run.trapped = false;
        run.hintsUsed = 0;
      }
      restart(run);
      hintText = '';
      askFeedback = null;
      phone.reset();
      drawPanel();
    }
    if (b.dataset.askmulti) {
      const i = Number(b.dataset.i);
      multiSel = multiSel.includes(i) ? multiSel.filter((x) => x !== i) : [...multiSel, i];
      askFeedback = null;
      drawPanel();
      return;
    }
    if (b.dataset.askcheck) {
      const g = sc.goals.find((x) => x.id === b.dataset.askcheck);
      const r = answerAsk(run, g.id, multiSel);
      askFeedback = r.correct ? null : (g.ask.wrong || 'Schau nochmal genau hin.');
      if (r.correct) multiSel = [];
      drawPanel();
      if (run.finished) finish();
      return;
    }
    if (b.dataset.ask) {
      const g = sc.goals.find((x) => x.id === b.dataset.ask);
      const r = answerAsk(run, g.id, Number(b.dataset.i));
      askFeedback = r.correct ? null : (g.ask.wrong || 'Schau nochmal genau hin.');
      drawPanel();
      if (run.finished) finish();
    }
  });

  phone.overEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-trap]');
    if (!b) return;
    const retry = b.dataset.trap === 'retry';
    lastTrap = null;
    phone.overEl.innerHTML = '';
    if (retry) {
      restart(run);
      hintText = '';
      phone.reset();
    }
    drawPanel();
    phone.draw();
  });

  drawPanel();
  host.qa = { run, phone }; // für automatische Tests
  return {
    destroy() { phone.destroy(); },
    get finished() { return run.finished; },
  };
}
