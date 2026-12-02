import { test } from 'node:test';
import assert from 'node:assert/strict';

// store.js nutzt localStorage – für den Test reicht ein Minimal-Ersatz
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
const { buildPayload } = await import('../js/sync.js');

test('Teilen überträgt nur Fortschrittszahlen', () => {
  const st = {
    share: { name: '  Erika  ', group: 'Sonnenblume-7342', on: true },
    done: { m1: true, m2: true, m5: true },
    scen: { 'm1-s1': { best: 3, hints: 0 }, 'm2-s1': { best: 2, hints: 1 } },
    lic: { date: '02.12.2026' },
    notfall: { person: 'Urs', tel: '0123', bank: '0456' },
    cards: { m1q1: { box: 2, due: 0 } },
  };
  const p = buildPayload(st, 'dabc123');
  assert.deepEqual(p, { group: 'Sonnenblume-7342', name: 'Erika', id: 'dabc123', stations: 3, list: '1,2,5', stars: 5, license: '02.12.2026' });
  assert.ok(!JSON.stringify(p).includes('0123'));
});

test('ohne Führerschein und ohne Stationen', () => {
  const p = buildPayload({ share: { name: 'X', group: 'G' }, done: {}, scen: {} }, 'd1');
  assert.equal(p.stations, 0);
  assert.equal(p.license, '');
  assert.equal(p.list, '');
});
