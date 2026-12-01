// Fragetypen: Multiple Choice, Symbol-Auswahl, „Echt oder Betrug?“, Sortieren (↑/↓, kein Drag & Drop).
import { icon } from '../icons.js';
import { esc } from '../dom.js';

const ERR = 'Gut, dass das hier passiert ist und nicht in echt:';

/** Liefert HTML für eine Frage. ans = undefined (offen) oder { choice, correct }. */
export function questionHtml(q, ans, sortState) {
  const answered = !!ans;
  let body = '';
  if (q.mock) body += `<div class="msg-mock">${q.mock}</div>`;
  const kind = q.kind || 'mc';
  if (kind === 'mc') {
    body += `<div class="opts" role="group" aria-label="Antworten">${q.opts.map((o, i) => optBtn(q, i, o, ans)).join('')}</div>`;
  } else if (kind === 'sym') {
    body += `<div class="opts opts-sym" role="group" aria-label="Symbole">${q.opts.map((o, i) => {
      const cls = answered ? (i === q.a ? ' is-right' : (ans.choice === i ? ' is-wrong' : '')) : '';
      return `<button class="opt opt-sym${cls}" data-q="${q.id}" data-i="${i}" ${answered ? 'disabled' : ''} aria-label="${answered ? esc(o.label) : `Symbol ${i + 1}`}">
        <span class="sym">${icon(o.icon)}</span><span class="lbl">${answered ? esc(o.label) : '&nbsp;'}</span></button>`;
    }).join('')}</div>`;
  } else if (kind === 'real') {
    const opts = [['echt', 'checkCircle', 'Echt'], ['betrug', 'warn', 'Betrug']];
    body += `<div class="opts opts-real" role="group" aria-label="Echt oder Betrug">${opts.map(([v, ic, l]) => {
      const cls = answered ? (v === q.a ? ' is-right' : (ans.choice === v ? ' is-wrong' : '')) : '';
      return `<button class="opt opt-real${cls}" data-q="${q.id}" data-v="${v}" ${answered ? 'disabled' : ''}>${icon(ic)}${l}</button>`;
    }).join('')}</div>`;
  } else if (kind === 'sort') {
    const order = sortState || q.items.map((_, i) => i);
    body += `<ol class="sort-list">${order.map((itemIdx, pos) => `<li class="sort-item"><span class="num">${pos + 1}.</span><span class="txt">${esc(q.items[itemIdx])}</span>
      <button class="btn" data-sort="up" data-pos="${pos}" ${answered || pos === 0 ? 'disabled' : ''} aria-label="Nach oben">${icon('arrowUp')}</button>
      <button class="btn" data-sort="down" data-pos="${pos}" ${answered || pos === order.length - 1 ? 'disabled' : ''} aria-label="Nach unten">${icon('arrowDown')}</button></li>`).join('')}</ol>
      ${answered ? '' : `<button class="btn btn-primary" style="margin-top:.75rem" data-q="${q.id}" data-sortcheck="1">Reihenfolge prüfen</button>`}`;
  }
  if (answered) body += feedbackHtml(q, ans);
  return `<p class="q-text" id="q-${q.id}">${esc(q.q)}</p>${body}`;
}

function optBtn(q, i, o, ans) {
  const answered = !!ans;
  let cls = '';
  let mark = '';
  if (answered && i === q.a) { cls = ' is-right'; mark = icon('checkCircle'); }
  else if (answered && ans.choice === i) { cls = ' is-wrong'; mark = icon('xCircle'); }
  return `<button class="opt${cls}" data-q="${q.id}" data-i="${i}" ${answered ? 'disabled' : ''}><span class="mark" aria-hidden="true">${mark}</span><span>${esc(o)}</span>${answered && i === q.a ? '<span class="sr-only"> (richtige Antwort)</span>' : ''}</button>`;
}

export function feedbackHtml(q, ans) {
  if (ans.correct) {
    return `<div class="feedback ok" role="status">${icon('checkCircle')}<div><p><b>Gut erkannt:</b> ${esc(q.why)}</p></div></div>`;
  }
  const right = q.kind === 'sym' ? q.opts[q.a].label : q.kind === 'real' ? (q.a === 'echt' ? 'Das ist echt.' : 'Das ist Betrug.') : q.kind === 'sort' ? '' : q.opts[q.a];
  return `<div class="feedback bad" role="status">${icon('info')}<div><p><b>${ERR}</b> ${right ? `Richtig ist: „${esc(right)}“. ` : ''}${esc(q.why)}</p>
    <p class="note">Diese Frage kommt am Ende noch einmal.</p></div></div>`;
}

/** Bewertet einen Klick. Gibt { choice, correct } oder null zurück. */
export function evaluate(q, el, sortState) {
  const kind = q.kind || 'mc';
  if (kind === 'real' && el.dataset.v) return { choice: el.dataset.v, correct: el.dataset.v === q.a };
  if ((kind === 'mc' || kind === 'sym') && el.dataset.i !== undefined) {
    const i = Number(el.dataset.i);
    return { choice: i, correct: i === q.a };
  }
  if (kind === 'sort' && el.dataset.sortcheck) {
    const order = sortState || q.items.map((_, i) => i);
    const correct = q.check ? q.check(order) : order.every((v, i) => v === i);
    return { choice: order, correct };
  }
  return null;
}

export function moveSort(order, pos, dir) {
  const o = order.slice();
  const j = dir === 'up' ? pos - 1 : pos + 1;
  if (j < 0 || j >= o.length) return o;
  [o[pos], o[j]] = [o[j], o[pos]];
  return o;
}
