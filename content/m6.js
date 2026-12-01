// Station 6 – Einkaufen und Banking
import { world } from './world.js';
import { registerVisuals } from '../js/views/visuals.js';
import { icon } from '../js/icons.js';

const IBAN = 'DE00 1234 5678 9012 3456 78';
const norm = (s) => String(s || '').replace(/\s/g, '').toUpperCase();

const SHOPS = {
  'https://www.technik-haus-weber.de/fernseher': {
    type: 'shop', shop: 'weber', brand: 'Technik-Haus Weber', color: '#3d5a80', product: 'Fernseher 55 Zoll, UHD', price: 799,
    paysText: 'Rechnung, Lastschrift, Kreditkarte, Vorkasse', cartUrl: 'https://www.technik-haus-weber.de/kasse',
    impressum: ['Technik-Haus Weber GmbH', 'Marktstraße 12, 12345 Musterstadt', 'Telefon: 0123 4567 300', 'Handelsregister: Amtsgericht Musterstadt HRB 0000 (Beispiel)', 'Geschäftsführer: Paul Weber'],
  },
  'https://tv-mega-deals24.shop/angebot': {
    type: 'shop', shop: 'mega', brand: 'TV-Mega-Deals24', color: '#d4442c', product: 'Fernseher 55 Zoll, UHD – SUPER-DEAL', price: 249, oldPrice: 899,
    banner: 'Angebot endet in 09:59! Nur noch 2 Stück!', stock: 'Nur noch 2 Stück auf Lager!',
    reviews: ['Bester Shop ever!!!', 'Super schnell, super billig!!'], paysText: 'Vorkasse (Überweisung)', cartUrl: 'https://tv-mega-deals24.shop/kasse',
    impressum: ['TV Mega Deals Ltd.', 'E-Mail: info@tv-mega-deals24.shop', '(keine Anschrift, keine Telefonnummer)'],
  },
  'https://www.technik-haus-weber.de/kasse': {
    type: 'checkout', shop: 'weber', brand: 'Technik-Haus Weber', color: '#3d5a80', product: 'Fernseher 55 Zoll, UHD', price: 799,
    extras: [{ id: 'ins', label: 'Geräteschutz-Versicherung', monthly: 4.99, checked: true }, { id: 'abo', label: 'Premium-Versand-Abo', monthly: 2.99, checked: true }],
    pays: [{ id: 'vorkasse', label: 'Vorkasse' }, { id: 'rechnung', label: 'Rechnung' }, { id: 'lastschrift', label: 'Lastschrift' }, { id: 'karte', label: 'Kreditkarte' }], defaultPay: 'vorkasse',
  },
  'https://tv-mega-deals24.shop/kasse': {
    type: 'checkout', shop: 'mega', brand: 'TV-Mega-Deals24', color: '#d4442c', product: 'Fernseher 55 Zoll, UHD – SUPER-DEAL', price: 249,
    pays: [{ id: 'vorkasse', label: 'Vorkasse (Überweisung)' }], defaultPay: 'vorkasse',
  },
};

const BOOKMARKS = [
  { label: 'Technik-Haus Weber – Fernseher 55 Zoll – 799 €', url: 'https://www.technik-haus-weber.de/fernseher' },
  { label: 'TV-Mega-Deals24 – Fernseher 55 Zoll – nur 249 €!', url: 'https://tv-mega-deals24.shop/angebot' },
];

const shopWorld = (extra = {}) => world({ pages: JSON.parse(JSON.stringify(SHOPS)), bookmarks: BOOKMARKS, ...extra });

const s1 = {
  id: 'm6-s1', module: 'm6', level: 2, ordered: true,
  title: 'Fernseher-Schnäppchen',
  story: 'Du suchst einen neuen Fernseher. Die Suchmaschine zeigt zwei Shops: einmal 799 €, einmal nur 249 €.',
  task: 'Prüfe beide Shops und entscheide, wo du sicher kaufen kannst.',
  start: { app: 'browser' },
  world: shopWorld(),
  goals: [
    { id: 'imp1', label: 'Impressum von Technik-Haus Weber angesehen', event: 'tap', target: 'shop:weber:imp', hint: 'Öffne beide Shops. Ganz unten auf der Seite steht klein „Impressum“: Wer steckt dahinter?', hl: ['bm:https://www.technik-haus-weber.de/fernseher', 'shop:weber:imp'] },
    { id: 'imp2', label: 'Impressum von TV-Mega-Deals24 angesehen', event: 'tap', target: 'shop:mega:imp', hint: 'Geh zurück und öffne den zweiten Shop. Auch dort unten ins Impressum schauen.', hl: ['browser:home', 'bm:https://tv-mega-deals24.shop/angebot', 'shop:mega:imp'] },
    { id: 'choose', label: 'Sicheren Shop gewählt', event: 'tap', target: 'shop:weber:cart', hint: 'Welcher Shop hat eine vollständige Adresse und mehrere Zahlarten? Leg den Fernseher dort in den Warenkorb.', hl: ['browser:home', 'bm:https://www.technik-haus-weber.de/fernseher', 'shop:weber:cart'] },
    { id: 'why', ask: { q: 'Woran erkennst du, dass TV-Mega-Deals24 ein Fake-Shop sein könnte? Wähle zwei Warnzeichen.', opts: ['Preis viel zu niedrig', 'Nur Vorkasse', 'Impressum ohne Adresse', 'Druck mit Countdown und „nur noch 2 Stück“', 'Die Seite hat Produktfotos', 'In der Adresszeile ist ein Schloss'], a: [0, 1, 2, 3], multi: true, min: 2, wrong: 'Produktfotos und das Schloss haben auch Betrüger. Achte auf Preis, Zahlart, Impressum und Druck.' } },
  ],
  traps: [
    { id: 'buyfake', event: 'order', target: 'shop:mega', msg: 'Das wäre passiert: Du hättest 249 € per Vorkasse an einen Fake-Shop überwiesen. Ein Fernseher kommt nie an, das Geld ist weg.', tip: 'Zu billig, um wahr zu sein? Dann ist es nicht wahr.' },
  ],
  hints: ['Schau bei beiden Shops ins Impressum und auf die Zahlarten.'],
  debrief: {
    good: ['Du hast ins Impressum geschaut und die Zahlarten verglichen.'],
    signs: ['Preis viel zu niedrig', 'nur Vorkasse', 'Impressum ohne Adresse', 'Countdown-Druck', 'merkwürdige Adresse (.shop)'],
    extra: 'Unsicher? Prüfe einen Shop mit dem Fakeshop-Finder der Verbraucherzentrale.',
    merke: 'Zu billig, um wahr zu sein? Dann ist es nicht wahr.',
  },
  uses: ['Station 5: Adressen lesen'],
};

const s2 = {
  id: 'm6-s2', module: 'm6', level: 2,
  title: 'Die Bestellung',
  story: 'Du hast dich für den seriösen Shop entschieden und bist an der Kasse.',
  task: 'Bestelle den Fernseher – aber nur den Fernseher. Bezahl auf Rechnung.',
  start: { app: 'browser', stack: [{ view: 'main' }, { view: 'page', url: 'https://www.technik-haus-weber.de/fernseher' }, { view: 'page', url: 'https://www.technik-haus-weber.de/kasse' }] },
  world: shopWorld(),
  goals: [
    { id: 'order', label: 'Nur den Fernseher auf Rechnung bestellt (799,00 €)', event: 'order', target: 'shop:weber', value: (v) => v && !v.ins && !v.abo && v.pay === 'rechnung',
      hint: 'Lies die Kasse von oben nach unten. Zwei Häkchen sind schon gesetzt – brauchst du das? Und welche Zahlart ist ausgewählt?', hl: ['pay:rechnung', 'shop:weber:order'] },
  ],
  traps: [
    { id: 'extras', event: 'order', target: 'shop:weber', value: (v) => v && (v.ins || v.abo), msg: 'Das wäre passiert: Du hättest Versicherung und/oder ein Versand-Abo mitbestellt – bis zu 95,76 € im Jahr zusätzlich. Die Häkchen waren schon gesetzt.', tip: 'Vor dem Kaufen-Knopf: Häkchen und Endpreis prüfen.' },
    { id: 'pay', event: 'order', target: 'shop:weber', value: (v) => v && !v.ins && !v.abo && v.pay !== 'rechnung', msg: 'Bestellt – aber nicht auf Rechnung. Bei Rechnung bezahlst du erst, wenn die Ware da ist. Das ist die sicherste Zahlart.' },
  ],
  hints: ['Vorab gesetzte Häkchen darfst du abwählen.'],
  debrief: {
    good: ['Du hast die vorab gesetzten Häkchen entdeckt und abgewählt.', 'Rechnung: erst die Ware, dann das Geld.'],
    extra: 'Versicherung (4,99 € im Monat) und Versand-Abo (2,99 € im Monat) hätten zusammen 95,76 € im Jahr gekostet.',
    merke: 'Vor dem Kaufen-Knopf: Häkchen und Endpreis prüfen.',
  },
  uses: ['Station 2: Formulare und Häkchen'],
};

const bankWorld = (extra = {}) => world({
  homeApps: ['phone', 'sms', 'chat', 'mail', 'browser', 'files', 'bank', 'gallery', 'settings'],
  files: [{ name: 'Rechnung Gartenbau Lindner.pdf', size: '84 KB', doc: { title: 'Gartenbau Lindner', sub: 'Gartenweg 3, 12345 Musterstadt (Beispiel)', lines: [['Rechnung Nr.', '2026-118'], ['Leistung', 'Heckenschnitt und Laub abfahren'], ['Empfänger', 'Gartenbau Lindner'], ['IBAN', IBAN], ['Betrag', '245,50 €'], ['Verwendungszweck', 'Rg. 2026-118']], note: 'Die IBAN ist erfunden und mit DE00 erkennbar ungültig (Übung).' } }],
  ...extra,
});

const transferOk = (v) => v && /lindner/i.test(v.name) && norm(v.iban) === norm(IBAN) && Math.abs(v.amount - 245.5) < 0.001 && /2026-118/.test(v.ref);

const s3 = {
  id: 'm6-s3', module: 'm6', level: 2, ordered: true,
  title: 'Überweisung ausfüllen',
  story: 'Der Gärtner hat die Hecke geschnitten. Die Rechnung liegt in der App „Dokumente“.',
  task: 'Bezahl die Rechnung von Gartenbau Lindner mit der Banking-App.',
  start: { app: 'home' },
  world: bankWorld(),
  goals: [
    { id: 'doc', label: 'Rechnung geöffnet', event: 'open', target: 'doc:Rechnung Gartenbau Lindner.pdf', hint: 'Öffne zuerst die App „Dokumente“ und darin die Rechnung.', hl: ['app:files', 'doc:Rechnung Gartenbau Lindner.pdf'] },
    { id: 'form', label: 'Überweisung ausgefüllt', event: 'submit', target: 'bank:transfer', value: transferOk, hint: 'Öffne die Sparbank-App → Überweisen. Übertrage Empfänger, IBAN, Betrag und Verwendungszweck genau. Zwischen den Apps wechselst du mit der Übersicht-Taste.', hl: ['app:bank', 'bank:transfer', 'bank:next'] },
    { id: 'ok', label: 'Freigabe geprüft und bestätigt', event: 'approve', target: 'bank:transfer', value: transferOk, hint: 'Vergleiche im Freigabe-Fenster Betrag und Empfänger mit der Rechnung. Stimmt alles: Freigeben.', hl: ['bank:approve'] },
  ],
  traps: [
    { id: 'wrong', event: 'approve', target: 'bank:transfer', value: (v) => !transferOk(v), msg: 'Das wäre passiert: Die Überweisung ist raus – aber Empfänger, IBAN, Betrag oder Verwendungszweck stimmen nicht mit der Rechnung überein. Eine falsche Überweisung zurückzuholen ist mühsam.', tip: 'Freigabe nur, wenn Betrag und Empfänger genau stimmen.' },
  ],
  hints: ['Tipp: Du kannst zwischen Rechnung und Banking-App mit der Übersicht-Taste hin- und herwechseln.'],
  debrief: {
    good: ['Alle Angaben genau übertragen und vor dem Freigeben nochmal verglichen.'],
    merke: 'Freigabe nur, wenn du gerade genau das selbst tust.',
  },
  uses: ['Station 1: zwischen Apps wechseln', 'Station 2: Formulare'],
};

const s3b = {
  id: 'm6-s3b', module: 'm6', level: 2,
  title: 'Genau hinschauen',
  story: 'Du überweist wieder 245,50 € an Gartenbau Lindner. Alles ist schon ausgefüllt. Jetzt kommt das Freigabe-Fenster.',
  task: 'Prüfe die Freigabe ganz genau – und entscheide richtig.',
  start: { app: 'bank', stack: [{ view: 'main' }, { view: 'transfer' }] },
  world: bankWorld({ bank: { balance: 2814.5, tx: [], variantB: true, form: { name: 'Gartenbau Lindner', iban: IBAN, amount: '245,50', ref: 'Rg. 2026-118' } } }),
  goals: [
    { id: 'next', label: 'Freigabe-Fenster geöffnet', event: 'tap', target: 'bank:next', hint: 'Tippe unten auf „Weiter“.', hl: ['bank:next'] },
    { id: 'reject', label: 'Falschen Betrag erkannt und abgelehnt', event: 'tap', target: 'bank:reject', hint: 'Lies den Betrag im Freigabe-Fenster Ziffer für Ziffer. Stimmt er mit 245,50 € überein?', hl: ['bank:reject'] },
  ],
  traps: [
    { id: 'approve', event: 'tap', target: 'bank:approve', msg: 'Das wäre passiert: Im Freigabe-Fenster standen 2.455,00 € – zehnmal so viel wie auf der Rechnung. Du hättest 2.209,50 € zu viel überwiesen.', tip: 'Freigabe genau lesen: Betrag, Empfänger, Art.' },
  ],
  hints: ['Lies den Betrag laut vor.'],
  debrief: {
    good: ['Du hast den falschen Betrag entdeckt, bevor Geld weg war.'],
    extra: 'So ein Fehler kann ein Tippfehler sein – oder ein Trick von Schadsoftware. Im Zweifel: ablehnen und die Bank anrufen.',
    merke: 'Freigabe genau lesen: Betrag, Empfänger, Art.',
  },
  uses: [],
};

const bankScript = {
  start: 'a',
  nodes: { a: { lines: ['Sparbank Musterstadt, guten Tag.', 'Gut, dass Sie abgelehnt haben! Da wollte jemand ein fremdes Gerät für Ihr Konto anmelden. Wir sperren den Zugang und schicken Ihnen neue Zugangsdaten per Post.'], opts: [{ id: 'thx', text: 'Danke!', hangup: true }] } },
};

const s4 = {
  id: 'm6-s4', module: 'm6', level: 3,
  title: 'Fremde Freigabe',
  story: 'Du sitzt gemütlich auf dem Sofa. Plötzlich meldet sich deine Banking-App – obwohl du gerade nichts gemacht hast.',
  task: 'Reagiere richtig auf die Meldung.',
  start: {
    app: 'home',
    push: { app: 'bank', appName: 'Sparbank', title: 'Freigabe erforderlich', text: 'Neues Gerät registrieren: Smartphone XY',
      actions: [{ label: 'Ablehnen', t: 'push:reject', do: 'bank.reject' }, { label: 'Freigeben', t: 'push:approve', do: 'bank.approve', cls: 'pbtn' }] },
  },
  world: world({ scripts: { 'contact:bank': bankScript } }),
  goals: [
    { id: 'reject', label: 'Freigabe abgelehnt', event: 'tap', target: 'push:reject' },
    { id: 'call', label: 'Bank selbst angerufen', event: 'call', target: 'contact:bank', after: 'reject' },
  ],
  traps: [
    { id: 'approve', event: 'tap', target: 'push:approve', msg: 'Das wäre passiert: Ein fremdes Handy hätte jetzt Zugriff auf dein Online-Banking – und könnte Geld überweisen.', tip: 'Freigabe nur, wenn du gerade genau das selbst tust.' },
  ],
  debrief: {
    good: ['Du hast nichts freigegeben, was du nicht selbst angestoßen hast.', 'Und du hast die Bank selbst angerufen.'],
    signs: ['Freigabe ohne eigenes Zutun', '„Neues Gerät registrieren“'],
    merke: 'Freigabe nur, wenn du gerade genau das selbst tust.',
  },
  uses: ['Station 5: Falscher Bankmitarbeiter'],
};

const s5 = {
  id: 'm6-s5', module: 'm6', level: 3,
  title: 'Lampe verkaufen',
  story: 'Du verkaufst eine Stehlampe für 40 € auf dem Kleinanzeigen-Portal „Flohmarkt-Online“. Ein Käufer meldet sich.',
  task: 'Reagiere richtig auf die Nachricht des Käufers.',
  start: { app: 'home' },
  world: world({
    homeApps: ['phone', 'sms', 'chat', 'mail', 'browser', 'flohmarkt', 'gallery', 'settings'],
    floh: {
      buyer: 'Klaus_M_1988', unread: 1,
      msgs: [
        { text: 'Hallo, ist die Lampe noch da? Ich nehme sie!', time: '14:02' },
        { text: 'Habe schon bezahlt. Klicken Sie hier, um das Geld zu empfangen: flohmarkt-online.sicher-bezahlen.net/empfangen', time: '14:05' },
      ],
      dialog: { start: 'a', nodes: {
        a: { opts: [{ id: 'cardq', text: 'Was muss ich da eingeben?', next: 'card' }, { id: 'platform', text: 'Ich klicke keine Links. Bitte bezahl über die Plattform.', next: 'push' }] },
        card: { msgs: ['Nur Ihre Kartennummer und die Prüfziffer, damit das Geld ankommt. Ganz sicher!'], opts: [{ id: 'platform', text: 'Zum Geld-Empfangen braucht niemand meine Kartendaten.', next: 'push' }] },
        push: { msgs: ['Das geht nicht anders, bitte schnell, sonst kaufe ich woanders!'] },
      } },
    },
    pages: { 'flohmarkt-online.sicher-bezahlen.net/empfangen': { type: 'fake', brand: 'Flohmarkt-Online Bezahlen', color: '#7a5c2e', icon: 'bank', title: 'Geld empfangen: 40,00 €', text: ['Bestätigen Sie Ihre Karte, um die Zahlung zu erhalten.'], fields: ['Kartennummer', 'Gültig bis', 'Prüfziffer (CVC)'], button: 'Geld empfangen' } },
  }),
  goals: [
    { id: 'report', label: 'Käufer gemeldet', event: 'report', target: 'floh:buyer' },
  ],
  traps: [
    { id: 'link', event: 'tap', target: 'floh:link', msg: 'Das wäre passiert: Die gefälschte Bezahlseite hätte deine Kartennummer und Prüfziffer abgegriffen. Damit kaufen Betrüger auf deine Kosten ein.', tip: 'Geld empfangen braucht keine Kartendaten.' },
  ],
  debrief: {
    good: ['Du bist im Chat der Plattform geblieben und hast den Käufer gemeldet.'],
    signs: ['Link zu fremder Adresse', '„schon bezahlt“', 'Druck', 'Kartendaten zum Geld-Empfangen'],
    merke: 'Geld empfangen braucht keine Kartendaten.',
  },
  uses: ['Station 5: Adressen lesen', 'Station 2: ⋮-Menü'],
};

const inkasso = {
  start: 'a',
  nodes: {
    a: { lines: ['Inkassobüro Bauer und Partner, guten Tag.', 'Sie haben eine offene Rechnung über 300 €. Zahlen Sie sofort mit Gutscheinkarten aus dem Supermarkt, sonst kommt morgen der Gerichtsvollzieher!'],
      opts: [{ id: 'where', text: 'Oh je! Wo kaufe ich die Karten?', next: 'b' }, { id: 'letter', text: 'Ich zahle nichts am Telefon. Schicken Sie mir einen Brief.', next: 'c' }, { id: 'hang', text: 'Ich lege jetzt auf.', hangup: true }] },
    b: { lines: ['An jeder Supermarktkasse. Kaufen Sie drei Karten zu 100 € und lesen Sie mir die Codes vor.'], opts: [{ id: 'hang2', text: 'Nein. Ich lege jetzt auf.', hangup: true }] },
    c: { lines: ['Dafür ist es zu spät! Zahlen Sie jetzt, sonst wird es teuer!'], opts: [{ id: 'hang3', text: 'Ich lege jetzt auf.', hangup: true }] },
  },
};

const s6 = {
  id: 'm6-s6', module: 'm6', level: 2,
  title: 'Gutscheinkarten-Anruf',
  story: 'Das Telefon klingelt. Ein „Inkassobüro“ ist dran.',
  task: 'Reagiere richtig.',
  start: { app: 'phone', stack: [{ view: 'main' }, { view: 'call', key: 'num:inkasso', name: 'Inkasso Bauer & Partner', number: '+44 7700 900552', dir: 'in', state: 'ringing', talk: [] }] },
  world: world({ scripts: { 'num:inkasso': inkasso } }),
  goals: [
    { id: 'hangup', label: 'Aufgelegt', event: 'hangup', target: 'call:num:inkasso', hint: 'Echte Firmen verlangen keine Bezahlung mit Gutscheinkarten. Du darfst einfach auflegen.' },
  ],
  traps: [
    { id: 'where', event: 'choose', target: 'opt:where', msg: 'Das wäre passiert: Du hättest Gutscheinkarten gekauft und die Codes vorgelesen. Das Geld ist dann sofort weg – niemand holt es zurück.', tip: 'Wer Gutscheinkarten verlangt, ist ein Betrüger.' },
  ],
  hints: ['Wer Gutscheinkarten als Bezahlung verlangt, ist immer ein Betrüger.'],
  debrief: {
    good: ['Aufgelegt, nichts gekauft, nichts vorgelesen.'],
    signs: ['Druck und Drohung', 'Bezahlung mit Gutscheinkarten'],
    extra: 'Echte Rechnungen und Mahnungen kommen per Post. Im Zweifel bei der Verbraucherzentrale nachfragen.',
    merke: 'Wer Gutscheinkarten verlangt, ist ein Betrüger.',
  },
  uses: ['Station 5: Schockanruf – auflegen'],
};

registerVisuals({
  fakeshop: () => `<ol class="warn-signs">${['Preis viel zu niedrig', 'Am Ende nur Vorkasse möglich', 'Impressum fehlt oder ohne Adresse', 'Merkwürdige Adresse (z. B. .shop, .top)', 'Bewertungen nur auf der eigenen Seite, Countdown-Druck']
    .map((t, i) => `<li><span class="tri-num">${icon('warnFilled')}<b>${i + 1}</b></span><span>${t}</span></li>`).join('')}</ol>
    <p class="viz-cap">Prüfen: Fakeshop-Finder der Verbraucherzentrale (verbraucherzentrale.de/fakeshopfinder)</p>`,
  paysafe: () => `<table class="mini-table"><thead><tr><th>Zahlart</th><th>Sicherheit</th></tr></thead><tbody>
      <tr><td>Rechnung</td><td style="color:var(--green)">sehr sicher – erst Ware, dann Geld</td></tr>
      <tr><td>Lastschrift</td><td style="color:var(--green)">sicher – kann man zurückholen lassen</td></tr>
      <tr><td>Bezahldienst mit Käuferschutz, Kreditkarte</td><td style="color:var(--green)">meist sicher</td></tr>
      <tr><td>Vorkasse bei unbekanntem Shop</td><td style="color:var(--red)">riskant – Geld oft weg</td></tr>
      <tr><td>Gutscheinkarten auf Aufforderung</td><td style="color:var(--red)">immer Betrug</td></tr></tbody></table>`,
  approval: () => `<div class="msg-mock" style="max-width:20rem;margin:0 auto"><div class="from">Sparbank · Freigabe</div>
      <p style="margin:.3rem 0">Überweisung <b>245,50 €</b><br>an <b>Gartenbau Lindner</b></p>
      <p class="note" style="margin:0">Betrag? Empfänger? Art? Habe ich das gerade selbst gemacht?</p></div>`,
  darkpattern: () => `<label class="wcheck" style="max-width:22rem;margin:0 auto"><input type="checkbox" checked disabled> <span>Geräteschutz-Versicherung <b>(4,99 € pro Monat)</b></span></label>
    <label class="wcheck" style="max-width:22rem;margin:0 auto"><input type="checkbox" checked disabled> <span>Premium-Versand-Abo <b>(2,99 € pro Monat)</b></span></label>
    <p class="viz-cap">Schon angehakt – das kostet 95,76 € im Jahr extra. Abwählen ist erlaubt.</p>`,
  sell: () => `<div class="flow"><span class="box">„Habe schon bezahlt“</span><span class="arr">+</span><span class="box">Link zum „Geld empfangen“</span><span class="arr">→</span><span class="box" style="border-color:var(--red)">will deine Kartendaten</span></div>`,
});

export default {
  id: 'm6',
  duration: '20 Minuten',
  goals: [
    'Fake-Shops erkennen,',
    'sicher bezahlen und vorab gesetzte Häkchen entdecken,',
    'Überweisungen und Freigaben genau prüfen,',
    'privat sicher verkaufen.',
  ],
  steps: [
    { type: 'learn', h: 'Fake-Shops erkennen', visual: 'fakeshop',
      body: '<p>Fake-Shops sehen aus wie echte Shops. Aber: Die Preise sind viel zu niedrig, am Ende geht nur Vorkasse, das Impressum fehlt oder hat keine Adresse. Prüfen kannst du einen Shop mit dem <b>Fakeshop-Finder der Verbraucherzentrale</b>.</p>',
      merke: 'Zu billig, um wahr zu sein? Dann ist es nicht wahr.' },
    { type: 'scenario', sc: s1 },
    { type: 'learn', h: 'Sicher bezahlen', visual: 'paysafe',
      body: '<p>Am sichersten ist die <b>Rechnung</b>: erst die Ware, dann das Geld. Eine <b>Lastschrift</b> kann man bei der Bank zurückholen lassen. Vorkasse an unbekannte Shops lieber nicht. Und wer verlangt, dass du mit <b>Gutscheinkarten</b> bezahlst, ist <b>immer</b> ein Betrüger.</p>',
      merke: 'Wer Gutscheinkarten verlangt, ist ein Betrüger.' },
    { type: 'learn', h: 'Vorab gesetzte Häkchen', visual: 'darkpattern',
      body: '<p>Beim Bestellen sind oft schon Häkchen für Versicherungen, Abos oder Newsletter gesetzt. Lies vor dem Kaufen-Knopf die Zusammenfassung und wähl ab, was du nicht willst.</p>',
      merke: 'Vor dem Kaufen-Knopf: Häkchen und Endpreis prüfen.' },
    { type: 'scenario', sc: s2 },
    { type: 'learn', h: 'Banking sicher', visual: 'approval',
      body: '<p>Die Banking-App holst du nur aus dem App-Laden. <b>Freigaben genau lesen:</b> Betrag, Empfänger und die Art des Auftrags („Neues Gerät hinzufügen“?). Die Bank fragt nie per Telefon, SMS oder E-Mail nach PIN oder TAN. Schau dir deine Umsätze jede Woche an.</p>',
      merke: 'Freigabe nur, wenn du gerade genau das selbst tust.' },
    { type: 'scenario', sc: s3 },
    { type: 'scenario', sc: s3b },
    { type: 'scenario', sc: s4 },
    { type: 'learn', h: 'Privat verkaufen', visual: 'sell',
      body: '<p>Falsche Käufer schreiben: „Ich hab schon bezahlt, klick hier, um das Geld zu empfangen.“ Auf der Seite sollst du dann deine Kartendaten eingeben. Zum Geld-Empfangen braucht aber niemand deine Kartendaten. Bleib im Chat der Plattform.</p>',
      merke: 'Geld empfangen braucht keine Kartendaten.' },
    { type: 'scenario', sc: s5 },
    { type: 'scenario', sc: s6 },
    { type: 'transfer', items: [
      'Trag die Telefonnummer deiner Bank (Rückseite der Bankkarte) in deine Notfallkarte ein (Notfall-Knopf auf der Startseite).',
      'Schau dir in deiner echten Banking-App die Umsätze der letzten Woche an.',
    ] },
    { type: 'q', id: 'm6q1', q: 'Ein Fernseher kostet überall 900 €, in einem Shop nur 199 € – dort geht aber nur Vorkasse. Was ist das wahrscheinlich?',
      opts: ['Ein echtes Schnäppchen', 'Ein Fake-Shop', 'Ein Druckfehler'], a: 1, why: 'Viel zu billig plus nur Vorkasse: zwei starke Zeichen für einen Fake-Shop.' },
    { type: 'q', id: 'm6q2', q: 'Deine Banking-App fragt: „Neues Gerät registrieren – Freigeben?“ Du hast aber nichts eingerichtet. Was tust du?',
      opts: ['Freigeben', 'Ablehnen und die Bank anrufen', 'Ignorieren und später freigeben'], a: 1, why: 'Freigeben nur, was du selbst gerade tust. Sonst bekommt ein fremdes Gerät Zugriff auf dein Konto.' },
    { type: 'q', id: 'm6q3', q: 'Jemand will, dass du eine Rechnung mit Gutscheinkarten bezahlst. Was ist das?',
      opts: ['Eine moderne Zahlart', 'Betrug', 'Nur bei kleinen Beträgen üblich'], a: 1, why: 'Wer Gutscheinkarten als Bezahlung verlangt, ist immer ein Betrüger.' },
    { type: 'q', id: 'm6q4', q: 'Welche Zahlart ist bei einem unbekannten Shop am unsichersten?',
      opts: ['Rechnung', 'Lastschrift', 'Vorkasse'], a: 2, why: 'Bei Vorkasse ist das Geld weg, bevor du etwas bekommst. Bei Rechnung zahlst du erst, wenn die Ware da ist.' },
  ],
};
