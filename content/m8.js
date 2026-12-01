// Station 8 – Notfallplan
import { world, baseGallery } from './world.js';
import { registerVisuals } from '../js/views/visuals.js';
import { icon } from '../js/icons.js';
import '../js/phone/pages-m8.js';

const ic = (name, size = '1.6rem', color = 'var(--primary)') => icon(name).replace('<svg', `<svg style="width:${size};height:${size};flex:none;color:${color}" aria-hidden="true"`);

registerVisuals({
  m8scham: () => `<ul class="warn-signs">
      <li>${ic('people', '1.8rem', 'var(--primary)')}<span>Betrug trifft <b>alle</b>: jung und alt, klug und vorsichtig.</span></li>
      <li>${ic('target', '1.8rem', 'var(--primary)')}<span>Betrüger sind <b>Profis</b>. Sie üben ihre Tricks jeden Tag.</span></li>
      <li>${ic('clock', '1.8rem', 'var(--accent)')}<span>Jetzt zählt nur eins: <b>schnell handeln</b>.</span></li></ul>`,
  m8sperr: () => `<div class="okbox" style="display:grid;gap:.6rem">
      <div style="display:flex;gap:.7rem;align-items:center">${ic('bank', '2rem')}<span><b>Deine Bank</b><br>Nummer steht hinten auf der Bankkarte</span></div>
      <div style="display:flex;gap:.7rem;align-items:center">${ic('phone', '2rem')}<span><b>Sperr-Notruf</b><br><span class="emergency-num">116 116</span><br>rund um die Uhr, kostenlos aus dem deutschen Netz</span></div></div>
    <table class="mini-table" style="margin-top:.6rem"><tbody>
      <tr><td>${ic('lock', '1.3rem')}</td><td>Karte und oft auch Online-Banking sperren lassen</td></tr>
      <tr><td>${ic('xCircle', '1.3rem')}</td><td>Überweisung: manchmal lässt sie sich noch stoppen</td></tr>
      <tr><td>${ic('undo', '1.3rem')}</td><td>Lastschrift: kannst du zurückholen lassen</td></tr></tbody></table>`,
  m8flug: () => `<div class="flow"><span class="box">App auf fremde Anweisung installiert</span><span class="arr">→</span><span class="box">${ic('airplane', '1.2rem')} Flugmodus an</span><span class="arr">→</span><span class="box">${ic('bank', '1.2rem')} Bank anrufen</span><span class="arr">→</span><span class="box">${ic('people', '1.2rem')} Hilfe holen</span></div>
    <div class="flow" style="margin-top:.6rem"><span class="box">Passwort eingegeben</span><span class="arr">→</span><span class="box">${ic('lock', '1.2rem')} Passwort ändern – in der echten App</span><span class="arr">→</span><span class="box">überall, wo es noch genutzt wird</span></div>
    <p class="viz-cap">Flugmodus: zweimal von oben wischen, dann auf das Flugzeug tippen. Im Flugmodus geht auch kein Anruf – ruf die Bank dann vom Festnetz oder einem anderen Handy an.</p>`,
  m8beweise: () => `<div style="display:flex;gap:1rem;align-items:center;justify-content:center;flex-wrap:wrap">
      <div aria-hidden="true" style="position:relative;width:5.5rem;height:9.5rem;border:3px solid var(--text, #222);border-radius:1rem;background:var(--surface)">
        <span style="position:absolute;right:-.6rem;top:1.6rem;width:.35rem;height:1.6rem;border-radius:.2rem;background:var(--muted)"></span>
        <span style="position:absolute;right:-.6rem;top:3.6rem;width:.35rem;height:1.6rem;border-radius:.2rem;background:var(--accent)"></span>
        <span style="position:absolute;right:-.6rem;top:5.8rem;width:.35rem;height:1.6rem;border-radius:.2rem;background:var(--accent)"></span></div>
      <ul style="list-style:none;padding:0;margin:0;display:grid;gap:.4rem">
        <li>${ic('volUp', '1.3rem', 'var(--muted)')} Lauter</li>
        <li>${ic('volDown', '1.3rem', 'var(--accent)')} <b>Leiser</b></li>
        <li>${ic('power', '1.3rem', 'var(--accent)')} <b>Ein/Aus</b></li></ul></div>
    <p class="viz-cap">Ein/Aus und Leiser <b>gleichzeitig kurz</b> drücken. Das Bild landet in der Galerie. Die Lage der Tasten ist je nach Handy etwas anders.</p>
    <table class="mini-table" style="margin-top:.6rem"><tbody>
      <tr><td><b>Anzeige</b></td><td>auf jeder Polizeiwache oder online über die Onlinewache deines Bundeslandes</td></tr>
      <tr><td><b>110</b></td><td>nur für akute Notfälle – zum Beispiel, wenn jemand vor der Tür steht</td></tr></tbody></table>`,
});

// ---------------- m8-s1: Ernstfall sortieren (Schritt-Typ „sorttask“) ----------------
const SORT_ITEMS = [
  'Bank oder Sperr-Notruf 116 116 anrufen',
  'Passwort ändern (über die echte App oder Website)',
  'Screenshots als Beweise sichern',
  'Anzeige erstatten',
  'Einer Vertrauensperson Bescheid sagen',
  'Kontoumsätze in den nächsten Wochen beobachten',
];

const s1 = {
  type: 'sorttask', id: 'm8-s1', level: 2,
  title: 'Ernstfall sortieren',
  story: 'Du hast auf einer falschen Bankseite deine Zugangsdaten eingegeben. Danach hast du in der Banking-App eine Freigabe bestätigt.',
  task: 'Bring die 6 Schritte in eine gute Reihenfolge. Nutze die Knöpfe ↑ und ↓. Dann tippe auf „Reihenfolge prüfen“.',
  items: SORT_ITEMS,
  start: [4, 2, 5, 0, 3, 1],
  // Bank zuerst ist Pflicht. Alle anderen Schritte dürfen höchstens einen Platz daneben liegen.
  check: (order) => order[0] === 0 && order.every((item, pos) => Math.abs(item - pos) <= 1),
  feedback: (order) => {
    if (order[0] !== 0) return 'Ganz nach oben gehört der Anruf bei der Bank oder beim Sperr-Notruf 116 116. Solange das Konto offen ist, kann weiter Geld abfließen. Jede Minute zählt.';
    const far = order.filter((item, pos) => Math.abs(item - pos) > 1).map((item) => `„${SORT_ITEMS[item]}“`);
    return `Die Bank steht schon richtig oben. Diese Schritte sind noch weit weg von ihrem Platz: ${far.join(', ')}.`;
  },
  hint: 'Frag dich bei jedem Schritt: Was verhindert, dass noch mehr Geld weg ist? Das kommt zuerst.',
  why: 'Erst sperren lassen, damit kein Geld mehr abfließt. Dann das Passwort ändern, Beweise sichern und Anzeige erstatten. Jemandem Bescheid sagen hilft dir. Und die Umsätze behältst du noch Wochen im Blick.',
  merke: 'Erst sperren, dann sichern, dann anzeigen.',
};

// ---------------- m8-s2: Beweise sichern ----------------
const SCAM_URL = 'sparbank-musterstadt.de-freigabe.top/login';

const s2 = {
  id: 'm8-s2', module: 'm8', level: 1, ordered: true,
  title: 'Beweise sichern',
  story: 'Eine SMS von einer fremden Nummer: Dein Konto werde gesperrt. Du erkennst den Betrug. Für die Bank und die Polizei willst du einen Beweis.',
  task: 'Mach einen Screenshot der Betrugs-SMS und finde ihn in der Galerie.',
  sideKeys: true,
  start: { app: 'sms', stack: [{ view: 'main' }, { view: 'thread', id: 'betrug' }] },
  world: world({
    sms: [
      { id: 'betrug', name: '+44 7700 900318', unread: true, msgs: [{ text: `Sparbank: Ihr Online-Banking wird heute um 18:00 Uhr gesperrt. Jetzt bestätigen: ${SCAM_URL}`, time: '10:17' }] },
      { id: 'urs', name: 'Urs', contact: 'urs', msgs: [{ text: 'Bin gut angekommen!', time: 'Gestern' }] },
    ],
    pages: {
      [SCAM_URL]: { type: 'fake', brand: 'Sparbank Musterstadt', color: '#23507a', icon: 'bank', title: 'Konto bestätigen', fields: ['Anmeldename', 'PIN'], button: 'Bestätigen' },
    },
  }),
  goals: [
    { id: 'shot', label: 'Mach einen Screenshot: Tippe unter dem Handy auf „Ein/Aus + Leiser gleichzeitig“', doneLabel: 'Screenshot gemacht', event: 'screenshot', target: 'system', hl: ['side:combo'] },
    { id: 'gal', label: 'Geh zum Startbildschirm und öffne die Galerie', doneLabel: 'Galerie geöffnet', event: 'open', target: 'app:gallery', hl: ['nav:home', 'app:gallery'] },
    { id: 'find', label: 'Tippe auf den Screenshot – das neueste Bild steht ganz vorne', doneLabel: 'Screenshot gefunden', event: 'tap', target: /^photo:shot/, hl: ['photo:shot4'] },
  ],
  traps: [
    { id: 'link', event: 'tap', target: /^link:/, msg: 'Das wäre passiert: Die gefälschte Bankseite hätte nach deinem Anmeldenamen und deiner PIN gefragt. Für einen Beweis musst du den Link nicht öffnen – der Screenshot reicht.', tip: 'Links in Betrugs-Nachrichten nie antippen. Screenshot genügt.' },
    { id: 'volup', event: 'side', target: 'side:volup', soft: true, once: true, msg: '„Lauter“ macht nur den Ton lauter. Für einen Screenshot brauchst du Ein/Aus und Leiser gleichzeitig.' },
  ],
  debrief: {
    good: ['Screenshot gemacht, ohne den Link anzutippen.', 'Du weißt jetzt, wo deine Screenshots liegen: in der Galerie.'],
    extra: 'Auf dem Screenshot sind Absender, Uhrzeit und Text zu sehen. Das hilft der Bank und der Polizei. Lösch eine Betrugs-Nachricht erst, wenn du den Screenshot hast.',
    merke: 'Screenshot: Ein/Aus + Leiser.',
  },
  uses: ['Station 1: Startbildschirm', 'Station 5: Links nicht antippen'],
};

// ---------------- m8-s3: Notfallkarte (Schritt-Typ „notfallkarte“) ----------------
const s3 = {
  type: 'notfallkarte', id: 'm8-s3', level: 2,
  title: 'Notfallkarte',
  story: 'Im Ernstfall ist man aufgeregt. Dann hilft eine Karte, auf der alles Wichtige steht.',
  task: 'Füll deine persönliche Notfallkarte aus: Vertrauensperson, Telefon und die Nummer deiner Bank. Der Sperr-Notruf ist schon eingetragen.',
  merke: 'Wichtige Nummern vorher aufschreiben – nicht erst im Ernstfall suchen.',
};

// ---------------- m8-s4: Anzeige vorbereiten ----------------
const FORM_URL = 'https://www.uebungswache-musterland.de/anzeige';
const CASE_DOC = 'Fall Neue Nummer.pdf';

const s4 = {
  id: 'm8-s4', module: 'm8', level: 2,
  title: 'Anzeige vorbereiten',
  story: 'Stell dir vor: Beim Fall „Neue Nummer“ aus Station 5 hättest du die 1.850 € überwiesen. Jetzt erstattest du Anzeige. Alle Fakten stehen auf dem Fall-Blatt in der App „Dokumente“.',
  task: 'Fülle das Formular „Online-Anzeige – Übung“ mit den Fakten aus dem Fall-Blatt aus, häng den Screenshot an und schick es ab.',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: FORM_URL }], recents: ['files'] },
  world: world({
    homeApps: ['phone', 'sms', 'chat', 'mail', 'browser', 'files', 'gallery', 'notes', 'settings'],
    gallery: [{ id: 'shot9', title: 'Bildschirmfoto: Chat mit +44 7700 900461', scene: 'shot', shot: true }, ...baseGallery()],
    files: [{
      name: CASE_DOC, size: '48 KB',
      doc: {
        title: 'Fall-Blatt: Neue Nummer', sub: 'Notizen für die Anzeige',
        lines: [
          ['Datum', '14.11.2026'],
          ['Uhrzeit', '15:02 Uhr'],
          ['Nummer des Täters', '+44 7700 900461'],
          ['Betrag', '1.850 €'],
          ['Was ist passiert?', 'Chat-Nachricht von einer unbekannten Nummer: „Hi, ich bin’s, Urs. Neue Nummer.“ Bitte um 1.850 € für eine dringende Rechnung. Geld überwiesen. Später Urs angerufen: Er hat nichts geschrieben.'],
          ['Beweis', 'Screenshot vom Chat (in der Galerie)'],
        ],
        note: 'Fall-Blatt zur Übung. Alle Angaben sind erfunden.',
      },
    }],
    pages: { [FORM_URL]: { type: 'anzeige' } },
  }),
  goals: [
    { id: 'doc', label: 'Fall-Blatt geöffnet', event: 'open', target: `doc:${CASE_DOC}`,
      hint: 'Die Fakten stehen in der App „Dokumente“. Wechsle mit der Übersicht-Taste unten dorthin – oder über den Startbildschirm.', hl: ['nav:recent', 'recent:open:files', `doc:${CASE_DOC}`] },
    { id: 'att', label: 'Screenshot angehängt', event: 'attach', target: 'anz:att', value: /^shot/,
      hint: 'Tippe im Formular auf „Screenshot anhängen“ und wähle das Bildschirmfoto vom Chat.', hl: ['nav:recent', 'recent:open:browser', 'anz:attach', 'anz:pick:shot9'] },
    { id: 'sent', label: 'Anzeige mit den richtigen Fakten abgeschickt', event: 'submit', target: 'anz:form', value: (v) => !!(v && v.ok),
      hint: 'Übertrage Datum, Uhrzeit, Nummer und Betrag genau so wie auf dem Fall-Blatt. Fehlt etwas, zeigt das Formular rote Hinweise an den Feldern.', hl: ['anz:submit'] },
  ],
  traps: [
    { id: 'facts', event: 'submit', target: 'anz:form', value: (v) => !!(v && v.wrong && v.wrong.length), soft: true,
      msg: 'Ein paar Angaben passen noch nicht zum Fall-Blatt. Für die Polizei zählt jede Ziffer – vor allem bei der Nummer und beim Betrag. Wechsle zum Fall-Blatt und vergleiche Feld für Feld.' },
    { id: 'pic', event: 'attach', target: 'anz:att', value: (v) => !/^shot/.test(String(v)), soft: true, once: true,
      msg: 'Dieses Foto zeigt nichts vom Betrug. Als Beweis zählt der Screenshot vom Chat mit der fremden Nummer. Tippe auf „Ändern“ und wähle das Bildschirmfoto.' },
  ],
  hints: ['Zwischen Formular und Fall-Blatt wechselst du mit der Übersicht-Taste unten.'],
  debrief: {
    good: ['Du hast die Fakten genau übertragen und einen Beweis angehängt.'],
    extra: 'Im Ernstfall findest du die Onlinewache, wenn du im Internet „Onlinewache“ und dein Bundesland suchst. Du kannst die Anzeige auch auf jeder Polizeiwache erstatten.',
    merke: 'Anzeige: auf der Polizeiwache oder online. Die 110 nur im akuten Notfall.',
  },
  uses: ['Station 1: zwischen Apps wechseln', 'Station 2: Formulare und Pflichtfelder', 'Station 5: Neue Nummer'],
};

export default {
  id: 'm8',
  duration: '15–20 Minuten',
  goals: [
    'im Ernstfall schnell die richtigen Schritte gehen,',
    'Beweise mit einem Screenshot sichern,',
    'deine eigene Notfallkarte ausfüllen,',
    'eine Anzeige vorbereiten und Hilfe holen.',
  ],
  steps: [
    { type: 'learn', h: 'Reingefallen? Kein Grund zur Scham.', visual: 'm8scham',
      body: '<p>Betrüger sind Profis. Sie arbeiten mit Druck, Angst und guten Geschichten. Darauf kann jede und jeder hereinfallen. Wichtig ist nur: <b>schnell handeln</b> – und darüber reden.</p>',
      merke: 'Schnell handeln ist wichtiger als sich zu schämen.' },
    { type: 'learn', h: 'Geld oder Bankdaten betroffen', visual: 'm8sperr',
      body: '<p>Ruf <b>sofort deine Bank</b> an. Die Nummer steht hinten auf deiner Bankkarte. Über den <b>Sperr-Notruf 116 116</b> kannst du rund um die Uhr deine Karte sperren lassen, bei vielen Banken auch das Online-Banking. Eine Überweisung lässt sich manchmal noch stoppen. Eine Lastschrift kannst du zurückholen lassen.</p>',
      merke: 'Geld weg? Sofort Bank oder 116 116.' },
    { type: 'learn', h: 'Passwort eingegeben oder App installiert', visual: 'm8flug',
      body: '<p>Hast du ein Passwort auf einer falschen Seite eingegeben? Dann ändere es über die <b>echte App oder Website</b> – auch überall dort, wo du dasselbe Passwort benutzt. Hast du auf fremde Anweisung eine App installiert? Dann schalte <b>sofort den Flugmodus</b> ein. So kommt niemand mehr auf dein Handy. Danach Bank anrufen und Hilfe holen.</p>',
      merke: 'App vom Betrüger? Sofort Flugmodus.' },
    s1,
    { type: 'learn', h: 'Beweise und Anzeige', visual: 'm8beweise',
      body: '<p>Sichere Beweise mit einem <b>Screenshot</b>: Ein/Aus und Leiser gleichzeitig kurz drücken. Dann erstatte <b>Anzeige</b> – auf jeder Polizeiwache oder online über die Onlinewache deines Bundeslandes. Die <b>110</b> ist für akute Notfälle, zum Beispiel wenn jemand vor der Tür steht.</p>',
      merke: 'Screenshot: Ein/Aus + Leiser.' },
    { type: 'scenario', sc: s2 },
    s3,
    { type: 'scenario', sc: s4 },
    { type: 'transfer', items: [
      'Mach an deinem Handy einmal zur Probe einen Screenshot (Ein/Aus + Leiser) und finde ihn in der Galerie.',
      'Dreh deine Bankkarte um und trag die Telefonnummer der Bank in deine Notfallkarte ein (Seite „Notfall“ in dieser App).',
      'Speichere die Bank-Nummer und den Sperr-Notruf 116 116 als Kontakte in deinem Handy.',
      'Öffne die Seite „Notfall“ und mach einen Screenshot von deiner Notfallkarte. So hast du sie immer dabei.',
    ] },
    { type: 'q', id: 'm8q1', q: 'Du hast auf einer falschen Bankseite deine Zugangsdaten eingegeben. Was tust du zuerst?',
      opts: ['Abwarten, ob etwas passiert', 'Sofort die Bank oder den Sperr-Notruf 116 116 anrufen', 'Eine E-Mail an die Bank schreiben', 'Erst einmal eine Nacht darüber schlafen'], a: 1,
      why: 'Jede Minute zählt. Die Bank kann Konto und Karte sperren und Überweisungen manchmal noch stoppen. Der Sperr-Notruf 116 116 ist rund um die Uhr erreichbar.' },
    { type: 'q', id: 'm8q2', q: 'Wie machst du auf den meisten Android-Handys einen Screenshot?',
      opts: ['Ein/Aus und Lauter gleichzeitig drücken', 'Ein/Aus und Leiser gleichzeitig kurz drücken', 'Ein/Aus lange gedrückt halten'], a: 1,
      why: 'Ein/Aus und Leiser gleichzeitig kurz drücken. Der Screenshot landet in der Galerie.' },
    { type: 'q', id: 'm8q3', q: 'Ein Betrüger hat dich am Telefon dazu gebracht, eine Fernwartungs-App zu installieren. Damit kann er dein Handy sehen. Was tust du sofort?',
      opts: ['Die App später in Ruhe löschen', 'Sofort den Flugmodus einschalten, dann die Bank anrufen', 'Weiter telefonieren und abwarten'], a: 1,
      why: 'Im Flugmodus ist dein Handy vom Internet getrennt – der Betrüger kommt nicht mehr hinein. Ruf dann die Bank an, zum Beispiel vom Festnetz oder einem anderen Handy.' },
  ],
};
