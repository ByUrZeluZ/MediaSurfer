// Gemeinsame Bausteine für die Apps im Übungshandy.
import { icon } from '../icons.js';
import { esc } from '../dom.js';

export { icon, esc };

const AV_COLORS = ['#7b5ea7', '#2f7d6d', '#b5553c', '#3d6fb6', '#9a6a1f', '#a0456e', '#4d7d2f', '#5b6b7c'];
export function avColor(name) {
  let h = 0;
  for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AV_COLORS[h % AV_COLORS.length];
}

export function avatar(name, opts = {}) {
  const unknown = opts.unknown;
  const bg = opts.color || (unknown ? '#8a939d' : avColor(name));
  const inner = unknown || opts.group ? icon(opts.group ? 'people' : 'person') : esc(String(name).trim().charAt(0).toUpperCase());
  return `<span class="avatar" style="background:${bg}" aria-hidden="true">${inner}</span>`;
}

/** Icon-Knopf: kleines Symbol, große Tippfläche, Beschriftung nur für Screenreader. */
export function ib(name, label, t, doAct, arg, extra = '') {
  return `<button class="ib" aria-label="${esc(label)}" ${t ? `data-t="${esc(t)}"` : ''} ${doAct ? `data-do="${doAct}"` : ''} ${arg !== undefined ? `data-arg="${esc(arg)}"` : ''} ${extra}>${icon(name)}</button>`;
}

export function abar(inner, cls = '') {
  return `<div class="abar ${cls}">${inner}</div>`;
}

export function backBtn(t = 'app:back') {
  return ib('arrowLeft', 'Zurück', t, 'sys.back');
}

export function sw(on, label, t, doAct, arg) {
  return `<button class="sw" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-t="${esc(t)}" data-do="${doAct}" ${arg !== undefined ? `data-arg="${esc(arg)}"` : ''}></button>`;
}

export function scroll(inner, opts = {}) {
  return `<div class="app-scroll ${opts.cls || ''}" ${opts.bottom ? 'data-bottom="1"' : ''}>${inner}</div>`;
}

export function ticks(n) {
  if (!n) return '';
  if (n === 1) return `<span class="ticks one" aria-label="gesendet">${icon('check')}</span>`;
  return `<span class="ticks${n >= 3 ? ' read' : ''}" aria-label="${n >= 3 ? 'gelesen' : 'zugestellt'}">${icon('check')}${icon('check')}</span>`;
}

export function linkify(text, linkT, doAct, lp) {
  // Markiert URLs im Text als antippbare Links
  return esc(text).replace(/((https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s]*)?)/gi, (m) => {
    if (!/\.[a-z]{2,}/i.test(m)) return m;
    return `<span class="lnk" role="link" tabindex="0" data-t="${linkT}" data-do="${doAct}" data-arg="${esc(m)}" ${lp ? `data-lp="${lp}"` : ''}>${m}</span>`;
  });
}
