// Freiwilliges Teilen des Fortschritts mit einer Gruppe (Google-Tabelle über Apps-Script).
// Übertragen werden NUR Fortschrittszahlen – keine Antworten, keine Eingaben, keine Notfallnummern.
import { state, save } from './store.js';
import { SYNC_URL } from './config.js';

export const MODULE_IDS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'];

export function syncConfigured() {
  return typeof SYNC_URL === 'string' && /^https:\/\/script\.google(usercontent)?\.com\//.test(SYNC_URL);
}

export function deviceId() {
  if (!state.deviceId) {
    state.deviceId = `d${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    save();
  }
  return state.deviceId;
}

/** Reine Funktion: was geteilt wird (testbar). */
export function buildPayload(st, id) {
  const share = st.share || {};
  const stations = MODULE_IDS.filter((m) => st.done && st.done[m]);
  const stars = Object.values(st.scen || {}).reduce((a, s) => a + (s && s.best ? s.best : 0), 0);
  return {
    group: String(share.group || '').trim().slice(0, 40),
    name: String(share.name || '').trim().slice(0, 30),
    id,
    stations: stations.length,
    list: stations.map((m) => m.slice(1)).join(','),
    stars,
    license: st.lic && st.lic.date ? st.lic.date : '',
  };
}

export function shareActive() {
  const s = state.share || {};
  return !!(s.on && s.group && s.name && syncConfigured());
}

/** Fortschritt senden. Gibt { ok, error } zurück. Fehler sind nie störend für den Ablauf. */
export async function sendProgress() {
  if (!shareActive()) return { ok: false, error: 'off' };
  try {
    const res = await fetch(SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // kein Preflight nötig
      body: JSON.stringify(buildPayload(state, deviceId())),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) return { ok: false, error: data.error || `HTTP ${res.status}` };
    state.share.last = new Date().toISOString();
    save();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'offline' };
  }
}

/** Gruppen-Rangliste laden. */
export async function fetchGroup(group) {
  if (!syncConfigured()) return { ok: false, error: 'nourl' };
  try {
    const res = await fetch(`${SYNC_URL}?group=${encodeURIComponent(String(group).trim())}`);
    const data = await res.json();
    if (!data || data.ok === false) return { ok: false, error: (data && data.error) || 'fehler' };
    return { ok: true, rows: data.rows || [] };
  } catch (e) {
    return { ok: false, error: 'offline' };
  }
}

/** Nach Stationsende oder Prüfung im Hintergrund senden (still). */
export function sendQuietly() {
  if (shareActive()) sendProgress().catch(() => {});
}
