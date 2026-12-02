// Einstieg: Hash-Routing. Die Android-Zurück-Taste führt so zur Übersicht zurück und nicht aus der App.
import { state, save } from './store.js';
import { renderHome } from './views/home.js';
import { renderModule } from './views/module.js';
import { renderReview, renderNotfall, renderSettings } from './views/pages.js';
import { renderExam } from './views/exam.js';
import { renderProgress, renderGroup } from './views/progress.js';
import { moduleById, stationStatus, prerequisite } from '../content/modules.js';
import { icon } from './icons.js';
import { esc } from './dom.js';

const app = document.getElementById('app');
let cleanup = null;

function fresh() {
  // Alte Listener loswerden: neuer Container je Ansicht
  if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
  const el = document.createElement('div');
  app.replaceChildren(el);
  return el;
}

function route() {
  const hash = (location.hash || '#start').slice(1);
  const root = fresh();
  window.scrollTo(0, 0);
  if (/^m[1-8]$/.test(hash)) {
    const mod = moduleById(hash);
    const st = stationStatus(state)[hash];
    if (!mod.ready || st === 'locked') {
      const pre = prerequisite(hash);
      root.innerHTML = `<main id="main" class="wrap page" tabindex="-1"><div class="card" style="margin-top:1rem">
        <h2>${icon('lock').replace('<svg', '<svg style="width:1.4rem;height:1.4rem;vertical-align:-3px"')} Station ${mod.n}: ${esc(mod.title)}</h2>
        <p>${!mod.ready ? 'Diese Station kommt bald.' : `Erst Station ${pre ? pre.n : ''} schaffen. So baut eins auf dem anderen auf.`}</p>
        <a class="btn btn-primary" href="#start">${icon('house')} Zur Übersicht</a></div></main>`;
      setTitle(`Station ${mod.n}`);
      return;
    }
    cleanup = renderModule(root, mod);
    setTitle(`Station ${mod.n}: ${mod.title}`);
  } else if (hash === 'wiederholen') {
    renderReview(root);
    setTitle('Karteikasten');
  } else if (hash === 'notfall') {
    renderNotfall(root);
    setTitle('Notfall');
  } else if (hash === 'einstellungen') {
    renderSettings(root);
    setTitle('Einstellungen');
  } else if (hash === 'fortschritt') {
    renderProgress(root);
    setTitle('Mein Fortschritt');
  } else if (hash === 'gruppe') {
    renderGroup(root);
    setTitle('Unsere Fahrschule');
  } else if (hash === 'pruefung') {
    cleanup = renderExam(root);
    setTitle('Prüfung');
  } else {
    if (hash !== 'start') history.replaceState(null, '', '#start');
    renderHome(root);
    setTitle('');
  }
  const main = root.querySelector('main');
  if (main && document.activeElement === document.body) main.focus({ preventScroll: true });
}

function setTitle(t) {
  document.title = t ? `${t} – Handy-Führerschein` : 'Handy-Führerschein';
}

window.addEventListener('hashchange', route);
if (!location.hash) history.replaceState(null, '', '#start');
route();
save();

// Offline-Fähigkeit (installierbare Web-App)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
