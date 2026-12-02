// Fortschritt nur lokal: ein localStorage-Schlüssel mit JSON.
// Jeder Zugriff in try/catch. Ohne Speicher läuft alles im Arbeitsspeicher weiter.

export const KEY = 'handyfs.v1';

export function defaults() {
  return {
    done: {},          // abgeschlossene Module { m1: true }
    scen: {},          // Szenario-Ergebnisse { "m1-s1": { best: 3, hints: 1 } }
    cards: {},         // Leitner { "m1q2": { box: 2, due: 1733097600000 } }
    tries: {},         // Transfer { "m1-transfer": "done" | "later" }
    size: 1,           // Schriftgröße 1–3
    theme: 'auto',     // auto | light | dark
    name: '',          // für den Führerschein
    notfall: { person: 'Urs', tel: '', bank: '' },
    lic: null,         // { date: "TT.MM.JJJJ" }
    share: { on: false, name: '', group: '', last: null }, // freiwilliges Teilen mit einer Gruppe
    pos: {},           // Stand je Station { m1: { i, answers, … } } – zum Weitermachen nach Neuladen
  };
}

let storageOk = true;

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const probe = '__handyfs_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw);
    const d = defaults();
    return { ...d, ...parsed, notfall: { ...d.notfall, ...(parsed.notfall || {}) } };
  } catch (e) {
    storageOk = false;
    return defaults();
  }
}

export const state = read();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    storageOk = false;
  }
}

export function canStore() {
  return storageOk;
}

export function resetAll() {
  const keep = { size: state.size, theme: state.theme };
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, defaults(), keep);
  save();
}
