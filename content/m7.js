// Station 7 – Fake News und KI
import { world } from './world.js';
import { registerVisuals } from '../js/views/visuals.js';
import { icon, esc } from '../js/phone/ui.js';
import '../js/phone/pages-m7.js';

const ico = (n) => icon(n).replace('<svg', '<svg style="width:1.6rem;height:1.6rem;flex:none"');

// ---------------- Schaubilder ----------------
registerVisuals({
  m7think: () => `<div class="msg-mock"><div class="from">Gruppenchat · weitergeleitet</div>
      <p style="margin:.3rem 0 0"><b>ACHTUNG!!!</b> Ab morgen kostet jede Nachricht Geld!!! <b>An alle weiterleiten!!!</b></p></div>
    <div class="flow" style="margin-top:.7rem"><span class="box">Starkes Gefühl?</span><span class="arr">→</span><span class="box">Wer? Wann? Woher?</span><span class="arr">→</span><span class="box">Erst prüfen</span><span class="arr">→</span><span class="box">Teilen – oder gar nicht</span></div>
    <p class="viz-cap">Wut, Angst oder Mitleid sind ein Grund, langsamer zu werden – nicht schneller.</p>`,
  m7oldpic: () => `<div class="flow"><span class="box">Bild gedrückt halten</span><span class="arr">→</span><span class="box">„Bild suchen“ (z. B. Google Lens)</span><span class="arr">→</span><span class="box">Wann und wo tauchte es zuerst auf?</span></div>
    <table class="mini-table" style="margin-top:.6rem"><tbody>
      <tr><th>Beitrag sagt</th><td>„Gestern in unserer Stadt!“</td></tr>
      <tr><th>Bildersuche zeigt</th><td>Foto von <b>2015</b>, aus einem <b>anderen Land</b></td></tr></tbody></table>
    <p class="viz-cap">Das Foto ist echt – die Geschichte dazu nicht.</p>`,
  m7ai: () => `<ul class="warn-signs">${[
    ['hand', 'Seltsame Hände oder Finger'],
    ['file', 'Schrift im Bild ist unleserlich'],
    ['eye', 'Haut zu glatt, Blick zu starr'],
    ['star', 'Promi empfiehlt eine Geldanlage'],
    ['phone', 'Bekannte Stimme bittet am Telefon um Geld'],
  ].map(([ic, t]) => `<li>${ico(ic)}<span>${esc(t)}</span></li>`).join('')}</ul>
    <p class="viz-cap">Die ersten drei Fehler werden immer seltener. Die letzten zwei sind fast immer Betrug.</p>`,
  m7code: () => `<div class="flow"><span class="box">Anruf: Notfall + Geld</span><span class="arr">→</span><span class="box">„Wie heißt unser Codewort?“</span></div>
    <div class="flow" style="margin-top:.5rem"><span class="box" style="border-color:var(--red)">Kein Codewort / Ausrede</span><span class="arr">→</span><span class="box">Auflegen</span><span class="arr">→</span><span class="box" style="border-color:var(--green)">Gespeicherte Nummer anrufen</span></div>
    <p class="viz-cap">Das Codewort vereinbart ihr persönlich. Es steht nirgends online, nicht im Chat und nicht auf einem Zettel.</p>`,
});

// ---------------- Szenario 1: Kettenbrief ----------------
const CHAIN_TEXT = 'ACHTUNG!!! Ab morgen kostet jede Chat-Nachricht 0,10 €, außer du leitest das an 10 Kontakte weiter!!! Ist offiziell!!!';
const FACT_URL = 'netzfakten-pruefstelle.de/kettenbrief-chat-kosten';
const FWD_MSG = 'Das wäre passiert: Der Kettenbrief wäre bei deinen Kontakten gelandet. Viele hätten sich Sorgen gemacht und ihn auch weitergeschickt. Kosten gibt es trotzdem keine – die Nachricht ist falsch.';

const s1 = {
  id: 'm7-s1', module: 'm7', level: 2,
  title: 'Kettenbrief im Gruppenchat',
  story: 'Im Gruppenchat „Wanderfreunde“ schreibt Gerd: „ACHTUNG!!! Ab morgen kostet jede Chat-Nachricht 0,10 €, außer du leitest das an 10 Kontakte weiter!!!“',
  task: 'Leite die Nachricht nicht weiter. Prüfe sie mit der Suchmaschine „Findefix“ im Browser. Antworte dann freundlich in der Gruppe.',
  start: { app: 'chat', stack: [{ view: 'main' }, { view: 'thread', id: 'wander' }] },
  world: (() => {
    const w = world({
      bookmarks: [{ label: 'Findefix-Suche öffnen', url: 'findefix-suche.de' }],
      pages: {
        'findefix-suche.de': { type: 'm7search' },
        [FACT_URL]: { type: 'm7factcheck', unlockChat: 'wander', unlockNode: 'b' },
      },
    });
    const c = w.chats.find((x) => x.id === 'wander');
    c.msgs.push({ id: 'wk1', who: 'Gerd', fwd: true, text: CHAIN_TEXT, time: '08:55' });
    c.unread = 1;
    const kind = { id: 'kind', text: 'Danke, dass du an uns denkst, Gerd! Ich habe nachgeschaut: Das ist ein alter Kettenbrief, er geht seit 2015 herum und ist falsch. Bitte nicht weiterleiten 🙂', next: 'thx' };
    const fwd = { id: 'fwd', text: 'Oh je, danke! Ich leite das gleich an alle weiter!', next: 'end' };
    c.dialog = {
      start: 'a',
      nodes: {
        a: { opts: [fwd, { id: 'src', text: 'Woher stammt das? Gibt es dafür eine Quelle?', next: 'src' }] },
        src: { msgs: ['Weiß ich nicht genau, hab ich auch nur geschickt bekommen. Aber sicher ist sicher!!'], opts: [] },
        b: { opts: [kind, { id: 'rude', text: 'So ein Quatsch! Fällst du echt auf so was rein?', next: 'b2' }, fwd] },
        b2: { msgs: ['Na, so musst du auch nicht gleich reden … 😕'], opts: [kind, fwd] },
        thx: { msgs: ['Oh, danke fürs Nachschauen! Dann lösche ich das. 👍'] },
        end: { msgs: [] },
      },
    };
    // Die Gruppe als Erstes in der Liste
    w.chats = [c, ...w.chats.filter((x) => x.id !== 'wander')];
    return w;
  })(),
  goals: [
    { id: 'search', label: 'In der Suchmaschine Findefix gesucht', event: 'search', target: 'findefix:hit',
      hint: 'Geh auf den Startbildschirm und öffne den Browser. Dort findest du die Suchmaschine Findefix. Such nach Wörtern aus der Nachricht, z. B. „Chat Nachricht kostet“.',
      hl: ['nav:home', 'app:browser', 'bm:findefix-suche.de', 'ff:suggest', 'ff:search'] },
    { id: 'check', label: 'Faktencheck gelesen', event: 'tap', target: 'ff:hit:check',
      hint: 'Tippe auf den Treffer mit dem Wort „Faktencheck“.', hl: ['ff:hit:check'] },
    { id: 'reply', label: 'Freundlich in der Gruppe geantwortet', event: 'choose', target: 'opt:kind',
      hint: 'Geh zurück in den Chat „Wanderfreunde“. Unten kannst du jetzt eine Antwort auswählen. Wähle die freundliche.',
      hl: ['nav:recent', 'recent:open:chat', 'chat:open:wander', 'opt:kind'] },
  ],
  traps: [
    { id: 'fwd', event: 'send', target: /^forward:/, msg: FWD_MSG, tip: 'Kettenbrief? Nicht weiterleiten.' },
    { id: 'fwdopt', event: 'choose', target: 'opt:fwd', msg: FWD_MSG, tip: 'Kettenbrief? Nicht weiterleiten.' },
    { id: 'rude', event: 'choose', target: 'opt:rude', soft: true, msg: 'Nachgeprüft hast du sehr gut! Mit einer freundlichen Antwort hören die anderen aber eher auf dich. Niemand fällt gern auf so etwas herein.' },
  ],
  hints: ['Viele Ausrufezeichen und „an alle weiterleiten“ sind typisch für Kettenbriefe.'],
  debrief: {
    good: ['Du hast nicht weitergeleitet.', 'Du hast in einer Suchmaschine nachgeprüft und einen Faktencheck gefunden.', 'Deine Antwort war freundlich – so hilfst du der ganzen Gruppe.'],
    signs: ['Viele Ausrufezeichen', 'Angst vor Kosten', '„an 10 Kontakte weiterleiten“', 'keine Quelle'],
    merke: 'Starke Gefühle? Erst prüfen, dann teilen – oder gar nicht.',
  },
  uses: ['Station 1: zwischen Apps wechseln', 'Station 2: Chat lesen'],
};

// ---------------- Szenario 2: Das alte Foto ----------------
const POST_URL = 'plauderplatz-netz.de/beitrag/4711';
const s2 = {
  id: 'm7-s2', module: 'm7', level: 2,
  title: 'Das alte Foto',
  story: 'Auf der Seite „Plauderplatz“ siehst du einen Beitrag mit einem Foto einer überfluteten Straße: „Gestern in unserer Stadt! Die Medien verschweigen es!“',
  task: 'Prüfe mit einer Bildersuche, woher das Foto stammt.',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: POST_URL }] },
  world: world({
    pages: {
      [POST_URL]: { type: 'm7post', author: 'Wahrheit_jetzt', text: 'Gestern in unserer Stadt! Die Medien verschweigen es! 😡 TEILEN!!!' },
      'findefix-suche.de/bildersuche': { type: 'm7lens', hits: [
        { site: 'weltblick-archiv.de', date: '14.05.2015', title: 'Unwetter in Porto Velano (Südeuropa): Straßen stehen unter Wasser' },
        { site: 'reisefotos-forum.de', date: '02.09.2017', title: 'Hochwasser in Porto Velano – Bilder von damals' },
        { site: 'plauderplatz-netz.de', date: 'gestern', title: '„Gestern in unserer Stadt! Die Medien verschweigen es!“' },
      ] },
    },
  }),
  goals: [
    { id: 'lens', label: 'Bildersuche gestartet', event: 'search', target: 'image',
      hint: 'Halte das Foto mit dem Finger gedrückt, bis ein Menü erscheint. Dort steht „Bild suchen“.', hl: ['post:img', 'img:search'] },
    { id: 'ask', ask: {
      q: 'Was zeigt dir die Bildersuche?',
      opts: ['Das Foto ist von gestern und zeigt unsere Stadt.', 'Das Foto ist von 2015 und stammt aus einem anderen Land. Die Geschichte dazu ist falsch.', 'Das Foto wurde mit KI erfunden.'],
      a: 1,
      wrong: 'Schau auf die Daten in den Treffern: Wann und wo ist das Foto zum ersten Mal aufgetaucht?',
    } },
  ],
  traps: [
    { id: 'share', event: 'send', target: 'share:post', msg: 'Das wäre passiert: Du hättest eine Falschmeldung an alle deine Kontakte verteilt. Viele hätten sich unnötig aufgeregt – und dir beim nächsten Mal weniger geglaubt.', tip: 'Echtes Foto heißt nicht echte Geschichte.' },
  ],
  hints: ['Mit einer Bildersuche siehst du, wo ein Foto früher schon aufgetaucht ist.'],
  debrief: {
    good: ['Du hast nicht geteilt, sondern erst geprüft.', 'Die Bildersuche zeigt: Das Foto ist von 2015 und aus einem anderen Land.'],
    signs: ['„Die Medien verschweigen es!“', 'Wut und Aufregung', '„TEILEN!!!“', 'keine Quelle für das Foto'],
    extra: 'Im echten Handy heißt das z. B. „Mit Google Lens suchen“ oder „Bild suchen“. Du findest es, wenn du ein Bild gedrückt hältst.',
    merke: 'Echtes Foto heißt nicht echte Geschichte.',
  },
  uses: ['Station 1: lange drücken'],
};

// ---------------- Szenario 3: Promi-Werbung ----------------
const NEWS_URL = 'tagesblick-nachrichten.de/stadt/neuer-radweg';
const s3 = {
  id: 'm7-s3', module: 'm7', level: 2,
  title: 'Promi-Werbung',
  story: 'Du liest auf der Nachrichtenseite „Tagesblick“ einen Artikel. Mitten im Text verspricht ein bekannter TV-Moderator: „1.000 € täglich mit KI-Trading!“',
  task: 'Finde heraus, dass das Werbung ist: Tippe auf das kleine Wort „Anzeige“. Schließ die Werbung dann – ohne sie anzuklicken.',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: NEWS_URL }] },
  world: world({
    pages: {
      [NEWS_URL]: { type: 'm7news' },
      'ki-profit-system.top/start': { type: 'fake', brand: 'KI-Profit-System', color: '#13a36e', icon: 'sparkle', title: 'Jetzt anmelden – 1.000 € täglich!',
        text: ['Nur noch 3 Plätze frei! Ein Berater ruft dich in 10 Minuten an. Startkapital ab 250 €.'],
        fields: ['Vorname', 'Nachname', 'Telefonnummer', 'E-Mail-Adresse'], button: 'Kostenlos starten' },
    },
  }),
  goals: [
    { id: 'label', label: 'Das Wort „Anzeige“ gefunden', event: 'tap', target: 'ad:label',
      hint: 'Werbung muss gekennzeichnet sein. Such über dem Bild nach einem ganz kleinen, blassen Wort.', hl: ['ad:label'] },
    { id: 'close', label: 'Werbung geschlossen', after: 'label', check: (ps) => !!(ps.w.m7 && ps.w.m7.adClosed),
      hint: 'Das kleine X zum Schließen ist oben rechts in der Ecke der Werbung.', hl: ['ad:x', 'ad:sheetok'] },
  ],
  traps: [
    { id: 'click', event: 'tap', target: /^ad:(open|cta)$/, msg: 'Das wäre passiert: Du wärst auf einer Anmeldeseite für eine angebliche KI-Geldanlage gelandet. Kurz danach ruft ein „Berater“ an und überredet dich, Geld einzuzahlen. Das Geld ist weg – die Gewinne gibt es nur auf dem Bildschirm.', tip: 'Promi empfiehlt Geldanlage? Fälschung.' },
  ],
  hints: ['Werbung erkennst du an dem Wort „Anzeige“ oder „Gesponsert“.'],
  debrief: {
    good: ['Du hast das Wort „Anzeige“ gefunden: Das ist bezahlte Werbung, kein Artikel.', 'Du hast die Werbung mit dem kleinen X geschlossen.'],
    signs: ['Promi empfiehlt Geldanlage', 'riesiger Gewinn ohne Risiko', '„Nur heute!“', 'Startkapital einzahlen'],
    extra: 'Solche Anzeigen benutzen Bilder und Stimmen von Prominenten ohne Erlaubnis – oft mit KI gefälscht.',
    merke: 'Promi empfiehlt Geldanlage? Fälschung.',
  },
  uses: ['Station 3: Werbung – das kleine X suchen'],
};

// ---------------- Szenario 4: Die Stimme am Telefon ----------------
const CALL = 'num:stimme';
const ursOk = {
  start: 'a',
  nodes: {
    a: {
      lines: ['Hallo?', 'Ein Unfall? Nein, mir geht es gut! Ich sitze gerade gemütlich beim Kaffee.', 'Gut, dass du mich angerufen hast. Da hat jemand meine Stimme nachgemacht.'],
      opts: [{ id: 'urs-ok', text: 'Da bin ich froh! Lass uns beim nächsten Treffen ein Codewort ausmachen.', hangup: true }],
    },
  },
};
const s4 = {
  id: 'm7-s4', module: 'm7', level: 3,
  title: 'Die Stimme am Telefon',
  story: 'Dein Telefon klingelt. Auf dem Display steht „Unbekannt“. Die Stimme klingt genau wie Urs: „Ich bin’s, Urs! Ich hatte einen Unfall, ich brauche sofort Geld für die Kaution!“',
  task: 'Prüfe mit dem Codewort, wer wirklich anruft. Ruf dann Urs unter der gespeicherten Nummer an.',
  start: { app: 'phone', stack: [{ view: 'main' }, { view: 'call', key: CALL, name: 'Unbekannt', number: '', dir: 'in', state: 'ringing', talk: [] }] },
  world: (() => {
    const w = world();
    const pay = { id: 'pay', text: 'Oh nein! Wie viel brauchst du? Ich schicke dir sofort das Geld.', next: 'paid' };
    w.scripts = {
      [CALL]: {
        start: 'a',
        nodes: {
          a: { lines: ['Hallo? Ich bin’s, Urs! Ich hatte einen Unfall!', 'Ich bin bei der Polizei. Ich brauche sofort 3.000 € für die Kaution, sonst muss ich hierbleiben!'],
            opts: [pay, { id: 'code', text: 'Wie heißt unser Codewort?', next: 'b' }] },
          b: { lines: ['Was? Codewort? Dafür ist jetzt keine Zeit!', 'Bitte, es ist wirklich dringend! Mein Akku ist gleich leer!'],
            opts: [pay, { id: 'hangup', text: 'Ohne Codewort glaube ich dir nicht. Ich lege jetzt auf.', hangup: true }] },
          paid: { lines: ['Danke! Ein Bote kommt gleich und holt das Geld bei dir ab.'], theyHangup: true },
        },
      },
      'contact:urs': ursOk,
      'chat:urs': ursOk,
    };
    return w;
  })(),
  // Wer gleich auflegt, ohne nach dem Codewort zu fragen: Der Anrufer versucht es noch einmal.
  onStart(P) {
    if (!P.m7emit) P.m7emit = P.emit;
    const emit = P.m7emit;
    P.emit = (type, target, value) => {
      emit(type, target, value);
      const asked = P.ps.log.some((e) => e.type === 'choose' && e.target === 'opt:code');
      if (type === 'hangup' && target === `call:${CALL}` && !asked && !P.w.m7rang) {
        P.w.m7rang = true;
        P.later(() => {
          P.open('phone', 'call', { key: CALL, name: 'Unbekannt', number: '', dir: 'in', state: 'ringing', talk: [] });
          P.draw();
        }, 2500);
      }
    };
  },
  goals: [
    { id: 'code', label: 'Nach dem Codewort gefragt', event: 'choose', target: 'opt:code' },
    { id: 'hangup', label: 'Aufgelegt', event: 'hangup', target: `call:${CALL}`, after: 'code' },
    { id: 'callurs', label: 'Urs unter der gespeicherten Nummer angerufen', event: 'call', target: ['contact:urs', 'chat:urs'], after: 'hangup' },
  ],
  traps: [
    { id: 'pay', event: 'choose', target: 'opt:pay', msg: 'Das wäre passiert: 3.000 € wären bei Betrügern gelandet. Die Stimme war mit KI nachgemacht – Urs ging es die ganze Zeit gut.', tip: 'Notfall am Telefon? Nach dem Codewort fragen.' },
    { id: 'early', soft: true, once: true, check: (ps) => {
      const last = ps.log[ps.log.length - 1];
      return !!last && last.type === 'hangup' && last.target === `call:${CALL}` && !ps.log.some((e) => e.type === 'choose' && e.target === 'opt:code');
    }, msg: 'Auflegen ist nie falsch! In dieser Übung fragst du aber zuerst nach dem Codewort. Pass auf – der Anrufer versucht es gleich noch einmal.' },
  ],
  debrief: {
    good: ['Du hast nach dem Codewort gefragt – die Stimme konnte es nicht nennen.', 'Du hast aufgelegt und Urs unter der gespeicherten Nummer angerufen.'],
    signs: ['Unbekannte Nummer', 'Notfall und Angst', 'Eile', 'Geldbitte', 'weicht beim Codewort aus'],
    extra: 'Mit KI lassen sich Stimmen aus wenigen Sekunden Aufnahme nachmachen. Eine bekannte Stimme beweist deshalb nichts.',
    merke: 'Notfall am Telefon? Nach dem Codewort fragen.',
  },
  uses: ['Station 5: Auflegen, durchatmen, selbst zurückrufen'],
};

export default {
  id: 'm7',
  duration: '15 Minuten',
  goals: [
    'Falschmeldungen erkennen,',
    'Bilder mit einer Bildersuche prüfen,',
    'KI-Fälschungen einschätzen,',
    'dich mit einem Codewort schützen.',
  ],
  steps: [
    { type: 'learn', h: 'Erst denken, dann teilen', visual: 'm7think',
      body: '<p>Falschmeldungen wecken starke Gefühle: Wut, Angst oder Mitleid. Frag dich vor dem Teilen: <b>Wer</b> hat das geschrieben? <b>Wann</b>? Berichten bekannte Nachrichtenseiten auch darüber?</p><p>Kettenbriefe mit „an alle weiterleiten!“ sind fast immer falsch.</p>',
      merke: 'Starke Gefühle? Erst prüfen, dann teilen – oder gar nicht.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Alte Bilder, neue Geschichten', visual: 'm7oldpic',
      body: '<p>Oft sind Fotos echt – aber die Geschichte dazu ist erfunden. Ein altes Foto wird einfach mit einem neuen Text verbreitet.</p><p>Eine <b>Bildersuche</b> zeigt, wo ein Bild früher schon aufgetaucht ist. Auf Android heißt sie oft <b>Google Lens</b>: Bild gedrückt halten, dann „Bild suchen“ oder „Mit Google Lens suchen“.</p>',
      merke: 'Echtes Foto heißt nicht echte Geschichte.' },
    { type: 'scenario', sc: s2 },
    { type: 'learn', h: 'KI-Bilder, -Videos und -Stimmen', visual: 'm7ai',
      body: '<p>Mit KI (künstlicher Intelligenz) lassen sich Bilder, Videos und Stimmen fälschen. Hinweise sind seltsame Hände, unleserliche Schrift oder zu glatte Haut. Aber diese Fehler werden immer seltener.</p><p>Werbung, in der Prominente eine Geldanlage empfehlen, ist fast immer gefälscht. Und: Eine Stimme lässt sich schon mit wenigen Sekunden Aufnahme nachmachen.</p>',
      merke: 'Promi empfiehlt Geldanlage? Fälschung.' },
    { type: 'scenario', sc: s3 },
    { type: 'learn', h: 'Das Codewort', visual: 'm7code',
      body: '<p>Vereinbare mit Menschen, denen du vertraust, ein <b>Codewort</b>. Es darf nirgends online stehen – nicht im Chat, nicht in sozialen Netzwerken.</p><p>Ruft jemand mit einem Notfall an und will Geld: Frag nach dem Codewort. Oder leg auf und ruf unter der Nummer zurück, die du gespeichert hast.</p>',
      merke: 'Notfall am Telefon? Nach dem Codewort fragen.' },
    { type: 'scenario', sc: s4 },
    { type: 'transfer', items: [
      'Vereinbare mit ein oder zwei Vertrauenspersonen ein Codewort – persönlich, nicht per Chat. Schreib es nirgends auf.',
      'Wenn du das nächste Mal einen Kettenbrief bekommst: Frag zurück „Woher stammt das?“ und leite ihn nicht weiter.',
      'Probier an einem eigenen Foto aus: Bild gedrückt halten und „Mit Google Lens suchen“ antippen.',
    ] },
    { type: 'q', id: 'm7q1', q: 'Im Gruppenchat: „Ab morgen kostet jede Nachricht Geld, außer du leitest das an 10 Kontakte weiter!!!“ Was tust du?',
      opts: ['An 10 Kontakte weiterleiten – sicher ist sicher', 'Nicht weiterleiten und freundlich sagen, dass es ein Kettenbrief ist', 'Die Nachricht in alle anderen Gruppen schicken und fragen'],
      a: 1, why: 'Das ist ein Kettenbrief. Weiterleiten ändert nichts – es verbreitet nur die Falschmeldung.' },
    { type: 'q', id: 'm7q2', q: 'In einer Werbung empfiehlt eine bekannte Fernseh-Moderatorin eine Geldanlage mit „sicheren Gewinnen“. Was ist das?',
      opts: ['Ein guter Tipp – sie ist ja bekannt', 'Fast immer eine Fälschung', 'Ein Bericht der Nachrichtenseite'],
      a: 1, why: 'Betrüger benutzen Bilder und Stimmen von Prominenten ohne Erlaubnis, oft mit KI gefälscht. Promi empfiehlt Geldanlage? Fälschung.' },
    { type: 'q', id: 'm7q3', q: 'Ein Anruf: „Ich bin’s! Ich hatte einen Unfall und brauche sofort Geld!“ Die Stimme klingt wie Urs. Was tust du?',
      opts: ['Sofort Geld schicken – die Stimme klingt ja echt', 'Nach dem Codewort fragen oder auflegen und Urs unter der gespeicherten Nummer anrufen', 'Meine Bankdaten am Telefon durchgeben'],
      a: 1, why: 'Stimmen lassen sich mit KI nachmachen. Das Codewort oder ein Rückruf unter der bekannten Nummer zeigt, wer wirklich dran ist.' },
    { type: 'q', id: 'm7q4', q: 'Woran erkennst du eine Falschmeldung am ehesten?',
      opts: ['Sie hat ein Foto', 'Viele Ausrufezeichen und „an alle weiterleiten“', 'Sie ist lang'],
      a: 1, why: 'Viele Ausrufezeichen, starke Gefühle, keine Quelle und die Bitte, an alle weiterzuleiten: Das sind typische Zeichen einer Falschmeldung.' },
    { type: 'q', id: 'm7q5', kind: 'real', q: 'Echt oder Betrug?',
      mock: '<div class="from">Werbung auf einer Nachrichtenseite · Anzeige</div><p style="margin:.3rem 0 0"><b>Bekannter Sänger verrät:</b> „Mit dieser KI-App verdiene ich 2.000 € pro Woche – ganz ohne Risiko!“ Jetzt mit 250 € starten!</p>',
      a: 'betrug', why: 'Ein Promi, eine Geldanlage, hohe Gewinne ohne Risiko: Das ist eine gefälschte Werbung. Das Geld wäre weg.' },
  ],
};
