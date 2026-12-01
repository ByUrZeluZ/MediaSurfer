// Karteikasten (#wiederholen), Notfall (#notfall), Einstellungen (#einstellungen), Prüfung (#pruefung).
import { icon } from '../icons.js';
import { esc, FICTION, announce, shuffle } from '../dom.js';
import { state, save, resetAll, canStore } from '../store.js';
import { grade, dueIds } from '../leitner.js';
import { QUESTIONS, RULES, MODULES } from '../../content/modules.js';
import { questionHtml, evaluate, moveSort } from './quiz.js';

function topbar(title) {
  return `<header class="topbar"><div class="wrap"><div class="topbar-inner">
    <a class="btn btn-ghost" href="#start" aria-label="Zur Übersicht">${icon('arrowLeft')} Übersicht</a><h1>${esc(title)}</h1></div></div></header>`;
}

// ---------------- Karteikasten ----------------
export function renderReview(root) {
  const due = dueIds(state.cards, Date.now(), 10).filter((id) => QUESTIONS[id]);
  let queue = due.map((id) => QUESTIONS[id].q);
  let extra = false;
  const s = { i: 0, ans: null, sort: null, again: [], againAdded: false, right: 0, total: 0 };

  root.innerHTML = `${topbar('Karteikasten')}<main id="main" class="wrap module-main" tabindex="-1"></main>
    <div class="bottombar"><div class="wrap"><span class="hint" aria-live="polite"></span>
      <button class="btn btn-primary btn-big" data-nav="next">Weiter ${icon('arrowRight')}</button></div></div>`;
  const main = root.querySelector('main');
  const nextBtn = root.querySelector('[data-nav="next"]');
  const hint = root.querySelector('.hint');

  function draw() {
    if (!queue.length) {
      const answered = Object.keys(state.cards).filter((id) => QUESTIONS[id]);
      main.innerHTML = `<div class="step-kicker">${icon('cards')} Karteikasten</div>
        <h2>Heute ist nichts fällig – morgen wieder.</h2>
        <p>Die Karten kommen nach 1, 3, 7, 14 und 30 Tagen wieder. So bleibt das Wissen frisch, ohne dass du alles auf einmal lernen musst.</p>
        ${answered.length ? `<button class="btn btn-primary" data-extra="1">${icon('refresh')} Trotzdem 5 Fragen üben</button>` : '<p>Schließ zuerst eine Station ab. Dann landen ihre Fragen hier.</p>'}`;
      nextBtn.hidden = true;
      return;
    }
    if (s.i >= queue.length) {
      main.innerHTML = `<div class="step-kicker">${icon('sparkle')} Fertig</div><h2>Gut gemacht!</h2>
        <p>${s.right} von ${s.total} Karten waren richtig.</p>
        <p class="note">Richtige Karten wandern ein Fach weiter. Falsche fangen wieder in Fach 1 an – das ist ganz normal.</p>
        <a class="btn btn-primary" href="#start">${icon('house')} Zur Übersicht</a>`;
      nextBtn.hidden = true;
      return;
    }
    nextBtn.hidden = false;
    const q = queue[s.i];
    if (q.kind === 'sort' && !s.sort) s.sort = q.start || q.items.map((_, i) => i).reverse();
    const card = state.cards[q.id];
    main.innerHTML = `<div class="step-kicker">${icon('cards')} Karte ${s.i + 1} von ${queue.length}${card ? ` <span class="method-tag">Fach ${card.box}</span>` : ''}</div>
      <div class="qwrap">${questionHtml(q, s.ans, s.sort)}</div>`;
    nextBtn.disabled = !s.ans;
    hint.textContent = s.ans ? '' : 'Wähle eine Antwort.';
    main.focus({ preventScroll: true });
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-extra]')) {
      const ids = shuffle(Object.keys(state.cards).filter((id) => QUESTIONS[id])).slice(0, 5);
      queue = ids.map((id) => QUESTIONS[id].q);
      extra = true;
      draw();
      return;
    }
    const nav = e.target.closest('[data-nav]');
    if (nav && s.ans) {
      s.i += 1;
      s.ans = null;
      s.sort = null;
      if (s.i >= queue.length && s.again.length && !s.againAdded) {
        s.againAdded = true;
        queue = queue.concat(s.again);
      }
      draw();
      return;
    }
    const sortBtn = e.target.closest('[data-sort]');
    if (sortBtn) {
      s.sort = moveSort(s.sort, Number(sortBtn.dataset.pos), sortBtn.dataset.sort);
      main.querySelector('.qwrap').innerHTML = questionHtml(queue[s.i], s.ans, s.sort);
      return;
    }
    const opt = e.target.closest('[data-q]');
    if (opt && !s.ans) {
      const q = queue[s.i];
      const res = evaluate(q, opt, s.sort);
      if (!res) return;
      s.ans = res;
      const isRepeat = s.againAdded && s.i >= queue.length - s.again.length;
      if (!isRepeat) {
        s.total += 1;
        if (res.correct) s.right += 1;
        else s.again.push(q);
        if (!extra || state.cards[q.id]) {
          state.cards[q.id] = grade(state.cards[q.id], res.correct);
          save();
        }
      }
      main.querySelector('.qwrap').innerHTML = questionHtml(q, res, s.sort).replace('Diese Frage kommt am Ende noch einmal.', isRepeat ? 'Morgen kommt sie wieder.' : 'Diese Karte kommt am Ende noch einmal.');
      nextBtn.disabled = false;
      hint.textContent = '';
      announce(res.correct ? 'Richtig.' : 'Nicht ganz.');
    }
  });
  draw();
}

// ---------------- Notfall ----------------
export function renderNotfall(root) {
  const n = state.notfall;
  root.innerHTML = `${topbar('Notfall: Was tun?')}<main id="main" class="wrap page" tabindex="-1">
    <section class="warnbox" style="margin-top:1rem" aria-labelledby="nf-h">
      <h2 id="nf-h">${icon('warn').replace('<svg', '<svg style="width:1.5rem;height:1.5rem;vertical-align:-4px;color:var(--red)"')} Reingefallen? Kein Grund zur Scham.</h2>
      <p>Betrüger sind Profis. Jetzt zählt nur: schnell handeln.</p>
      <ol class="plan">
        <li><b>Geld oder Bankdaten betroffen?</b> Sofort die Bank anrufen (Nummer auf der Bankkarte). Karte und Online-Banking sperren über den Sperr-Notruf <b>116 116</b> – rund um die Uhr.</li>
        <li><b>Passwort eingegeben?</b> Passwort über die echte App oder Website ändern – auch überall dort, wo du es noch benutzt.</li>
        <li><b>App auf fremde Anweisung installiert?</b> Sofort den <b>Flugmodus</b> einschalten (Leiste von oben). Dann Bank anrufen und Hilfe holen.</li>
        <li><b>Beweise sichern:</b> Screenshot machen (Ein/Aus und Leiser gleichzeitig kurz drücken).</li>
        <li><b>Anzeige erstatten:</b> auf jeder Polizeiwache oder online über die Onlinewache deines Bundeslandes. Die <b>110</b> ist für akute Notfälle – zum Beispiel, wenn jemand vor der Tür steht.</li>
        <li><b>Jemandem Bescheid sagen,</b> dem du vertraust.</li>
      </ol>
    </section>

    <section class="card" style="margin-top:1rem" aria-labelledby="nums-h">
      <h2 id="nums-h">Wichtige Nummern</h2>
      <p>Sperr-Notruf (Karten und Online-Banking):<br><span class="emergency-num">116 116</span> <a class="btn" href="tel:116116">${icon('phone')} Anrufen</a></p>
      <p>Polizei (akuter Notfall):<br><span class="emergency-num">110</span> <a class="btn" href="tel:110">${icon('phone')} Anrufen</a></p>
      <h3>Meine Notfallkarte</h3>
      <p class="note">Wird nur auf diesem Gerät gespeichert${canStore() ? '' : ' (gerade nicht möglich – privater Modus)'}.</p>
      <form id="nf-form">
        <div class="field"><label for="nf-person">Vertrauensperson</label><input id="nf-person" name="person" autocomplete="off" value="${esc(n.person)}"></div>
        <div class="field"><label for="nf-tel">Telefon der Vertrauensperson</label><input id="nf-tel" name="tel" type="tel" inputmode="tel" autocomplete="off" value="${esc(n.tel)}"></div>
        <div class="field"><label for="nf-bank">Telefon meiner Bank (von der Rückseite der Bankkarte)</label><input id="nf-bank" name="bank" type="tel" inputmode="tel" autocomplete="off" value="${esc(n.bank)}"></div>
        <button class="btn btn-primary" type="submit">${icon('check')} Speichern</button>
      </form>
      <div id="nf-card">${notfallCardHtml()}</div>
    </section>

    <section class="card" style="margin-top:1rem" aria-labelledby="rules-h">
      <h2 id="rules-h">Die 10 goldenen Regeln</h2>
      <p class="note">${icon('info').replace('<svg', '<svg style="width:1rem;height:1rem;vertical-align:-2px"')} Mach einen Screenshot davon: Ein/Aus und Leiser gleichzeitig kurz drücken.</p>
      <ol class="rules">${RULES.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>
    </section>
    <p class="fiction">${FICTION}</p>
  </main>`;

  root.querySelector('#nf-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.notfall = { person: String(f.get('person') || '').trim(), tel: String(f.get('tel') || '').trim(), bank: String(f.get('bank') || '').trim() };
    save();
    root.querySelector('#nf-card').innerHTML = notfallCardHtml();
    announce('Notfallkarte gespeichert.');
  });
}

function notfallCardHtml() {
  const n = state.notfall;
  if (!n.person && !n.tel && !n.bank) return '';
  return `<div class="okbox" style="margin-top:1rem"><h3 style="margin-top:0">Meine Notfallkarte</h3>
    ${n.person ? `<p>Vertrauensperson: <b>${esc(n.person)}</b>${n.tel ? ` · <span class="emergency-num" style="font-size:1.2rem">${esc(n.tel)}</span>` : ''}</p>` : ''}
    ${n.bank ? `<p>Meine Bank: <span class="emergency-num" style="font-size:1.2rem">${esc(n.bank)}</span></p>` : ''}
    <p style="margin:0">Sperr-Notruf: <b>116 116</b> · Polizei: <b>110</b></p></div>`;
}

// ---------------- Einstellungen ----------------
export function renderSettings(root, rerender) {
  let confirmReset = false;
  function draw() {
    root.innerHTML = `${topbar('Einstellungen')}<main id="main" class="wrap page" tabindex="-1" style="max-width:44rem">
      <section class="card" style="margin-top:1rem">
        <h2>Schriftgröße</h2>
        <div class="seg" role="group" aria-label="Schriftgröße">
          ${[1, 2, 3].map((n) => `<button class="btn" data-size="${n}" aria-pressed="${state.size === n}" style="font-size:${[1, 1.12, 1.28][n - 1]}rem">${['Normal', 'Groß', 'Sehr groß'][n - 1]}</button>`).join('')}
        </div>
      </section>
      <section class="card" style="margin-top:1rem">
        <h2>Darstellung</h2>
        <div class="seg" role="group" aria-label="Hell oder dunkel">
          ${[['auto', 'Wie das Gerät'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([v, l]) => `<button class="btn" data-theme="${v}" aria-pressed="${state.theme === v}">${l}</button>`).join('')}
        </div>
      </section>
      <section class="card" style="margin-top:1rem">
        <h2>Name für den Führerschein</h2>
        <form id="name-form" class="field"><label for="set-name">Dein Name</label>
          <input id="set-name" name="name" autocomplete="name" value="${esc(state.name)}">
          <button class="btn btn-primary" type="submit" style="justify-self:start">${icon('check')} Speichern</button></form>
      </section>
      <section class="card" style="margin-top:1rem">
        <h2>Fortschritt</h2>
        <p>Dein Fortschritt wird nur auf diesem Gerät gespeichert. Es werden keine Daten verschickt.</p>
        ${confirmReset ? `<div class="warnbox"><p><b>Wirklich alles zurücksetzen?</b> Stempel, Karteikasten und Übungen werden gelöscht. Das kann man nicht rückgängig machen.</p>
            <div class="btn-row"><button class="btn btn-danger btn-primary" data-reset="yes">Ja, alles löschen</button><button class="btn" data-reset="no">Nein, behalten</button></div></div>`
          : `<button class="btn btn-danger" data-reset="ask">${icon('trash')} Fortschritt zurücksetzen</button>`}
      </section>
      <section class="card" style="margin-top:1rem">
        <h2>Als App auf den Startbildschirm</h2>
        <p>Öffne diese Seite in Chrome, tippe oben rechts auf ⋮ und dann auf <b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b>. Dann hast du ein eigenes Symbol, und das Training funktioniert auch ohne Internet.</p>
      </section>
    </main>`;
  }
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.size) {
      state.size = Number(b.dataset.size);
      document.documentElement.dataset.size = state.size;
      save();
      draw();
      root.querySelector(`[data-size="${state.size}"]`).focus();
    }
    if (b.dataset.theme) {
      state.theme = b.dataset.theme;
      if (state.theme === 'auto') delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = state.theme;
      save();
      draw();
      root.querySelector(`[data-theme="${state.theme}"]`).focus();
    }
    if (b.dataset.reset === 'ask') { confirmReset = true; draw(); root.querySelector('[data-reset="no"]').focus(); }
    if (b.dataset.reset === 'no') { confirmReset = false; draw(); }
    if (b.dataset.reset === 'yes') {
      resetAll();
      confirmReset = false;
      draw();
      announce('Fortschritt zurückgesetzt.');
    }
  };
  root.onsubmit = (e) => {
    if (e.target.id !== 'name-form') return;
    e.preventDefault();
    state.name = String(new FormData(e.target).get('name') || '').trim().slice(0, 60);
    save();
    announce('Name gespeichert.');
    draw();
  };
  draw();
  if (rerender) rerender();
}

// ---------------- Prüfung (Etappe 2) ----------------
export function renderPruefung(root) {
  const allDone = MODULES.every((m) => state.done[m.id]);
  root.innerHTML = `${topbar('Abschlussprüfung')}<main id="main" class="wrap page" tabindex="-1">
    <div class="card" style="margin-top:1rem">
      ${allDone ? '<h2>Die Prüfung kommt mit den letzten Stationen.</h2>' : `<h2>${icon('lock').replace('<svg', '<svg style="width:1.4rem;height:1.4rem;vertical-align:-3px"')} Noch gesperrt</h2>
        <p>Die Abschlussprüfung öffnet sich, wenn alle 8 Stationen geschafft sind.</p>`}
      <a class="btn btn-primary" href="#start">${icon('house')} Zur Übersicht</a>
    </div></main>`;
}
