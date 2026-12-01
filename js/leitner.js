// Leitner-Karteikasten: 5 Fächer, fällig nach 1, 3, 7, 14, 30 Tagen.
// Reine Funktionen ohne DOM und ohne Speicher, damit sie testbar sind.

export const INTERVALS = [1, 3, 7, 14, 30];
export const DAY = 24 * 60 * 60 * 1000;

export function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Neue Karte bzw. Karte nach einer Antwort. Neue Karten gelten als Fach 1. */
export function grade(card, correct, now = Date.now()) {
  const box = card && card.box ? card.box : 1;
  const next = correct ? Math.min(5, (card ? box + 1 : 2)) : 1;
  return { box: next, due: startOfDay(now) + INTERVALS[next - 1] * DAY };
}

export function isDue(card, now = Date.now()) {
  return !!card && card.due <= now;
}

function byPriority(cards) {
  return (a, b) => (cards[a].box - cards[b].box) || (cards[a].due - cards[b].due) || (a < b ? -1 : 1);
}

/** Fällige Karten-IDs, niedrigste Fächer zuerst. */
export function dueIds(cards, now = Date.now(), max = Infinity) {
  return Object.keys(cards || {})
    .filter((id) => isDue(cards[id], now))
    .sort(byPriority(cards))
    .slice(0, max);
}

/**
 * Aufwärm-Fragen: bevorzugt Karten aus niedrigen Fächern.
 * eligible = IDs der Fragen aus früheren Modulen. Fehlen Karten, wird mit
 * noch nie beantworteten Fragen aufgefüllt (rnd ist austauschbar für Tests).
 */
export function pickWarmup(cards, eligible, n = 2, rnd = Math.random) {
  const known = eligible.filter((id) => cards && cards[id]).sort(byPriority(cards));
  const picked = known.slice(0, n);
  if (picked.length < n) {
    const rest = eligible.filter((id) => !picked.includes(id));
    while (picked.length < n && rest.length) {
      picked.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
    }
  }
  return picked;
}

/** Anzahl Karten je Fach (Index 0 = Fach 1). */
export function boxCounts(cards) {
  const c = [0, 0, 0, 0, 0];
  for (const id of Object.keys(cards || {})) {
    const b = cards[id].box;
    if (b >= 1 && b <= 5) c[b - 1]++;
  }
  return c;
}
