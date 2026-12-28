/*
 * 01 · Ledger — renders the shared sample content into an account-book layout.
 * State: ?lang= / ?theme= override localStorage (preview-lang, preview-theme);
 * defaults are "en" and the system colour scheme.
 */
(function () {
  'use strict';

  var C = window.SITE_CONTENT;
  var root = document.documentElement;
  var page = document.body.getAttribute('data-page');
  var params = new URLSearchParams(location.search);

  /* Interface words of this preview (the sample content itself comes from content.js). */
  var UI = {
    en: {
      skip: 'Skip to content',
      system: 'Design system',
      overview: 'All directions',
      langButton: 'Deutsch',
      langLabel: 'Switch to German',
      themeDark: 'Dark',
      themeLight: 'Light',
      themeLabelDark: 'Switch to dark mode',
      themeLabelLight: 'Switch to light mode',
      main: 'Main',
      date: 'Date',
      entry: 'Entry',
      topics: 'Topics',
      minutes: 'Min.',
      status: 'Status',
      links: 'Links',
      project: 'Project',
      balance: 'Balance',
      balanceRows: ['Articles', 'Projects', 'Topics'],
      balanceTotal: 'Entries carried forward',
      memoranda: 'Memoranda',
      contactText: 'Questions about custody, AI in compliance or a project you have in mind? Write to me.',
      email: 'Write an email',
      emailNote: 'Placeholder address, not in use',
      cvTitle: 'CV',
      cvText: 'A one-page CV will be available here as a PDF. This preview has no real CV data.',
      contents: 'Contents',
      published: 'Entered',
      readTime: 'Reading time',
      readMin: function (n) { return n + ' min'; },
      older: 'Older entry',
      newer: 'Newer entry',
      newerNone: 'No newer entry, back to the ledger',
      figure: 'Figure, placeholder',
      allPosts: 'All writing',
      account: 'Account',
      opened: 'Opened',
      sampleYear: 'Sample year',
      systemTitle: 'The ledger’s standards',
      systemIntro: 'Tokens, type, spacing and components of this direction. Every value below is used on the other pages.',
      tokens: 'Colour tokens',
      light: 'Light: ledger paper',
      dark: 'Dark: night ledger',
      type: 'Type scale',
      spacing: 'Spacing',
      components: 'Components',
      buttons: 'Buttons',
      primary: 'Primary action',
      secondary: 'Secondary action',
      quiet: 'Quiet action',
      linksTitle: 'Links',
      linkSample: 'A link in running text',
      linkSentence: ['Body copy with ', ' inside it.'],
      tags: 'Tags',
      card: 'Account card',
      quote: 'Quote',
      code: 'Code',
      field: 'Form field',
      fieldLabel: 'Your email address',
      fieldHelp: 'Used only to answer you. Placeholder field, nothing is sent.',
      fieldPlaceholder: 'name@example.com',
      send: 'Send',
      signature: 'Signature: the balanced double rule',
      signatureText: 'A short double rule in red ink closes each section, like the line under a balanced total.',
      roles: { bg: 'Paper', surface: 'Surface', ink: 'Ink', muted: 'Muted ink', rule: 'Ledger rule (fill only)', red: 'Red ink' },
      typeRoles: ['Display, Libre Caslon Display 400', 'Heading, Libre Caslon Display 400', 'Subheading, Source Serif 4 600', 'Body, Source Serif 4 400', 'Small and figures, Source Serif 4 tabular', 'Code, IBM Plex Mono 400'],
      typeSample: 'Keys, policies and patience 1,234.50'
    },
    de: {
      skip: 'Zum Inhalt springen',
      system: 'Designsystem',
      overview: 'Alle Richtungen',
      langButton: 'English',
      langLabel: 'Auf Englisch umschalten',
      themeDark: 'Dunkel',
      themeLight: 'Hell',
      themeLabelDark: 'Dunkelmodus einschalten',
      themeLabelLight: 'Hellmodus einschalten',
      main: 'Hauptnavigation',
      date: 'Datum',
      entry: 'Eintrag',
      topics: 'Themen',
      minutes: 'Min.',
      status: 'Stand',
      links: 'Links',
      project: 'Projekt',
      balance: 'Saldo',
      balanceRows: ['Artikel', 'Projekte', 'Themen'],
      balanceTotal: 'Einträge, vorgetragen',
      memoranda: 'Notizen',
      contactText: 'Fragen zur Verwahrung, zu KI in der Compliance oder zu einem Projekt, das du planst? Schreib mir.',
      email: 'E-Mail schreiben',
      emailNote: 'Platzhalter-Adresse, nicht in Gebrauch',
      cvTitle: 'Lebenslauf',
      cvText: 'Hier steht später ein einseitiger Lebenslauf als PDF. Diese Vorschau enthält keine echten Lebenslaufdaten.',
      contents: 'Inhalt',
      published: 'Eingetragen',
      readTime: 'Lesezeit',
      readMin: function (n) { return n + ' Min.'; },
      older: 'Älterer Eintrag',
      newer: 'Neuerer Eintrag',
      newerNone: 'Kein neuerer Eintrag, zurück zum Kontobuch',
      figure: 'Abbildung, Platzhalter',
      allPosts: 'Alle Artikel',
      account: 'Konto',
      opened: 'Eröffnet',
      sampleYear: 'Beispieljahr',
      systemTitle: 'Die Regeln des Kontobuchs',
      systemIntro: 'Farben, Schrift, Abstände und Bausteine dieser Richtung. Jeder Wert hier wird auf den anderen Seiten verwendet.',
      tokens: 'Farbwerte',
      light: 'Hell: Kontobuchpapier',
      dark: 'Dunkel: Kontobuch bei Nacht',
      type: 'Schriftgrade',
      spacing: 'Abstände',
      components: 'Bausteine',
      buttons: 'Schaltflächen',
      primary: 'Hauptaktion',
      secondary: 'Nebenaktion',
      quiet: 'Leise Aktion',
      linksTitle: 'Links',
      linkSample: 'ein Link im Fließtext',
      linkSentence: ['Fließtext mit ', ' darin.'],
      tags: 'Schlagwörter',
      card: 'Kontokarte',
      quote: 'Zitat',
      code: 'Code',
      field: 'Formularfeld',
      fieldLabel: 'Deine E-Mail-Adresse',
      fieldHelp: 'Nur für die Antwort. Platzhalterfeld, es wird nichts gesendet.',
      fieldPlaceholder: 'name@example.com',
      send: 'Senden',
      signature: 'Kennzeichen: der doppelte Saldostrich',
      signatureText: 'Ein kurzer Doppelstrich in roter Tinte schließt jeden Abschnitt ab, wie die Linie unter einer ausgeglichenen Summe.',
      roles: { bg: 'Papier', surface: 'Fläche', ink: 'Tinte', muted: 'Gedämpfte Tinte', rule: 'Kontolinie (nur Fläche)', red: 'Rote Tinte' },
      typeRoles: ['Display, Libre Caslon Display 400', 'Überschrift, Libre Caslon Display 400', 'Zwischentitel, Source Serif 4 600', 'Fließtext, Source Serif 4 400', 'Klein und Zahlen, Source Serif 4 tabellarisch', 'Code, IBM Plex Mono 400'],
      typeSample: 'Schlüssel, Regeln und Geduld 1.234,50'
    }
  };

  var PALETTE = {
    light: { bg: '#F6F8F5', surface: '#FFFFFF', ink: '#1C2622', muted: '#4E5C55', rule: '#C5D6CB', red: '#A1262B' },
    dark: { bg: '#141B18', surface: '#1C2521', ink: '#E4ECE7', muted: '#A3B2AA', rule: '#33443C', red: '#F08A84' }
  };

  /* ---------- state ---------- */

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable, e.g. sandboxed */ }
  }
  function pick(name, allowed, fallback) {
    var q = params.get(name);
    if (allowed.indexOf(q) >= 0) return q;
    var s = stored('preview-' + name);
    return allowed.indexOf(s) >= 0 ? s : fallback;
  }
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var lang = pick('lang', ['en', 'de'], 'en');
  var theme = pick('theme', ['light', 'dark'], prefersDark ? 'dark' : 'light');

  /* ---------- helpers ---------- */

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue;
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'cls') node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }
  function locale() { return lang === 'de' ? 'de-DE' : 'en-GB'; }
  function fmtDate(iso, style) {
    var d = new Date(iso + 'T12:00:00');
    var opts = style === 'long' ? { day: 'numeric', month: 'long', year: 'numeric' }
      : style === 'day' ? { day: 'numeric', month: 'short' }
      : { day: 'numeric', month: 'short', year: 'numeric' };
    return new Intl.DateTimeFormat(locale(), opts).format(d);
  }
  function year(iso) { return iso.slice(0, 4); }
  function slug(text, i) {
    return 's' + (i + 1) + '-' + text.toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function tagList(tags) {
    return el('ul', { cls: 'tags' }, tags.map(function (t) { return el('li', { cls: 'tag', text: t }); }));
  }
  function section(id, title, children, opts) {
    opts = opts || {};
    var h = el('h2', { cls: 'section-title', id: id + '-title', text: title });
    return el('section', { cls: 'section balanced' + (opts.cls ? ' ' + opts.cls : ''), id: id, 'aria-labelledby': id + '-title' },
      [el('div', { cls: 'section-head' }, [h, opts.aside || null])].concat(children));
  }
  function uniqueTopics(t) {
    var seen = {};
    t.posts.forEach(function (p) { p.tags.forEach(function (x) { seen[x] = 1; }); });
    t.projects.forEach(function (p) { p.tags.forEach(function (x) { seen[x] = 1; }); });
    return Object.keys(seen).length;
  }

  /* ---------- shared chrome ---------- */

  function renderChrome(t, u) {
    var nav = document.getElementById('nav');
    nav.setAttribute('aria-label', u.main);
    nav.textContent = '';
    var links = [
      ['index.html', t.nav.home, 'home'],
      ['article.html', t.nav.blog, 'article'],
      ['projects.html', t.nav.projects, 'projects'],
      ['system.html', u.system, 'system'],
      ['../index.html', u.overview, 'overview']
    ];
    nav.appendChild(el('ul', null, links.map(function (l) {
      return el('li', null, [el('a', { href: l[0], text: l[1], 'aria-current': l[2] === page ? 'page' : null })]);
    })));

    var lt = document.getElementById('lang-toggle');
    lt.textContent = u.langButton;
    lt.setAttribute('lang', lang === 'en' ? 'de' : 'en');
    lt.setAttribute('title', u.langLabel);
    var tt = document.getElementById('theme-toggle');
    tt.textContent = theme === 'dark' ? u.themeLight : u.themeDark;
    tt.setAttribute('aria-label', theme === 'dark' ? u.themeLabelLight : u.themeLabelDark);

    document.querySelector('[data-notice]').textContent = t.sampleNotice;
    document.querySelector('[data-ui="skip"]').textContent = u.skip;

    var f = document.getElementById('footer');
    f.textContent = '';
    f.appendChild(el('div', { cls: 'footer-inner' }, [
      el('p', { cls: 'footer-copy', text: t.footer.copyright }),
      el('ul', { cls: 'footer-links' }, [
        el('li', null, [el('a', { href: '#', text: t.footer.imprint })]),
        el('li', null, [el('a', { href: '#', text: t.footer.privacy })]),
        el('li', null, [el('a', { href: '#', text: t.footer.rss })]),
        el('li', null, [el('a', { href: 'system.html', text: u.system })]),
        el('li', null, [el('a', { href: '../index.html', text: u.overview })])
      ])
    ]));
  }

  /* ---------- tables ---------- */

  function postsTable(t, u, posts) {
    var body = el('tbody');
    var lastYear = null;
    posts.forEach(function (p, i) {
      var y = year(p.date);
      if (y !== lastYear) {
        body.appendChild(el('tr', { cls: 'year-row' }, [el('th', { scope: 'rowgroup', colspan: '4', text: y })]));
        lastYear = y;
      }
      var href = i === 0 ? 'article.html' : '#';
      body.appendChild(el('tr', null, [
        el('td', { cls: 'c-date' }, [el('time', { datetime: p.date, text: fmtDate(p.date, 'day') })]),
        el('td', { cls: 'c-entry' }, [
          el('a', { cls: 'entry-title', href: href, text: p.title }),
          el('p', { cls: 'entry-text', text: p.excerpt })
        ]),
        el('td', { cls: 'c-topics' }, [tagList(p.tags)]),
        el('td', { cls: 'c-fig', text: String(p.readingMinutes) })
      ]));
    });
    var total = posts.reduce(function (s, p) { return s + p.readingMinutes; }, 0);
    var foot = el('tfoot', null, [el('tr', null, [
      el('td', { cls: 'c-date' }),
      el('td', { cls: 'c-entry total-label', text: u.readTime }),
      el('td', { cls: 'c-topics' }),
      el('td', { cls: 'c-fig total-fig' }, [el('span', { cls: 'double', text: String(total) })])
    ])]);
    return el('table', { cls: 'ledger' }, [
      el('thead', null, [el('tr', null, [
        el('th', { scope: 'col', cls: 'c-date', text: u.date }),
        el('th', { scope: 'col', cls: 'c-entry', text: u.entry }),
        el('th', { scope: 'col', cls: 'c-topics', text: u.topics }),
        el('th', { scope: 'col', cls: 'c-fig', text: u.minutes })
      ])]),
      body, foot
    ]);
  }

  function projectsTable(t, u) {
    return el('table', { cls: 'ledger projects-table' }, [
      el('thead', null, [el('tr', null, [
        el('th', { scope: 'col', cls: 'c-date', text: u.account }),
        el('th', { scope: 'col', cls: 'c-entry', text: u.project }),
        el('th', { scope: 'col', cls: 'c-topics', text: u.topics }),
        el('th', { scope: 'col', cls: 'c-status', text: u.status })
      ])]),
      el('tbody', null, t.projects.map(function (p, i) {
        return el('tr', null, [
          el('td', { cls: 'c-date c-fig-left', text: String(i + 1) + '01' }),
          el('td', { cls: 'c-entry' }, [
            el('a', { cls: 'entry-title', href: 'projects.html#' + p.id, text: p.title }),
            el('p', { cls: 'entry-text', text: p.summary })
          ]),
          el('td', { cls: 'c-topics' }, [tagList(p.tags)]),
          el('td', { cls: 'c-status' }, [el('span', { cls: 'red-ink', text: p.status })])
        ]);
      }))
    ]);
  }

  /* ---------- pages ---------- */

  function renderHome(t, u, main) {
    var ctas = t.hero.ctas;
    var hero = el('section', { cls: 'hero', 'aria-labelledby': 'hero-title' }, [
      el('div', { cls: 'hero-entry' }, [
        el('h1', { id: 'hero-title', cls: 'display', text: t.hero.name }),
        el('p', { cls: 'role', text: t.hero.role }),
        el('p', { cls: 'intro', text: t.hero.intro }),
        el('div', { cls: 'actions' }, [
          el('a', { cls: 'btn btn-primary', href: ctas[0].href, text: ctas[0].label }),
          el('a', { cls: 'btn btn-secondary', href: ctas[1].href, text: ctas[1].label }),
          el('a', { cls: 'btn btn-quiet', href: ctas[2].href, text: ctas[2].label })
        ])
      ]),
      balanceBlock(t, u)
    ]);

    var posts = section('writing', t.nav.blog, [postsTable(t, u, t.posts)]);
    var projects = section('projects', t.nav.projects, [projectsTable(t, u)]);

    var about = section('about', t.about.title, [
      el('div', { cls: 'split' }, [
        el('p', { cls: 'about-text', text: t.about.text }),
        el('aside', { cls: 'memoranda', 'aria-labelledby': 'now-title' }, [
          el('h3', { id: 'now-title', cls: 'memo-title', text: t.now.title }),
          el('ul', null, t.now.items.map(function (x) { return el('li', { text: x }); }))
        ])
      ])
    ]);

    var contact = section('contact', t.nav.contact, [
      el('div', { cls: 'split' }, [
        el('div', null, [
          el('p', { cls: 'contact-text', text: u.contactText }),
          el('div', { cls: 'actions' }, [
            el('a', { cls: 'btn btn-primary', href: 'mailto:name@example.com', text: u.email })
          ]),
          el('p', { cls: 'small muted', text: 'name@example.com, ' + u.emailNote })
        ]),
        el('div', { id: 'cv', cls: 'cv-note' }, [
          el('h3', { cls: 'memo-title', text: u.cvTitle }),
          el('p', { cls: 'small', text: u.cvText })
        ])
      ])
    ]);

    [hero, posts, projects, about, contact].forEach(function (n) { main.appendChild(n); });
  }

  function balanceBlock(t, u) {
    var figures = [t.posts.length, t.projects.length, uniqueTopics(t)];
    var rows = figures.map(function (n, i) {
      return el('tr', null, [el('th', { scope: 'row', text: u.balanceRows[i] }), el('td', { text: String(n) })]);
    });
    return el('aside', { cls: 'balance', 'aria-labelledby': 'balance-title' }, [
      el('h2', { id: 'balance-title', cls: 'balance-title', text: u.balance }),
      el('table', null, [
        el('tbody', null, rows),
        el('tfoot', null, [el('tr', null, [
          el('th', { scope: 'row', text: u.balanceTotal }),
          el('td', null, [el('span', { cls: 'double', text: String(figures[0] + figures[1]) })])
        ])])
      ])
    ]);
  }

  function renderArticle(t, u, main) {
    var a = t.article;
    var h2i = 0;
    var toc = [];
    var body = el('div', { cls: 'prose' });
    a.blocks.forEach(function (b) {
      if (b.type === 'h2') {
        var id = slug(b.text, h2i++);
        toc.push([id, b.text]);
        body.appendChild(el('h2', { id: id, text: b.text }));
      } else if (b.type === 'p') {
        body.appendChild(el('p', { text: b.text }));
      } else if (b.type === 'ul') {
        body.appendChild(el('ul', null, b.items.map(function (x) { return el('li', { text: x }); })));
      } else if (b.type === 'quote') {
        body.appendChild(el('blockquote', null, [el('p', { text: b.text })]));
      } else if (b.type === 'code') {
        body.appendChild(el('figure', { cls: 'code' }, [
          el('figcaption', { cls: 'code-lang', text: b.lang }),
          el('pre', { tabindex: '0' }, [el('code', { text: b.code })])
        ]));
      } else if (b.type === 'image') {
        body.appendChild(el('figure', { cls: 'figure' }, [
          el('div', { cls: 'placeholder', role: 'img', 'aria-label': b.alt }, [
            el('span', { cls: 'placeholder-label', 'aria-hidden': 'true', text: u.figure })
          ]),
          el('figcaption', { text: b.caption })
        ]));
      }
    });

    var meta = el('dl', { cls: 'meta' }, [
      el('dt', { text: u.published }), el('dd', null, [el('time', { datetime: a.date, text: fmtDate(a.date, 'long') })]),
      el('dt', { text: u.readTime }), el('dd', { text: u.readMin(a.readingMinutes) }),
      el('dt', { text: u.topics }), el('dd', null, [tagList(a.tags)])
    ]);
    var tocNav = el('nav', { cls: 'toc', 'aria-labelledby': 'toc-title' }, [
      el('h2', { id: 'toc-title', cls: 'memo-title', text: u.contents }),
      el('ol', null, toc.map(function (x) { return el('li', null, [el('a', { href: '#' + x[0], text: x[1] })]); }))
    ]);

    var older = t.posts[1];
    var pager = el('nav', { cls: 'pager', 'aria-label': u.older + ' / ' + u.newer }, [
      el('a', { href: 'index.html#writing', cls: 'pager-link' }, [
        el('span', { cls: 'pager-dir', text: u.newer }),
        el('span', { cls: 'pager-title', text: u.newerNone })
      ]),
      el('a', { href: '#', cls: 'pager-link pager-older' }, [
        el('span', { cls: 'pager-dir', text: u.older }),
        el('span', { cls: 'pager-title', text: older.title })
      ])
    ]);

    var article = el('article', { cls: 'article balanced', 'aria-labelledby': 'article-title' }, [
      el('header', { cls: 'article-head' }, [
        el('h1', { id: 'article-title', cls: 'article-title', text: a.title })
      ]),
      el('div', { cls: 'article-grid' }, [
        el('div', { cls: 'article-side' }, [meta, tocNav]),
        body
      ])
    ]);
    main.appendChild(article);
    main.appendChild(pager);
  }

  function renderProjects(t, u, main) {
    main.appendChild(el('header', { cls: 'page-head' }, [
      el('h1', { cls: 'page-title', text: t.nav.projects })
    ]));
    t.projects.forEach(function (p, i) {
      var acct = String(i + 1) + '01';
      main.appendChild(el('article', { cls: 'account balanced', id: p.id, 'aria-labelledby': p.id + '-title' }, [
        el('div', { cls: 'account-no' }, [
          el('span', { cls: 'small muted', text: u.account }),
          el('span', { cls: 'account-fig', text: acct })
        ]),
        el('div', { cls: 'account-body' }, [
          el('h2', { id: p.id + '-title', cls: 'account-title', text: p.title }),
          el('p', { cls: 'account-summary', text: p.summary }),
          el('dl', { cls: 'account-fields' }, [
            el('dt', { text: u.status }), el('dd', null, [el('span', { cls: 'red-ink', text: p.status })]),
            el('dt', { text: u.topics }), el('dd', null, [tagList(p.tags)]),
            el('dt', { text: u.links }), el('dd', null, [el('ul', { cls: 'inline-links' }, p.links.map(function (l) {
              return el('li', null, [el('a', { href: l.href, text: l.label })]);
            }))])
          ])
        ])
      ]));
    });
  }

  function swatchPanel(name, title, u) {
    var pal = PALETTE[name];
    return el('div', { cls: 'scheme scheme-' + name }, [
      el('h3', { cls: 'scheme-title', text: title }),
      el('ul', { cls: 'swatches' }, Object.keys(pal).map(function (k) {
        return el('li', { cls: 'swatch' }, [
          el('span', { cls: 'chip', style: 'background:' + pal[k], 'aria-hidden': 'true' }),
          el('span', { cls: 'swatch-name', text: u.roles[k] }),
          el('code', { cls: 'swatch-hex', text: '--' + k + ' ' + pal[k] })
        ]);
      }))
    ]);
  }

  function renderSystem(t, u, main) {
    main.appendChild(el('header', { cls: 'page-head' }, [
      el('h1', { cls: 'page-title', text: u.systemTitle }),
      el('p', { cls: 'intro', text: u.systemIntro })
    ]));

    main.appendChild(section('tokens', u.tokens, [
      el('div', { cls: 'schemes' }, [swatchPanel('light', u.light, u), swatchPanel('dark', u.dark, u)])
    ]));

    var sizes = ['t-display', 't-h1', 't-h3', 't-body', 't-small', 't-code'];
    var px = ['72 / 4.5rem', '40 / 2.5rem', '21 / 1.3125rem', '18 / 1.125rem', '15 / 0.9375rem', '15 / 0.9375rem'];
    main.appendChild(section('type', u.type, [
      el('ul', { cls: 'type-scale' }, sizes.map(function (c, i) {
        return el('li', null, [
          el('span', { cls: 'type-meta small muted', text: u.typeRoles[i] + ', ' + px[i] }),
          el(i === 5 ? 'code' : 'span', { cls: 'type-sample ' + c, text: u.typeSample })
        ]);
      }))
    ]));

    var steps = [4, 8, 12, 16, 24, 32, 48, 72];
    main.appendChild(section('spacing', u.spacing, [
      el('ul', { cls: 'spacing' }, steps.map(function (s) {
        return el('li', null, [
          el('span', { cls: 'space-bar', style: 'width:' + s + 'px', 'aria-hidden': 'true' }),
          el('span', { cls: 'c-fig-left', text: s + ' px' })
        ]);
      }))
    ]));

    var p0 = t.projects[0];
    var quote = t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0];
    var code = t.article.blocks.filter(function (b) { return b.type === 'code'; })[0];
    main.appendChild(section('components', u.components, [
      el('div', { cls: 'components' }, [
        el('div', { cls: 'component' }, [
          el('h3', { cls: 'memo-title', text: u.buttons }),
          el('div', { cls: 'actions' }, [
            el('button', { type: 'button', cls: 'btn btn-primary', text: u.primary }),
            el('button', { type: 'button', cls: 'btn btn-secondary', text: u.secondary }),
            el('button', { type: 'button', cls: 'btn btn-quiet', text: u.quiet })
          ])
        ]),
        el('div', { cls: 'component' }, [
          el('h3', { cls: 'memo-title', text: u.linksTitle }),
          el('p', null, [u.linkSentence[0], el('a', { href: '#components', text: u.linkSample }), u.linkSentence[1]])
        ]),
        el('div', { cls: 'component' }, [
          el('h3', { cls: 'memo-title', text: u.tags }),
          tagList(['Bitcoin', 'AI', 'Software Engineering', t.posts[3].tags[0]])
        ]),
        el('div', { cls: 'component' }, [
          el('h3', { cls: 'memo-title', text: u.card }),
          el('div', { cls: 'account account-card balanced' }, [
            el('div', { cls: 'account-no' }, [el('span', { cls: 'small muted', text: u.account }), el('span', { cls: 'account-fig', text: '101' })]),
            el('div', { cls: 'account-body' }, [
              el('p', { cls: 'account-title', text: p0.title }),
              el('p', { cls: 'small', text: p0.summary }),
              el('p', null, [el('span', { cls: 'red-ink', text: p0.status })])
            ])
          ])
        ]),
        el('div', { cls: 'component prose' }, [
          el('h3', { cls: 'memo-title', text: u.quote }),
          el('blockquote', null, [el('p', { text: quote.text })])
        ]),
        el('div', { cls: 'component prose' }, [
          el('h3', { cls: 'memo-title', text: u.code }),
          el('figure', { cls: 'code' }, [
            el('figcaption', { cls: 'code-lang', text: code.lang }),
            el('pre', { tabindex: '0' }, [el('code', { text: code.code })])
          ])
        ]),
        el('div', { cls: 'component' }, [
          el('h3', { cls: 'memo-title', text: u.field }),
          el('form', { cls: 'field-form', action: '#' }, [
            el('label', { 'for': 'email-field', text: u.fieldLabel }),
            el('input', { id: 'email-field', type: 'email', placeholder: u.fieldPlaceholder, 'aria-describedby': 'email-help', autocomplete: 'email' }),
            el('p', { id: 'email-help', cls: 'small muted', text: u.fieldHelp }),
            el('button', { type: 'submit', cls: 'btn btn-secondary', text: u.send })
          ])
        ]),
        el('div', { cls: 'component' }, [
          el('h3', { cls: 'memo-title', text: u.signature }),
          el('p', { cls: 'balanced balanced-demo', text: u.signatureText })
        ])
      ])
    ]));
  }

  /* ---------- render ---------- */

  function render() {
    var t = C[lang];
    var u = UI[lang];
    root.setAttribute('lang', lang);
    root.setAttribute('data-theme', theme);
    var titles = { home: t.hero.name, article: t.article.title, projects: t.nav.projects, system: u.system };
    document.title = page === 'home' ? t.hero.name + ', Ledger' : titles[page] + ', ' + t.hero.name;

    renderChrome(t, u);
    var main = document.getElementById('main');
    main.textContent = '';
    if (page === 'home') renderHome(t, u, main);
    else if (page === 'article') renderArticle(t, u, main);
    else if (page === 'projects') renderProjects(t, u, main);
    else renderSystem(t, u, main);
  }

  document.addEventListener('submit', function (ev) { ev.preventDefault(); });

  document.addEventListener('click', function (ev) {
    var target = ev.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    if (action === 'toggle-lang') {
      lang = lang === 'en' ? 'de' : 'en';
      store('preview-lang', lang);
    } else if (action === 'toggle-theme') {
      theme = theme === 'dark' ? 'light' : 'dark';
      store('preview-theme', theme);
    } else {
      return;
    }
    render();
    var again = document.querySelector('[data-action="' + action + '"]');
    if (again) again.focus();
  });

  render();
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
