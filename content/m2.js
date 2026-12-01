// Station 2 – Symbole, Anzeigen und Alltags-Digitales
import { world } from './world.js';

const hasItem = (ps, re) => (ps.w.notes || []).some((n) => n.items.some((i) => re.test(i.text.trim())));

const s1 = {
  id: 'm2-s1', module: 'm2', level: 1, ordered: true,
  title: 'Foto an Urs',
  story: 'Gestern hast du einen wunderschönen Sonnenuntergang fotografiert.',
  task: 'Schick das Foto vom Sonnenuntergang an Urs.',
  start: { app: 'home' },
  world: world(),
  goals: [
    { id: 'gal', label: 'Öffne die Galerie und tippe auf das Foto vom Sonnenuntergang', doneLabel: 'Foto geöffnet', event: 'tap', target: 'photo:p1', hl: ['app:gallery', 'photo:p1'] },
    { id: 'share', label: 'Tippe auf „Teilen“ (drei verbundene Punkte)', doneLabel: 'Teilen gewählt', event: 'tap', target: 'photo:share', hl: ['app:gallery', 'photo:p1', 'photo:share'] },
    { id: 'chat', label: 'Wähle die App „Chat“', doneLabel: 'Chat gewählt', event: 'tap', target: 'share:chat', hl: ['share:chat'] },
    { id: 'urs', label: 'Wähle Urs aus', doneLabel: 'Urs ausgewählt', event: 'tap', target: 'pick:urs', hl: ['pick:urs'] },
    { id: 'send', label: 'Tippe auf den Papierflieger zum Senden', doneLabel: 'Foto gesendet', event: 'send', target: 'share:urs', hl: ['pick:send'] },
  ],
  traps: [
    { id: 'del', event: 'delete', target: /^photo:/, soft: true, once: true, msg: 'Du hast auf den Papierkorb getippt – das Foto ist gelöscht. Keine Sorge: Unten erscheint kurz „Rückgängig“. Tippe darauf, dann ist es wieder da.' },
  ],
  debrief: {
    good: ['Teilen funktioniert in fast allen Apps gleich: Symbol mit den drei verbundenen Punkten, App wählen, Person wählen.'],
    merke: '⋮ oder ☰ heißt fast immer: Hier gibt es mehr.',
  },
  uses: ['Station 1: Apps öffnen'],
};

const s2 = {
  id: 'm2-s2', module: 'm2', level: 2, ordered: true,
  title: 'Einkaufsliste',
  story: 'Morgen ist Markttag. Du willst nichts vergessen.',
  task: 'Leg in „Notizen“ eine neue Liste an: Milch, Brot, Äpfel. Ändere „Brot“ in „Vollkornbrot“, lösch „Äpfel“ – und hol die Äpfel mit „Rückgängig“ zurück.',
  start: { app: 'home' },
  world: world(),
  goals: [
    { id: 'new', label: 'Neue Notiz angelegt', event: 'create', target: 'note', hint: 'Öffne die App „Notizen“. Neues legst du fast immer mit einem Plus an – oft unten rechts in der Ecke.', hl: ['app:notes', 'notes:new'] },
    { id: 'items', label: 'Milch, Brot und Äpfel eingetragen', check: (ps) => hasItem(ps, /^milch$/i) && hasItem(ps, /^brot$/i) && hasItem(ps, /^(äpfel|aepfel|apfel)$/i), hint: 'Tippe auf „Neuer Eintrag“, schreib ein Wort und tippe dann auf das Plus daneben.', hl: ['note:add'] },
    { id: 'edit', label: '„Brot“ in „Vollkornbrot“ geändert', check: (ps) => hasItem(ps, /^vollkornbrot$/i) && !hasItem(ps, /^brot$/i), hint: 'Neben jedem Eintrag ist ein Stift. Der Stift heißt „Bearbeiten“. Danach den Haken antippen.', hl: ['note:edit:Brot', 'note:edit:brot'] },
    { id: 'del', label: '„Äpfel“ gelöscht', event: 'delete', target: 'note:item', value: (v) => /^(äpfel|aepfel|apfel)$/i.test(String(v).trim()), hint: 'Der Papierkorb neben einem Eintrag löscht ihn.', hl: ['note:delete:Äpfel', 'note:delete:äpfel'] },
    { id: 'undo', label: 'Äpfel zurückgeholt', event: 'undo', target: 'note:item', hint: 'Unten erscheint kurz eine dunkle Leiste mit „Rückgängig“. Schnell antippen!', hl: ['snack:undo'] },
  ],
  traps: [],
  hints: ['Neues legst du fast immer mit dem Plus an.'],
  debrief: {
    good: ['Plus = hinzufügen, Stift = bearbeiten, Papierkorb = löschen.', 'Und wenn du dich vertippt hast: „Rückgängig“ rettet dich, solange die Leiste unten zu sehen ist.'],
    merke: 'Aus Versehen gelöscht? Sofort auf „Rückgängig“ tippen.',
  },
  uses: [],
};

const s3 = {
  id: 'm2-s3', module: 'm2', level: 2,
  title: 'Arzttermin buchen',
  story: 'Du brauchst einen Termin bei der Hausärztin. Die Praxis hat eine Website für Online-Termine.',
  task: 'Frag auf der Website der Praxis Dr. Weber einen Termin an: nächster Dienstag, vormittags.',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: 'https://www.praxis-weber-musterstadt.de/termin' }] },
  world: world({ pages: { 'https://www.praxis-weber-musterstadt.de/termin': { type: 'praxis' } } }),
  goals: [
    { id: 'sent', label: 'Termin am Dienstagvormittag angefragt', event: 'submit', target: 'form:praxis', value: (v) => v && v.dow === 2 && parseInt(v.time, 10) < 12,
      hint: 'Fülle alle Felder mit Sternchen * aus. Erst dann wird der Knopf unten blau. Steht irgendwo rote Schrift? Lies sie.', hl: ['cookie:ok', 'form:submit'] },
  ],
  traps: [
    { id: 'wrongday', event: 'submit', target: 'form:praxis', value: (v) => !(v && v.dow === 2 && parseInt(v.time, 10) < 12),
      msg: 'Die Anfrage ist abgeschickt – aber nicht für Dienstagvormittag. Dann hättest du jetzt einen Termin, der dir nicht passt. Vor dem Absenden lohnt sich ein letzter Blick auf Tag und Uhrzeit.' },
  ],
  hints: ['Das Geburtsdatum schreibst du mit Punkten: Tag.Monat.Jahr, zum Beispiel 03.05.1958.'],
  debrief: {
    good: ['Sternchen-Felder ausgefüllt, rote Hinweise gelesen, Knopf wurde blau.'],
    extra: (ps) => (ps.w.form && ps.w.form.news
      ? 'Übrigens: Der Haken beim Newsletter war schon gesetzt und ist noch an. Solche vorab gesetzten Häkchen darfst du abwählen.'
      : 'Gut: Du hast den vorab gesetzten Newsletter-Haken abgewählt.'),
    merke: 'Knopf grau? Rote Hinweise lesen und Pflichtfelder füllen.',
  },
  uses: [],
};

const s4 = {
  id: 'm2-s4', module: 'm2', level: 2, ordered: true,
  title: 'E-Mail mit Anhang',
  story: 'Urs hilft dir mit der Nebenkosten-Abrechnung und braucht die Heizkosten-Datei.',
  task: 'Schick die Datei „Heizkosten 2026.pdf“ per E-Mail an urs@beispiel.de mit dem Betreff „Heizkosten“.',
  start: { app: 'home' },
  world: world({
    mails: [
      { id: 'x1', from: 'Gartenverein Musterstadt', addr: 'vorstand@gartenverein-musterstadt.de', subject: 'Protokoll der Versammlung', time: 'Montag', body: ['Anbei das Protokoll der letzten Versammlung.'] },
    ],
    files: [{ name: 'Rezept Apfelkuchen.pdf', size: '120 KB' }, { name: 'Heizkosten 2026.pdf', size: '340 KB' }, { name: 'Foto Garten.jpg', size: '2,1 MB' }],
  }),
  goals: [
    { id: 'compose', label: 'Neue E-Mail begonnen', event: 'tap', target: 'mail:compose', hint: 'Öffne die App „E-Mail“. Eine neue E-Mail beginnst du mit dem Stift – unten rechts in der Ecke.', hl: ['app:mail', 'mail:compose'] },
    { id: 'attach', label: 'Datei angehängt', event: 'attach', target: 'file:Heizkosten 2026.pdf', hint: 'Die Büroklammer oben heißt „Anhang“.', hl: ['mail:attach', 'file:Heizkosten 2026.pdf'] },
    { id: 'sent', label: 'E-Mail gesendet', event: 'send', target: 'mail', value: (v) => v && v.to.toLowerCase() === 'urs@beispiel.de' && /heizkosten/i.test(v.subject) && v.attach === 'Heizkosten 2026.pdf',
      hint: 'Prüf Empfänger und Betreff. Gesendet wird mit dem Papierflieger oben rechts.', hl: ['mail:send'] },
  ],
  traps: [
    { id: 'again', event: 'tap', target: 'mail:send:again', soft: true, once: true, msg: 'Während der Balken läuft, wird schon gesendet. Nochmal tippen kann eine Nachricht doppelt verschicken – oder eine Bestellung doppelt auslösen. Einfach warten.' },
    { id: 'wrongmail', event: 'send', target: 'mail', value: (v) => !(v && v.to.toLowerCase() === 'urs@beispiel.de' && /heizkosten/i.test(v.subject) && v.attach === 'Heizkosten 2026.pdf'),
      msg: 'Die E-Mail ist weg – aber Empfänger, Betreff oder Anhang stimmen nicht ganz. Vor dem Papierflieger lohnt sich ein letzter Blick auf alles.' },
  ],
  hints: ['Anhang = Büroklammer, Senden = Papierflieger.'],
  debrief: {
    good: ['Stift = neue E-Mail, Büroklammer = Anhang, Papierflieger = senden.'],
    merke: 'Kreisel oder Balken: warten und nicht nochmal tippen.',
  },
  uses: [],
};

const s5 = {
  id: 'm2-s5', module: 'm2', level: 2, ordered: true,
  title: 'Wer hat’s gelesen?',
  story: 'Im Gruppenchat „Wanderfreunde“ hast du gefragt, wer am Samstag mitkommt.',
  task: 'Finde heraus, wer deine Frage schon gelesen hat und wer zugesagt hat.',
  start: { app: 'home' },
  world: (() => {
    const w = world();
    const g = w.chats.find((c) => c.id === 'wander');
    g.msgs.push(
      { id: 'w1', me: true, text: 'Wer kommt am Samstag mit zur Wanderung? 🥾', time: '10:02', ticks: 3, readBy: [['Gerd', 'heute, 10:12'], ['Petra (Chor)', 'heute, 10:31']], deliveredTo: [['Lisa', 'heute, 10:03']] },
      { id: 'w2', who: 'Gerd', text: 'Ich bin dabei! 👍', time: '10:13' },
    );
    g.unread = 1;
    w.chats = [g, ...w.chats.filter((c) => c.id !== 'wander')];
    return w;
  })(),
  goals: [
    { id: 'open', label: 'Gruppe geöffnet', event: 'tap', target: 'chat:open:wander', hint: 'Öffne den Chat und dann die Gruppe „Wanderfreunde“.', hl: ['app:chat', 'chat:open:wander'] },
    { id: 'press', label: 'Eigene Nachricht gedrückt gehalten', event: 'longpress', target: 'msg:w1', hint: 'Halte deine eigene Nachricht (rechts) gedrückt.', hl: ['msg:w1'] },
    { id: 'info', label: 'Nachrichteninfo geöffnet', event: 'tap', target: 'sel:info', hint: 'Oben erscheinen Symbole. „Info“ versteckt sich hinter den drei Punkten ⋮ ganz rechts.', hl: ['msg:w1', 'sel:more', 'sel:info'] },
    { id: 'q1', ask: { q: 'Wer hat deine Frage schon gelesen?', opts: ['Gerd und Petra', 'Nur Lisa', 'Alle drei', 'Noch niemand'], a: 0, wrong: 'Schau unter „Gelesen von“. Lisa steht nur unter „Zugestellt an“.' } },
    { id: 'q2', ask: { q: 'Wer hat schon zugesagt?', opts: ['Lisa', 'Gerd', 'Petra'], a: 1, wrong: 'Geh zurück in den Chat und lies die Antworten unter deiner Frage.' } },
  ],
  traps: [],
  hints: ['Zwei blaue Haken heißen: gelesen. Genauer steht es in der Nachrichteninfo.'],
  debrief: {
    good: ['Zwei blaue Haken in der Gruppe heißen: alle haben gelesen. Wer genau, zeigt die Info.'],
    merke: 'Zwei blaue Haken: gelesen.',
  },
  uses: ['Station 1: lange drücken'],
};

const s6 = {
  id: 'm2-s6', module: 'm2', level: 2,
  title: 'Nervige Benachrichtigungen',
  story: 'Das Spiel „Juwelen-Mania“ schickt dir ständig Werbung: „Dein Bonus wartet!“',
  task: 'Stell die Benachrichtigungen von Juwelen-Mania ab – nicht die vom Chat!',
  start: { app: 'home' },
  world: world({
    homeApps: ['phone', 'sms', 'chat', 'mail', 'browser', 'gallery', 'notes', 'juwelen', 'weather', 'settings'],
    badges: { juwelen: 7 },
    notifs: [
      { app: 'juwelen', title: 'Juwelen-Mania', text: 'Dein Bonus wartet! Jetzt spielen 💎' },
      { app: 'juwelen', title: 'Juwelen-Mania', text: 'Nur heute: 500 Gratis-Juwelen!' },
      { app: 'chat', title: 'Urs', text: 'Kommst du Sonntag zum Essen?' },
    ],
  }),
  goals: [
    { id: 'off', label: 'Juwelen-Mania ist stumm, der Chat nicht', check: (ps) => {
      const apps = ps.w.apps || [];
      const j = apps.find((a) => a.id === 'juwelen');
      const c = apps.find((a) => a.id === 'chat');
      return ps.w.allNotif !== false && j && j.notif === false && c && c.notif !== false;
    },
    hint: 'Benachrichtigungen stellst du in den Einstellungen ein – bei der einzelnen App. Tipp: In den Einstellungen gibt es oben eine Lupe zum Suchen.',
    hl: ['app:settings', 'set:apps', 'set:app:juwelen', 'set:appnotif:juwelen', 'notif:juwelen'] },
  ],
  traps: [
    { id: 'all', event: 'toggle', target: 'notif:all', value: false, msg: 'Jetzt wären alle Benachrichtigungen aus – auch die vom Chat und vom Telefon. Dann merkst du nicht mehr, wenn dir jemand schreibt.' },
    { id: 'chat', event: 'toggle', target: 'notif:chat', value: false, msg: 'Jetzt wäre der Chat stumm. Nachrichten von Urs und deinen Freunden würdest du nicht mehr bemerken.' },
  ],
  hints: ['Einstellungen → Apps → Juwelen-Mania → Benachrichtigungen.'],
  debrief: {
    good: ['Du hast nur die nervige App stummgeschaltet. Wichtige Nachrichten kommen weiter an.'],
    merke: 'Nervt eine App? In den Einstellungen nur diese App stumm schalten.',
  },
  uses: ['Station 1: Apps öffnen'],
};

const s7 = {
  id: 'm2-s7', module: 'm2', level: 2, ordered: true,
  title: 'Wo ist der Knopf?',
  story: 'Die Stadtwerke wollen deinen Stromzählerstand. Er steht auf deinem Zettel: 12345 kWh. Die App „Energie MS“ ist leider ziemlich unübersichtlich.',
  task: 'Melde in der App „Energie MS“ den Zählerstand 12345.',
  start: { app: 'home' },
  world: world({ homeApps: ['phone', 'sms', 'chat', 'mail', 'browser', 'gallery', 'energie', 'notes', 'settings'] }),
  goals: [
    { id: 'menu', label: 'Versteckte Funktionen gefunden', event: 'tap', target: 'energie:menu',
      hint: 'In der App gibt es keine Beschriftung für Funktionen. Schau dir die kleinen Symbole in den Ecken oben an – oben links ist oft ein Menü.', hl: ['app:energie', 'energie:menu'] },
    { id: 'meter', label: 'Seite für den Zählerstand geöffnet', event: 'tap', target: 'energie:nav:Zählerstand', hint: 'Im Menü steht eine Liste. Lies sie in Ruhe von oben nach unten.', hl: ['energie:menu', 'energie:nav:Zählerstand'] },
    { id: 'saved', label: 'Zählerstand gespeichert', event: 'submit', target: 'energie:meter', value: '12345',
      hint: 'Es gibt keinen Knopf mit dem Wort „Speichern“. Schau in die Ecke oben rechts: Ein Haken heißt hier „Speichern“.', hl: ['energie:save'] },
  ],
  traps: [
    { id: 'ad', event: 'tap', target: 'energie:ad', soft: true, once: true, msg: 'Das ist Werbung für einen anderen Tarif. Große, bunte Knöpfe sind oft nicht das, was du suchst – sie sollen dich nur zum Tippen bringen.' },
    { id: 'logout', event: 'tap', target: 'energie:logout', soft: true, msg: 'Du hast dich abgemeldet. Kein Problem: Tipp auf „Wieder anmelden“ und schau nochmal ins Menü.' },
    { id: 'wrongnum', event: 'submit', target: 'energie:meter', value: (v) => v !== '12345', soft: true, msg: 'Gespeichert – aber die Zahl stimmt nicht mit deinem Zettel überein (12345). Trag sie nochmal ein und speichere erneut.' },
  ],
  hints: ['Erst die Ecken absuchen, dann lange drücken.'],
  debrief: {
    good: ['Du hast das versteckte Menü in der Ecke gefunden und den Haken als „Speichern“ erkannt.', 'Den großen Werbeknopf hast du links liegen lassen.'],
    merke: 'Knopf nicht gefunden? Erst die Ecken absuchen, dann lange drücken.',
  },
  uses: ['Station 1: lange drücken', 'Station 2: Symbole lesen'],
};

export default {
  id: 'm2',
  duration: '15–20 Minuten',
  goals: [
    'die wichtigsten Symbole lesen – auch ohne Beschriftung,',
    'Anzeigen wie Ladekreis, Schalter oder graue Knöpfe deuten,',
    'versteckte Knöpfe in unübersichtlichen Apps finden,',
    'Notizen und Formulare bearbeiten, Fotos und Anhänge verschicken.',
  ],
  steps: [
    { type: 'learn', h: 'Das Symbol-Lexikon', visual: 'lexicon',
      body: '<p>Viele Apps zeigen nur Symbole, ohne Wörter. Die meisten Symbole bedeuten in jeder App dasselbe.</p>',
      merke: '⋮ oder ☰ heißt fast immer: Hier gibt es mehr.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Knopf nicht gefunden? So suchst du', visual: 'findbutton',
      body: '<p>Viele Apps verstecken wichtige Funktionen hinter kleinen Symbolen <b>in den Ecken</b> – ohne Beschriftung. Große bunte Knöpfe in der Mitte sind dagegen oft Werbung. Mit diesem Suchplan findest du fast alles:</p>',
      merke: 'Knopf nicht gefunden? Erst die Ecken absuchen, dann lange drücken.' },
    { type: 'scenario', sc: s7 },
    { type: 'learn', h: 'Anzeigen, die dir etwas sagen', visual: 'indicators',
      body: '<p>Das Handy meldet dir vieles mit kleinen Zeichen. Probier die Beispiele aus.</p>',
      merke: 'Kreisel oder Balken: warten und nicht nochmal tippen.' },
    { type: 'scenario', sc: s2 },
    { type: 'scenario', sc: s4 },
    { type: 'learn', h: 'Die Haken im Chat', visual: 'ticks',
      body: '<p>Unter deinen Chat-Nachrichten stehen kleine Haken. Sie zeigen, ob die Nachricht angekommen ist und ob sie gelesen wurde.</p>',
      merke: 'Zwei blaue Haken: gelesen.' },
    { type: 'scenario', sc: s5 },
    { type: 'learn', h: 'Die Zeile ganz oben', visual: 'statusbar',
      body: '<p>Ganz oben am Bildschirm zeigt das Handy Uhrzeit, Empfang, WLAN und Akku. Steht dort ein Flugzeug, sind Telefon und Internet aus.</p>',
      merke: 'Kein Internet? Erst oben schauen: Ist das Flugzeug an?' },
    { type: 'scenario', sc: s6 },
    { type: 'learn', h: 'Formulare ausfüllen', visual: 'form',
      body: '<p>Ein <b>Sternchen *</b> heißt: Dieses Feld musst du ausfüllen. Ein kleiner Pfeil <b>▾</b> öffnet eine Auswahlliste. <b>Rote Schrift</b> unter einem Feld erklärt, was noch nicht stimmt.</p>',
      merke: 'Knopf grau? Rote Hinweise lesen und Pflichtfelder füllen.' },
    { type: 'scenario', sc: s3 },
    { type: 'transfer', items: [
      'Halte im echten Chat eine eigene Nachricht gedrückt und schau dir die Symbole oben an.',
      'Tippe oben rechts auf die drei Punkte ⋮ und lies, was dort steht.',
      'Öffne die Einstellungen und finde die Lupe zum Suchen.',
      'Öffne eine App, die du selten nutzt, und such die Ecken nach Symbolen ab.',
    ] },
    { type: 'q', id: 'm2q1', kind: 'sym', q: 'Welches Symbol heißt „Weitere Möglichkeiten“?',
      opts: [{ icon: 'share', label: 'Teilen' }, { icon: 'more', label: 'Weitere Möglichkeiten (⋮)' }, { icon: 'gear', label: 'Einstellungen' }, { icon: 'plus', label: 'Hinzufügen' }],
      a: 1, why: 'Die drei Punkte ⋮ öffnen weitere Möglichkeiten. Sie sitzen meist oben rechts.' },
    { type: 'q', id: 'm2q2', kind: 'sym', q: 'Welches Symbol heißt „Teilen“?',
      opts: [{ icon: 'clip', label: 'Anhang' }, { icon: 'send', label: 'Senden' }, { icon: 'share', label: 'Teilen' }, { icon: 'download', label: 'Herunterladen' }],
      a: 2, why: 'Drei verbundene Punkte heißen „Teilen“: Foto, Link oder Datei an andere schicken.' },
    { type: 'q', id: 'm2q3', q: 'Ein Schalter ist grau und steht links. Ist er an oder aus?',
      opts: ['An', 'Aus', 'Kaputt'], a: 1, why: 'Grau und links heißt aus. Farbig und rechts heißt an.' },
    { type: 'q', id: 'm2q4', q: 'Du tippst auf „Senden“ und ein Kreis dreht sich. Was tust du?',
      opts: ['Nochmal auf „Senden“ tippen', 'Warten', 'Die App schließen'], a: 1, why: 'Der Kreis heißt: Das Handy arbeitet. Nochmal tippen kann doppelt senden oder doppelt bestellen.' },
    { type: 'q', id: 'm2q5', q: 'Unter deiner Nachricht stehen zwei graue Haken. Was heißt das?',
      opts: ['Gesendet, aber nicht angekommen', 'Angekommen, aber noch nicht gelesen', 'Gelesen'], a: 1, why: 'Zwei graue Haken: angekommen. Erst wenn sie blau werden, wurde die Nachricht gelesen.' },
    { type: 'q', id: 'm2q6', q: 'Der Knopf „Absenden“ ist grau. Warum?',
      opts: ['Das Internet ist weg', 'Ein Pflichtfeld fehlt noch', 'Die Seite ist kaputt'], a: 1, why: 'Ein grauer Knopf heißt: Es fehlt noch etwas. Such nach Sternchen-Feldern und roter Schrift.' },
    { type: 'q', id: 'm2q7', q: 'Du suchst in einer App „Speichern“, aber nirgends steht dieses Wort. Wo schaust du zuerst?',
      opts: ['Auf den großen bunten Knopf in der Mitte', 'In den Ecken oben – oft ist es ein Haken ✓', 'In den Einstellungen des Handys'], a: 1, why: 'Viele Apps zeigen „Speichern“ nur als Haken oben rechts. Große bunte Knöpfe sind oft Werbung.' },
  ],
};
