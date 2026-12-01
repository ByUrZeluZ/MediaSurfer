// Erfundene Websites für den Browser im Übungshandy (Etappe 2).
// Gefälschte Formulare sind gesperrt: Eingaben werden nicht gespeichert und nirgends hingeschickt.
// Passwörter werden nur im Arbeitsspeicher gehalten, solange die Übung läuft – nie gespeichert, nie protokolliert.
import { icon, esc } from './ui.js';

export const PAGE_TYPES = {};
export const PAGE_ACTIONS = {};

// ---------------- Passwort-Stärke ----------------
let pwBuffer = '';
const COMMON = ['passwort', 'password', 'hallo', 'qwertz', 'qwerty', 'sommer', 'sonne', 'schatz', 'abc', '123', '111', '000'];
export function strength(pw) {
  const p = String(pw || '');
  const low = p.toLowerCase();
  const words = p.trim().split(/\s+/).filter((x) => x.length >= 2);
  if (p.length < 8) return 'red';
  if (COMMON.some((c) => low.includes(c)) && p.length < 16) return 'red';
  if (/^\d+$/.test(p) || /^[a-zäöüß]+\d{1,4}$/i.test(p)) return 'red';
  if (p.length >= 16 || words.length >= 4) return 'green';
  return 'yellow';
}
const SLABEL = { red: 'Schwach', yellow: 'Mittel', green: 'Stark' };
const SCOLOR = { red: '#b93a12', yellow: '#8a6a00', green: '#23784b' };

PAGE_TYPES.kochtopf = (P) => {
  const k = (P.w.kt = P.w.kt || {});
  if (k.done) {
    return `<div class="web"><div class="site-head" style="background:#b5552b">${icon('note')} Kochtopf-Ideen</div>
      <h3>Willkommen!</h3><p>Dein Konto ist angelegt. Übung: Es wurde nichts gespeichert.</p></div>`;
  }
  const st = pwBuffer ? strength(pwBuffer) : null;
  return `<div class="web"><div class="site-head" style="background:#b5552b">${icon('note')} Kochtopf-Ideen</div>
    <h3>Kostenlos registrieren</h3>
    <div class="fake-warn">Übung: Bitte kein echtes Passwort verwenden! Hier wird nichts gespeichert.</div>
    <div class="wf"><label for="pi-ktmail">E-Mail-Adresse</label><input id="pi-ktmail" data-bind="kt.mail" autocomplete="off" value="${esc(k.mail || 'ich@beispiel.de')}"></div>
    <div class="wf"><label for="pi-ktpw">Passwort</label>
      <input id="pi-ktpw" type="text" autocomplete="off" spellcheck="false" data-secret="browser.pw" value="${esc(pwBuffer)}" aria-describedby="ktmeter">
      <div id="ktmeter" aria-live="polite" style="display:flex;align-items:center;gap:.5rem;font-size:.8rem;margin-top:.2rem">
        <span style="flex:1;height:.45rem;border-radius:99px;background:#e2e5e9;overflow:hidden"><span style="display:block;height:100%;width:${st === 'green' ? 100 : st === 'yellow' ? 60 : st === 'red' ? 25 : 0}%;background:${st ? SCOLOR[st] : 'transparent'}"></span></span>
        <b style="color:${st ? SCOLOR[st] : '#666'}">${st ? SLABEL[st] : 'Noch leer'}</b></div>
      <span style="font-size:.75rem;color:var(--p-muted)">Tipp: Ein Satz aus mehreren Wörtern ist lang und gut zu merken.</span></div>
    ${k.err ? `<p class="err" role="alert" style="color:var(--p-red);font-size:.82rem">${esc(k.err)}</p>` : ''}
    <button class="pbtn" style="width:100%" data-t="kt:register" data-do="browser.ktRegister">Registrieren</button></div>`;
};
PAGE_ACTIONS.pw = (P, value) => {
  pwBuffer = String(value || '');
  P.w.kt = P.w.kt || {};
  P.w.kt.err = '';
};
PAGE_ACTIONS.ktRegister = (P) => {
  const k = (P.w.kt = P.w.kt || {});
  const st = strength(pwBuffer);
  const reused = pwBuffer.trim().toLowerCase() === (P.w.usedPw || '').toLowerCase();
  if (!pwBuffer) { k.err = 'Bitte ein Passwort eingeben.'; return; }
  if (reused) {
    k.err = 'Dieses Passwort nutzt du schon bei deinem E-Mail-Konto. Wähle ein anderes.';
    P.emit('submit', 'kt:register', { strength: st, reused: true });
    return;
  }
  if (st !== 'green') {
    k.err = st === 'red' ? 'Dieses Passwort ist zu leicht zu erraten.' : 'Das geht noch besser: Mach das Passwort länger.';
    P.emit('submit', 'kt:register', { strength: st, reused: false });
    return;
  }
  k.done = true;
  pwBuffer = '';
  P.emit('submit', 'kt:register', { strength: st, reused: false });
};
export function resetSecrets() { pwBuffer = ''; }
