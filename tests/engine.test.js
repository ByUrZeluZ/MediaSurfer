import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRun, handle, useHint, highlightPath, stars, restart, nextGoal, answerAsk, matches } from '../js/phone/engine.js';

const sc = {
  id: 't1', level: 2, ordered: true,
  goals: [
    { id: 'press', event: 'longpress', target: 'msg:1', hl: ['app:chat', 'msg:1'], hint: 'Lange drücken.' },
    { id: 'fwd', event: 'tap', target: 'sel:forward' },
    { id: 'sent', event: 'send', target: /^forward:urs$/ },
  ],
  traps: [
    { id: 'del', event: 'tap', target: 'sel:delete', msg: 'Gelöscht.' },
    { id: 'spam', event: 'tap', target: 'weather:screen', count: 3, soft: true, msg: 'Mehrfach tippen hilft nicht.' },
  ],
};

test('matches mit Text, RegExp, Liste und Wert', () => {
  assert.ok(matches({ event: 'tap', target: 'a' }, { type: 'tap', target: 'a' }));
  assert.ok(matches({ event: ['tap', 'longpress'], target: /^a/ }, { type: 'longpress', target: 'abc' }));
  assert.ok(!matches({ event: 'toggle', target: 'qs:torch', value: true }, { type: 'toggle', target: 'qs:torch', value: false }));
  assert.ok(!matches({}, { type: 'tap', target: 'x' }));
});

test('geordnete Ziele werden nur in Reihenfolge erfüllt', () => {
  const run = createRun(sc);
  let r = handle(run, { type: 'tap', target: 'sel:forward' }, {});
  assert.deepEqual(r.newGoals, []);
  r = handle(run, { type: 'longpress', target: 'msg:1' }, {});
  assert.deepEqual(r.newGoals, ['press']);
  handle(run, { type: 'tap', target: 'sel:forward' }, {});
  r = handle(run, { type: 'send', target: 'forward:urs' }, {});
  assert.equal(r.finished, true);
  assert.equal(stars(run), 3);
});

test('harte Falle: markiert, Neustart setzt Ziele zurück, 1 Stern', () => {
  const run = createRun(sc);
  handle(run, { type: 'longpress', target: 'msg:1' }, {});
  const r = handle(run, { type: 'tap', target: 'sel:delete' }, {});
  assert.equal(r.trap.msg, 'Gelöscht.');
  assert.equal(run.trapped, true);
  restart(run);
  assert.equal(run.done.size, 0);
  assert.equal(nextGoal(run).id, 'press');
  handle(run, { type: 'longpress', target: 'msg:1' }, {});
  handle(run, { type: 'tap', target: 'sel:forward' }, {});
  handle(run, { type: 'send', target: 'forward:urs' }, {});
  assert.equal(run.finished, true);
  assert.equal(stars(run), 1);
});

test('weiche Falle mit Zähler löst erst beim n-ten Mal aus und bricht nicht ab', () => {
  const run = createRun(sc);
  assert.equal(handle(run, { type: 'tap', target: 'weather:screen' }, {}).trap, null);
  assert.equal(handle(run, { type: 'tap', target: 'weather:screen' }, {}).trap, null);
  const r = handle(run, { type: 'tap', target: 'weather:screen' }, {});
  assert.equal(r.trap.soft, true);
  assert.equal(run.trapped, false);
});

test('Hilfe zweistufig: erst Text, dann Hervorhebung; zählt für Sterne', () => {
  const run = createRun(sc);
  assert.deepEqual(highlightPath(run), []);
  const h1 = useHint(run);
  assert.equal(h1.text, 'Lange drücken.');
  assert.deepEqual(highlightPath(run), []);
  const h2 = useHint(run);
  assert.equal(h2.highlight, true);
  assert.deepEqual(highlightPath(run), ['app:chat', 'msg:1']);
  handle(run, { type: 'longpress', target: 'msg:1' }, {});
  handle(run, { type: 'tap', target: 'sel:forward' }, {});
  handle(run, { type: 'send', target: 'forward:urs' }, {});
  assert.equal(stars(run), 2);
});

test('Stufe 1 hebt immer hervor, Stufe 3 nie und hat keine Hilfe', () => {
  const r1 = createRun({ ...sc, level: 1 });
  assert.deepEqual(highlightPath(r1), ['app:chat', 'msg:1']);
  const r3 = createRun({ ...sc, level: 3 });
  assert.equal(useHint(r3), null);
  assert.deepEqual(highlightPath(r3), []);
});

test('check-Ziele lesen den Handy-Zustand', () => {
  const run = createRun({ goals: [{ id: 'torch', check: (ps) => ps.torch === true }] });
  assert.equal(handle(run, { type: 'tap', target: 'x' }, { torch: false }).finished, false);
  assert.equal(handle(run, { type: 'tap', target: 'x' }, { torch: true }).finished, true);
});

test('Frage-Ziel im Szenario', () => {
  const run = createRun({ ordered: true, goals: [{ id: 'info', event: 'tap', target: 'info' }, { id: 'q', ask: { q: '?', opts: ['a', 'b'], a: 1 } }] });
  handle(run, { type: 'tap', target: 'info' }, {});
  assert.equal(answerAsk(run, 'q', 0).correct, false);
  const r = answerAsk(run, 'q', 1);
  assert.equal(r.correct, true);
  assert.equal(run.finished, true);
});
