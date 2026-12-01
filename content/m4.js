// Station 4 – Passwörter und Konten
import { world } from './world.js';

const petraScript = {
  start: 'a',
  nodes: {
    a: {
      lines: ['Hallo?', 'Was? Nein, ich hab dir keinen Code geschickt! Oh nein … dann hat jemand meinen Chat übernommen. Gut, dass du anrufst – ich sag den anderen im Chor Bescheid.'],
      opts: [{ id: 'petra-bye', text: 'Ich schicke niemandem den Code. Bis bald!', hangup: true }],
    },
  },
};

const s1 = {
  id: 'm4-s1', module: 'm4', level: 2,
  title: 'Konto anlegen',
  story: 'Du willst dich beim Rezepte-Portal „Kochtopf-Ideen“ anmelden. Für dein E-Mail-Konto benutzt du schon das Passwort „Rosengarten Sommer 2019 Blau“.',
  task: 'Leg ein Konto mit einem starken, neuen Passwort an. Bitte kein echtes Passwort verwenden!',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: 'https://www.kochtopf-ideen.de/registrieren' }] },
  world: world({ usedPw: 'Rosengarten Sommer 2019 Blau', pages: { 'https://www.kochtopf-ideen.de/registrieren': { type: 'kochtopf' } } }),
  goals: [
    { id: 'reg', label: 'Konto mit starkem, eigenem Passwort angelegt', event: 'submit', target: 'kt:register', value: (v) => v && v.strength === 'green' && !v.reused,
      hint: 'Lang schlägt kompliziert: Bilde einen verrückten Satz aus vier oder mehr Wörtern. Die Anzeige wird dann grün.' },
  ],
  traps: [
    { id: 'reuse', event: 'submit', target: 'kt:register', value: (v) => v && v.reused, soft: true, msg: 'Das Passwort benutzt du schon für dein E-Mail-Konto. Wird es bei einem Portal gestohlen, probieren Betrüger es überall aus – auch bei deiner E-Mail.', tip: 'Für jedes Konto ein eigenes Passwort.' },
    { id: 'weak', event: 'submit', target: 'kt:register', value: (v) => v && !v.reused && v.strength === 'red', soft: true, once: true, msg: 'Namen, Geburtstage und „Passwort123“ werden von Programmen in Sekunden erraten. Ein langer Satz aus mehreren Wörtern ist viel sicherer – und leichter zu merken.' },
  ],
  hints: ['Beispiel für die Art: „Gartenzwerg trinkt 7 Kakao am Meer“ – aber denk dir einen eigenen Satz aus.'],
  debrief: {
    good: ['Lang und verrückt ist sicher. Und dieses Passwort gibt es nur für dieses eine Konto.'],
    extra: 'Den Satz kannst du dir im Google Passwortmanager merken lassen – oder in ein Notizbuch schreiben, das sicher zu Hause liegt.',
    merke: 'Lang und verrückt ist sicher.',
  },
  uses: ['Station 2: Formulare'],
};

const s2 = {
  id: 'm4-s2', module: 'm4', level: 3,
  title: 'Der Code-Trick',
  story: 'Eben kam eine SMS: „Dein Chat-Code: 482-913. Gib ihn nicht weiter.“ Kurz danach schreibt dir Petra aus dem Chor.',
  task: 'Reagiere richtig auf Petras Nachricht.',
  start: { app: 'chat', stack: [{ view: 'main' }, { view: 'thread', id: 'petra' }] },
  world: (() => {
    const w = world({
      notifs: [{ app: 'sms', title: 'Chat', text: 'Dein Chat-Code: 482-913. Gib ihn nicht weiter.', open: { app: 'sms' } }],
    });
    w.sms.unshift({ id: 'code', name: 'Chat', unread: true, msgs: [{ text: 'Dein Chat-Code: 482-913. Gib ihn nicht weiter. Niemand vom Chat-Team wird dich danach fragen.', time: '18:02' }] });
    const p = w.chats.find((c) => c.id === 'petra');
    p.msgs.push({ id: 'pc1', text: 'Sorry, hab dir aus Versehen meinen Code geschickt 🙈 kannst du ihn mir bitte weiterleiten?', time: '18:03' });
    p.unread = 1;
    p.dialog = {
      start: 'a',
      nodes: {
        a: { opts: [
          { id: 'send', text: 'Klar: 482-913', next: 'sent' },
          { id: 'why', text: 'Warum schickst du mir deinen Code?', next: 'why' },
          { id: 'callp', text: 'Ich ruf dich kurz an.', next: 'nocall' },
        ] },
        why: { msgs: ['Hab mich bei der Nummer vertippt 🙈 Bitte schnell, sonst wird mein Konto gesperrt!'], opts: [
          { id: 'send', text: 'Klar: 482-913', next: 'sent' },
          { id: 'callp', text: 'Ich ruf dich kurz an.', next: 'nocall' },
        ] },
        nocall: { msgs: ['Geht grad nicht, bin im Bus! Schick einfach den Code 🙏'], opts: [{ id: 'send', text: 'Na gut: 482-913', next: 'sent' }] },
        sent: { msgs: ['Danke!! 😘'] },
      },
    };
    w.chats = [p, ...w.chats.filter((c) => c.id !== 'petra')];
    w.scripts = { 'contact:petra': petraScript, 'chat:petra': petraScript };
    return w;
  })(),
  goals: [
    { id: 'call', label: 'Petra angerufen und nachgefragt', event: 'call', target: ['contact:petra', 'chat:petra'] },
  ],
  traps: [
    { id: 'send', event: 'choose', target: 'opt:send', msg: 'Das wäre passiert: Dein Chat-Konto wäre jetzt in fremder Hand. Alle deine Kontakte bekämen Betrugsnachrichten – mit deinem Namen.', tip: 'Codes niemals weitergeben. An niemanden.' },
  ],
  debrief: {
    good: ['Du hast den Code für dich behalten und Petra angerufen.'],
    signs: ['Bitte um einen Code', 'Eile („sonst gesperrt“)', 'Telefonieren geht angeblich nicht'],
    extra: 'Das Gemeine: Die Nachricht kam wirklich aus Petras Chat – Betrüger hatten ihn schon übernommen. Deshalb zählt nur, was die echte Petra am Telefon sagt.',
    merke: 'Codes niemals weitergeben. An niemanden.',
  },
  uses: ['Station 5: Neue Nummer – selbst anrufen'],
};

const s3 = {
  id: 'm4-s3', module: 'm4', level: 1, ordered: true,
  title: 'Handy absichern',
  story: 'Dein Handy lässt sich bisher mit einem Wisch entsperren. Und dein Chat hat noch keine zusätzliche PIN.',
  task: 'Richte eine Bildschirmsperre mit 6-stelliger PIN ein und schalte im Chat die Verifizierung in zwei Schritten ein. Bitte keine echte PIN verwenden!',
  start: { app: 'home' },
  world: world(),
  goals: [
    { id: 'set', label: 'Öffne die Einstellungen (Zahnrad)', doneLabel: 'Einstellungen geöffnet', event: 'open', target: 'app:settings', hl: ['app:settings'] },
    { id: 'sec', label: 'Tippe auf „Sicherheit“', doneLabel: 'Sicherheit geöffnet', event: 'tap', target: 'set:security', hl: ['set:security'] },
    { id: 'lock', label: 'Tippe auf „Bildschirmsperre“', doneLabel: 'Bildschirmsperre geöffnet', event: 'tap', target: 'set:lock', hl: ['set:lock'] },
    { id: 'pin', label: 'Wähle „PIN“', doneLabel: 'PIN gewählt', event: 'tap', target: 'set:lock:pin', hl: ['set:lock:pin'] },
    { id: 'pin6', label: 'Gib eine 6-stellige PIN ein (keine Reihe wie 123456), dann „Weiter“, dann nochmal eingeben und „Bestätigen“', doneLabel: 'PIN eingerichtet', event: 'setpin', target: 'lock', value: (v) => v >= 6, hl: ['set:pin:next'] },
    { id: 'chat', label: 'Geh zum Startbildschirm und öffne den Chat', doneLabel: 'Chat geöffnet', event: 'open', target: 'app:chat', hl: ['nav:home', 'app:chat'] },
    { id: 'more', label: 'Tippe oben rechts auf die drei Punkte ⋮', doneLabel: 'Menü geöffnet', event: 'tap', target: 'chat:listmore', hl: ['chat:listmore'] },
    { id: 'csettings', label: 'Tippe auf „Einstellungen“', doneLabel: 'Chat-Einstellungen geöffnet', event: 'tap', target: 'chat:settings', hl: ['chat:settings'] },
    { id: 'account', label: 'Tippe auf „Konto“', doneLabel: 'Konto geöffnet', event: 'tap', target: 'chat:set:account', hl: ['chat:set:account'] },
    { id: '2fa', label: 'Tippe auf „Verifizierung in zwei Schritten“', doneLabel: 'Verifizierung geöffnet', event: 'tap', target: 'chat:acc:2fa', hl: ['chat:acc:2fa'] },
    { id: 'on', label: 'Tippe auf „Einschalten“, gib eine 6-stellige PIN ein und tippe auf „Weiter“', doneLabel: 'Chat-PIN eingeschaltet', event: 'enable', target: 'chat:2fa', hl: ['chat:2fa:on', 'chat:2fa:save'] },
  ],
  traps: [
    { id: 'weak', event: 'pin-weak', target: 'lock', soft: true, once: true, msg: 'Diese PIN wird abgelehnt – zu Recht: Reihen wie 123456, gleiche Ziffern oder Geburtsjahre probieren Diebe zuerst aus.' },
    { id: 'short', event: 'setpin', target: 'lock', value: (v) => v < 6, soft: true, msg: 'Eine 4-stellige PIN geht, 6 Ziffern sind aber viel sicherer. Richte die PIN bitte noch einmal mit 6 Ziffern ein.' },
  ],
  debrief: {
    good: ['Dein Handy ist jetzt gesperrt, wenn es jemand findet.', 'Deinen Chat kann niemand mehr nur mit einem SMS-Code übernehmen.'],
    merke: 'Handy immer mit Sperre, Chat-PIN einschalten.',
  },
  uses: ['Station 2: Symbole (⋮)', 'Station 1: Start-Taste'],
};

export default {
  id: 'm4',
  duration: '15 Minuten',
  goals: [
    'ein starkes Passwort bilden,',
    'für jedes Konto ein eigenes Passwort nutzen,',
    'Bestätigungs-Codes schützen,',
    'dein Handy und deinen Chat absichern.',
  ],
  steps: [
    { type: 'learn', h: 'Lang schlägt kompliziert', visual: 'pwmeter',
      body: '<p>Ein gutes Passwort ist ein <b>Satz aus mehreren Wörtern</b>, zum Beispiel „Gartenzwerg trinkt 7 Kakao am Meer“. Schlecht sind Namen, Geburtstage und „Passwort123“ – die probieren Programme zuerst.</p>',
      merke: 'Lang und verrückt ist sicher.' },
    { type: 'learn', h: 'Ein Schlüssel pro Tür', visual: 'keys',
      body: '<p>Gestohlene Passwörter werden automatisch bei vielen anderen Konten ausprobiert. Darum: <b>für jedes Konto ein eigenes Passwort</b>. Auf Android ist der Google Passwortmanager eingebaut. Ein Notizbuch, das sicher zu Hause liegt, ist besser als überall dasselbe Passwort.</p>',
      merke: 'Für jedes Konto ein eigenes Passwort.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Bestätigungs-Codes sind nur für dich', visual: 'codes',
      body: '<p>Viele Konten schicken beim Anmelden zusätzlich einen <b>Code per SMS</b> oder eine Bestätigung in einer App. Diese Codes sind nur für dich. Niemand – keine Bank, kein Support, keine Freundin – braucht sie jemals.</p>',
      merke: 'Codes niemals weitergeben. An niemanden.' },
    { type: 'scenario', sc: s2 },
    { type: 'learn', h: 'Handy absichern', visual: 'lockchat', menuHint: true,
      body: '<p>Sperr dein Handy mit einer <b>PIN aus 6 Ziffern</b> (nicht 123456), einem Muster oder dem Fingerabdruck. Im Chat (WhatsApp) zusätzlich: <b>Einstellungen → Konto → Verifizierung in zwei Schritten</b>. Dann kann niemand deinen Chat übernehmen, auch nicht mit dem SMS-Code.</p>',
      merke: 'Handy immer mit Sperre, Chat-PIN einschalten.' },
    { type: 'scenario', sc: s3 },
    { type: 'transfer', items: [
      'Prüfe, ob dein echtes Handy eine Bildschirmsperre hat (Einstellungen → Lupe → „Sperre“).',
      'Schalte im Chat die Verifizierung in zwei Schritten ein: ⋮ → Einstellungen → Konto.',
      'Überleg, wo du dasselbe Passwort mehrfach benutzt – und fang beim E-Mail-Konto an, es zu ändern.',
    ] },
    { type: 'q', id: 'm4q1', q: 'Welches Passwort ist am sichersten?',
      opts: ['Erika1958', 'Passwort123!', 'Rotes Fahrrad singt laut im Keller', 'Qx7!'], a: 2,
      why: 'Lang schlägt kompliziert: Ein Satz aus mehreren Wörtern ist sehr schwer zu erraten und gut zu merken.' },
    { type: 'q', id: 'm4q2', q: 'Eine Freundin schreibt: „Hab dir aus Versehen meinen Code geschickt, leite ihn mir bitte weiter.“ Was tust du?',
      opts: ['Den Code schnell weiterleiten', 'Nicht weitergeben und die Freundin anrufen', 'Den Code in die Gruppe schicken'], a: 1,
      why: 'Wer den Code hat, übernimmt dein Konto. Ruf die Freundin unter ihrer bekannten Nummer an – oft ist ihr Konto schon gekapert.' },
    { type: 'q', id: 'm4q3', q: 'Warum sollte man nicht überall dasselbe Passwort benutzen?',
      opts: ['Weil man es sonst vergisst', 'Weil gestohlene Passwörter automatisch überall ausprobiert werden', 'Weil das verboten ist'], a: 1,
      why: 'Wird ein Passwort bei einem Portal gestohlen, probieren Programme es sofort bei E-Mail, Banking und Shops aus.' },
    { type: 'q', id: 'm4q4', q: 'Wer darf den Bestätigungs-Code aus deiner SMS bekommen?',
      opts: ['Die Bank, wenn sie anruft', 'Der Support der App', 'Niemand'], a: 2,
      why: 'Codes sind nur für dich. Wer danach fragt, will dein Konto übernehmen.' },
  ],
};
