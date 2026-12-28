/*
 * 02 · Correspondence — renders the shared sample content as a personal letter:
 * letterhead, reference margin, one narrow column, sign-off, enclosures.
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
      langTitle: 'Switch to German',
      themeDark: 'Dark',
      themeLight: 'Light',
      themeLabelDark: 'Switch to dark mode',
      themeLabelLight: 'Switch to light mode',
      main: 'Main',
      re: 'Re:',
      dateLabel: 'Date',
      salutation: 'Dear reader,',
      signOff: 'Kind regards,',
      signature: 'Thorben',
      ps: 'P.S.',
      contactText: 'If something here is close to your own work, I would be glad to hear from you.',
      emailNote: 'name@example.com is a placeholder address and is not in use.',
      cvTitle: 'Curriculum vitae',
      cvText: 'A one-page CV will be enclosed here as a PDF. This preview contains no real CV data.',
      register: 'Recent letters',
      registerNote: 'Short pieces on custody, AI, engineering and the occasional loaf of bread.',
      enclosures: 'Enclosures',
      enclosuresNote: 'Three projects, described in a paragraph each.',
      enc: function (n) { return 'Enc. ' + n; },
      encLong: function (n) { return 'Enclosure ' + n; },
      readMin: function (n) { return n + ' min read'; },
      topics: 'Topics',
      status: 'Status',
      readTime: 'Reading time',
      minutes: function (n) { return n + ' min'; },
      contents: 'Contents',
      earlier: 'Earlier letter',
      later: 'Later letter',
      laterNone: 'This is the latest letter. Back to the start',
      figure: 'Enclosed figure, placeholder',
      projectsIntro: 'Each project is enclosed with a short description, its status and where to read more.',
      systemTitle: 'Stationery',
      systemIntro: 'The paper, inks, type and components this direction is written with. Every value below is used on the other pages.',
      tokens: 'Paper and inks',
      light: 'Light: letter paper',
      dark: 'Dark: evening paper',
      type: 'Type scale',
      spacing: 'Spacing',
      components: 'Components',
      buttons: 'Buttons',
      primary: 'Primary action',
      secondary: 'Secondary action',
      quiet: 'Quiet action',
      linksTitle: 'Links',
      linkSample: 'a link in running text',
      linkSentence: ['A sentence with ', ' inside it.'],
      tags: 'Topics',
      card: 'Enclosure slip',
      quote: 'Quote',
      code: 'Code',
      field: 'Form field',
      fieldLabel: 'Your email address',
      fieldHelp: 'Used only to reply. Placeholder field, nothing is sent.',
      fieldPlaceholder: 'name@example.com',
      send: 'Send',
      signatureTitle: 'Signature: monogram and sign-off',
      signatureText: 'A blind-embossed monogram heads every page; an italic sign-off closes the letter on the home page.',
      roles: { bg: 'Letter paper', surface: 'Envelope', ink: 'Ink', muted: 'Muted ink', rule: 'Rule and emboss (fill only)', seal: 'Seal green' },
      typeRoles: ['Display, Bodoni Moda 500', 'Heading, Bodoni Moda 500', 'Sign-off, Bodoni Moda italic', 'Body, Newsreader 400', 'Small, Newsreader 400', 'Code, Fragment Mono 400'],
      typeSample: 'Keys, policies and patience'
    },
    de: {
      skip: 'Zum Inhalt springen',
      system: 'Designsystem',
      overview: 'Alle Richtungen',
      langButton: 'English',
      langTitle: 'Auf Englisch umschalten',
      themeDark: 'Dunkel',
      themeLight: 'Hell',
      themeLabelDark: 'Dunkelmodus einschalten',
      themeLabelLight: 'Hellmodus einschalten',
      main: 'Hauptnavigation',
      re: 'Betr.:',
      dateLabel: 'Datum',
      salutation: 'Liebe Leserin, lieber Leser,',
      signOff: 'Mit herzlichen Grüßen',
      signature: 'Thorben',
      ps: 'PS',
      contactText: 'Wenn etwas hier nah an deiner eigenen Arbeit ist, freue ich mich über eine Nachricht.',
      emailNote: 'name@example.com ist eine Platzhalter-Adresse und nicht in Gebrauch.',
      cvTitle: 'Lebenslauf',
      cvText: 'Hier liegt später ein einseitiger Lebenslauf als PDF bei. Diese Vorschau enthält keine echten Lebenslaufdaten.',
      register: 'Letzte Briefe',
      registerNote: 'Kurze Texte über Verwahrung, KI, Softwareentwicklung und gelegentlich ein Brot.',
      enclosures: 'Anlagen',
      enclosuresNote: 'Drei Projekte, jedes in einem Absatz beschrieben.',
      enc: function (n) { return 'Anl. ' + n; },
      encLong: function (n) { return 'Anlage ' + n; },
      readMin: function (n) { return n + ' Min. Lesezeit'; },
      topics: 'Themen',
      status: 'Stand',
      readTime: 'Lesezeit',
      minutes: function (n) { return n + ' Min.'; },
      contents: 'Inhalt',
      earlier: 'Früherer Brief',
      later: 'Späterer Brief',
      laterNone: 'Dies ist der neueste Brief. Zurück zum Anfang',
      figure: 'Beigelegte Abbildung, Platzhalter',
      projectsIntro: 'Jedes Projekt liegt mit einer kurzen Beschreibung, seinem Stand und weiterführenden Links bei.',
      systemTitle: 'Briefpapier',
      systemIntro: 'Papier, Tinten, Schrift und Bausteine, mit denen diese Richtung schreibt. Jeder Wert hier wird auf den anderen Seiten verwendet.',
      tokens: 'Papier und Tinten',
      light: 'Hell: Briefpapier',
      dark: 'Dunkel: Abendpapier',
      type: 'Schriftgrade',
      spacing: 'Abstände',
      components: 'Bausteine',
      buttons: 'Schaltflächen',
      primary: 'Hauptaktion',
      secondary: 'Nebenaktion',
      quiet: 'Leise Aktion',
      linksTitle: 'Links',
      linkSample: 'ein Link im Fließtext',
      linkSentence: ['Ein Satz mit ', ' darin.'],
      tags: 'Themen',
      card: 'Anlagenblatt',
      quote: 'Zitat',
      code: 'Code',
      field: 'Formularfeld',
      fieldLabel: 'Deine E-Mail-Adresse',
      fieldHelp: 'Nur für die Antwort. Platzhalterfeld, es wird nichts gesendet.',
      fieldPlaceholder: 'name@example.com',
      send: 'Senden',
      signatureTitle: 'Kennzeichen: Monogramm und Grußformel',
      signatureText: 'Ein blindgeprägtes Monogramm steht über jeder Seite; eine kursive Grußformel schließt den Brief auf der Startseite.',
      roles: { bg: 'Briefpapier', surface: 'Umschlag', ink: 'Tinte', muted: 'Gedämpfte Tinte', rule: 'Linie und Prägung (nur Fläche)', seal: 'Siegelgrün' },
      typeRoles: ['Display, Bodoni Moda 500', 'Überschrift, Bodoni Moda 500', 'Grußformel, Bodoni Moda kursiv', 'Fließtext, Newsreader 400', 'Klein, Newsreader 400', 'Code, Fragment Mono 400'],
      typeSample: 'Schlüssel, Regeln und Geduld'
    }
  };

  var PALETTE = {
    light: { bg: '#FDFDFC', surface: '#F3F1EE', ink: '#2A2420', muted: '#5F5650', rule: '#E2DDD7', seal: '#1E5B4B' },
    dark: { bg: '#1C1917', surface: '#26221F', ink: '#EEE9E4', muted: '#B5ACA4', rule: '#3A3430', seal: '#7FC9AE' }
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
  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function slug(text, i) {
    return 's' + (i + 1) + '-' + text.toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function tagList(tags) {
    return el('ul', { cls: 'tags' }, tags.map(function (t) { return el('li', { cls: 'tag', text: t }); }));
  }
  /* A row of the letter: reference margin on the left, text column on the right. */
  function row(marginChildren, bodyChildren, cls) {
    return el('div', { cls: 'row' + (cls ? ' ' + cls : '') }, [
      el('div', { cls: 'margin' }, marginChildren),
      el('div', { cls: 'column' }, bodyChildren)
    ]);
  }
  function section(id, title, note, children) {
    return el('section', { cls: 'section', id: id, 'aria-labelledby': id + '-title' }, [
      row([], [
        el('h2', { cls: 'section-title', id: id + '-title', text: title }),
        note ? el('p', { cls: 'section-note', text: note }) : null
      ], 'section-head')
    ].concat(children));
  }
  function codeBlock(b) {
    return el('figure', { cls: 'code' }, [
      el('figcaption', { cls: 'code-lang', text: b.lang }),
      el('pre', { tabindex: '0' }, [el('code', { text: b.code })])
    ]);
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
    lt.setAttribute('title', u.langTitle);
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

  /* ---------- pages ---------- */

  function enclosure(p, i, u, headingTag) {
    return el('article', { cls: 'enclosure', id: p.id, 'aria-labelledby': p.id + '-title' }, [
      el(headingTag, { id: p.id + '-title', cls: 'enclosure-title', text: p.title }),
      el('p', { cls: 'enclosure-summary', text: p.summary }),
      el('dl', { cls: 'enclosure-meta' }, [
        el('div', null, [el('dt', { text: u.status }), el('dd', { text: p.status })]),
        el('div', null, [el('dt', { text: u.topics }), el('dd', null, [tagList(p.tags)])])
      ]),
      el('ul', { cls: 'inline-links' }, p.links.map(function (l) {
        return el('li', null, [el('a', { href: l.href, text: l.label })]);
      }))
    ]);
  }

  function renderHome(t, u, main) {
    var c = t.hero.ctas;
    var letter = el('section', { cls: 'letter', 'aria-labelledby': 'hero-title' }, [
      row([], [el('h1', { id: 'hero-title', cls: 'display', text: t.hero.name })], 'letter-head'),
      row([el('span', { cls: 'ref-label', text: u.re })], [el('p', { cls: 'subject', text: t.hero.role })], 'ref-row'),
      row([el('span', { cls: 'ref-label', text: u.dateLabel })], [el('p', { cls: 'dateline' }, [el('time', { datetime: t.posts[0].date, text: fmtDate(t.posts[0].date) })])], 'ref-row'),
      row([], [
        el('p', { cls: 'salutation', text: u.salutation }),
        el('p', { cls: 'lead', text: t.hero.intro }),
        el('div', { cls: 'actions' }, [
          el('a', { cls: 'btn btn-secondary', href: c[0].href, text: c[0].label }),
          el('a', { cls: 'btn btn-quiet', href: c[1].href, text: c[1].label })
        ])
      ], 'body-row'),
      row([el('h2', { cls: 'ref-label', id: 'about', text: t.about.title })], [el('p', { text: t.about.text })], 'body-row'),
      row([], [
        el('p', { cls: 'signoff', text: u.signOff }),
        el('p', { cls: 'signature', text: u.signature }),
        el('div', { cls: 'contact', id: 'contact' }, [
          el('p', { text: u.contactText }),
          el('div', { cls: 'actions' }, [el('a', { cls: 'btn btn-primary', href: 'mailto:name@example.com', text: c[2].label })]),
          el('p', { cls: 'small muted', text: u.emailNote })
        ])
      ], 'signoff-row'),
      row([el('span', { cls: 'ref-label', text: u.ps })], [
        el('h2', { cls: 'ps-title', text: t.now.title }),
        el('ul', { cls: 'ps-list' }, t.now.items.map(function (x) { return el('li', { text: x }); }))
      ], 'ps-row'),
      row([el('span', { cls: 'ref-label', text: u.cvTitle })], [el('p', { id: 'cv', cls: 'small muted', text: u.cvText })], 'ref-row cv-row')
    ]);

    var register = section('writing', u.register, u.registerNote, t.posts.map(function (p, i) {
      return row([el('time', { cls: 'ref-date', datetime: p.date, text: fmtDate(p.date) })], [
        el('h3', { cls: 'post-title' }, [el('a', { href: i === 0 ? 'article.html' : '#', text: p.title })]),
        el('p', { cls: 'post-excerpt', text: p.excerpt }),
        el('div', { cls: 'post-meta' }, [el('span', { text: u.readMin(p.readingMinutes) }), tagList(p.tags)])
      ], 'post-row');
    }));

    var encl = section('projects', u.enclosures, u.enclosuresNote, t.projects.map(function (p, i) {
      return row([el('span', { cls: 'ref-label', text: u.enc(i + 1) })], [enclosure(p, i, u, 'h3')], 'enc-row');
    }));

    [letter, register, encl].forEach(function (n) { main.appendChild(n); });
  }

  function renderArticle(t, u, main) {
    var a = t.article;
    var toc = [];
    var h2i = 0;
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
        body.appendChild(codeBlock(b));
      } else if (b.type === 'image') {
        body.appendChild(el('figure', { cls: 'figure' }, [
          el('div', { cls: 'placeholder', role: 'img', 'aria-label': b.alt }, [
            el('span', { cls: 'placeholder-label', 'aria-hidden': 'true', text: u.figure })
          ]),
          el('figcaption', { text: b.caption })
        ]));
      }
    });

    var side = el('div', { cls: 'margin article-margin' }, [
      el('dl', { cls: 'meta' }, [
        el('dt', { text: u.dateLabel }), el('dd', null, [el('time', { datetime: a.date, text: fmtDate(a.date) })]),
        el('dt', { text: u.readTime }), el('dd', { text: u.minutes(a.readingMinutes) }),
        el('dt', { text: u.topics }), el('dd', null, [tagList(a.tags)])
      ]),
      el('nav', { cls: 'toc', 'aria-labelledby': 'toc-title' }, [
        el('h2', { id: 'toc-title', cls: 'ref-label', text: u.contents }),
        el('ol', null, toc.map(function (x) { return el('li', null, [el('a', { href: '#' + x[0], text: x[1] })]); }))
      ])
    ]);

    var older = t.posts[1];
    main.appendChild(el('article', { cls: 'letter article', 'aria-labelledby': 'article-title' }, [
      row([el('span', { cls: 'ref-label', text: u.re })], [el('h1', { id: 'article-title', cls: 'article-title', text: a.title })], 'letter-head'),
      el('div', { cls: 'row article-row' }, [side, el('div', { cls: 'column' }, [body])])
    ]));
    main.appendChild(row([], [
      el('nav', { cls: 'pager', 'aria-label': u.earlier + ' / ' + u.later }, [
        el('a', { href: '#', cls: 'pager-link' }, [
          el('span', { cls: 'pager-dir', text: u.earlier }),
          el('span', { cls: 'pager-title', text: older.title })
        ]),
        el('a', { href: 'index.html', cls: 'pager-link pager-later' }, [
          el('span', { cls: 'pager-dir', text: u.later }),
          el('span', { cls: 'pager-title', text: u.laterNone })
        ])
      ])
    ], 'pager-row'));
  }

  function renderProjects(t, u, main) {
    main.appendChild(el('div', { cls: 'letter' }, [
      row([], [
        el('h1', { cls: 'page-title', text: u.enclosures }),
        el('p', { cls: 'lead', text: u.projectsIntro })
      ], 'letter-head')
    ]));
    t.projects.forEach(function (p, i) {
      main.appendChild(row([el('span', { cls: 'ref-label', text: u.encLong(i + 1) })], [enclosure(p, i, u, 'h2')], 'enc-row'));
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
    main.appendChild(el('div', { cls: 'letter' }, [
      row([], [
        el('h1', { cls: 'page-title', text: u.systemTitle }),
        el('p', { cls: 'lead', text: u.systemIntro })
      ], 'letter-head')
    ]));

    main.appendChild(section('tokens', u.tokens, null, [
      el('div', { cls: 'wide' }, [el('div', { cls: 'schemes' }, [swatchPanel('light', u.light, u), swatchPanel('dark', u.dark, u)])])
    ]));

    var cls = ['t-display', 't-h2', 't-sign', 't-body', 't-small', 't-code'];
    var px = ['64 / 4rem', '32 / 2rem', '40 / 2.5rem', '19 / 1.1875rem', '15 / 0.9375rem', '15 / 0.9375rem'];
    main.appendChild(section('type', u.type, null, cls.map(function (c, i) {
      return row([el('span', { cls: 'ref-label', text: px[i] })], [
        el('p', { cls: 'small muted type-meta', text: u.typeRoles[i] }),
        el(i === 5 ? 'code' : 'p', { cls: 'type-sample ' + c, text: i === 2 ? u.signature : u.typeSample })
      ], 'type-row');
    })));

    var steps = [4, 8, 12, 16, 24, 32, 48, 80];
    main.appendChild(section('spacing', u.spacing, null, [row([], [
      el('ul', { cls: 'spacing' }, steps.map(function (s) {
        return el('li', null, [
          el('span', { cls: 'space-label', text: s + ' px' }),
          el('span', { cls: 'space-bar', style: 'width:' + s + 'px', 'aria-hidden': 'true' })
        ]);
      }))
    ])]));

    var quote = t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0];
    var code = t.article.blocks.filter(function (b) { return b.type === 'code'; })[0];
    var comps = [
      [u.buttons, [el('div', { cls: 'actions' }, [
        el('button', { type: 'button', cls: 'btn btn-primary', text: u.primary }),
        el('button', { type: 'button', cls: 'btn btn-secondary', text: u.secondary }),
        el('button', { type: 'button', cls: 'btn btn-quiet', text: u.quiet })
      ])]],
      [u.linksTitle, [el('p', null, [u.linkSentence[0], el('a', { href: '#components', text: u.linkSample }), u.linkSentence[1]])]],
      [u.tags, [tagList(['Bitcoin', 'AI', 'Software Engineering', t.posts[3].tags[0]])]],
      [u.card, [enclosure(t.projects[1], 1, u, 'h4')]],
      [u.quote, [el('div', { cls: 'prose' }, [el('blockquote', null, [el('p', { text: quote.text })])])]],
      [u.code, [el('div', { cls: 'prose' }, [codeBlock(code)])]],
      [u.field, [el('form', { cls: 'field-form', action: '#' }, [
        el('label', { 'for': 'email-field', text: u.fieldLabel }),
        el('input', { id: 'email-field', type: 'email', placeholder: u.fieldPlaceholder, 'aria-describedby': 'email-help', autocomplete: 'email' }),
        el('p', { id: 'email-help', cls: 'small muted', text: u.fieldHelp }),
        el('button', { type: 'submit', cls: 'btn btn-secondary', text: u.send })
      ])]],
      [u.signatureTitle, [
        el('div', { cls: 'monogram monogram-large', 'data-mono': 'TD', 'aria-hidden': 'true' }),
        el('p', { text: u.signatureText }),
        el('p', { cls: 'signature', text: u.signature })
      ]]
    ];
    main.appendChild(section('components', u.components, null, comps.map(function (cpt) {
      return row([el('h3', { cls: 'ref-label', text: cpt[0] })], cpt[1], 'component-row');
    })));
  }

  /* ---------- render ---------- */

  function render() {
    var t = C[lang];
    var u = UI[lang];
    root.setAttribute('lang', lang);
    root.setAttribute('data-theme', theme);
    var titles = { home: t.hero.name, article: t.article.title, projects: t.nav.projects, system: u.system };
    document.title = page === 'home' ? t.hero.name + ', Correspondence' : titles[page] + ', ' + t.hero.name;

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
