// Abschlussprüfung: 10 „Echt oder Betrug?“-Kurzfälle im Übungshandy-Look.
// Alle Absender, Nummern und Adressen sind erfunden. Unbekannte Nummern: +44 7700 900xxx.
import { icon } from '../js/icons.js';

const C = {
  frame: '#4a5a28',
  screen: '#f2f4f7',
  card: '#ffffff',
  text: '#1b1f24',
  muted: '#5d6772',
  line: '#e1e5ea',
  link: '#1f5fae',
};

/** Kleiner Handy-Rahmen mit heller Systemoptik. */
function frame(inner, time = '9:41') {
  return `<div style="position:relative;max-width:19rem;margin:0.7rem auto 0.2rem;padding-top:0.2rem">
    <span style="position:absolute;top:-0.55rem;left:50%;transform:translateX(-50%);z-index:1;background:${C.frame};color:#fff;font-family:var(--font-head);font-weight:700;font-size:0.75rem;letter-spacing:0.08em;text-transform:uppercase;padding:0.05rem 0.7rem;border-radius:99px;white-space:nowrap">Übungshandy</span>
    <div style="border:0.45rem solid ${C.frame};border-radius:1.5rem;background:${C.screen};color:${C.text};color-scheme:light;overflow:hidden;text-align:left">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0.9rem 0.2rem;font-size:0.75rem;color:${C.muted}" aria-hidden="true"><span>${time}</span><span>▴ ▮▮▮ 82 %</span></div>
      <div style="padding:0.3rem 0.55rem 0.8rem">${inner}</div>
    </div></div>`;
}

function avatar(letter, bg) {
  return `<span aria-hidden="true" style="flex:none;width:2.1rem;height:2.1rem;border-radius:50%;background:${bg};color:#fff;display:grid;place-items:center;font-weight:700">${letter}</span>`;
}

function appTile(ic, bg) {
  return `<span aria-hidden="true" style="flex:none;width:1.9rem;height:1.9rem;border-radius:0.5rem;background:${bg};color:#fff;display:grid;place-items:center">${icon(ic).replace('<svg', '<svg style="width:1.15rem;height:1.15rem"')}</span>`;
}

function linkText(url) {
  return `<span style="color:${C.link};text-decoration:underline;word-break:break-all">${url}</span>`;
}

/** Benachrichtigung oben auf dem Sperrbildschirm. */
function notif({ app, ic, bg, title, text, when = 'jetzt' }) {
  return frame(`<div style="background:${C.card};border-radius:1rem;padding:0.65rem 0.75rem;box-shadow:0 1px 3px rgb(0 0 0 / 0.12)">
    <div style="display:flex;align-items:center;gap:0.5rem;font-size:0.78rem;color:${C.muted}">${appTile(ic, bg)}<span><b style="color:${C.text}">${app}</b> · ${when}</span></div>
    <div style="margin-top:0.4rem;font-weight:700">${title}</div>
    <div style="font-size:0.92rem;line-height:1.35">${text}</div></div>`);
}

/** Nachricht in der SMS- oder Chat-App (Absender oben sichtbar). */
function message({ app = 'SMS', sender, sub = '', letter, bg, text, when = '10:12' }) {
  return frame(`<div style="background:${C.card};border-radius:0.9rem;overflow:hidden">
    <div style="display:flex;align-items:center;gap:0.55rem;padding:0.55rem 0.7rem;border-bottom:1px solid ${C.line}">${avatar(letter, bg)}
      <div style="min-width:0"><div style="font-weight:700;word-break:break-word">${sender}</div><div style="font-size:0.75rem;color:${C.muted}">${app}${sub ? ` · ${sub}` : ''}</div></div></div>
    <div style="padding:0.7rem 0.7rem 0.8rem">
      <div style="background:${C.screen};border-radius:0.2rem 0.9rem 0.9rem 0.9rem;padding:0.55rem 0.7rem;max-width:95%;font-size:0.92rem;line-height:1.38">${text}
        <div style="text-align:right;font-size:0.7rem;color:${C.muted};margin-top:0.2rem">${when}</div></div></div></div>`);
}

/** E-Mail in der Mail-App. */
function mail({ name, addr, subject, text }) {
  return frame(`<div style="background:${C.card};border-radius:0.9rem;padding:0.7rem 0.75rem">
    <div style="font-weight:700;font-size:1rem;line-height:1.25">${subject}</div>
    <div style="display:flex;align-items:center;gap:0.5rem;margin:0.5rem 0;padding-bottom:0.5rem;border-bottom:1px solid ${C.line}">${avatar(name[0], '#6b5a8c')}
      <div style="min-width:0;font-size:0.8rem"><b>${name}</b><br><span style="color:${C.muted};word-break:break-all">&lt;${addr}&gt;</span></div></div>
    <div style="font-size:0.92rem;line-height:1.38">${text}</div></div>`);
}

export const EXAM_CASES = [
  {
    id: 'pr1', kind: 'real', module: 'm5', a: 'echt',
    q: 'Diese SMS ist gerade angekommen. Echt oder Betrug?',
    mock: message({ sender: 'Praxis Dr. Weber', sub: 'gespeicherter Kontakt', letter: 'W', bg: '#2f7a6b',
      text: 'Guten Tag, wir erinnern Sie an Ihren Termin am Donnerstag, 10.12., um 9:30 Uhr. Falls Sie nicht kommen können, rufen Sie uns bitte an: 0123 4567 120. Ihre Praxis Dr. Weber' }),
    why: 'Bekannter Absender aus deinen Kontakten, ein Termin, den du kennst, kein Link und keine Eile. Die Nummer zum Absagen ist die bekannte Praxisnummer.',
  },
  {
    id: 'pr2', kind: 'real', module: 'm5', a: 'echt',
    q: 'Eine Chat-Nachricht von Urs. Echt oder Betrug?',
    mock: message({ app: 'Chat', sender: 'Urs', sub: 'gespeicherter Kontakt', letter: 'U', bg: '#5b47b8', text: 'Kommst du Sonntag zum Essen? 🙂', when: '18:40' }),
    why: 'Die Nachricht kommt vom gespeicherten Kontakt Urs. Sie will kein Geld, keine Daten und hat keinen Link. Eine ganz normale Frage.',
  },
  {
    id: 'pr3', kind: 'real', module: 'm3', a: 'echt',
    q: 'Diese Meldung siehst du im App-Laden (Play Store). Echt oder Betrug?',
    mock: frame(`<div style="background:${C.card};border-radius:0.9rem;overflow:hidden">
      <div style="display:flex;align-items:center;gap:0.5rem;padding:0.55rem 0.7rem;border-bottom:1px solid ${C.line};font-weight:700">${appTile('store', '#2b7a3d')} App-Laden</div>
      <div style="padding:0.7rem"><div style="font-size:0.8rem;color:${C.muted}">Updates verfügbar (1)</div>
        <div style="display:flex;align-items:center;gap:0.6rem;margin-top:0.5rem">${appTile('sun', '#e09a1a')}
          <div style="flex:1;min-width:0"><b>Wetter Plus</b><div style="font-size:0.8rem;color:${C.muted}">Fehler behoben · 12 MB</div></div>
          <span style="background:#2b7a3d;color:#fff;border-radius:99px;padding:0.3rem 0.75rem;font-size:0.85rem;font-weight:700">Aktualisieren</span></div></div></div>`),
    why: 'Das Update wird im offiziellen App-Laden selbst angeboten – für eine App, die du schon hast. Genau so sehen echte Updates aus.',
  },
  {
    id: 'pr4', kind: 'real', module: 'm5', a: 'betrug',
    q: 'Eine SMS über ein Paket. Echt oder Betrug?',
    mock: message({ sender: '+44 7700 900123', sub: 'unbekannt', letter: '?', bg: '#7a7f87',
      text: `Ihr Paket konnte nicht zugestellt werden. Bitte zahlen Sie 1,99 € Gebühr: ${linkText('paket-zustellung-info.top/x7')}` }),
    why: 'Unbekannte Nummer aus dem Ausland, seltsamer Link und eine kleine Gebühr. Echte Paketdienste verlangen so kein Geld per SMS.',
  },
  {
    id: 'pr5', kind: 'real', module: 'm6', a: 'betrug',
    q: 'Eine E-Mail von „deiner Bank“. Echt oder Betrug?',
    mock: mail({ name: 'Sparbank Kundenservice', addr: 'service@sparbank-sicherheit.online', subject: 'Ihr Konto wird in 24 Stunden gesperrt!',
      text: `Sehr geehrter Kunde, wir haben ungewöhnliche Aktivitäten festgestellt. Bestätigen Sie sofort Ihre Daten: ${linkText('sparbank-sicher.online/login')}` }),
    why: 'Druck („in 24 Stunden gesperrt“), unpersönliche Anrede und eine falsche Adresse. Deine Bank fragt nie per Mail nach Zugangsdaten.',
  },
  {
    id: 'pr6', kind: 'real', module: 'm5', a: 'betrug',
    q: 'Eine Chat-Nachricht von einer neuen Nummer. Echt oder Betrug?',
    mock: message({ app: 'Chat', sender: '+44 7700 900456', sub: 'nicht in deinen Kontakten', letter: '?', bg: '#7a7f87',
      text: 'Hallo, ich bin’s! Mein Handy ist kaputt, das ist meine neue Nummer. Kannst du heute noch 870 € für mich überweisen? Ist dringend, erklär ich dir später.' }),
    why: 'Neue, unbekannte Nummer, kein Name, Geld und Eile. Ruf die Person unter der alten, gespeicherten Nummer an – dann weißt du es.',
  },
  {
    id: 'pr7', kind: 'real', module: 'm4', a: 'betrug',
    q: 'Erst kam ein Code per SMS, dann diese Nachricht. Echt oder Betrug?',
    mock: message({ app: 'Chat', sender: '+44 7700 900789', sub: 'nicht in deinen Kontakten', letter: '?', bg: '#7a7f87',
      text: 'Hallo, ich habe dir aus Versehen meinen Code geschickt. Schick ihn mir bitte schnell zurück, die 6 Zahlen. Danke!' }),
    why: 'Mit dem Code wollen Fremde dein Konto übernehmen. Codes aus SMS gibst du nie weiter – an niemanden.',
  },
  {
    id: 'pr8', kind: 'real', module: 'm3', a: 'betrug',
    q: 'Diese Meldung erscheint beim Surfen. Echt oder Betrug?',
    mock: notif({ app: 'Browser', ic: 'globe', bg: '#1f6fc0', title: '⚠ Ihr Handy ist mit 3 Viren infiziert!',
      text: `Installieren Sie jetzt den Reiniger, sonst werden Ihre Daten gelöscht: ${linkText('handy-schutz-jetzt.click')}` }),
    why: 'Eine Webseite kann dein Handy nicht untersuchen. Angst und Zeitdruck sollen dich zu einer gefährlichen App locken. Apps nur aus dem App-Laden.',
  },
  {
    id: 'pr9', kind: 'real', module: 'm6', a: 'betrug',
    q: 'Eine E-Mail mit einem Gewinn. Echt oder Betrug?',
    mock: mail({ name: 'Gewinnspiel-Team', addr: 'info@gewinn-aktion24.shop', subject: 'Glückwunsch! Du hast ein neues Handy gewonnen',
      text: `Du wurdest ausgewählt! Zahle nur 2 € Versand und gib deine Kartendaten ein: ${linkText('gewinn-aktion24.shop/abholen')}` }),
    why: 'Du hast an keinem Gewinnspiel teilgenommen. Kleine „Versandkosten“ sind ein Trick, um an deine Kartendaten zu kommen.',
  },
  {
    id: 'pr10', kind: 'real', module: 'm7', a: 'betrug',
    q: 'Eine weitergeleitete Nachricht im Chat. Echt oder Betrug?',
    mock: message({ app: 'Chat', sender: 'Gruppe „Nachbarschaft“', sub: '↪ Weitergeleitet', letter: 'N', bg: '#8a5a2b',
      text: '‼️ EILMELDUNG: Ab Montag wird das Bargeld abgeschafft! Hebt sofort alles ab! Leitet das an ALLE weiter, bevor es gelöscht wird!!!' }),
    why: 'Keine Quelle, viele Ausrufezeichen und der Aufruf „an alle weiterleiten“. So verbreiten sich Falschmeldungen. Erst bei seriösen Nachrichten nachsehen.',
  },
];
