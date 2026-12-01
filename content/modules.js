// Übersicht aller 8 Stationen. Stationen ohne Inhalt (ready: false) folgen in Etappe 2.
import m1 from './m1.js';
import m2 from './m2.js';
import m3 from './m3.js';
import m4 from './m4.js';
import m5 from './m5.js';
import m6 from './m6.js';
import m8 from './m8.js';

export const MODULES = [
  { id: 'm1', n: 1, title: 'Handy bedienen', icon: 'phone', ready: true, data: m1 },
  { id: 'm2', n: 2, title: 'Symbole, Anzeigen und Alltags-Digitales', icon: 'gear', ready: true, data: m2 },
  { id: 'm3', n: 3, title: 'Apps sicher nutzen', icon: 'store', ready: true, data: m3 },
  { id: 'm4', n: 4, title: 'Passwörter und Konten', icon: 'lock', ready: true, data: m4 },
  { id: 'm5', n: 5, title: 'Phishing und Betrug', icon: 'warn', ready: true, data: m5 },
  { id: 'm6', n: 6, title: 'Einkaufen und Banking', icon: 'bank', ready: true, data: m6 },
  { id: 'm7', n: 7, title: 'Fake News und KI', icon: 'eye', ready: false },
  { id: 'm8', n: 8, title: 'Notfallplan', icon: 'lifebuoy', ready: true, data: m8 },
];

export const QUESTIONS = {};
for (const m of MODULES) {
  if (!m.ready) continue;
  for (const s of m.data.steps) if (s.type === 'q') QUESTIONS[s.id] = { q: s, module: m.id };
}

export const SCENARIOS = {};
for (const m of MODULES) {
  if (!m.ready) continue;
  for (const s of m.data.steps) if (s.type === 'scenario') SCENARIOS[s.sc.id] = { sc: s.sc, module: m.id };
}

export function moduleById(id) {
  return MODULES.find((m) => m.id === id);
}

/** Status einer Station: done | current | open | locked | soon */
export function stationStatus(state) {
  const out = {};
  let unlocked = true;
  let currentSet = false;
  for (const m of MODULES) {
    if (!m.ready) { out[m.id] = 'soon'; continue; }
    if (state.done[m.id]) { out[m.id] = 'done'; continue; }
    if (unlocked) {
      out[m.id] = currentSet ? 'open' : 'current';
      currentSet = true;
      unlocked = false; // Scaffolding: die nächste wartet auf diese
    } else out[m.id] = 'locked';
  }
  return out;
}

/** Welche Station muss vorher fertig sein? */
export function prerequisite(id) {
  const ready = MODULES.filter((m) => m.ready);
  const i = ready.findIndex((m) => m.id === id);
  return i > 0 ? ready[i - 1] : null;
}

export function nextModule(id) {
  const ready = MODULES.filter((m) => m.ready);
  const i = ready.findIndex((m) => m.id === id);
  return ready[i + 1] || null;
}

export const RULES = [
  'Apps nur aus dem offiziellen App-Laden (Play Store) installieren.',
  'Updates installieren.',
  'Für jedes Konto ein eigenes, langes Passwort.',
  'Codes aus SMS nie weitergeben.',
  'Nicht auf Links in unerwarteten Nachrichten tippen.',
  'Bei Druck und Eile: auflegen, durchatmen, selbst zurückrufen.',
  'Polizei und Bank verlangen nie Geld, PIN oder TAN am Telefon.',
  'Freigaben in der Banking-App nur für eigene Aufträge.',
  'Wer Gutscheinkarten als Bezahlung verlangt, ist ein Betrüger.',
  'Im Zweifel fragen – lieber einmal zu viel.',
];
