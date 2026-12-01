// Gemeinsame, erfundene Übungswelt. Alle Firmen, Nummern, Adressen und Personen (außer „Urs“) sind erfunden.
// Fiktive Telefonnummern: 0123 4567 1xx. Unbekannte Nummern: +44 7700 900xxx (in Großbritannien für Filme reserviert).

export const CONTACTS = [
  { id: 'urs', name: 'Urs', tel: '0123 4567 101' },
  { id: 'lisa', name: 'Lisa', tel: '0123 4567 102' },
  { id: 'petra', name: 'Petra (Chor)', tel: '0123 4567 103' },
  { id: 'gerd', name: 'Gerd', tel: '0123 4567 104' },
  { id: 'praxis', name: 'Praxis Dr. Weber', tel: '0123 4567 200' },
  { id: 'bank', name: 'Sparbank (Nummer von der Karte)', tel: '0123 4567 900', color: '#23507a' },
];

export const SETTINGS_APPS = [
  { id: 'chat', name: 'Chat', size: '210 MB', notif: true, perms: { Kamera: true, Kontakte: true, Mikrofon: true, Standort: false } },
  { id: 'juwelen', name: 'Juwelen-Mania', size: '96 MB', notif: true, perms: { Mikrofon: true, Standort: false } },
  { id: 'mail', name: 'E-Mail', size: '80 MB', notif: true, perms: { Kontakte: true } },
  { id: 'browser', name: 'Browser', size: '150 MB', notif: true, perms: { Standort: false } },
  { id: 'gallery', name: 'Galerie', size: '40 MB', notif: true, perms: { Fotos: true } },
  { id: 'notes', name: 'Notizen', size: '12 MB', notif: true, perms: {} },
  { id: 'phone', name: 'Telefon', size: '30 MB', notif: true, perms: { Kontakte: true, Mikrofon: true } },
  { id: 'sms', name: 'Nachrichten', size: '35 MB', notif: true, perms: { Kontakte: true } },
  { id: 'weather', name: 'Wetter', size: '25 MB', notif: true, perms: { Standort: true } },
];

export function baseChats() {
  return [
    {
      id: 'urs', contact: 'urs', name: 'Urs', msgs: [
        { id: 'u1', text: 'Kommst du Sonntag zum Essen?', time: '09:14' },
        { id: 'u2', me: true, text: 'Ja, gern! Ich bring Nachtisch mit.', time: '09:20', ticks: 3 },
      ],
    },
    {
      id: 'lisa', contact: 'lisa', name: 'Lisa', msgs: [
        { id: 'l0', text: 'Danke für das Rezept!', time: 'Gestern' },
      ],
    },
    {
      id: 'wander', name: 'Wanderfreunde', group: true, members: ['Gerd', 'Lisa', 'Petra (Chor)', 'Du'], msgs: [
        { id: 'wf0', who: 'Gerd', text: 'Schöne Fotos vom letzten Mal! 🌄', time: 'Montag' },
      ],
    },
    {
      id: 'petra', contact: 'petra', name: 'Petra (Chor)', msgs: [
        { id: 'p0', text: 'Probe ist diese Woche am Donnerstag.', time: 'Montag' },
      ],
    },
  ];
}

export function baseGallery() {
  return [
    { id: 'p1', title: 'Sonnenuntergang', scene: 'sunset' },
    { id: 'p2', title: 'Hund im Garten', scene: 'dog' },
    { id: 'p3', title: 'Geburtstagskuchen', scene: 'cake' },
    { id: 'p4', title: 'Blumenbeet', scene: 'flowers' },
  ];
}

export function baseSms() {
  return [
    { id: 'urs', name: 'Urs', contact: 'urs', msgs: [{ text: 'Bin gut angekommen!', time: 'Gestern' }] },
    { id: 'praxis', name: 'Praxis Dr. Weber', contact: 'praxis', msgs: [{ text: 'Erinnerung: Ihr Termin am Dienstag um 10:00 Uhr. Bitte Versichertenkarte mitbringen.', time: 'Montag' }] },
  ];
}

export function world(extra = {}) {
  return {
    contacts: CONTACTS,
    chats: baseChats(),
    sms: baseSms(),
    gallery: baseGallery(),
    apps: SETTINGS_APPS,
    notes: [{ id: 'n0', title: 'Geburtstage', items: [{ id: 'i0', text: 'Gerd: 12. März' }, { id: 'i1', text: 'Lisa: 3. Juni' }] }],
    mails: [],
    flags: {},
    ...extra,
  };
}

export const ursScript = {
  start: 'a',
  nodes: {
    a: {
      lines: ['Hallo?', 'Was? Nein, ich hab dir nichts geschrieben! Mein Handy ist ganz normal. Gut, dass du anrufst!'],
      opts: [{ id: 'urs-bye', text: 'Dann blockiere ich die fremde Nummer. Bis bald!', hangup: true }],
    },
  },
};
