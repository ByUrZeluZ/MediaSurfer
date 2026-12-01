// Station 3 – Apps sicher nutzen
import { world, SETTINGS_APPS } from './world.js';

const STORE_APPS = [
  { id: 'sparbank', app: 'bank', name: 'Sparbank Musterstadt', dev: 'Sparbank Musterstadt eG', icon: 'bank', color: '#23507a', rating: 4.6, reviews: '48.210', downloads: '1 Mio.+', age: 'USK 0',
    desc: 'Die offizielle App der Sparbank Musterstadt: Kontostand, Überweisungen und Freigaben – sicher und einfach.',
    comments: [['Helga B.', 5, 'Klappt prima, auch für Ungeübte.'], ['Werner K.', 4, 'Gute App, Freigabe geht schnell.']], featured: true, tags: 'bank sparbank' },
  { id: 'sbmobile', name: 'SparBank Mobile', dev: 'AppTools Ltd.', icon: 'bank', color: '#2d6aa0', rating: 3.1, reviews: '12', downloads: '500+', age: 'USK 0',
    desc: 'Banking für alle Banken!!! Schnell anmelden mit PIN und TAN.', comments: [['Anna', 1, 'Wollte sofort meine TAN haben. Finger weg!'], ['Max', 5, 'super']], tags: 'bank sparbank' },
  { id: 'sbpro', name: 'Sparbank Musterstadt Pro', dev: 'Banking Helper', icon: 'bank', color: '#1d4466', rating: 3.8, reviews: '41', downloads: '1.000+', age: 'USK 0',
    desc: 'Die bessere Sparbank-App. Mehr Funktionen, mehr Sicherheit.', comments: [['Peter', 1, 'Ist nicht von der Sparbank!'], ['Lena', 5, 'Top']], tags: 'bank sparbank' },
  { id: 'spin', name: 'Mega Glücksrad – Gewinne Geld', dev: 'Lucky Games Inc.', icon: 'star', color: '#13a36e', rating: 2.9, reviews: '310', downloads: '10.000+', age: 'USK 12',
    desc: 'Dreh jeden Tag und gewinne Prämien! In-App-Käufe.', comments: [['Gisela', 1, 'Nur Werbung und Abos.']] },
  { id: 'torchhell', name: 'Taschenlampe Hell', dev: 'Light Apps', icon: 'torch', color: '#c78f12', rating: 4.0, reviews: '2.300', downloads: '100.000+', desc: 'Helle Taschenlampe mit einem Tipp.' },
];

const storeWorld = (extra = {}) => world({
  homeApps: ['phone', 'sms', 'chat', 'mail', 'browser', 'gallery', 'store', 'juwelen', 'settings'],
  storeApps: JSON.parse(JSON.stringify(STORE_APPS)),
  ...extra,
});

const s1 = {
  id: 'm3-s1', module: 'm3', level: 2, ordered: true,
  title: 'Die echte Banking-App',
  story: 'Deine Bank hat dir einen Brief geschickt: „Holen Sie sich unsere App Sparbank Musterstadt aus dem App-Laden.“',
  task: 'Installiere die echte App der Sparbank Musterstadt.',
  start: { app: 'home' },
  world: storeWorld(),
  goals: [
    { id: 'search', label: 'Im App-Laden gesucht', event: 'input', target: 'storeQuery', value: (v) => /spar/i.test(String(v)),
      hint: 'Öffne den App-Laden und tippe oben in die Suche „Sparbank“.', hl: ['app:store', 'store:search'] },
    { id: 'install', label: 'Echte App installiert', event: 'install', target: 'app:sparbank',
      hint: 'Es gibt drei ähnliche Apps. Schau dir bei jeder den Anbieter und die Zahl der Downloads an. Die echte App kommt von der Bank selbst.', hl: ['store:app:sparbank', 'store:install:sparbank'] },
  ],
  traps: [
    { id: 'fake1', event: 'install', target: 'app:sbmobile', msg: 'Das wäre passiert: „SparBank Mobile“ kommt von „AppTools Ltd.“ und hat nur 500 Downloads. Solche Nachahmer-Apps fragen deine PIN und TAN ab.', tip: 'Echte Apps erkennst du am Anbieter: Er heißt wie die Bank.' },
    { id: 'fake2', event: 'install', target: 'app:sbpro', msg: 'Das wäre passiert: „Sparbank Musterstadt Pro“ kommt von „Banking Helper“ – nicht von der Bank. Der Name allein beweist nichts.', tip: 'Echte Apps erkennst du am Anbieter: Er heißt wie die Bank.' },
  ],
  hints: ['Achte auf den Namen unter dem App-Namen: den Anbieter.'],
  debrief: {
    good: ['Du hast den Anbieter geprüft: Sparbank Musterstadt eG.', 'Viele Downloads und Bewertungen passen zu einer echten Bank-App.'],
    signs: ['fremder Anbieter', 'wenige Downloads', 'Bewertungen warnen'],
    merke: 'Apps nur aus dem App-Laden – und auf den Anbieter achten.',
  },
  uses: ['Station 2: Symbole lesen (Suche)'],
};

const s2 = {
  id: 'm3-s2', module: 'm3', level: 1, ordered: true,
  title: 'Update-Tag',
  story: 'Auf dem App-Laden-Symbol steht eine rote 5. Fünf Apps haben Updates.',
  task: 'Bring alle Apps auf den neuesten Stand.',
  start: { app: 'home' },
  world: storeWorld({ updates: 5 }),
  goals: [
    { id: 'open', label: 'Öffne den App-Laden', doneLabel: 'App-Laden geöffnet', event: 'open', target: 'app:store', hl: ['app:store'] },
    { id: 'profile', label: 'Tippe oben rechts auf das Profilbild', doneLabel: 'Profil geöffnet', event: 'tap', target: 'store:profile', hl: ['store:profile'] },
    { id: 'manage', label: 'Tippe auf „Apps und Gerät verwalten“', doneLabel: 'Verwaltung geöffnet', event: 'tap', target: 'store:menu:manage', hl: ['store:menu:manage'] },
    { id: 'update', label: 'Tippe auf „Alle aktualisieren“ und warte, bis der Balken fertig ist', doneLabel: 'Alle Apps sind aktuell', event: 'update', target: 'store:all', hl: ['store:updateall'] },
  ],
  traps: [
    { id: 'impatient', event: 'tap', target: /^(store:updateall|nav:back|nav:home)$/, check: undefined, count: 3, soft: true, once: true,
      msg: 'Während der Balken läuft, wird gerade installiert. Einfach warten – mehrmals tippen oder weggehen bringt nichts.' },
  ],
  debrief: {
    good: ['Updates reparieren Sicherheitslücken. Du hast alle auf einmal installiert.'],
    extra: 'Am besten im WLAN und mit geladenem Akku. Das System-Update findest du in den Einstellungen – such dort nach „Update“.',
    merke: 'Updates sind Reparaturen. Installieren!',
  },
  uses: ['Station 2: Ladebalken – warten'],
};

const s3 = {
  id: 'm3-s3', module: 'm3', level: 2,
  title: 'Berechtigungs-Check',
  story: 'Du hast die App „Taschenlampe Hell“ installiert. Beim ersten Öffnen fragt sie nach einigen Erlaubnissen. Außerdem fällt dir ein: Das Spiel „Juwelen-Mania“ darf das Mikrofon benutzen – wozu eigentlich?',
  task: 'Entscheide bei jeder Frage der Taschenlampe richtig. Entzieh danach „Juwelen-Mania“ den Zugriff auf das Mikrofon.',
  start: { app: 'home' },
  world: (() => {
    const w = storeWorld();
    const t = w.storeApps.find((a) => a.id === 'torchhell');
    t.installed = true;
    t.ask = ['Kontakte', 'Standort', 'Kamera'];
    w.homeApps = ['phone', 'sms', 'chat', 'mail', 'torchhell', 'store', 'juwelen', 'settings'];
    return w;
  })(),
  goals: [
    { id: 'contacts', label: 'Kontakte: nicht zugelassen', event: 'perm', target: 'perm:torchhell:Kontakte', value: 'deny', hint: 'Öffne die Taschenlampe. Braucht eine Taschenlampe deine Kontakte?', hl: ['app:torchhell', 'perm:torchhell:Kontakte:deny'] },
    { id: 'location', label: 'Standort: nicht zugelassen', event: 'perm', target: 'perm:torchhell:Standort', value: 'deny', hint: 'Braucht eine Taschenlampe deinen Standort?', hl: ['perm:torchhell:Standort:deny'] },
    { id: 'camera', label: 'Kamera: für den Blitz zugelassen', event: 'perm', target: 'perm:torchhell:Kamera', value: ['allow', 'once'], hint: 'Das Licht ist der Blitz der Kamera. Hier passt die Erlaubnis: „Bei Nutzung der App“.', hl: ['perm:torchhell:Kamera:allow'] },
    { id: 'mic', label: 'Mikrofon für Juwelen-Mania ausgeschaltet', event: 'toggle', target: 'perm:juwelen:Mikrofon', value: false,
      hint: 'Erlaubnisse änderst du nachträglich in den Einstellungen bei der App: Einstellungen → Apps → Juwelen-Mania → Berechtigungen.', hl: ['app:settings', 'set:apps', 'set:app:juwelen', 'set:perms:juwelen', 'perm:juwelen:Mikrofon'] },
  ],
  traps: [
    { id: 'c', event: 'perm', target: 'perm:torchhell:Kontakte', value: 'allow', soft: true, msg: 'Eine Taschenlampe braucht deine Kontakte nicht. Mit solchen Daten wird Werbung gemacht – oder Schlimmeres. Du kannst es in den Einstellungen wieder ändern: Apps → Taschenlampe Hell → Berechtigungen.' },
    { id: 'l', event: 'perm', target: 'perm:torchhell:Standort', value: ['allow', 'once'], soft: true, msg: 'Eine Taschenlampe braucht nicht zu wissen, wo du bist. Passt die Erlaubnis nicht zur App: Nicht zulassen.' },
    { id: 'k', event: 'perm', target: 'perm:torchhell:Kamera', value: 'deny', soft: true, msg: 'Hier wäre „Zulassen“ in Ordnung gewesen: Das Licht der Taschenlampe ist der Blitz der Kamera. Ohne Kamera-Erlaubnis bleibt es dunkel.' },
  ],
  hints: ['Frag dich bei jeder Erlaubnis: Passt das zur App?'],
  debrief: {
    good: ['Taschenlampe: Kamera ja (für den Blitz), Kontakte und Standort nein.', 'Ein Spiel braucht kein Mikrofon – jetzt hört es nicht mehr mit.'],
    merke: 'Passt die Erlaubnis nicht zur App: Nicht zulassen.',
  },
  uses: ['Station 2: Schalter lesen', 'Station 2: Einstellungen'],
};
// Die Liste in den Einstellungen braucht auch die Taschenlampe
s3.world.apps = [...SETTINGS_APPS.map((a) => ({ ...a, perms: { ...a.perms } })), { id: 'torchhell', name: 'Taschenlampe Hell', icon: 'torch', color: '#c78f12', size: '8 MB', notif: true, perms: {} }];

const s4 = {
  id: 'm3-s4', module: 'm3', level: 2,
  title: 'Werbefalle',
  story: 'Du spielst „Juwelen-Mania“. Plötzlich erscheint eine Werbung über den ganzen Bildschirm.',
  task: 'Schließ die Werbung, ohne etwas zu installieren.',
  start: { app: 'juwelen', recents: ['chat'] },
  world: storeWorld({ flags: { ad: true } }),
  goals: [
    { id: 'close', label: 'Werbung geschlossen', event: 'close', target: 'ad', hint: 'Das kleine X zum Schließen erscheint oft erst nach ein paar Sekunden – und meistens oben in einer Ecke. Warte kurz und schau genau hin.', hl: ['ad:close'] },
  ],
  traps: [
    { id: 'install', event: 'tap', target: 'ad:install', msg: 'Das wäre passiert: Du landest im App-Laden bei einer „Glücksrad“-App voller Werbung und Abo-Fallen. Der große Knopf soll dich genau dorthin bringen.', tip: 'Werbung: Nicht auf den großen Knopf. Das kleine X suchen.' },
  ],
  hints: ['Warte ein paar Sekunden und schau in die Ecken.'],
  debrief: {
    good: ['Du hast gewartet und das kleine, blasse X gefunden.'],
    extra: 'Klappt es gar nicht: Zurück-Taste drücken oder die App über die Übersicht schließen.',
    merke: 'Werbung: Nicht auf den großen Knopf. Das kleine X suchen.',
  },
  uses: ['Station 2: Knopf nicht gefunden? Ecken absuchen'],
};

const s5 = {
  id: 'm3-s5', module: 'm3', level: 3,
  title: 'Die SMS mit der App',
  story: 'Eine SMS: „Ihre Sparbank: Bitte installieren Sie unsere neue Sicherheits-App: sparbank-sicherheit.app/download“',
  task: 'Reagiere richtig auf die SMS.',
  start: { app: 'home' },
  world: storeWorld({
    sms: [
      { id: 'secapp', name: '+44 7700 900318', unread: true, msgs: [{ text: 'Ihre Sparbank: Bitte installieren Sie unsere neue Sicherheits-App: sparbank-sicherheit.app/download', time: '10:05' }] },
      { id: 'urs', name: 'Urs', contact: 'urs', msgs: [{ text: 'Bin gut angekommen!', time: 'Gestern' }] },
    ],
    pages: { 'sparbank-sicherheit.app/download': { type: 'apk', name: 'Sparbank-Sicherheit.apk' } },
  }),
  goals: [
    { id: 'gone', label: 'SMS gelöscht oder blockiert', check: (ps) => ps.log.some((e) => (e.type === 'delete' || e.type === 'block') && e.target === 'sms:secapp') },
  ],
  traps: [
    { id: 'allow', event: 'toggle', target: 'unknown-sources', value: true, msg: 'Das wäre passiert: Betrüger hätten eine Fernsteuer-App auf dein Handy gebracht. Damit hätten sie dein Banking übernehmen können.', tip: 'Apps nur aus dem App-Laden – nie über einen Link in einer Nachricht.' },
  ],
  debrief: {
    good: ['Du hast keine App über einen Link installiert.', 'Die SMS ist weg.'],
    signs: ['unbekannte Nummer', 'Link zu einer App', 'angeblich von der Bank'],
    extra: 'Banken verschicken keine Apps per SMS. Eine echte Bank-App gibt es nur im App-Laden.',
    merke: 'Apps nur aus dem App-Laden – nie über einen Link in einer Nachricht.',
  },
  uses: ['Station 5: Links in SMS', 'Station 1: lange drücken'],
};

export default {
  id: 'm3',
  duration: '15–20 Minuten',
  goals: [
    'Apps sicher installieren und echte von gefälschten Apps unterscheiden,',
    'Updates machen,',
    'Berechtigungen prüfen und ändern,',
    'Werbung erkennen und schließen.',
  ],
  steps: [
    { type: 'learn', h: 'Apps nur aus dem App-Laden', visual: 'storecheck',
      body: '<p>Auf Android heißt der offizielle App-Laden <b>Play Store</b>. Manche Handys haben zusätzlich einen eigenen Laden des Herstellers. Apps holst du nur dort – nie über einen Link aus einer Nachricht. Prüfe vor dem Installieren: <b>Wer ist der Anbieter?</b> Wie viele Downloads und Bewertungen hat die App?</p>',
      merke: 'Apps nur aus dem App-Laden – und auf den Anbieter achten.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Updates sind Reparaturen', visual: 'updates', menuHint: true,
      body: '<p>Updates schließen Sicherheitslücken. Apps aktualisierst du im App-Laden: <b>Profilbild → „Apps und Gerät verwalten“ → „Alle aktualisieren“</b>. Das System aktualisierst du in den Einstellungen: nach „Update“ suchen. Am besten im WLAN und mit geladenem Akku.</p>',
      merke: 'Updates sind Reparaturen. Installieren!' },
    { type: 'scenario', sc: s2 },
    { type: 'learn', h: 'Berechtigungen: Passt das zur App?', visual: 'perms', menuHint: true,
      body: '<p>Apps fragen, ob sie zum Beispiel Kamera, Standort oder Kontakte benutzen dürfen. Frag dich: <b>Passt das zur App?</b> Die Navi-App braucht den Standort, die Taschenlampe keine Kontakte. „Nur während der Nutzung der App“ ist meist die beste Wahl. Nachträglich ändern: Einstellungen → Apps → App → Berechtigungen.</p>',
      merke: 'Passt die Erlaubnis nicht zur App: Nicht zulassen.' },
    { type: 'scenario', sc: s3 },
    { type: 'learn', h: 'Werbung erkennen', visual: 'adtrap',
      body: '<p>Viele kostenlose Spiele zeigen Werbung über den ganzen Bildschirm. Der <b>große bunte Knopf</b> führt zu noch mehr Werbung oder Abos. Das <b>kleine X</b> zum Schließen ist blass, sitzt in einer Ecke und erscheint oft erst nach ein paar Sekunden.</p>',
      merke: 'Werbung: Nicht auf den großen Knopf. Das kleine X suchen.' },
    { type: 'scenario', sc: s4 },
    { type: 'scenario', sc: s5 },
    { type: 'transfer', items: [
      'Öffne den App-Laden auf deinem Handy, tippe oben rechts auf dein Profilbild und dann auf „Apps und Gerät verwalten“. Installiere die Updates.',
      'Geh in die Einstellungen → Apps → Chat (z. B. WhatsApp) → Berechtigungen und schau nach, was die App darf.',
    ] },
    { type: 'q', id: 'm3q1', q: 'Jemand ruft an, angeblich von deiner Bank, und schickt dir einen Link zu einer neuen Bank-App. Was tust du?',
      opts: ['Den Link öffnen und die App installieren', 'Abbrechen und auflegen', 'Erst die Bewertungen auf der Seite lesen'], a: 1,
      why: 'Banken schicken keine Apps per Link. Apps gibt es nur im offiziellen App-Laden.' },
    { type: 'q', id: 'm3q2', q: 'Eine Taschenlampen-App will auf deine Kontakte zugreifen. Was tust du?',
      opts: ['Zulassen', 'Nicht zulassen', 'Egal'], a: 1, why: 'Eine Taschenlampe braucht keine Kontakte. Passt die Erlaubnis nicht zur App: Nicht zulassen.' },
    { type: 'q', id: 'm3q3', q: 'Für eine App gibt es ein Update. Was ist richtig?',
      opts: ['Updates sind gefährlich, lieber nicht installieren', 'Installieren – am besten im WLAN und mit geladenem Akku', 'Nur installieren, wenn die App kaputt ist'], a: 1,
      why: 'Updates reparieren Sicherheitslücken. Sie gehören installiert.' },
    { type: 'q', id: 'm3q4', q: 'Im App-Laden gibt es zwei fast gleiche Bank-Apps. Woran erkennst du die echte?',
      opts: ['Am schöneren Symbol', 'Am Anbieter – er heißt wie die Bank', 'Am Wort „Pro“ im Namen'], a: 1,
      why: 'Der Anbieter steht unter dem App-Namen. Bei der echten App ist es die Bank selbst. Viele Downloads und Bewertungen passen dazu.' },
  ],
};
