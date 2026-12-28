// Fixture for the preview check tooling. Not real site content.
// Structure follows the shared contract in .claude/docs/plans/2026-12-23-design-previews.md.
// The article paragraphs are filler, repeated to reach the 600–900 word range.
(function () {
  function repeat(sentence, times) {
    return Array(times).fill(sentence).join(' ');
  }

  var EN_FILLER = 'This fixture paragraph exists so the check tooling can count words in a realistic range.';
  var DE_FILLER = 'Dieser Absatz ist ein Platzhalter, damit das Prüfwerkzeug Wörter in einem realistischen Umfang zählen kann.';

  window.SITE_CONTENT = {
    en: {
      sampleNotice: 'Sample content',
      nav: { home: 'Home', projects: 'Projects', blog: 'Blog', about: 'About', contact: 'Contact' },
      hero: {
        name: 'Thorben Dreier',
        role: 'Software engineer for digital assets (sample)',
        intro: 'Fixture intro text about Bitcoin, AI and software engineering in banking.',
        ctas: [
          { label: 'Projects', href: 'projects.html' },
          { label: 'CV', href: '#cv' },
          { label: 'Contact', href: '#contact' }
        ]
      },
      projects: [
        { id: 'p1', title: 'Custody ledger', summary: 'A sample project about digital asset custody.', tags: ['Bitcoin', 'Banking'], status: 'Prototype', links: [{ label: 'Details', href: '#p1' }] },
        { id: 'p2', title: 'Document assistant', summary: 'A sample project about applied AI.', tags: ['AI', 'Python'], status: 'Active', links: [{ label: 'Details', href: '#p2' }] },
        { id: 'p3', title: 'Release toolkit', summary: 'A sample project about software delivery.', tags: ['Engineering', 'CI'], status: 'Done', links: [{ label: 'Details', href: '#p3' }] }
      ],
      posts: [
        { id: 'a1', title: 'Reading a block header', date: '2026-11-02', readingMinutes: 5, tags: ['Bitcoin'], excerpt: 'Sample teaser one.' },
        { id: 'a2', title: 'Small models, careful prompts', date: '2026-10-14', readingMinutes: 7, tags: ['AI'], excerpt: 'Sample teaser two.' },
        { id: 'a3', title: 'From branch to bank', date: '2026-09-21', readingMinutes: 4, tags: ['Career'], excerpt: 'Sample teaser three.' },
        { id: 'a4', title: 'Testing what matters', date: '2026-08-30', readingMinutes: 6, tags: ['Engineering'], excerpt: 'Sample teaser four.' },
        { id: 'a5', title: 'Weekend bouldering', date: '2026-08-02', readingMinutes: 3, tags: ['Hobby'], excerpt: 'Sample teaser five.' }
      ],
      article: {
        title: 'Reading a block header',
        date: '2026-11-02',
        readingMinutes: 5,
        tags: ['Bitcoin', 'Engineering'],
        blocks: [
          { type: 'p', text: repeat(EN_FILLER, 12) },
          { type: 'h2', text: 'What is inside' },
          { type: 'p', text: repeat(EN_FILLER, 12) },
          { type: 'ul', items: ['Version', 'Previous hash', 'Merkle root', 'Timestamp'] },
          { type: 'quote', text: 'Verify, then trust a little.' },
          { type: 'h2', text: 'Parsing it' },
          { type: 'code', lang: 'js', code: 'const version = header.readUInt32LE(0);' },
          { type: 'p', text: repeat(EN_FILLER, 12) },
          { type: 'image', alt: 'Diagram placeholder of a block header', caption: 'Placeholder diagram' },
          { type: 'p', text: repeat(EN_FILLER, 10) }
        ]
      },
      about: { title: 'About', text: 'Fixture about text.' },
      now: { title: 'Now', items: ['Reading about payment channels', 'Learning a new climbing route'] },
      footer: { imprint: 'Imprint', privacy: 'Privacy', rss: 'RSS', copyright: '© 2026 Thorben Dreier' }
    },
    de: {
      sampleNotice: 'Beispielinhalt',
      nav: { home: 'Start', projects: 'Projekte', blog: 'Blog', about: 'Über mich', contact: 'Kontakt' },
      hero: {
        name: 'Thorben Dreier',
        role: 'Softwareentwickler für digitale Vermögenswerte (Beispiel)',
        intro: 'Fixture-Einleitung über Bitcoin, KI und Softwareentwicklung im Bankenumfeld.',
        ctas: [
          { label: 'Projekte', href: 'projects.html' },
          { label: 'Lebenslauf', href: '#cv' },
          { label: 'Kontakt', href: '#contact' }
        ]
      },
      projects: [
        { id: 'p1', title: 'Verwahrungsbuch', summary: 'Ein Beispielprojekt zur Verwahrung digitaler Vermögenswerte.', tags: ['Bitcoin', 'Banken'], status: 'Prototyp', links: [{ label: 'Details', href: '#p1' }] },
        { id: 'p2', title: 'Dokumentenassistent', summary: 'Ein Beispielprojekt zu angewandter KI.', tags: ['KI', 'Python'], status: 'Aktiv', links: [{ label: 'Details', href: '#p2' }] },
        { id: 'p3', title: 'Release-Werkzeugkasten', summary: 'Ein Beispielprojekt zur Softwareauslieferung.', tags: ['Engineering', 'CI'], status: 'Fertig', links: [{ label: 'Details', href: '#p3' }] }
      ],
      posts: [
        { id: 'a1', title: 'Einen Blockheader lesen', date: '2026-11-02', readingMinutes: 5, tags: ['Bitcoin'], excerpt: 'Beispiel-Teaser eins.' },
        { id: 'a2', title: 'Kleine Modelle, sorgfältige Prompts', date: '2026-10-14', readingMinutes: 7, tags: ['KI'], excerpt: 'Beispiel-Teaser zwei.' },
        { id: 'a3', title: 'Von der Filiale zur Bank', date: '2026-09-21', readingMinutes: 4, tags: ['Werdegang'], excerpt: 'Beispiel-Teaser drei.' },
        { id: 'a4', title: 'Testen, was zählt', date: '2026-08-30', readingMinutes: 6, tags: ['Engineering'], excerpt: 'Beispiel-Teaser vier.' },
        { id: 'a5', title: 'Bouldern am Wochenende', date: '2026-08-02', readingMinutes: 3, tags: ['Hobby'], excerpt: 'Beispiel-Teaser fünf.' }
      ],
      article: {
        title: 'Einen Blockheader lesen',
        date: '2026-11-02',
        readingMinutes: 5,
        tags: ['Bitcoin', 'Engineering'],
        blocks: [
          { type: 'p', text: repeat(DE_FILLER, 11) },
          { type: 'h2', text: 'Was drinsteckt' },
          { type: 'p', text: repeat(DE_FILLER, 11) },
          { type: 'ul', items: ['Version', 'Vorheriger Hash', 'Merkle-Wurzel', 'Zeitstempel'] },
          { type: 'quote', text: 'Erst prüfen, dann ein wenig vertrauen.' },
          { type: 'h2', text: 'Auslesen' },
          { type: 'code', lang: 'js', code: 'const version = header.readUInt32LE(0);' },
          { type: 'p', text: repeat(DE_FILLER, 11) },
          { type: 'image', alt: 'Platzhalter-Diagramm eines Blockheaders', caption: 'Platzhalter-Diagramm' },
          { type: 'p', text: repeat(DE_FILLER, 9) }
        ]
      },
      about: { title: 'Über mich', text: 'Fixture-Text über mich.' },
      now: { title: 'Gerade beschäftigt mich', items: ['Lesen über Payment Channels', 'Eine neue Kletterroute lernen'] },
      footer: { imprint: 'Impressum', privacy: 'Datenschutz', rss: 'RSS', copyright: '© 2026 Thorben Dreier' }
    }
  };
})();
