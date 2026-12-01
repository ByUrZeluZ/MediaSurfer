// Modul-Ansicht: Vorschau → Aufwärmen → Lernkarten/Szenarien → Transfer → Quiz → Wiederholung → Zusammenfassung.
import { icon } from '../icons.js';
import { esc, FICTION, announce } from '../dom.js';
import { state, save } from '../store.js';
import { grade, pickWarmup } from '../leitner.js';
import { MODULES, QUESTIONS, nextModule } from '../../content/modules.js';
import { questionHtml, evaluate, moveSort } from './quiz.js';
import { visual, handleVisualClick, handleVisualInput } from './visuals.js';
import { mountScenario, starsHtml } from './scenario.js';

const KICK = {
  intro: ['flag', 'Vorschau'],
  warm: ['refresh', 'Aufwärmen: Weißt du das noch?'],
  learn: ['book', 'Lernkarte'],
  scenario: ['target', 'Übung'],
  transfer: ['list', 'Jetzt an deinem eigenen Handy'],
  q: ['quiz', 'Frage'],
  retry: ['refresh', 'Noch einmal: diese Frage'],
  summary: ['sparkle', 'Zusammenfassung'],
};

export function renderModule(root, mod) {
  const data = mod.data;
  // Stand innerhalb der Station merken: Nach Neuladen geht es an derselben Stelle weiter.
  const saved = state.pos && state.pos[mod.id] ? state.pos[mod.id] : null;
  const seq = [{ t: 'intro' }];

  // Aufwärmen ab Modul 2: 2 Fragen aus früheren Modulen, niedrige Fächer bevorzugt
  const earlier = MODULES.filter((m) => m.ready && m.n < mod.n).flatMap((m) => m.data.steps.filter((s) => s.type === 'q').map((s) => s.id));
  const warmIds = saved ? (saved.warm || []).filter((id) => QUESTIONS[id]) : (earlier.length ? pickWarmup(state.cards, earlier, 2) : []);
  for (const id of warmIds) seq.push({ t: 'q', q: QUESTIONS[id].q, warm: true });
  for (const s of data.steps) {
    if (s.type === 'q') seq.push({ t: 'q', q: s });
    else seq.push({ t: s.type, s });
  }
  seq.push({ t: 'summary' });

  const run = {
    i: 0,
    answers: {},        // Index im Ablauf → { choice, correct }
    sorts: {},          // Index → Reihenfolge
    wrong: [],          // falsch beantwortete Fragen (beim ersten Mal)
    retryAdded: false,
    scen: {},           // Szenario-ID → Sterne
    firstTry: { right: 0, total: 0 },
  };
  if (saved) {
    run.answers = saved.answers || {};
    run.scen = saved.scen || {};
    run.firstTry = saved.firstTry || { right: 0, total: 0 };
    run.retryAdded = !!saved.retryAdded;
    run.wrong = (saved.wrong || []).map((id) => QUESTIONS[id] && QUESTIONS[id].q).filter(Boolean);
    if (run.retryAdded && run.wrong.length) seq.splice(seq.length - 1, 0, ...run.wrong.map((q) => ({ t: 'q', q, retry: true })));
    run.i = Math.max(0, Math.min(saved.i || 0, seq.length - 1));
  }

  function persist() {
    state.pos = state.pos && typeof state.pos === 'object' ? state.pos : {};
    if (seq[run.i].t === 'summary') delete state.pos[mod.id];
    else state.pos[mod.id] = { i: run.i, warm: warmIds, answers: run.answers, wrong: run.wrong.map((q) => q.id), retryAdded: run.retryAdded, scen: run.scen, firstTry: run.firstTry };
    save();
  }
  let scenarioHandle = null;

  root.innerHTML = `
    <header class="topbar"><div class="wrap">
      <div class="topbar-inner">
        <a class="btn btn-ghost" href="#start" aria-label="Zur Übersicht">${icon('arrowLeft')} Übersicht</a>
        <h1>${mod.n}. ${esc(mod.title)}</h1>
      </div>
      <div class="progress" aria-hidden="true"><span></span></div>
      <p class="progress-label"></p>
    </div></header>
    <main id="main" class="wrap module-main" tabindex="-1"></main>
    <div class="bottombar"><div class="wrap">
      <button class="btn btn-ghost" data-nav="prev" aria-label="Einen Schritt zurück">${icon('arrowLeft')}</button>
      <span class="hint" aria-live="polite"></span>
      <button class="btn btn-primary btn-big" data-nav="next">Weiter ${icon('arrowRight')}</button>
    </div></div>`;
  const main = root.querySelector('main');
  const bar = root.querySelector('.progress > span');
  const plabel = root.querySelector('.progress-label');
  const hint = root.querySelector('.bottombar .hint');
  const nextBtn = root.querySelector('[data-nav="next"]');
  const prevBtn = root.querySelector('[data-nav="prev"]');

  function stepReady(step, idx) {
    if (step.t === 'q') return !!run.answers[idx];
    if (step.t === 'scenario') return run.scen[step.s.sc.id] !== undefined;
    if (step.t === 'transfer') return !!state.tries[`${mod.id}-transfer`];
    return true;
  }

  function waitText(step) {
    if (step.t === 'q') return 'Wähle eine Antwort.';
    if (step.t === 'scenario') return 'Löse zuerst die Übung – oder überspringe sie.';
    if (step.t === 'transfer') return 'Tippe auf „Erledigt“ oder „Später“.';
    return '';
  }

  function updateBar() {
    const step = seq[run.i];
    const ready = stepReady(step, run.i);
    nextBtn.disabled = !ready;
    nextBtn.setAttribute('aria-disabled', String(!ready));
    hint.textContent = ready ? '' : waitText(step);
    prevBtn.hidden = run.i === 0 || step.t === 'summary';
    root.querySelector('.bottombar').classList.toggle('is-scenario', step.t === 'scenario');
    if (step.t === 'summary') {
      nextBtn.innerHTML = `${icon('house')} Zur Übersicht`;
    } else {
      nextBtn.innerHTML = `Weiter ${icon('arrowRight')}`;
    }
    const total = seq.length;
    bar.style.width = `${((run.i + 1) / total) * 100}%`;
    plabel.textContent = `Schritt ${run.i + 1} von ${total}`;
  }

  function kicker(t) {
    const [ic, label] = KICK[t];
    return `<div class="step-kicker">${icon(ic)} ${label}</div>`;
  }

  function render() {
    if (scenarioHandle) { scenarioHandle.destroy(); scenarioHandle = null; }
    const step = seq[run.i];
    let html = '';
    if (step.t === 'intro') {
      html = `${kicker('intro')}<h2>${esc(mod.title)}</h2>
        <p class="lead">Danach kannst du:</p>
        <ul class="goals-list">${data.goals.map((g) => `<li>${icon('checkCircle')}<span>${esc(g)}</span></li>`).join('')}</ul>
        <p>${icon('clock').replace('<svg', '<svg style="width:1.2rem;height:1.2rem;vertical-align:-3px"')} Dauer: etwa ${esc(data.duration || '10–15 Minuten')}. Du kannst jederzeit eine Pause machen.</p>
        ${earlier.length ? '<p class="note">Zum Start kommen zwei kurze Fragen aus früheren Stationen. So bleibt das Wissen frisch.</p>' : ''}`;
    } else if (step.t === 'learn') {
      const s = step.s;
      html = `${kicker('learn')}<h2>${esc(s.h)}</h2><div class="lead">${s.body}</div>${visual(s.visual)}
        ${s.merke ? `<div class="merke">${icon('bulb')}<div><b>Merke</b><span>${esc(s.merke)}</span></div></div>` : ''}
        ${s.menuHint ? `<p class="note">${icon('search').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:-2px"')} Findest du es nicht? Tippe in den Einstellungen oben auf die Lupe und such nach dem Wort. Je nach Handy heißen Menüs etwas anders.</p>` : ''}`;
    } else if (step.t === 'q') {
      const kind = step.retry ? 'retry' : step.warm ? 'warm' : 'q';
      if (step.q.kind === 'sort' && !run.sorts[run.i]) run.sorts[run.i] = step.q.start || step.q.items.map((_, i) => i).reverse();
      html = `${kicker(kind)}<div class="qwrap">${questionHtml(step.q, run.answers[run.i], run.sorts[run.i])}</div>`;
    } else if (step.t === 'scenario') {
      html = '<div class="scenario-host"></div>';
    } else if (step.t === 'transfer') {
      const st = state.tries[`${mod.id}-transfer`];
      html = `${kicker('transfer')}<h2>Probier es jetzt an deinem echten Handy</h2>
        <p>Nimm dein eigenes Handy und mach diese Schritte. Du kannst dir Zeit lassen.</p>
        <ol class="check-list">${step.s.items.map((it, i) => `<li><span class="n">${i + 1}.</span><span>${esc(it)}</span></li>`).join('')}</ol>
        <p class="note">Findest du etwas nicht? In den Einstellungen oben die Lupe antippen und das Wort eintippen. Je nach Handy-Marke heißen Menüs etwas anders.</p>
        <div class="btn-row">
          <button class="btn ${st === 'done' ? 'btn-primary' : ''}" data-transfer="done" aria-pressed="${st === 'done'}">${icon('check')} Erledigt</button>
          <button class="btn ${st === 'later' ? 'btn-primary' : ''}" data-transfer="later" aria-pressed="${st === 'later'}">${icon('clock')} Später</button>
        </div>
        ${st ? `<div class="feedback ${st === 'done' ? 'ok' : 'info'}" role="status">${icon(st === 'done' ? 'checkCircle' : 'info')}<p>${st === 'done' ? 'Super! Genau so wird es zur Gewohnheit.' : 'In Ordnung. Du findest die Aufgabe später wieder in dieser Station.'}</p></div>` : ''}`;
    } else if (step.t === 'summary') {
      html = summaryHtml();
    }
    main.innerHTML = html;
    if (step.t === 'scenario') {
      const host = main.querySelector('.scenario-host');
      scenarioHandle = mountScenario(host, step.s.sc, {
        onDone: ({ stars, hints }) => {
          const id = step.s.sc.id;
          run.scen[id] = stars;
          const prev = state.scen[id];
          state.scen[id] = { best: Math.max(stars, prev ? prev.best : 0), hints };
          save();
          updateBar();
          persist();
        },
      });
      if (run.scen[step.s.sc.id] === undefined) {
        const skip = document.createElement('p');
        skip.className = 'note';
        skip.innerHTML = '<button class="linkbtn" data-skip="1">Übung überspringen (später nachholen)</button>';
        main.appendChild(skip);
      }
    }
    updateBar();
    persist();
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  function summaryHtml() {
    // Station abschließen
    state.done[mod.id] = true;
    save();
    const merkes = [];
    for (const s of data.steps) {
      if (s.type === 'learn' && s.merke) merkes.push(s.merke);
      if (s.type === 'scenario' && s.sc.debrief && s.sc.debrief.merke) merkes.push(s.sc.debrief.merke);
    }
    const uniq = [...new Set(merkes)];
    const scens = data.steps.filter((s) => s.type === 'scenario');
    const next = nextModule(mod.id);
    return `${kicker('summary')}
      <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
        <div class="stamp on" style="width:5.5rem;height:5.5rem;font-size:1.6rem;flex:none" aria-hidden="true">${mod.n}</div>
        <div><h2 style="margin:0">Station ${mod.n} geschafft!</h2><p style="margin:0">Dein Führerschein hat einen neuen Stempel.</p></div>
      </div>
      <div class="summary-stats">
        <div class="stat"><b>${run.firstTry.right} / ${run.firstTry.total}</b>Fragen beim ersten Mal richtig</div>
        <div class="stat"><b>${scens.filter((s) => run.scen[s.sc.id] !== undefined && run.scen[s.sc.id] > 0).length} / ${scens.length}</b>Übungen gelöst</div>
        <div class="stat"><b>${state.tries[`${mod.id}-transfer`] === 'done' ? '✓' : 'später'}</b>Aufgabe am eigenen Handy</div>
      </div>
      ${scens.length ? `<h3>Deine Übungen</h3><ul class="goals-list">${scens.map((s) => {
        const n = run.scen[s.sc.id];
        return `<li>${icon('target')}<span>${esc(s.sc.title)}: ${n ? starsHtml(n) : 'übersprungen – du kannst sie jederzeit nachholen'}</span></li>`;
      }).join('')}</ul><p class="note">Sterne sind nur zur Freude: 3 Sterne = ohne Hilfe, 2 = mit Tipps, 1 = geschafft.</p>` : ''}
      <h3>Alle Merksätze dieser Station</h3>
      <ul class="merke-list">${uniq.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      <p class="note">Die Fragen kommen in den nächsten Tagen im Karteikasten wieder. So bleibt alles im Kopf.</p>
      ${next ? `<a class="btn btn-primary" href="#${next.id}">Weiter zu Station ${next.n}: ${esc(next.title)} ${icon('arrowRight')}</a>` : ''}
      <p class="fiction">${FICTION}</p>`;
  }

  function answer(el) {
    const step = seq[run.i];
    if (step.t !== 'q' || run.answers[run.i]) return;
    const res = evaluate(step.q, el, run.sorts[run.i]);
    if (!res) return;
    run.answers[run.i] = res;
    if (!step.retry) {
      state.cards[step.q.id] = grade(state.cards[step.q.id], res.correct);
      save();
      if (!step.warm) {
        run.firstTry.total += 1;
        if (res.correct) run.firstTry.right += 1;
        else run.wrong.push(step.q);
      }
    }
    main.querySelector('.qwrap').innerHTML = questionHtml(step.q, res, run.sorts[run.i]);
    announce(res.correct ? 'Richtig.' : 'Nicht ganz. Die Erklärung steht unter den Antworten.');
    updateBar();
    persist();
    const fb = main.querySelector('.feedback');
    if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function next() {
    const step = seq[run.i];
    if (step.t === 'summary') { location.hash = '#start'; return; }
    if (!stepReady(step, run.i)) return;
    // Vor der Zusammenfassung: falsch beantwortete Fragen einmal wiederholen
    if (seq[run.i + 1] && seq[run.i + 1].t === 'summary' && !run.retryAdded) {
      run.retryAdded = true;
      if (run.wrong.length) {
        seq.splice(run.i + 1, 0, ...run.wrong.map((q) => ({ t: 'q', q, retry: true })));
      }
    }
    run.i += 1;
    render();
  }

  root.addEventListener('click', (e) => {
    if (handleVisualClick(e)) return;
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      if (nav.dataset.nav === 'next') next();
      if (nav.dataset.nav === 'prev' && run.i > 0) { run.i -= 1; render(); }
      return;
    }
    const tr = e.target.closest('[data-transfer]');
    if (tr) {
      state.tries[`${mod.id}-transfer`] = tr.dataset.transfer;
      save();
      render();
      return;
    }
    if (e.target.closest('[data-skip]')) {
      const step = seq[run.i];
      run.scen[step.s.sc.id] = 0;
      next();
      return;
    }
    const sortBtn = e.target.closest('[data-sort]');
    if (sortBtn) {
      const pos = Number(sortBtn.dataset.pos);
      run.sorts[run.i] = moveSort(run.sorts[run.i], pos, sortBtn.dataset.sort);
      const step = seq[run.i];
      main.querySelector('.qwrap').innerHTML = questionHtml(step.q, run.answers[run.i], run.sorts[run.i]);
      const again = main.querySelector(`[data-sort="${sortBtn.dataset.sort}"][data-pos="${sortBtn.dataset.sort === 'up' ? pos - 1 : pos + 1}"]`);
      if (again && !again.disabled) again.focus();
      return;
    }
    const opt = e.target.closest('[data-q]');
    if (opt) answer(opt);
  });
  root.addEventListener('input', handleVisualInput);

  render();
  return () => { if (scenarioHandle) scenarioHandle.destroy(); };
}
