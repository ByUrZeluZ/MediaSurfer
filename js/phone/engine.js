// Szenario-Zustandsautomat: Ziele, Fallen, Hilfen, Sterne.
// Kein DOM. Das Übungshandy meldet Ereignisse, die Engine bewertet sie.
//
// Ereignis: { type: 'tap'|'longpress'|'swipe'|'input'|'toggle'|'call'|'send'|'submit'|..., target: string, value?: any }
// Ziel:    { id, label, event?, target?, value?, check?(ps, run), hl?: string[], ask?: {...} }
// Falle:   { id?, event?, target?, value?, check?, count?, soft?, msg }

function matchOne(pattern, v) {
  if (pattern === undefined) return true;
  if (Array.isArray(pattern)) return pattern.some((p) => matchOne(p, v));
  if (pattern instanceof RegExp) return typeof v === 'string' && pattern.test(v);
  if (typeof pattern === 'function') return !!pattern(v);
  return pattern === v;
}

export function matches(rule, ev) {
  if (!ev) return false;
  if (rule.event === undefined && rule.target === undefined) return false;
  return matchOne(rule.event, ev.type) && matchOne(rule.target, ev.target) &&
    (!('value' in rule) || matchOne(rule.value, ev.value));
}

export function createRun(sc) {
  return {
    sc,
    level: sc.level || 2,
    done: new Set(),
    hintsUsed: 0,
    hintStage: 0,
    trapped: false,
    trapsHit: [],
    counts: {},
    softShown: new Set(),
    finished: false,
    attempts: 1,
  };
}

/** Darf dieses Ziel jetzt erfüllt werden? (bei ordered: alle vorherigen erledigt) */
function available(run, goal, index) {
  if (goal.after) {
    const deps = Array.isArray(goal.after) ? goal.after : [goal.after];
    if (!deps.every((d) => run.done.has(d))) return false;
  }
  if (run.sc.ordered) {
    return run.sc.goals.slice(0, index).every((g) => run.done.has(g.id));
  }
  return true;
}

export function nextGoal(run) {
  return run.sc.goals.find((g, i) => !run.done.has(g.id) && available(run, g, i)) || null;
}

/**
 * Ereignis verarbeiten. ps = aktueller Zustand des Übungshandys (für check-Funktionen).
 * Rückgabe: { newGoals: [ids], trap: Falle|null, finished: bool }
 */
export function handle(run, ev, ps) {
  const out = { newGoals: [], trap: null, finished: false };
  if (run.finished) return out;

  // 1. Fallen zuerst: Ein Fehler zählt, auch wenn er zufällig ein Ziel berührt.
  for (const [i, t] of (run.sc.traps || []).entries()) {
    const key = t.id || `trap${i}`;
    const hit = ev ? matches(t, ev) : false;
    const byCheck = t.check ? !!t.check(ps, run) : false;
    if (!hit && !byCheck) continue;
    if (t.count) {
      run.counts[key] = (run.counts[key] || 0) + 1;
      if (run.counts[key] < t.count) continue;
      run.counts[key] = 0;
    }
    if (t.soft) {
      if (t.once && run.softShown.has(key)) continue;
      run.softShown.add(key);
      out.trap = { ...t, key };
      break;
    }
    run.trapped = true;
    run.trapsHit.push(key);
    out.trap = { ...t, key };
    return out; // harte Falle: keine Ziele in diesem Schritt
  }

  // 2. Ziele prüfen (wiederholt, falls ein Ziel ein weiteres freischaltet)
  let changed = true;
  while (changed) {
    changed = false;
    run.sc.goals.forEach((g, i) => {
      if (run.done.has(g.id) || g.ask || !available(run, g, i)) return;
      const ok = (ev && (g.event !== undefined || g.target !== undefined) && matches(g, ev)) ||
        (g.check && g.check(ps, run));
      if (ok) {
        run.done.add(g.id);
        out.newGoals.push(g.id);
        changed = true;
      }
    });
    if (changed) ev = null; // das gleiche Ereignis nicht doppelt zählen
  }

  if (run.sc.goals.every((g) => run.done.has(g.id))) {
    run.finished = true;
    out.finished = true;
  }
  return out;
}

/** Antwort auf eine Ziel-Frage (ask) innerhalb des Szenarios. */
export function answerAsk(run, goalId, choice) {
  const g = run.sc.goals.find((x) => x.id === goalId);
  if (!g || !g.ask) return { correct: false };
  const correct = g.ask.multi
    ? Array.isArray(choice) && choice.length >= (g.ask.min || 1) && choice.every((i) => g.ask.a.includes(i))
    : choice === g.ask.a;
  if (correct) run.done.add(g.id);
  if (run.sc.goals.every((x) => run.done.has(x.id))) run.finished = true;
  return { correct, finished: run.finished };
}

/** Neustart nach harter Falle: Ziele zurücksetzen, Falle und Hilfen bleiben für die Sterne gemerkt. */
export function restart(run) {
  run.done = new Set();
  run.counts = {};
  run.hintStage = 0;
  run.finished = false;
  run.attempts += 1;
}

/** Hilfe-Knopf (Stufe 2): erst Tipp in Worten, dann Stelle hervorheben. */
export function useHint(run) {
  if (run.level !== 2) return null;
  run.hintsUsed += 1;
  const hints = run.sc.hints || [];
  const goal = nextGoal(run);
  const goalHint = goal && goal.hint;
  if (run.hintStage === 0) {
    run.hintStage = 1;
    return { text: goalHint || hints[0] || 'Lies die Aufgabe noch einmal in Ruhe.' };
  }
  run.hintStage = 2;
  return { text: goalHint || hints[0] || '', highlight: true };
}

/** Hervorhebungs-Pfad für das nächste offene Ziel (Stufe 1 immer, Stufe 2 nach zweitem Tipp). */
export function highlightPath(run) {
  if (run.level === 3 || run.finished) return [];
  if (run.level === 2 && run.hintStage < 2) return [];
  const g = nextGoal(run);
  if (!g) return [];
  if (g.hl) return g.hl;
  return typeof g.target === 'string' ? [g.target] : [];
}

/** Nach einem erledigten Ziel startet die Hilfe für das nächste wieder bei Stufe 1. */
export function onGoalProgress(run) {
  if (run.level === 2) run.hintStage = 0;
}

export function stars(run) {
  if (run.trapped) return 1;
  if (run.hintsUsed > 0) return 2;
  return 3;
}

export function progress(run) {
  return { done: run.done.size, total: run.sc.goals.length };
}
