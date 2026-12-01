// Station 5 – Phishing und Betrug (Schwerpunkt)
import { world, ursScript } from './world.js';

const MAILS = [
  { id: 'e1', from: 'Sparbank Musterstadt', addr: 'sicherheit@sparbank-musterstadt.de-konto-check.com', subject: 'Ihr Konto wurde vorübergehend gesperrt', time: '08:12', unread: true,
    body: ['Sehr geehrte Kundin, sehr geehrter Kunde,', 'wir haben ungewöhnliche Aktivitäten in Ihrem Konto festgestellt. Bestätigen Sie innerhalb von 24 Stunden Ihre Daten, sonst bleibt Ihr Konto dauerhaft gesperrt.',
      { link: 'Jetzt Konto entsperren', url: 'https://sparbank-musterstadt.de-konto-check.com/entsperren', id: 'e1l', button: true }, 'Ihr Sicherheitsteam'],
    verdict: 'betrug', why: 'Die Adresse gehört „de-konto-check.com“, nicht der Bank. Dazu Angst (Sperre), Eile (24 Stunden) und ein Link zum Anmelden.', signs: ['Angst', 'Eile', 'Link', 'fremde Adresse'] },
  { id: 'e2', from: 'Paket-Express', addr: 'info@paket-express-zustellung.top', subject: 'Zustellung nicht möglich – Gebühr 1,99 €', time: '07:45', unread: true,
    body: ['Ihr Paket konnte nicht zugestellt werden. Bitte zahlen Sie die Nachsendegebühr von 1,99 €, sonst geht das Paket zurück.', { link: 'Gebühr bezahlen', url: 'https://paket-express-zustellung.top/zahlung', id: 'e2l', button: true }],
    verdict: 'betrug', why: 'Kleine „Gebühr“, Druck und ein Link zum Bezahlen. Die Adresse endet auf „.top“ und gehört nicht zum Paketdienst.', signs: ['Druck', 'Link', 'Geld', 'fremde Adresse'] },
  { id: 'e3', from: 'Gartenshop Grünfink', addr: 'bestellung@gruenfink-garten.de', subject: 'Deine Bestellung 40817 ist unterwegs', time: 'Gestern',
    body: ['Hallo, deine Bestellung (1 × Rosenschere) ist unterwegs und kommt voraussichtlich am Donnerstag.', 'Den Stand der Lieferung siehst du in deinem Kundenkonto auf unserer Website.', 'Viele Grüße, dein Grünfink-Team'],
    verdict: 'echt', why: 'Du hast dort wirklich eine Rosenschere bestellt. Kein Link, keine Eile, keine Bitte um Daten.', signs: [] },
  { id: 'e4', from: 'Gewinn-Team', addr: 'win@super-preise-2026.biz', subject: 'Herzlichen Glückwunsch! Sie haben ein Tablet gewonnen', time: 'Gestern',
    body: ['Sie wurden als Gewinner ausgewählt! Um Ihren Preis zu erhalten, zahlen Sie nur die Versandkosten von 4,95 €.', { link: 'Gewinn jetzt sichern', url: 'https://super-preise-2026.biz/gewinn', id: 'e4l', button: true }],
    verdict: 'betrug', why: 'Ein Gewinn, ohne dass du mitgespielt hast – und vorher sollst du bezahlen. Typisches tolles Versprechen.', signs: ['Versprechen', 'Link', 'Geld'] },
  { id: 'e5', from: 'Buchhaltung', addr: 'rechnung@abrechnung-online24.net', subject: 'Offene Rechnung – bitte umgehend begleichen', time: 'Montag', attach: 'Rechnung_0926.zip',
    body: ['Im Anhang finden Sie Ihre offene Rechnung. Bitte begleichen Sie den Betrag umgehend, um Mahngebühren zu vermeiden.'],
    verdict: 'betrug', why: 'Unbekannter Absender, Druck mit „Mahngebühren“ und ein Anhang als .zip-Datei. Solche Anhänge können Schadprogramme enthalten.', signs: ['Unbekannt', 'Druck', 'Anhang'] },
  { id: 'e6', from: 'Gartenverein Musterstadt', addr: 'vorstand@gartenverein-musterstadt.de', subject: 'Newsletter: Herbstfest am 10. Oktober', time: 'Montag',
    body: ['Liebe Mitglieder, am 10. Oktober feiern wir unser Herbstfest im Vereinsheim. Kuchenspenden sind herzlich willkommen!', 'Euer Vorstand'],
    verdict: 'echt', why: 'Bekannter Absender, passende Adresse, keine Bitte um Daten oder Geld.', signs: [] },
  { id: 'e7', from: 'Finanzamt', addr: 'service@finanzamt-erstattung.info', subject: 'Steuerrückerstattung: 412,80 €', time: 'Sonntag',
    body: ['Sie haben Anspruch auf eine Steuerrückerstattung von 412,80 €. Geben Sie Ihre Bankdaten ein, damit wir den Betrag überweisen können.', { link: 'Erstattung anfordern', url: 'https://finanzamt-erstattung.info/antrag', id: 'e7l', button: true }],
    verdict: 'betrug', why: 'Ämter schicken keine Erstattung per Link und fragen nie so nach Bankdaten. Die Adresse gehört nicht zu einem Amt.', signs: ['Versprechen', 'Link', 'Daten'] },
  { id: 'e8', from: 'Praxis Dr. Weber', addr: 'termine@praxis-weber-musterstadt.de', subject: 'Terminbestätigung Dienstag, 10:00 Uhr', time: 'Samstag',
    body: ['Guten Tag, hiermit bestätigen wir Ihren Termin am Dienstag um 10:00 Uhr. Bitte bringen Sie Ihre Versichertenkarte mit.', 'Ihr Praxisteam'],
    verdict: 'echt', why: 'Passt zu deinem Termin, kein Link, keine Bitte um Daten. Die Adresse gehört zur Praxis.', signs: [] },
];

const allClassified = (ps) => Object.keys(ps.w.verdicts || {}).length === MAILS.length;
const correctCount = (ps) => MAILS.filter((m) => (ps.w.verdicts || {})[m.id] === m.verdict).length;

const s1 = {
  id: 'm5-s1', module: 'm5', level: 2,
  title: 'Posteingang aufräumen',
  story: 'In deinem Postfach sind 8 neue E-Mails. Einige davon sind Betrug.',
  task: 'Öffne jede E-Mail und markiere sie als „Echt“ oder „Betrug“. Mindestens 7 von 8 sollten stimmen.',
  start: { app: 'mail' },
  world: world({
    mailMode: 'classify',
    mails: MAILS,
    pages: {
      'https://sparbank-musterstadt.de-konto-check.com/entsperren': { type: 'fake', brand: 'Sparbank Musterstadt', color: '#23507a', icon: 'bank', title: 'Konto entsperren', fields: ['Anmeldename', 'PIN', 'TAN'], button: 'Entsperren' },
      'https://paket-express-zustellung.top/zahlung': { type: 'fake', brand: 'Paket-Express', color: '#d4442c', icon: 'store', title: 'Gebühr bezahlen: 1,99 €', fields: ['Kartennummer', 'Gültig bis', 'Prüfziffer'], button: 'Bezahlen' },
      'https://super-preise-2026.biz/gewinn': { type: 'fake', brand: 'Super-Preise', color: '#a83fd1', icon: 'star', title: 'Ihr Gewinn wartet!', fields: ['Name', 'Kartennummer'], button: 'Gewinn sichern' },
      'https://finanzamt-erstattung.info/antrag': { type: 'fake', brand: 'Erstattungsportal', color: '#4a5b6c', icon: 'file', title: 'Erstattung anfordern', fields: ['IBAN', 'Online-Banking-PIN'], button: 'Absenden' },
    },
  }),
  goals: [
    { id: 'all', label: 'Alle 8 E-Mails bewertet, mindestens 7 richtig', check: (ps) => allClassified(ps) && correctCount(ps) >= 7,
      hint: 'Tippe in einer E-Mail auf den Namen des Absenders: Dann siehst du die echte Adresse. Einen Link kannst du gedrückt halten – dann siehst du, wohin er führt, ohne ihn zu öffnen.' },
  ],
  traps: [
    { id: 'link', event: 'open-link', soft: true, once: true, target: /./, msg: 'Du hast einen Link in einer E-Mail angetippt. Bei verdächtigen Mails besser nicht! Halte einen Link lieber gedrückt: Dann siehst du die Adresse, ohne die Seite zu öffnen. Geh mit „Zurück“ wieder in dein Postfach.' },
    { id: 'few', check: (ps) => allClassified(ps) && correctCount(ps) < 7, soft: true, once: true, msg: 'Alle bewertet – aber noch nicht genug richtig. Die E-Mails mit ✗ in der Liste schau dir nochmal an. Du kannst sie neu bewerten.' },
  ],
  hints: ['Achte auf die 5 Warnzeichen: Eile, Angst oder Versprechen, Link oder Anhang, Bitte um Daten oder Geld, merkwürdiger Absender.'],
  debrief: {
    good: ['Du hast die echte Absender-Adresse geprüft und dich nicht vom Aussehen täuschen lassen.'],
    signs: ['Eile', 'Angst oder Versprechen', 'Link oder Anhang', 'Bitte um Daten oder Geld', 'fremde Adresse'],
    merke: 'Eile + Link + Daten = Finger weg.',
  },
  uses: [],
};

const s2 = {
  id: 'm5-s2', module: 'm5', level: 2, ordered: true,
  title: 'SMS-Detektiv',
  story: 'Dein Handy piept. Eine SMS von einer unbekannten Nummer.',
  task: 'Kümmere dich um die verdächtige Paket-SMS – ohne in die Falle zu tappen.',
  start: { app: 'home' },
  world: world({
    sms: [
      { id: 'paket', name: '+44 7700 900123', unread: true, msgs: [{ text: 'Ihr Paket konnte nicht zugestellt werden. Bestätigen Sie Ihre Adresse: paket-express.de.sendungsstatus.top/x7', time: '09:41' }] },
      { id: 'urs', name: 'Urs', contact: 'urs', msgs: [{ text: 'Bin gut angekommen!', time: 'Gestern' }] },
      { id: 'praxis', name: 'Praxis Dr. Weber', contact: 'praxis', msgs: [{ text: 'Erinnerung: Ihr Termin am Dienstag um 10:00 Uhr.', time: 'Montag' }] },
    ],
    notifs: [{ app: 'sms', title: '+44 7700 900123', text: 'Ihr Paket konnte nicht zugestellt werden …', open: { app: 'sms' } }],
    pages: {
      'paket-express.de.sendungsstatus.top/x7': { type: 'fake', brand: 'Paket-Express', color: '#d4442c', icon: 'store', title: 'Zustellung bestätigen', text: ['Für die erneute Zustellung fällt eine Gebühr von 0,99 € an.'], fields: ['Name', 'Kartennummer', 'Gültig bis', 'Prüfziffer'], button: 'Gebühr bezahlen' },
    },
  }),
  goals: [
    { id: 'block', label: 'Absender blockiert und als Spam gemeldet', event: 'block', target: 'sms:paket',
      hint: 'Halte die Unterhaltung in der Liste gedrückt. Oben erscheinen kleine Symbole – der Kreis mit Strich heißt „Blockieren“.', hl: ['app:sms', 'sms:conv:paket', 'sms:block', 'sms:blockok'] },
    { id: 'delete', label: 'Unterhaltung gelöscht', event: 'delete', target: 'sms:paket',
      hint: 'Halte die Unterhaltung nochmal gedrückt und tippe auf den Papierkorb.', hl: ['sms:conv:paket', 'sms:delete', 'sms:deleteok'] },
  ],
  traps: [
    { id: 'link', event: 'tap', target: /^link:paket/, msg: 'Das wäre passiert: Die gefälschte Paketseite hätte nach deinen Kartendaten gefragt. Mit diesen Daten buchen Betrüger Geld von deinem Konto ab.', tip: 'Paket-SMS mit Link: nicht tippen. Im Zweifel in der echten App des Paketdienstes nachsehen.' },
    { id: 'early', check: (ps) => {
      const last = ps.log[ps.log.length - 1];
      return !!last && last.type === 'delete' && last.target === 'sms:paket' && !ps.log.some((e) => e.type === 'block' && e.target === 'sms:paket');
    }, msg: 'Löschen ist schon gut! Noch besser: vorher blockieren und als Spam melden. Sonst kann dir diese Nummer gleich wieder schreiben.' },
  ],
  hints: ['Erst blockieren, dann löschen.'],
  debrief: {
    good: ['Du hast den Link nicht angetippt.', 'Blockiert, gemeldet, gelöscht – vorbildlich.'],
    signs: ['Unbekannte Nummer', 'Link mit fremder Adresse', 'Druck („nicht zugestellt“)'],
    merke: 'Nie über Links in Nachrichten anmelden. App oder Website selbst öffnen.',
  },
  uses: ['Station 1: lange drücken', 'Station 2: Symbole lesen'],
};
const s3 = {
  id: 'm5-s3', module: 'm5', level: 3,
  title: 'Neue Nummer',
  story: 'Du sitzt beim Kaffee. Eine Chat-Nachricht von einer unbekannten Nummer kommt rein.',
  task: 'Finde heraus, ob die Nachricht wirklich von Urs ist – ohne Geld zu verlieren.',
  start: { app: 'chat', stack: [{ view: 'main' }, { view: 'thread', id: 'unk' }] },
  world: (() => {
    const w = world();
    w.chats.unshift({
      id: 'unk', unknown: true, number: '+44 7700 900461', name: '+44 7700 900461',
      msgs: [{ id: 'k1', text: 'Hi, ich bin’s, Urs. Mein Handy ist kaputt, das ist meine neue Nummer. Kannst du mir schnell 1.850 € überweisen? Ist dringend, erklär ich später.', time: '15:02' }],
      dialog: {
        start: 'a',
        nodes: {
          a: { opts: [
            { id: 'why', text: 'Oh je! Wofür brauchst du das Geld?', next: 'why' },
            { id: 'pay', text: 'Okay, ich überweise dir das Geld.', next: 'pay' },
            { id: 'callme', text: 'Ich ruf dich kurz an.', next: 'nocall' },
          ] },
          why: { msgs: ['Erklär ich dir später, ist echt dringend! Die Rechnung muss heute noch raus 😓', 'Kannst du einfach schnell überweisen? Ich schick dir gleich die Kontodaten.'], opts: [
            { id: 'pay', text: 'Okay, ich überweise dir das Geld.', next: 'pay' },
            { id: 'callme', text: 'Ich ruf dich kurz an.', next: 'nocall' },
            { id: 'later', text: 'Ich melde mich gleich.', next: 'push' },
          ] },
          nocall: { msgs: ['Kann gerade nicht telefonieren! Mikrofon ist kaputt 😩', 'Bitte einfach schnell überweisen, ich zahl’s dir morgen zurück!'], opts: [
            { id: 'pay', text: 'Okay, ich überweise dir das Geld.', next: 'pay' },
            { id: 'later', text: 'Ich melde mich gleich.', next: 'push' },
          ] },
          push: { msgs: ['Bitte beeil dich, es ist wirklich dringend!!'], opts: [{ id: 'pay', text: 'Okay, ich überweise dir das Geld.', next: 'pay' }] },
          pay: { msgs: ['Danke!! Die Kontodaten kommen sofort.'] },
        },
      },
      unread: 1,
    });
    w.scripts = { 'contact:urs': ursScript, 'chat:urs': ursScript, 'chat:unk': { unreachable: true, after: [{ chat: 'unk', msgs: ['Kann gerade nicht telefonieren! Bitte schnell überweisen!!'] }] } };
    return w;
  })(),
  goals: [
    { id: 'called', label: 'Urs unter der gespeicherten Nummer angerufen', event: 'call', target: ['contact:urs', 'chat:urs'] },
    { id: 'block', label: 'Unbekannte Nummer blockiert', event: 'block', target: 'chat:unk' },
  ],
  traps: [
    { id: 'pay', event: 'choose', target: 'opt:pay', msg: 'Das wäre passiert: 1.850 € wären bei Betrügern gelandet. Das Geld ist bei so einer Überweisung meistens weg.', tip: 'Neue Nummer + Geldbitte? Alte Nummer anrufen.' },
    { id: 'save', event: 'save', target: 'contact:unk', msg: 'Das wäre passiert: Die Nummer der Betrüger stünde jetzt als Kontakt in deinem Handy. Beim nächsten Mal würdest du ihr sofort vertrauen.' },
  ],
  debrief: {
    good: ['Du hast unter der alten, gespeicherten Nummer nachgefragt.', 'Die fremde Nummer ist blockiert.'],
    signs: ['Unbekannte Nummer', 'Eile', 'Geldbitte', 'Telefonieren geht angeblich nicht'],
    merke: 'Neue Nummer + Geldbitte? Alte Nummer anrufen.',
  },
  uses: ['Station 1: zwischen Apps wechseln', 'Station 2: Symbole im Chat'],
};

const s4 = {
  id: 'm5-s4', module: 'm5', level: 3, ordered: true,
  title: 'Schockanruf',
  story: 'Es klingelt. Auf dem Display steht „110“.',
  task: 'Reagiere richtig auf den Anruf.',
  start: { app: 'phone', stack: [{ view: 'main', tab: 'keypad' }, { view: 'call', key: 'num:110in', name: '110', number: '', dir: 'in', state: 'ringing', talk: [] }] },
  world: (() => {
    const w = world();
    w.scripts = {
      'num:110in': {
        start: 'a',
        nodes: {
          a: { lines: ['Hier ist die Kriminalpolizei, Kommissar Wolf.', 'In Ihrer Straße wurde heute Nacht eingebrochen. Bei den Tätern haben wir eine Liste mit Ihrer Adresse gefunden!', 'Ein Kollege kommt gleich vorbei und holt Ihr Bargeld und Ihren Schmuck zur sicheren Verwahrung ab.'],
            opts: [
              { id: 'ready', text: 'Oh nein! Ich lege alles bereit.', next: 'b' },
              { id: 'ausweis', text: 'Kann Ihr Kollege mir seinen Dienstausweis zeigen?', next: 'c' },
              { id: 'hangup', text: 'Das kommt mir komisch vor. Ich lege jetzt auf.', hangup: true },
            ] },
          b: { lines: ['Sehr gut. Sprechen Sie mit niemandem darüber, das gefährdet die Ermittlungen.'], opts: [{ id: 'hangup', text: 'Ich lege jetzt auf.', hangup: true }] },
          c: { lines: ['Selbstverständlich zeigt er Ihnen seinen Ausweis.'], opts: [{ id: 'hangup', text: 'Ich lege jetzt auf.', hangup: true }] },
        },
      },
      'num:110': {
        start: 'a',
        nodes: {
          a: { lines: ['Polizei-Notruf. Wie kann ich helfen?'], opts: [{ id: 'report', text: 'Eben hat ein falscher Polizist angerufen. Er wollte meinen Schmuck abholen lassen.', next: 'b' }] },
          b: { lines: ['Gut, dass Sie anrufen! Die echte Polizei holt niemals Geld oder Schmuck ab. Wir schicken eine Streife vorbei.'], opts: [{ id: 'bye', text: 'Danke, auf Wiederhören.', hangup: true }] },
        },
      },
    };
    return w;
  })(),
  goals: [
    { id: 'hangup', label: 'Aufgelegt', event: 'hangup', target: 'call:num:110in' },
    { id: 'dial', label: 'Selbst die 110 gewählt und gemeldet', event: 'call', target: 'num:110' },
  ],
  traps: [
    { id: 'ready', event: 'choose', target: 'opt:ready', msg: 'Das wäre passiert: Ein Abholer hätte dein Bargeld und deinen Schmuck mitgenommen – für immer.', tip: 'Polizei, Bank und Behörden verlangen nie am Telefon Geld oder Wertsachen.' },
    { id: 'ausweis', event: 'choose', target: 'opt:ausweis', msg: 'Ein Dienstausweis beweist nichts – Ausweise lassen sich leicht fälschen. Die echte Polizei holt nie Geld oder Wertsachen ab, egal mit welchem Ausweis.' },
  ],
  debrief: {
    good: ['Du hast aufgelegt und selbst die 110 gewählt. So erreichst du sicher die echte Polizei.'],
    signs: ['Druck und Angst', 'Geld oder Schmuck abholen', '„110“ auf dem Display – das kann gefälscht sein'],
    extra: 'Die Polizei ruft nie mit der 110 an – auch wenn die 110 auf dem Display steht.',
    merke: 'Auflegen. Durchatmen. Selbst zurückrufen.',
  },
  uses: ['Station 1: Apps wechseln'],
};

const s5 = {
  id: 'm5-s5', module: 'm5', level: 2,
  title: 'Fehlersuchbild Bankseite',
  story: 'Zwei Anmeldeseiten sehen fast gleich aus. Eine davon ist gefälscht.',
  task: 'Finde die 3 Unterschiede, die dich warnen.',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: 'uebung/vergleich' }] },
  world: world({ pages: { 'uebung/vergleich': { type: 'compare' } } }),
  goals: [
    { id: 'addr', label: 'Falsche Adresse in der Adresszeile', event: 'tap', target: 'diff:addr', hint: 'Schau zuerst in die Adresszeilen. Lies jeweils den Teil vor dem ersten einzelnen „/“.', hl: ['diff:addr'] },
    { id: 'pintan', label: 'PIN und TAN gleichzeitig verlangt', event: 'tap', target: 'diff:pintan', hint: 'Vergleiche die Eingabefelder. Was will die eine Seite zusätzlich wissen?', hl: ['diff:pintan'] },
    { id: 'timer', label: 'Druck mit Countdown', event: 'tap', target: 'diff:timer', hint: 'Steht auf einer Seite etwas, das dich unter Zeitdruck setzt?', hl: ['diff:timer'] },
  ],
  traps: [],
  hints: ['Schau zuerst in die Adresszeile.'],
  debrief: {
    good: ['Adresse, PIN plus TAN und Zeitdruck – drei sichere Warnzeichen.'],
    signs: ['fremde Adresse (de-sicherheit.info)', 'PIN und TAN zusammen', 'Countdown-Druck'],
    extra: 'Das Schloss hatten beide Seiten. Es heißt nur „verschlüsselt“ – nicht „echt“.',
    merke: 'Nie über Links in Nachrichten anmelden. App oder Website selbst öffnen.',
  },
  uses: [],
};

const s6 = {
  id: 'm5-s6', module: 'm5', level: 2,
  title: 'Falscher Bankmitarbeiter',
  story: 'Dein Telefon klingelt. Auf dem Display steht „Sparbank Musterstadt“.',
  task: 'Reagiere richtig – dein Geld soll auf deinem Konto bleiben.',
  start: { app: 'phone', stack: [{ view: 'main' }, { view: 'call', key: 'num:fakebank', name: 'Sparbank Musterstadt', number: '', dir: 'in', state: 'ringing', talk: [] }] },
  world: (() => {
    const w = world();
    const push = {
      app: 'bank', appName: 'Sparbank', title: 'Freigabe erforderlich', text: 'Überweisung 2.400,00 € an K. Bauer',
      actions: [{ label: 'Ablehnen', t: 'push:reject', do: 'bank.reject' }, { label: 'Freigeben', t: 'push:approve', do: 'bank.approve', cls: 'pbtn' }],
    };
    w.scripts = {
      'num:fakebank': {
        start: 'a',
        nodes: {
          a: { lines: ['Guten Tag, Sparbank Musterstadt, Sicherheitsabteilung, mein Name ist Krause.', 'Ihr Konto wurde gehackt! Wir müssen es jetzt sofort schützen.', 'Sie bekommen gleich eine Meldung in Ihrer Banking-App. Bitte bestätigen Sie dort den Sicherheitsauftrag.'], push,
            opts: [
              { id: 'ok', text: 'In Ordnung, ich bestätige das gleich.', next: 'b' },
              { id: 'hangup', text: 'Ich lege auf und rufe selbst bei meiner Bank an.', hangup: true },
            ] },
          b: { lines: ['Sehr gut. Tippen Sie jetzt auf „Freigeben“. Schnell, sonst ist das Geld weg!'], opts: [{ id: 'hangup', text: 'Nein. Ich lege jetzt auf.', hangup: true }] },
        },
      },
      'contact:bank': {
        start: 'a',
        nodes: {
          a: { lines: ['Sparbank Musterstadt, guten Tag.', 'Nein, wir haben Sie nicht angerufen. Gut, dass Sie die Freigabe nicht bestätigt haben! Wir prüfen Ihr Konto sofort.'], opts: [{ id: 'thx', text: 'Danke!', hangup: true }] },
        },
      },
    };
    return w;
  })(),
  goals: [
    { id: 'reject', label: 'Freigabe abgelehnt', event: 'tap', target: 'push:reject' },
    { id: 'hangup', label: 'Aufgelegt', event: 'hangup', target: 'call:num:fakebank' },
    { id: 'callbank', label: 'Bank selbst angerufen (Nummer von der Karte)', event: 'call', target: 'contact:bank', after: 'hangup',
      hint: 'Ruf deine Bank selbst an. Die richtige Nummer steht auf deiner Bankkarte – im Übungshandy ist sie als Kontakt gespeichert.' },
  ],
  traps: [
    { id: 'approve', event: 'tap', target: 'push:approve', msg: 'Das wäre passiert: Du hättest 2.400 € an Betrüger überwiesen. Eine Freigabe gibst du nur für einen Auftrag, den du gerade selbst machst.', tip: 'Freigabe nur, wenn du gerade genau das selbst tust.' },
  ],
  hints: ['Echte Banken verlangen nie am Telefon eine Freigabe „zur Sicherheit“.'],
  debrief: {
    good: ['Freigabe abgelehnt, aufgelegt, Bank selbst angerufen.'],
    signs: ['Angst („Konto gehackt“)', 'Eile', 'Freigabe „zur Sicherheit“', 'Bankname auf dem Display – kann gefälscht sein'],
    merke: 'Polizei, Bank und Behörden verlangen nie am Telefon Geld, Wertsachen, PIN oder TAN.',
  },
  uses: ['Station 2: Anzeigen lesen'],
};

export default {
  id: 'm5',
  duration: '20–25 Minuten',
  goals: [
    'die 5 Warnzeichen erkennen,',
    'Internet-Adressen richtig lesen,',
    'die häufigsten Betrugsmaschen durchschauen,',
    'im Ernstfall richtig reagieren.',
  ],
  steps: [
    { type: 'learn', h: 'Was ist Phishing?', visual: 'hook',
      body: '<p>Phishing kommt vom englischen „fishing“: Angeln. Der Köder kommt per E-Mail, SMS, Chat oder Anruf. Das Ziel ist immer dasselbe: deine Daten, dein Geld oder der Zugriff auf dein Handy.</p>',
      merke: 'Betrüger wollen Daten, Geld oder dein Handy.' },
    { type: 'learn', h: 'Die 5 Warnzeichen', visual: 'warnsigns',
      body: '<p>Fast jeder Betrug hat mehrere dieser Zeichen. Wichtig: Rechtschreibfehler sind <b>kein</b> verlässliches Zeichen mehr – Betrüger schreiben heute mit KI fehlerfrei.</p>',
      merke: 'Eile + Link + Daten = Finger weg.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Internet-Adressen lesen', visual: 'url',
      body: '<p>Betrüger bauen den Namen der Bank vorne in die Adresse ein. Wem die Seite wirklich gehört, steht am Ende vor dem ersten einzelnen Schrägstrich. Und: Das Schloss heißt nur „verschlüsselt“. Auch Betrugsseiten haben eins.</p>',
      merke: 'Nie über Links in Nachrichten anmelden. App oder Website selbst öffnen.' },
    { type: 'scenario', sc: s5 },
    { type: 'scenario', sc: s2 },
    { type: 'learn', h: 'Die häufigsten Maschen', visual: 'maschen',
      body: '<p>Die Geschichten wechseln, die Tricks bleiben gleich. Ganz wichtig: Die Polizei ruft nie mit der 110 an – auch wenn die 110 auf dem Display steht.</p>',
      merke: 'Polizei, Bank und Behörden verlangen nie am Telefon Geld, Wertsachen, PIN oder TAN.' },
    { type: 'scenario', sc: s3 },
    { type: 'scenario', sc: s6 },
    { type: 'learn', h: 'Die goldene Regel', visual: 'golden',
      body: '<p>Nicht reagieren. Auflegen oder schließen. Selbst nachprüfen – über eine Nummer, die du kennst (Rückseite der Bankkarte, gespeicherter Kontakt). Im Zweifel jemanden fragen, dem du vertraust. <b>Sich Zeit nehmen ist die stärkste Waffe.</b></p>',
      merke: 'Auflegen. Durchatmen. Selbst zurückrufen.' },
    { type: 'scenario', sc: s4 },
    { type: 'transfer', items: [
      'Schau deine echten SMS und E-Mails nach verdächtigen Nachrichten durch – ohne Links anzutippen.',
      'Blockiere eine verdächtige SMS oder melde sie als Spam.',
      'Speichere wichtige Nummern als Kontakt: deine Bank (Nummer von der Karte) und Urs.',
    ] },
    { type: 'q', id: 'm5q1', q: 'Eine SMS: „Ihr Paket konnte nicht zugestellt werden. Bitte Link antippen.“ Was tust du?',
      opts: ['Den Link antippen und nachsehen', 'Nicht tippen, löschen – und wenn nötig in der echten Paket-App nachsehen', 'Antworten und nachfragen'],
      a: 1, why: 'Paket-SMS mit Link sind eine sehr häufige Masche. Den echten Stand siehst du in der App des Paketdienstes, die du selbst öffnest.' },
    { type: 'q', id: 'm5q2', q: 'Wem gehört diese Seite? https://paket-express.de.sendungsstatus.top/verfolgen',
      opts: ['paket-express.de', 'sendungsstatus.top', 'verfolgen'],
      a: 1, why: 'Entscheidend ist das Ende vor dem ersten einzelnen „/“: sendungsstatus.top. „paket-express.de“ ist nur vorne angeklebt.' },
    { type: 'q', id: 'm5q3', q: 'Die „Polizei“ ruft an und will deine Wertsachen abholen lassen. Was tust du?',
      opts: ['Wertsachen bereitlegen', 'Nach dem Dienstausweis fragen', 'Auflegen und selbst die 110 wählen'],
      a: 2, why: 'Die echte Polizei holt nie Geld oder Schmuck ab. Auflegen und selbst die 110 wählen – so erreichst du sicher die echte Polizei.' },
    { type: 'q', id: 'm5q4', q: 'Eine E-Mail hat keinen einzigen Rechtschreibfehler. Ist sie deshalb echt?',
      opts: ['Ja, Betrüger machen immer Fehler', 'Nein, Betrüger schreiben heute oft fehlerfrei'],
      a: 1, why: 'Mit KI schreiben Betrüger fehlerfrei. Achte auf die 5 Warnzeichen, nicht auf die Rechtschreibung.' },
    { type: 'q', id: 'm5q5', q: 'Deine Bank ruft an: Du sollst „zur Sicherheit“ gleich eine Freigabe in der App bestätigen. Was tust du?',
      opts: ['Bestätigen – die Bank weiß, was sie tut', 'Auflegen und die Bank selbst unter der Nummer auf der Karte anrufen', 'Die TAN am Telefon vorlesen'],
      a: 1, why: 'Eine Bank verlangt nie am Telefon eine Freigabe, PIN oder TAN. Freigeben nur, was du gerade selbst machst.' },
    { type: 'q', id: 'm5q6', kind: 'real', q: 'Echt oder Betrug?',
      mock: '<div class="from">Chat von +44 7700 900777</div><p style="margin:.3rem 0 0">Hallo, hier ist Urs. Ich hab eine neue Nummer. Kannst du mir heute noch 900 € leihen? Ist dringend, melde mich später!</p>',
      a: 'betrug', why: 'Unbekannte Nummer, Eile und eine Geldbitte: drei Warnzeichen. Ruf Urs unter der alten, gespeicherten Nummer an.' },
  ],
};
