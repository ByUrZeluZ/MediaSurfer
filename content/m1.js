// Station 1 – Handy bedienen
import { world } from './world.js';

const usedHome = (ps) => ps.log.some((e) => (e.type === 'tap' && e.target === 'nav:home') || (e.type === 'swipe' && e.target === 'gesture:home'));

const s1 = {
  id: 'm1-s1', module: 'm1', level: 1, ordered: true,
  title: 'Verlaufen',
  story: 'Du hast in den Einstellungen herumgetippt und bist ganz tief in einem Menü gelandet, das du gar nicht wolltest.',
  task: 'Komm zurück zum Startbildschirm und öffne den Chat.',
  start: { app: 'settings', stack: [{ view: 'main' }, { view: 'about' }, { view: 'legal' }], recents: ['chat'] },
  world: world(),
  goals: [
    { id: 'home', label: 'Tippe unten auf den Kreis (Start) – er bringt dich immer nach Hause', doneLabel: 'Startbildschirm erreicht', check: (ps) => ps.cur === 'home' && !ps.recentsOpen, hl: ['nav:home'] },
    { id: 'chat', label: 'Öffne die App „Chat“', doneLabel: 'Chat geöffnet', event: 'open', target: 'app:chat', hl: ['app:chat'] },
  ],
  traps: [],
  hints: ['Der Kreis unten bringt dich immer nach Hause.'],
  debrief: {
    good: ['Du bist aus einem tiefen Menü wieder herausgekommen.'],
    extra: (ps) => (usedHome(ps) ? 'Mit dem Kreis (Start) ging es in einem Schritt nach Hause.' : 'Du hast mehrmals „Zurück“ getippt. Das klappt auch! Schneller geht es mit dem Kreis in der Mitte: ein Tipp, und du bist zu Hause.'),
    merke: 'Verlaufen? Zurück. Ganz verloren? Start.',
  },
  uses: [],
};

const s2 = {
  id: 'm1-s2', module: 'm1', level: 1, ordered: true,
  title: 'Stromausfall',
  story: 'Abends geht plötzlich das Licht aus. Zum Glück hast du dein Handy in der Hand. Später sitzt du im Flugzeug in den Urlaub.',
  task: 'Schalte die Taschenlampe ein. Danach: Flugmodus an – und nach der Landung wieder aus.',
  start: { app: 'home' },
  world: world({ notifs: [{ app: 'chat', title: 'Urs', text: 'Kommst du Sonntag zum Essen?', open: { app: 'chat', view: 'thread', params: { id: 'urs' } } }] }),
  goals: [
    { id: 'shade1', label: 'Leiste von oben herunterziehen (oben am Rand nach unten wischen)', doneLabel: 'Leiste geöffnet', check: (ps) => ps.shade >= 1, hl: ['shade:open'] },
    { id: 'shade2', label: 'Nochmal herunterziehen – jetzt siehst du alle Schalter', doneLabel: 'Alle Schalter sichtbar', check: (ps) => ps.shade === 2, hl: ['shade:open'] },
    { id: 'torch', label: 'Taschenlampe einschalten', doneLabel: 'Taschenlampe ist an', event: 'toggle', target: 'qs:torch', value: true, hl: ['shade:open', 'qs:torch'] },
    { id: 'airon', label: 'Im Flugzeug: Flugmodus einschalten', doneLabel: 'Flugmodus ist an', event: 'toggle', target: 'qs:airplane', value: true, hl: ['shade:open', 'qs:airplane'] },
    { id: 'airoff', label: 'Nach der Landung: Flugmodus wieder ausschalten', doneLabel: 'Flugmodus ist wieder aus', event: 'toggle', target: 'qs:airplane', value: false, hl: ['shade:open', 'qs:airplane'] },
  ],
  traps: [
    { id: 'torchapp', event: 'tap', target: 'home:search', soft: true, once: true, msg: 'Eine eigene Taschenlampen-App brauchst du nicht. Die Taschenlampe ist schon eingebaut – du findest sie in der Leiste von oben.' },
  ],
  debrief: {
    good: ['Taschenlampe und Flugmodus findest du jetzt ohne Suchen.'],
    extra: 'Im Flugmodus gehen Telefon und Internet aus. Das Flugzeug-Symbol oben zeigt es dir.',
    merke: 'Einmal runter: Nachrichten. Zweimal: Schalter.',
  },
  uses: [],
};

const s3 = {
  id: 'm1-s3', module: 'm1', level: 2, ordered: true,
  title: 'Die App hängt',
  story: 'Du willst nachsehen, wie das Wetter wird. Aber die Wetter-App lädt und lädt – der Kreis dreht sich ewig.',
  task: 'Bring die Wetter-App wieder zum Laufen.',
  start: { app: 'weather', recents: ['chat', 'mail'] },
  world: world({ flags: { weatherHang: true } }),
  goals: [
    { id: 'recents', label: 'Übersicht der offenen Apps geöffnet', event: 'recents', target: 'system', hint: 'Unten gibt es eine Taste, die alle offenen Apps zeigt. Schau dir die drei Tasten unten an.', hl: ['nav:recent'] },
    { id: 'kill', label: 'Wetter-App weggewischt', event: 'close', target: 'recent:weather', hint: 'Schieb die Wetter-App nach oben weg – oder tippe darunter auf „Wegwischen“.', hl: ['nav:recent', 'recent:weather'] },
    { id: 'reopen', label: 'Wetter-App neu geöffnet – sie läuft wieder', check: (ps) => ps.cur === 'weather' && !ps.recentsOpen && ps.w.flags.weatherFixed, hint: 'Geh zum Startbildschirm und öffne die Wetter-App neu.', hl: ['nav:home', 'app:weather'] },
  ],
  traps: [
    { id: 'poke', event: 'tap', target: 'weather:screen', count: 5, soft: true, once: true, msg: 'Mehrmals tippen bringt leider nichts – die App reagiert gerade gar nicht. Besser: die Übersicht der offenen Apps öffnen und die App wegwischen.' },
  ],
  hints: ['Eine hängende App muss man schließen und neu öffnen.'],
  debrief: {
    good: ['Du hast die hängende App geschlossen und neu gestartet.'],
    extra: 'Hilft das nicht, starte das Handy neu: Ein/Aus-Taste lange drücken. Apps im Hintergrund musst du sonst nicht ständig schließen.',
    merke: 'App hängt? Wegwischen, neu öffnen, notfalls Neustart.',
  },
  uses: [],
};

const s4 = {
  id: 'm1-s4', module: 'm1', level: 2, ordered: true,
  title: 'Weiterleiten',
  story: 'Lisa hat dir eine Einladung zum Grillfest geschickt. Urs soll auch Bescheid wissen.',
  task: 'Leite Lisas Einladung an Urs weiter.',
  start: { app: 'home' },
  world: (() => {
    const w = world();
    const lisa = w.chats.find((c) => c.id === 'lisa');
    lisa.msgs.push({ id: 'lisa1', text: 'Hallo! Am Samstag um 15 Uhr ist Grillfest bei uns im Garten 🌭 Bring gern einen Salat mit. Sag Urs auch Bescheid!', time: '11:02' });
    lisa.unread = 1;
    w.chats = [lisa, ...w.chats.filter((c) => c.id !== 'lisa')];
    return w;
  })(),
  goals: [
    { id: 'open', label: 'Chat mit Lisa geöffnet', event: 'tap', target: 'chat:open:lisa', hint: 'Öffne zuerst die App „Chat“ und dann die Unterhaltung mit Lisa.', hl: ['app:chat', 'chat:open:lisa'] },
    { id: 'press', label: 'Einladung gedrückt gehalten', event: 'longpress', target: 'msg:lisa1', hint: 'Einen Knopf zum Weiterleiten siehst du nicht. Lange drücken öffnet die versteckten Möglichkeiten.', hl: ['msg:lisa1'] },
    { id: 'fwd', label: 'Weiterleiten gewählt', event: 'tap', target: 'sel:forward', hint: 'Oben erscheinen kleine Symbole ohne Beschriftung. Der Pfeil nach rechts heißt „Weiterleiten“.', hl: ['msg:lisa1', 'sel:forward'] },
    { id: 'urs', label: 'Urs ausgewählt', event: 'tap', target: 'pick:urs', hint: 'Tippe in der Liste auf Urs.', hl: ['pick:urs'] },
    { id: 'send', label: 'Weitergeleitet', event: 'send', target: 'forward:urs', hint: 'Unten rechts erscheint ein runder Knopf mit Papierflieger.', hl: ['pick:send'] },
  ],
  traps: [],
  hints: ['Lange drücken öffnet die Möglichkeiten.'],
  debrief: {
    good: ['Lange drücken hat dir die versteckten Symbole gezeigt.'],
    merke: 'Nichts gefunden? Lange draufdrücken.',
  },
  uses: [],
};

export default {
  id: 'm1',
  duration: '10–15 Minuten',
  goals: [
    'mit Tasten oder Wischgesten navigieren,',
    'die Leiste von oben nutzen (Taschenlampe, Flugmodus),',
    'lange drücken, um versteckte Möglichkeiten zu finden,',
    'eine hängende App schließen.',
  ],
  steps: [
    { type: 'learn', h: 'Die drei Tasten unten', visual: 'navbar',
      body: '<p><b>Zurück</b> geht einen Schritt zurück. <b>Start</b> (der Kreis) bringt dich immer zum Startbildschirm. <b>Übersicht</b> zeigt alle offenen Apps.</p>',
      merke: 'Verlaufen? Zurück. Ganz verloren? Start.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Keine Tasten? Dann wischen', visual: 'gestures',
      body: '<p>Viele neue Handys haben unten keine Tasten mehr, sondern nur einen dünnen Strich. Dann bedienst du das Handy mit Wischen.</p>',
      merke: 'Kein Tastenfeld? Von unten nach oben wischen bringt dich nach Hause.' },
    { type: 'learn', h: 'Die Leiste von oben', visual: 'shade',
      body: '<p>Wisch vom oberen Rand nach unten. Beim ersten Mal siehst du deine Benachrichtigungen. Beim zweiten Mal kommen die <b>Schalter</b>: WLAN, Taschenlampe, Flugmodus, Nicht stören.</p>',
      merke: 'Einmal runter: Nachrichten. Zweimal: Schalter.' },
    { type: 'scenario', sc: s2 },
    { type: 'learn', h: 'Tippen, gedrückt halten, wischen, zoomen', visual: 'touch',
      body: '<p>Vieles ist im Handy versteckt. Wenn du keinen passenden Knopf siehst: <b>Finger lange auf die Sache legen</b>. Dann erscheinen oft neue Möglichkeiten.</p>',
      merke: 'Nichts gefunden? Lange draufdrücken.' },
    { type: 'scenario', sc: s4 },
    { type: 'learn', h: 'Wenn eine App hängt', visual: 'hang',
      body: '<p>Manchmal reagiert eine App nicht mehr. Dann: <b>Übersicht</b> öffnen, die App <b>nach oben wegwischen</b> und neu öffnen. Hilft das nicht: Handy neu starten (Ein/Aus-Taste lange drücken). Apps im Hintergrund musst du sonst nicht ständig schließen.</p>',
      merke: 'App hängt? Wegwischen, neu öffnen, notfalls Neustart.' },
    { type: 'scenario', sc: s3 },
    { type: 'transfer', items: [
      'Drück die Start-Taste (den Kreis) – oder wisch von unten nach oben.',
      'Öffne den Chat und schließ ihn wieder mit „Zurück“.',
      'Schalte die Taschenlampe über die Leiste von oben ein und wieder aus.',
      'Wechsle über die Übersicht der offenen Apps zurück zu diesem Training.',
    ] },
    { type: 'q', id: 'm1q1', kind: 'sym', q: 'Mit welchem Symbol kommst du immer zum Startbildschirm?',
      opts: [{ icon: 'navBack', label: 'Zurück' }, { icon: 'navHome', label: 'Start' }, { icon: 'navRecent', label: 'Übersicht' }, { icon: 'menu', label: 'Menü' }],
      a: 1, why: 'Der Kreis (Start) bringt dich immer nach Hause – egal, wo du gerade bist.' },
    { type: 'q', id: 'm1q2', q: 'Wo findest du die Taschenlampe und den WLAN-Schalter?',
      opts: ['In einer extra Taschenlampen-App', 'Vom oberen Rand nach unten wischen', 'Unten auf den Kreis tippen', 'Ganz unten in der Galerie'],
      a: 1, why: 'Die Schalter liegen in der Leiste von oben. Zweimal nach unten wischen zeigt alle.' },
    { type: 'q', id: 'm1q3', q: 'Du willst eine Nachricht weiterleiten, siehst aber keinen Knopf dafür. Was tust du?',
      opts: ['Die Nachricht abschreiben', 'Lange auf die Nachricht drücken', 'Das Handy neu starten', 'Aufgeben'],
      a: 1, why: 'Gedrückt halten öffnet versteckte Möglichkeiten – zum Beispiel Weiterleiten, Kopieren oder Löschen.' },
    { type: 'q', id: 'm1q4', q: 'Eine App reagiert nicht mehr. Was hilft zuerst?',
      opts: ['Ganz oft auf den Bildschirm tippen', 'Übersicht öffnen, App wegwischen, neu öffnen', 'Das Handy auf Werkseinstellungen zurücksetzen', 'Den Akku leer laufen lassen'],
      a: 1, why: 'Eine hängende App schließt du über die Übersicht und öffnest sie neu. Mehrfaches Tippen bringt nichts.' },
  ],
};
