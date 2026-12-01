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

// ---------------- Online-Shops (Station 6) ----------------
const euro = (n) => `${Number(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
function shopState(P, id) {
  const s = (P.w.shop = P.w.shop || { imp: {}, co: {} });
  return s;
}

PAGE_TYPES.shop = (P, pg) => {
  const st = shopState(P, pg.shop);
  const imp = st.imp[pg.shop];
  return `<div class="web"><div class="site-head" style="background:${pg.color}">${icon('store')} ${esc(pg.brand)}</div>
    ${pg.banner ? `<div style="background:#c8261b;color:#fff;font-weight:700;border-radius:.5rem;padding:.5rem .7rem;margin-bottom:.6rem;font-size:.85rem">${esc(pg.banner)}</div>` : ''}
    <div style="height:7rem;border-radius:.6rem;background:linear-gradient(180deg,#1d2733,#3b4c60);display:grid;place-items:center;color:#9fb3c8;margin-bottom:.6rem">${icon('image').replace('<svg', '<svg style="width:2.5rem;height:2.5rem"')}</div>
    <h3>${esc(pg.product)}</h3>
    ${pg.oldPrice ? `<p style="margin:0;color:var(--p-muted);text-decoration:line-through">${euro(pg.oldPrice)}</p>` : ''}
    <p style="font-size:1.6rem;font-weight:700;margin:.1rem 0 .4rem;color:${pg.oldPrice ? '#c8261b' : 'inherit'}">${euro(pg.price)}</p>
    ${pg.stock ? `<p style="color:#c8261b;font-weight:700;font-size:.85rem">${esc(pg.stock)}</p>` : ''}
    ${(pg.reviews || []).map((r) => `<p style="font-size:.8rem;margin:.2rem 0">★★★★★ „${esc(r)}“</p>`).join('')}
    <p style="font-size:.82rem"><b>Zahlarten:</b> ${esc(pg.paysText)}</p>
    <button class="pbtn" style="width:100%;margin:.4rem 0 1rem" data-t="shop:${pg.shop}:cart" data-do="browser.shopCart" data-arg="${esc(pg.cartUrl)}">In den Warenkorb</button>
    <div style="border-top:1px solid var(--p-line);padding-top:.5rem;font-size:.78rem;color:var(--p-muted)">
      <button class="mail-link" style="font-size:.8rem;min-height:2.75rem" data-t="shop:${pg.shop}:imp" data-do="browser.shopImp" data-arg="${pg.shop}">Impressum</button> · AGB · Datenschutz
      ${imp ? `<div style="background:var(--p-bg2);border-radius:.5rem;padding:.6rem;margin-top:.3rem;color:var(--p-text)" role="region" aria-label="Impressum">${pg.impressum.map((l) => `${esc(l)}<br>`).join('')}</div>` : ''}
    </div></div>`;
};

PAGE_TYPES.checkout = (P, pg) => {
  const st = shopState(P, pg.shop);
  const co = (st.co[pg.shop] = st.co[pg.shop] || { pay: pg.defaultPay, ...Object.fromEntries((pg.extras || []).map((x) => [x.id, x.checked])) });
  if (co.done) {
    return `<div class="web"><div class="site-head" style="background:${pg.color}">${icon('store')} ${esc(pg.brand)}</div>
      <h3>Vielen Dank für deine Bestellung!</h3><p>Zahlart: ${esc((pg.pays.find((p) => p.id === co.pay) || {}).label || '')}</p>
      <p style="font-size:.8rem;color:var(--p-muted)">Übung: Es wurde nichts bestellt.</p></div>`;
  }
  const monthly = (pg.extras || []).filter((x) => co[x.id]).reduce((a, x) => a + x.monthly, 0);
  return `<div class="web"><div class="site-head" style="background:${pg.color}">${icon('store')} ${esc(pg.brand)} · Kasse</div>
    <h3>Deine Bestellung</h3>
    <p style="display:flex;justify-content:space-between"><span>${esc(pg.product)}</span><b>${euro(pg.price)}</b></p>
    ${(pg.extras || []).map((x) => `<label class="wcheck"><input type="checkbox" id="pi-co-${x.id}" data-bind="shop.co.${pg.shop}.${x.id}" ${co[x.id] ? 'checked' : ''}> <span>${esc(x.label)} <b>(${euro(x.monthly)} pro Monat)</b></span></label>`).join('')}
    <div class="wf"><span style="font-weight:700;font-size:.82rem">Zahlart</span><div class="slots">${pg.pays.map((p) => `<button class="slot" data-t="pay:${p.id}" data-do="browser.coPay" data-arg="${pg.shop}|${p.id}" aria-pressed="${co.pay === p.id}">${esc(p.label)}</button>`).join('')}</div></div>
    <div style="border-top:2px solid var(--p-text);padding-top:.5rem;margin:.6rem 0">
      <p style="display:flex;justify-content:space-between;margin:0"><span>Heute zu zahlen</span><b style="font-size:1.15rem">${euro(pg.price)}</b></p>
      ${monthly ? `<p style="display:flex;justify-content:space-between;margin:.2rem 0 0;color:#c8261b"><span>Zusätzlich monatlich</span><b>${euro(monthly)}</b></p>` : ''}</div>
    <button class="pbtn" style="width:100%" data-t="shop:${pg.shop}:order" data-do="browser.coOrder" data-arg="${pg.shop}">Zahlungspflichtig bestellen</button></div>`;
};

PAGE_ACTIONS.shopImp = (P, shop) => {
  const st = shopState(P, shop);
  st.imp[shop] = !st.imp[shop];
};
PAGE_ACTIONS.shopCart = (P, url) => { P.push('page', { url }); };
PAGE_ACTIONS.coPay = (P, arg) => {
  const [shop, pay] = arg.split('|');
  shopState(P, shop).co[shop].pay = pay;
};
PAGE_ACTIONS.coOrder = (P, shop) => {
  const pg = Object.values(P.w.pages || {}).find((x) => x.type === 'checkout' && x.shop === shop);
  const co = shopState(P, shop).co[shop];
  co.done = true;
  const extras = Object.fromEntries((pg.extras || []).map((x) => [x.id, !!co[x.id]]));
  P.emit('order', `shop:${shop}`, { pay: co.pay, ...extras });
};

// ---------------- Nachrichten, Suche, Formulare (Stationen 7 und 8) ----------------
PAGE_TYPES.simplefake = (P, pg) => `<div class="web"><div class="site-head" style="background:${pg.color || '#555'}">${icon(pg.icon || 'globe')} ${esc(pg.brand)}</div>
  <div class="fake-warn">Übungsseite: Die Felder sind gesperrt. Hier wird nichts gespeichert.</div>
  <h3>${esc(pg.title)}</h3>${(pg.text || []).map((t) => `<p>${esc(t)}</p>`).join('')}
  ${(pg.fields || []).map((l) => `<div class="wf"><label>${esc(l)}</label><input disabled placeholder="gesperrt (Übung)"></div>`).join('')}
  <button class="pbtn" disabled style="width:100%">${esc(pg.button || 'Weiter')}</button></div>`;
