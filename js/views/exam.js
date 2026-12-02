// Abschlussprüfung (#pruefung): 19 vermischte Aufgaben auf Stufe 3 (frei, ohne Hilfen).
// 10 „Echt oder Betrug?“-Kurzfälle, 3 Handlungs-Szenarien im Übungshandy, 6 Wissensfragen.
// Bestanden ab 80 % (16 von 19) → Führerschein mit Name, Datum, Klasse MK und allen Stempeln.
import { icon } from '../icons.js';
import { esc, FICTION, announce, shuffle, today } from '../dom.js';
import { state, save } from '../store.js';
import { sendQuietly } from '../sync.js';
import { MODULES, QUESTIONS, SCENARIOS, moduleById } from '../../content/modules.js';
import { EXAM_CASES } from '../../content/exam.js';
import { questionHtml, evaluate } from './quiz.js';
import { mountScenario } from './scenario.js';

const TOTAL = 19;
const N_CASES = 10;
const N_SCEN = 3;
const PASS = Math.ceil(TOTAL * 0.8); // 16

// Je Handlungs-Aufgabe: erste vorhandene Szenario-ID gewinnt.
const SCEN_SLOTS = [
  ['m6-s4', 'm5-s6'],   // Freigabe ablehnen
  ['m3-s4'],            // Werbung schließen
  ['m2-s1'],            // Foto teilen
];

const svgSmall = (name, size = '1.4rem') => icon(name).replace('<svg', `<svg style="width:${size};height:${size};vertical-align:-3px"`);

/** Stellt die 19 Aufgaben zusammen. Fehlende Szenarien werden durch Wissensfragen ersetzt. */
export function buildExam(rnd = Math.random) {
  const items = [];
  for (const c of shuffle(EXAM_CASES, rnd).slice(0, N_CASES)) items.push({ t: 'q', q: c, module: c.module });
  for (const slot of SCEN_SLOTS.slice(0, N_SCEN)) {
    const id = slot.find((x) => SCENARIOS[x]);
    if (id) items.push({ t: 'scen', sc: { ...SCENARIOS[id].sc, level: 3 }, module: SCENARIOS[id].module });
  }
  const need = TOTAL - items.length;
  for (const id of pickKnowledge(need, rnd)) items.push({ t: 'q', q: QUESTIONS[id].q, module: QUESTIONS[id].module });
  return shuffle(items, rnd);
}

/** Wissensfragen (Auswahl oder Symbol) möglichst aus verschiedenen Stationen, reihum. */
function pickKnowledge(n, rnd) {
  const byMod = {};
  for (const [id, entry] of Object.entries(QUESTIONS)) {
    const kind = entry.q.kind || 'mc';
    if (kind !== 'mc' && kind !== 'sym') continue;
    (byMod[entry.module] = byMod[entry.module] || []).push(id);
  }
  const pools = shuffle(Object.keys(byMod), rnd).map((m) => shuffle(byMod[m], rnd));
  const out = [];
  while (out.length < n && pools.some((p) => p.length)) {
    for (const p of pools) {
      if (out.length >= n) break;
      if (p.length) out.push(p.shift());
    }
  }
  return out;
}

function topbar(progress) {
  return `<header class="topbar"><div class="wrap">
    <div class="topbar-inner">
      <a class="btn btn-ghost" href="#start" aria-label="Zur Übersicht">${icon('arrowLeft')} Übersicht</a>
      <h1>Abschlussprüfung</h1>
    </div>
    ${progress ? '<div class="progress" aria-hidden="true"><span></span></div><p class="progress-label"></p>' : ''}
  </div></header>`;
}

export function renderExam(root) {
  const allDone = MODULES.every((m) => state.done[m.id]);
  let scenarioHandle = null;
  const cleanup = () => { if (scenarioHandle) { scenarioHandle.destroy(); scenarioHandle = null; } };

  if (!allDone) {
    root.innerHTML = `${topbar(false)}<main id="main" class="wrap page" tabindex="-1">
      <div class="card" style="margin-top:1rem">
        <h2>${svgSmall('lock')} Noch gesperrt</h2>
        <p>Die Abschlussprüfung öffnet sich, wenn alle 8 Stationen geschafft sind. Du bist auf einem guten Weg!</p>
        <a class="btn btn-primary" href="#start">${icon('house')} Zur Übersicht</a>
      </div></main>`;
    return cleanup;
  }

  let run = null;

  // ---------- Führerschein ----------
  function licenseHtml() {
    const name = state.name ? esc(state.name) : '<span style="opacity:.7">Dein Name</span>';
    return `<div class="license license-big" role="group" aria-label="Dein Handy-Führerschein">
      <div class="license-head"><span class="license-eu" aria-hidden="true">MK</span>
        <div><div class="license-title">Handy-Führerschein</div><div class="license-sub">Übungsführerschein · Medienkompetenz</div></div></div>
      <div class="license-name" data-lic-name>${name}</div>
      <dl>
        <dt>Klasse</dt><dd>MK – Medienkompetenz</dd>
        <dt>Bestanden am</dt><dd>${esc(state.lic ? state.lic.date : today())}</dd>
        <dt>Stationen</dt><dd>alle 8 geschafft</dd>
      </dl>
      <div class="stamps">${MODULES.map((m) => `<div class="stamp on" title="Station ${m.n}: ${esc(m.title)}" aria-label="Station ${m.n} geschafft">${icon('check')}</div>`).join('')}</div>
    </div>`;
  }

  function showLicense(fresh) {
    cleanup();
    root.innerHTML = `${topbar(false)}<main id="main" class="wrap page" tabindex="-1" data-exam="license">
      <div style="max-width:36rem;margin:1rem auto 0">
        ${fresh ? `<div class="feedback ok" role="status">${icon('checkCircle')}<div><p><b>Bestanden – herzlichen Glückwunsch!</b> ${fresh.score} von ${TOTAL} Aufgaben richtig. Du bist jetzt sicher unterwegs mit deinem Handy.</p></div></div>`
          : `<div class="step-kicker">${icon('idcard')} Dein Führerschein</div>`}
        <div style="margin-top:1rem">${licenseHtml()}</div>
        <form class="card" style="margin-top:1rem" data-form="name">
          <div class="field" style="margin-bottom:.6rem">
            <label for="lic-name">Name für den Führerschein</label>
            <input id="lic-name" name="name" type="text" maxlength="40" autocomplete="name" value="${esc(state.name)}" placeholder="Zum Beispiel: Erika">
          </div>
          <button class="btn btn-primary" type="submit">${icon('check')} Name speichern</button>
          <p class="note" data-saved aria-live="polite" style="margin:.5rem 0 0"></p>
        </form>
        <div class="feedback info" style="margin-top:1rem">${icon('camera')}<div><p><b>Mach einen Screenshot!</b> Drück gleichzeitig kurz <b>Ein/Aus</b> und <b>Leiser</b>. Dann ist dein Führerschein in der Galerie gespeichert.</p></div></div>
        <div class="btn-row" style="margin-top:1rem">
          <button class="btn" data-exam-start="1">${icon('refresh')} Prüfung nochmal machen</button>
          <a class="btn btn-primary" href="#start">${icon('house')} Zur Übersicht</a>
        </div>
        <p class="fiction">${FICTION}</p>
      </div></main>`;
    const form = root.querySelector('[data-form="name"]');
    const input = form.querySelector('input');
    const nameEl = root.querySelector('[data-lic-name]');
    input.addEventListener('input', () => {
      nameEl.innerHTML = input.value.trim() ? esc(input.value.trim()) : '<span style="opacity:.7">Dein Name</span>';
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.name = input.value.trim().slice(0, 40);
      save();
      const msg = state.name ? `Gespeichert: ${state.name}` : 'Name entfernt.';
      form.querySelector('[data-saved]').textContent = msg;
      announce(msg);
    });
    focusMain();
  }

  // ---------- Einstieg ----------
  function showIntro() {
    cleanup();
    root.innerHTML = `${topbar(false)}<main id="main" class="wrap page" tabindex="-1" data-exam="intro">
      <div class="card" style="margin-top:1rem;max-width:40rem">
        <div class="step-kicker">${icon('flag')} Abschlussprüfung</div>
        <h2>Bereit für deinen Führerschein?</h2>
        <p>Jetzt kommt alles gemischt – aus allen Stationen. Ganz ohne Hilfen, wie im echten Leben.</p>
        <ul class="goals-list">
          <li>${icon('warn')}<span>10 Fälle: Echt oder Betrug?</span></li>
          <li>${icon('target')}<span>3 kurze Übungen im Übungshandy</span></li>
          <li>${icon('quiz')}<span>Wissensfragen aus allen Stationen</span></li>
        </ul>
        <p><b>${TOTAL} Aufgaben. Bestanden ab ${PASS} richtigen (80 %).</b> Du kannst die Prüfung jederzeit neu starten – so oft du willst.</p>
        <button class="btn btn-primary btn-big" data-exam-start="1">${icon('arrowRight')} Prüfung starten</button>
      </div></main>`;
    focusMain();
  }

  // ---------- Prüfungsablauf ----------
  function start() {
    cleanup();
    run = { items: buildExam(), i: 0, res: {} };
    root.innerHTML = `${topbar(true)}
      <main id="main" class="wrap module-main" tabindex="-1" data-exam="run"></main>
      <div class="bottombar"><div class="wrap">
        <span class="hint" aria-live="polite"></span>
        <button class="btn btn-primary btn-big" data-nav="next">Weiter ${icon('arrowRight')}</button>
      </div></div>`;
    drawItem();
  }

  function updateBar() {
    const item = run.items[run.i];
    const ready = run.res[run.i] !== undefined;
    const nextBtn = root.querySelector('[data-nav="next"]');
    const hint = root.querySelector('.bottombar .hint');
    nextBtn.disabled = !ready;
    nextBtn.setAttribute('aria-disabled', String(!ready));
    nextBtn.innerHTML = run.i === run.items.length - 1 ? `Auswerten ${icon('arrowRight')}` : `Weiter ${icon('arrowRight')}`;
    hint.textContent = ready ? '' : item.t === 'scen' ? 'Löse die Aufgabe im Übungshandy – oder gib sie auf.' : 'Wähle eine Antwort.';
    root.querySelector('.bottombar').classList.toggle('is-scenario', item.t === 'scen');
    root.querySelector('.progress > span').style.width = `${((run.i + 1) / run.items.length) * 100}%`;
    root.querySelector('.progress-label').textContent = `Aufgabe ${run.i + 1} von ${run.items.length}`;
  }

  function restartLink() {
    return `<p class="note" style="margin-top:1.5rem"><button class="linkbtn" data-exam-start="1">${icon('refresh').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:-2px"')} Prüfung neu starten</button></p>`;
  }

  function shortFeedback(item, correct) {
    const q = item.q;
    if (correct) return `<div class="feedback ok" role="status">${icon('checkCircle')}<div><p><b>Richtig.</b> ${esc(q.why)}</p></div></div>`;
    const right = q.kind === 'real' ? (q.a === 'echt' ? 'Echt' : 'Betrug') : q.kind === 'sym' ? q.opts[q.a].label : q.opts[q.a];
    return `<div class="feedback bad" role="status">${icon('xCircle')}<div><p><b>Nicht ganz – richtig ist: „${esc(right)}“.</b> ${esc(q.why)}</p></div></div>`;
  }

  function qHtml(item) {
    const ans = run.res[run.i];
    let html = questionHtml(item.q, ans ? { choice: ans.choice, correct: ans.correct } : undefined);
    if (ans) html = html.replace(/<div class="feedback[\s\S]*$/, '') + shortFeedback(item, ans.correct);
    return html;
  }

  function drawItem() {
    cleanup();
    const main = root.querySelector('main');
    const item = run.items[run.i];
    main.dataset.item = item.t === 'scen' ? `scen:${item.sc.id}` : `q:${item.q.id}`;
    if (item.t === 'q') {
      const isCase = item.q.kind === 'real';
      main.innerHTML = `<div class="step-kicker">${icon(isCase ? 'warn' : 'quiz')} ${isCase ? 'Echt oder Betrug?' : 'Wissensfrage'}</div>
        <div class="qwrap">${qHtml(item)}</div>${restartLink()}`;
    } else {
      main.innerHTML = `<div class="scenario-host" data-scenario="${esc(item.sc.id)}"></div>
        <div class="btn-row" style="margin-top:1rem" data-giveup-row>
          ${run.res[run.i] === undefined ? `<button class="btn" data-giveup="1">${icon('flag')} Aufgabe aufgeben</button>` : ''}
        </div>
        <div data-scen-fb>${run.res[run.i] !== undefined ? scenFeedback(run.res[run.i]) : ''}</div>${restartLink()}`;
      const host = main.querySelector('.scenario-host');
      const idx = run.i;
      scenarioHandle = mountScenario(host, item.sc, {
        onDone: ({ stars }) => {
          if (run.res[idx] !== undefined || run.i !== idx) return; // nur der erste Abschluss zählt
          run.res[idx] = { correct: stars >= 2, stars };
          const row = main.querySelector('[data-giveup-row]');
          if (row) row.innerHTML = '';
          main.querySelector('[data-scen-fb]').innerHTML = scenFeedback(run.res[idx]);
          announce(run.res[idx].correct ? 'Aufgabe gelöst.' : 'Geschafft, aber eine Falle wurde ausgelöst.');
          updateBar();
        },
      });
    }
    updateBar();
    focusMain();
  }

  function scenFeedback(r) {
    if (r.gaveUp) return `<div class="feedback bad" role="status">${icon('info')}<div><p><b>Aufgegeben.</b> Kein Problem – die Übung findest du in der passenden Station.</p></div></div>`;
    return r.correct
      ? `<div class="feedback ok" role="status">${icon('checkCircle')}<div><p><b>Richtig gelöst.</b> Weiter geht’s.</p></div></div>`
      : `<div class="feedback bad" role="status">${icon('xCircle')}<div><p><b>Geschafft, aber vorher ist eine Falle zugeschnappt.</b> Das zählt diesmal als Fehler.</p></div></div>`;
  }

  function answer(el) {
    const item = run.items[run.i];
    if (item.t !== 'q' || run.res[run.i] !== undefined) return;
    const res = evaluate(item.q, el);
    if (!res) return;
    run.res[run.i] = res;
    root.querySelector('.qwrap').innerHTML = qHtml(item);
    announce(res.correct ? 'Richtig.' : 'Nicht ganz.');
    updateBar();
    const fb = root.querySelector('.qwrap .feedback');
    if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function giveUp() {
    const item = run.items[run.i];
    if (item.t !== 'scen' || run.res[run.i] !== undefined) return;
    run.res[run.i] = { correct: false, gaveUp: true };
    next();
  }

  function next() {
    if (run.res[run.i] === undefined) return;
    if (run.i < run.items.length - 1) { run.i += 1; drawItem(); return; }
    finishExam();
  }

  // ---------- Auswertung ----------
  function finishExam() {
    cleanup();
    const score = run.items.filter((_, i) => run.res[i] && run.res[i].correct).length;
    if (score >= PASS) {
      state.lic = { date: today() };
      sendQuietly();
      save();
      showLicense({ score });
      return;
    }
    const wrongBy = {};
    run.items.forEach((it, i) => {
      if (run.res[i] && run.res[i].correct) return;
      wrongBy[it.module] = (wrongBy[it.module] || 0) + 1;
    });
    const topics = MODULES.filter((m) => wrongBy[m.id]);
    root.innerHTML = `${topbar(false)}<main id="main" class="wrap page" tabindex="-1" data-exam="failed">
      <div style="max-width:40rem;margin:1rem auto 0">
        <div class="step-kicker">${icon('flag')} Auswertung</div>
        <h2>Noch nicht ganz – ${score} von ${TOTAL} richtig</h2>
        <p>Zum Bestehen brauchst du ${PASS} richtige Aufgaben. ${PASS - score <= 3 ? `Dir fehlen nur ${PASS - score}. ` : ''}Schau dir diese Themen nochmal an – dann klappt es beim nächsten Mal.</p>
        <h3>Hier gab es Fehler</h3>
        <ul class="exam-topics" style="list-style:none;padding:0;margin:0;display:grid;gap:.5rem">${topics.map((m) => {
          const mod = moduleById(m.id);
          return `<li class="card" style="display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;padding:.75rem 1rem">
            <span class="stamp" aria-hidden="true" style="width:2.6rem;flex:none">${mod.n}</span>
            <span style="flex:1;min-width:10rem"><b>Station ${mod.n}: ${esc(mod.title)}</b><br><span class="note">${wrongBy[m.id]} Fehler</span></span>
            <a class="btn" href="#${m.id}">${icon('book')} Wiederholen</a></li>`;
        }).join('')}</ul>
        <div class="btn-row" style="margin-top:1.25rem">
          <button class="btn btn-primary btn-big" data-exam-start="1">${icon('refresh')} Prüfung neu starten</button>
          <a class="btn" href="#start">${icon('house')} Zur Übersicht</a>
        </div>
        <p class="note">Tipp: Lieber erst eine Pause machen und eine Station wiederholen. Der Karteikasten hilft auch.</p>
      </div></main>`;
    announce(`Noch nicht bestanden: ${score} von ${TOTAL} richtig.`);
    focusMain();
  }

  function focusMain() {
    const main = root.querySelector('main');
    if (main) main.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-exam-start]')) { start(); return; }
    if (!run) return;
    if (e.target.closest('[data-nav="next"]')) { next(); return; }
    if (e.target.closest('[data-giveup]')) { giveUp(); return; }
    // Klicks im Übungshandy gehören dem Szenario
    if (e.target.closest('.scenario-host')) return;
    const opt = e.target.closest('[data-q]');
    if (opt) answer(opt);
  });

  if (state.lic) showLicense(null);
  else showIntro();
  return cleanup;
}
