import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grade, isDue, dueIds, pickWarmup, boxCounts, INTERVALS, DAY, startOfDay } from '../js/leitner.js';

const NOW = new Date(2026, 11, 1, 15, 30).getTime();
const day0 = startOfDay(NOW);

test('Intervalle sind 1/3/7/14/30 Tage', () => {
  assert.deepEqual(INTERVALS, [1, 3, 7, 14, 30]);
});

test('neue Karte richtig → Fach 2, fällig in 3 Tagen', () => {
  const c = grade(undefined, true, NOW);
  assert.equal(c.box, 2);
  assert.equal(c.due, day0 + 3 * DAY);
});

test('neue Karte falsch → Fach 1, fällig morgen', () => {
  const c = grade(undefined, false, NOW);
  assert.equal(c.box, 1);
  assert.equal(c.due, day0 + 1 * DAY);
});

test('richtig → ein Fach höher, mit passendem Intervall', () => {
  for (let box = 1; box <= 4; box++) {
    const c = grade({ box, due: 0 }, true, NOW);
    assert.equal(c.box, box + 1);
    assert.equal(c.due, day0 + INTERVALS[box] * DAY);
  }
});

test('Fach 5 bleibt bei richtig in Fach 5 (30 Tage)', () => {
  const c = grade({ box: 5, due: 0 }, true, NOW);
  assert.equal(c.box, 5);
  assert.equal(c.due, day0 + 30 * DAY);
});

test('falsch → zurück in Fach 1, egal aus welchem Fach', () => {
  for (let box = 1; box <= 5; box++) {
    const c = grade({ box, due: 0 }, false, NOW);
    assert.equal(c.box, 1);
    assert.equal(c.due, day0 + DAY);
  }
});

test('fällig und Sortierung: niedrige Fächer zuerst', () => {
  const cards = {
    a: { box: 3, due: NOW - 10 },
    b: { box: 1, due: NOW - 5 },
    c: { box: 2, due: NOW + DAY },
    d: { box: 1, due: NOW - 50 },
  };
  assert.equal(isDue(cards.a, NOW), true);
  assert.equal(isDue(cards.c, NOW), false);
  assert.deepEqual(dueIds(cards, NOW), ['d', 'b', 'a']);
  assert.deepEqual(dueIds(cards, NOW, 2), ['d', 'b']);
});

test('Aufwärmen bevorzugt niedrige Fächer und füllt auf', () => {
  const cards = { x: { box: 4, due: 1 }, y: { box: 1, due: 5 }, z: { box: 2, due: 1 } };
  assert.deepEqual(pickWarmup(cards, ['x', 'y', 'z'], 2), ['y', 'z']);
  const filled = pickWarmup({}, ['p', 'q', 'r'], 2, () => 0);
  assert.deepEqual(filled, ['p', 'q']);
  assert.equal(pickWarmup({}, ['p'], 2).length, 1);
});

test('Fächer zählen', () => {
  assert.deepEqual(boxCounts({ a: { box: 1 }, b: { box: 1 }, c: { box: 5 } }), [2, 0, 0, 0, 1]);
});
