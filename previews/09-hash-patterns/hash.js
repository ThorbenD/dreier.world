/*
 * 09 · Hash Patterns: every item gets a deterministic pattern computed from its id.
 * State: ?lang= / ?theme= override localStorage (preview-lang, preview-theme);
 * defaults are "en" and the system colour scheme.
 */
(function () {
  'use strict';

  var C = window.SITE_CONTENT;
  var root = document.documentElement;
  var page = document.body.getAttribute('data-page');
  var params = new URLSearchParams(location.search);
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  var UI = {
    en: {
      skip: 'Skip to content', langButton: 'Deutsch', themeDark: 'Dark mode', themeLight: 'Light mode', main: 'Main',
      selected: 'Selected projects', allProjects: 'All projects', writing: 'Latest writing', readMin: function (n) { return n + ' min read'; },
      seed: 'seed', hash: 'fnv-1a', cvTitle: 'CV', cvText: 'A one-page CV will be available here as a PDF. This preview contains no real CV data.',
      contactTitle: 'Get in touch', contactText: 'Working on custody, AI in a regulated setting or a tool you want to talk through? Send me a short note.',
      email: 'Write an email', emailNote: 'Placeholder address, not in use.',
      contents: 'Contents', published: 'Published', figure: 'Image placeholder', older: 'Older post', newer: 'Newer post', newerNone: 'Back to all writing',
      projectsTitle: 'Projects', projectsIntro: 'Three sample projects. Each pattern is computed from the project’s id, so it stays the same wherever the project appears.',
      status: 'Status', pages: 'Pages', home: 'Home', article: 'Sample article', system: 'Design system', overview: 'All directions',
      systemTitle: 'Design system', systemIntro: 'Tokens, type and components of this direction. One family, four colours and a pattern that is computed, not drawn.',
      tokens: 'Colour tokens', light: 'Light', dark: 'Dark', fillOnly: 'fill only', type: 'Type scale', spacing: 'Spacing and grid unit',
      spacingText: 'Spacing follows an 8 px rhythm. The mosaic uses one square unit; tiles span whole units.',
      components: 'Components', buttons: 'Buttons', primary: 'Primary action', secondary: 'Secondary action',
      linksTitle: 'Links', linkSentence: ['Body copy with ', 'a link inside it', ' and more text after.'], tags: 'Tags', card: 'Tile', quote: 'Quote', code: 'Code',
      quoteText: 'Same input, same output. That is the whole promise, and it is enough.',
      field: 'Try a seed', fieldHelp: 'Type any text. The pattern next to it is computed from it, the same way the tiles are.', fieldDefault: 'hello-world',
      anatomy: 'Signature: the seed pattern', anatomyText: 'The id is hashed with FNV-1a. The hash seeds a small random generator that picks three of the four colours and a shape for each cell of a mirrored 4 × 4 grid. Hover or focus a tile to see its seed.',
      roles: { bg: 'Background', surface: 'Surface', text: 'Text', muted: 'Muted text', cobalt: 'Cobalt', persimmon: 'Persimmon', mustard: 'Mustard', pine: 'Pine' },
      typeRoles: ['Display, Recursive Casual 0.5, 800', 'Heading, Recursive Casual 0.5, 800', 'Subheading, Recursive Linear 600', 'Body, Recursive Linear 400', 'Small, Recursive Linear 400', 'Code, Recursive Mono Linear 400'],
      typeSample: 'Same id, same pattern'
    },
    de: {
      skip: 'Zum Inhalt springen', langButton: 'English', themeDark: 'Dunkelmodus', themeLight: 'Hellmodus', main: 'Hauptnavigation',
      selected: 'Ausgewählte Projekte', allProjects: 'Alle Projekte', writing: 'Neueste Artikel', readMin: function (n) { return n + ' Min. Lesezeit'; },
      seed: 'Seed', hash: 'fnv-1a', cvTitle: 'Lebenslauf', cvText: 'Hier steht später ein einseitiger Lebenslauf als PDF. Diese Vorschau enthält keine echten Lebenslaufdaten.',
      contactTitle: 'Kontakt', contactText: 'Du arbeitest an Verwahrung, an KI im regulierten Umfeld oder an einem Werkzeug, über das du sprechen willst? Schreib mir kurz.',
      email: 'E-Mail schreiben', emailNote: 'Platzhalter-Adresse, nicht in Gebrauch.',
      contents: 'Inhalt', published: 'Veröffentlicht', figure: 'Bildplatzhalter', older: 'Älterer Artikel', newer: 'Neuerer Artikel', newerNone: 'Zurück zu allen Artikeln',
      projectsTitle: 'Projekte', projectsIntro: 'Drei Beispielprojekte. Jedes Muster wird aus der ID des Projekts berechnet und bleibt deshalb überall gleich.',
      status: 'Stand', pages: 'Seiten', home: 'Start', article: 'Beispielartikel', system: 'Designsystem', overview: 'Alle Richtungen',
      systemTitle: 'Designsystem', systemIntro: 'Farben, Schrift und Bausteine dieser Richtung. Eine Schriftfamilie, vier Farben und ein Muster, das berechnet und nicht gezeichnet wird.',
      tokens: 'Farbwerte', light: 'Hell', dark: 'Dunkel', fillOnly: 'nur Fläche', type: 'Schriftgrade', spacing: 'Abstände und Rastereinheit',
      spacingText: 'Abstände folgen einem 8-px-Rhythmus. Das Mosaik nutzt eine quadratische Einheit; Kacheln belegen ganze Einheiten.',
      components: 'Bausteine', buttons: 'Schaltflächen', primary: 'Hauptaktion', secondary: 'Nebenaktion',
      linksTitle: 'Links', linkSentence: ['Fließtext mit ', 'einem Link darin', ' und weiterem Text danach.'], tags: 'Schlagwörter', card: 'Kachel', quote: 'Zitat', code: 'Code',
      quoteText: 'Gleiche Eingabe, gleiche Ausgabe. Das ist das ganze Versprechen, und es reicht.',
      field: 'Seed ausprobieren', fieldHelp: 'Gib einen beliebigen Text ein. Das Muster daneben wird daraus berechnet, genau wie bei den Kacheln.', fieldDefault: 'hallo-welt',
      anatomy: 'Signature: das Seed-Muster', anatomyText: 'Die ID wird mit FNV-1a gehasht. Der Hash startet einen kleinen Zufallsgenerator, der drei der vier Farben und für jede Zelle eines gespiegelten 4 × 4-Rasters eine Form wählt. Fahre über eine Kachel oder fokussiere sie, um ihren Seed zu sehen.',
      roles: { bg: 'Hintergrund', surface: 'Fläche', text: 'Text', muted: 'Gedämpfter Text', cobalt: 'Kobalt', persimmon: 'Kaki', mustard: 'Senf', pine: 'Kiefer' },
      typeRoles: ['Display, Recursive Casual 0,5, 800', 'Überschrift, Recursive Casual 0,5, 800', 'Zwischentitel, Recursive Linear 600', 'Fließtext, Recursive Linear 400', 'Klein, Recursive Linear 400', 'Code, Recursive Mono Linear 400'],
      typeSample: 'Gleiche ID, gleiches Muster'
    }
  };

  var PALETTE = {
    light: { bg: '#FFFFFF', surface: '#F2F3F5', text: '#17181C', muted: '#4F525A', cobalt: '#2948B8', persimmon: '#D2501F', mustard: '#E5B12E', pine: '#1F6B52' },
    dark: { bg: '#15161A', surface: '#1F2026', text: '#EDEEF1', muted: '#A9ACB5', cobalt: '#8EA2FF', persimmon: '#FF8A5C', mustard: '#F2C94C', pine: '#5CC49A' }
  };

  /* ---------- state ---------- */

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage may be blocked */ } }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  var lang = params.get('lang') || read('preview-lang') || 'en';
  if (!C[lang]) lang = 'en';
  var theme = params.get('theme') || read('preview-theme') || (darkQuery.matches ? 'dark' : 'light');
  if (theme !== 'light' && theme !== 'dark') theme = 'light';
  if (params.get('lang')) store('preview-lang', lang);
  if (params.get('theme')) store('preview-theme', theme);

  darkQuery.addEventListener('change', function (e) {
    if (read('preview-theme')) return;
    theme = e.matches ? 'dark' : 'light';
    applyTheme();
  });

  /* ---------- the pattern ---------- */

  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function xorshift(seed) {
    var s = seed || 0x9e3779b9;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function hex(h) { return ('00000000' + h.toString(16)).slice(-8); }

  var COLOURS = ['cobalt', 'persimmon', 'mustard', 'pine'];
  var SHAPES = {
    quarter: '<path d="M0 0H10A10 10 0 0 1 0 10Z"/>',
    half: '<path d="M0 5A5 5 0 0 1 10 5Z"/>',
    tri: '<path d="M0 0H10L0 10Z"/>',
    circle: '<circle cx="5" cy="5" r="4"/>',
    dot: '<circle cx="5" cy="5" r="2"/>',
    bar: '<rect x="0" y="0" width="10" height="5"/>'
  };
  var SHAPE_NAMES = ['quarter', 'quarter', 'half', 'tri', 'circle', 'dot', 'bar', 'none', 'none'];

  /** Returns SVG markup for a seed. Same seed, same markup. */
  function patternSVG(seed, cols, rows) {
    cols = cols || 4; rows = rows || cols;
    var h = fnv1a(seed);
    var r = xorshift(h);
    var pick = function (list) { return list[Math.floor(r() * list.length)]; };
    var pal = COLOURS.slice();
    for (var i = pal.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = pal[i]; pal[i] = pal[j]; pal[j] = t; }
    pal = pal.slice(0, 3);
    var grounds = ['paper', pal[0], pal[0], pal[1], 'paper', pal[2]];
    var half = Math.ceil(cols / 2);
    var out = [];
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < half; x++) {
        var ground = pick(grounds);
        var shape = pick(SHAPE_NAMES);
        var inks = ['paper'].concat(pal).filter(function (c) { return c !== ground; });
        var ink = pick(inks);
        var rot = Math.floor(r() * 4) * 90;
        var cell = '<rect class="f-' + ground + '" x="-0.1" y="-0.1" width="10.2" height="10.2"/>' +
          (shape === 'none' ? '' : '<g class="f-' + ink + '" transform="rotate(' + rot + ' 5 5)">' + SHAPES[shape] + '</g>');
        out.push('<g transform="translate(' + x * 10 + ' ' + y * 10 + ')">' + cell + '</g>');
        var mx = cols - 1 - x;
        if (mx !== x) out.push('<g transform="translate(' + (mx * 10 + 10) + ' ' + y * 10 + ') scale(-1 1)">' + cell + '</g>');
      }
    }
    var grid = [];
    for (var gx = 1; gx < cols; gx++) grid.push('<line x1="' + gx * 10 + '" y1="0" x2="' + gx * 10 + '" y2="' + rows * 10 + '"/>');
    for (var gy = 1; gy < rows; gy++) grid.push('<line x1="0" y1="' + gy * 10 + '" x2="' + cols * 10 + '" y2="' + gy * 10 + '"/>');
    return '<svg viewBox="0 0 ' + cols * 10 + ' ' + rows * 10 + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      out.join('') + '<g class="cellgrid">' + grid.join('') + '</g></svg>';
  }

  /* ---------- tiny DOM helpers (all text goes through textContent) ---------- */

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /** A pattern block with the seed label that shows on hover/focus of its tile. */
  function pattern(seed, cls, cols, rows) {
    var box = el('div', { class: 'pattern' + (cls ? ' ' + cls : '') });
    var svg = patternSVG(seed, cols, rows);
    // The second copy is shown only where a tile is twice as wide as tall: the pattern repeats instead of being cropped.
    box.innerHTML = cols ? svg : svg + svg;
    box.appendChild(el('span', { class: 'seed', 'aria-hidden': 'true' }, [
      el('span', { text: U().seed + ' ' + seed }),
      el('span', { text: U().hash + ' ' + hex(fnv1a(seed)) })
    ]));
    return box;
  }

  function U() { return UI[lang]; }
  function T() { return C[lang]; }

  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }

  /** Tags carry their own mini pattern, seeded by the English tag so both languages match. */
  function tagList(labels, seeds) {
    return el('ul', { class: 'tags' }, labels.map(function (label, i) {
      var sw = el('span', { class: 'swatch', 'aria-hidden': 'true' });
      sw.innerHTML = patternSVG('tag:' + seeds[i].toLowerCase(), 2, 2);
      return el('li', { class: 'tag' }, [sw, el('span', { text: label })]);
    }));
  }

  function meta(post) {
    return el('p', { class: 'meta' }, [
      el('time', { datetime: post.date, text: fmtDate(post.date) }),
      el('span', { class: 'sep', 'aria-hidden': 'true', text: ', ' }),
      el('span', { text: U().readMin(post.readingMinutes) })
    ]);
  }

  /* ---------- tiles ---------- */

  function projectTile(i, big) {
    var p = T().projects[i], en = C.en.projects[i];
    var title = el(big ? 'h2' : 'h3', { class: 'tile-title' }, [el('a', { href: big ? '#' : 'projects.html#' + p.id, class: 'tile-link', text: p.title })]);
    var body = el('div', { class: 'tile-body' }, [
      title,
      el('p', { class: 'status', text: p.status }),
      el('p', { class: 'summary', text: p.summary }),
      tagList(p.tags, en.tags)
    ]);
    if (big) body.appendChild(el('ul', { class: 'linkrow' }, p.links.map(function (l) { return el('li', null, [el('a', { href: l.href, text: l.label })]); })));
    return el('article', { class: 'tile project' + (big ? ' project-big' : ''), id: big ? p.id : null }, [pattern(p.id), body]);
  }

  function postTile(i) {
    var p = T().posts[i], en = C.en.posts[i];
    return el('article', { class: 'tile post' + (i === 0 ? ' post-lead' : '') }, [
      pattern(p.id),
      el('div', { class: 'tile-body' }, [
        meta(p),
        el('h3', { class: 'tile-title' }, [el('a', { href: i === 0 ? 'article.html' : '#', class: 'tile-link', text: p.title })]),
        i === 0 ? el('p', { class: 'summary', text: p.excerpt }) : null,
        tagList(p.tags, en.tags)
      ])
    ]);
  }

  function section(id, title, kids, cls) {
    return el('section', { class: 'band' + (cls ? ' ' + cls : ''), id: id, 'aria-labelledby': id + '-h' }, [
      el('h2', { class: 'band-title', id: id + '-h', text: title })
    ].concat(kids));
  }

  /* ---------- pages ---------- */

  function renderHome(main) {
    var t = T(), u = U();
    var hero = el('section', { class: 'hero', 'aria-labelledby': 'hero-h' }, [
      el('div', { class: 'tile hero-tile' }, [pattern('thorben-dreier', 'hero-pattern')]),
      el('div', { class: 'hero-text' }, [
        el('h1', { id: 'hero-h', class: 'display', text: t.hero.name }),
        el('p', { class: 'role', text: t.hero.role }),
        el('p', { class: 'intro', text: t.hero.intro }),
        el('p', { class: 'ctas' }, t.hero.ctas.map(function (c, i) {
          return el('a', { href: c.href, class: 'btn' + (i === 0 ? ' btn-primary' : ''), text: c.label });
        }))
      ])
    ]);
    main.appendChild(hero);

    main.appendChild(section('projects', u.selected, [
      el('div', { class: 'mosaic' }, [0, 1, 2].map(function (i) { return projectTile(i, false); })),
      el('p', { class: 'more' }, [el('a', { href: 'projects.html', text: u.allProjects })])
    ]));

    main.appendChild(section('writing', u.writing, [
      el('div', { class: 'mosaic' }, [0, 1, 2, 3, 4].map(postTile))
    ]));

    var about = el('section', { class: 'tile text-tile about', id: 'about', 'aria-labelledby': 'about-h' }, [
      el('h2', { id: 'about-h', class: 'band-title', text: t.about.title }), el('p', { text: t.about.text })
    ]);
    var now = el('section', { class: 'tile text-tile now', 'aria-labelledby': 'now-h' }, [
      el('h2', { id: 'now-h', class: 'band-title', text: t.now.title }),
      el('ul', { class: 'now-list' }, t.now.items.map(function (x) { return el('li', { text: x }); }))
    ]);
    var cv = el('section', { class: 'tile text-tile cv', id: 'cv', 'aria-labelledby': 'cv-h' }, [
      el('h2', { id: 'cv-h', class: 'band-title', text: u.cvTitle }), el('p', { text: u.cvText })
    ]);
    main.appendChild(el('div', { class: 'mosaic trio' }, [about, now, cv]));

    main.appendChild(el('section', { class: 'tile contact', id: 'contact', 'aria-labelledby': 'contact-h' }, [
      pattern('contact', 'contact-pattern'),
      el('div', { class: 'tile-body' }, [
        el('h2', { id: 'contact-h', class: 'band-title', text: u.contactTitle }),
        el('p', { text: u.contactText }),
        el('p', { class: 'ctas' }, [el('a', { href: '#contact', class: 'btn btn-primary', text: u.email })]),
        el('p', { class: 'small', text: u.emailNote })
      ])
    ]));
  }

  function slug(s, i) { return 's' + (i + 1) + '-' + s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }

  function renderArticle(main) {
    var a = T().article, u = U(), post = T().posts[0];
    var heads = [];
    var body = el('div', { class: 'prose' });
    a.blocks.forEach(function (b) {
      if (b.type === 'h2') { var id = slug(b.text, heads.length); heads.push({ id: id, text: b.text }); body.appendChild(el('h2', { id: id, text: b.text })); }
      else if (b.type === 'p') body.appendChild(el('p', { text: b.text }));
      else if (b.type === 'ul') body.appendChild(el('ul', null, b.items.map(function (x) { return el('li', { text: x }); })));
      else if (b.type === 'quote') body.appendChild(el('blockquote', null, [el('p', { text: b.text })]));
      else if (b.type === 'code') body.appendChild(el('pre', { tabindex: '0', 'aria-label': b.lang }, [el('code', { text: b.code })]));
      else if (b.type === 'image') {
        var fig = el('figure', { class: 'figure' });
        var ph = pattern('figure:' + post.id, 'figure-pattern', 8, 4);
        ph.setAttribute('role', 'img');
        ph.setAttribute('aria-label', b.alt);
        ph.appendChild(el('span', { class: 'ph-label', 'aria-hidden': 'true', text: u.figure }));
        fig.appendChild(ph);
        fig.appendChild(el('figcaption', { text: b.caption }));
        body.appendChild(fig);
      }
    });

    var head = el('header', { class: 'article-head' }, [
      el('div', { class: 'tile article-mark' }, [pattern(post.id)]),
      el('div', null, [
        el('h1', { class: 'article-title', text: a.title }),
        el('p', { class: 'meta' }, [
          el('span', { text: u.published + ' ' }),
          el('time', { datetime: a.date, text: fmtDate(a.date) }),
          el('span', { 'aria-hidden': 'true', text: ', ' }),
          el('span', { text: u.readMin(a.readingMinutes) })
        ]),
        tagList(a.tags, C.en.article.tags)
      ])
    ]);
    var toc = el('nav', { class: 'toc', 'aria-labelledby': 'toc-h' }, [
      el('h2', { id: 'toc-h', class: 'toc-title', text: u.contents }),
      el('ol', null, heads.map(function (h) { return el('li', null, [el('a', { href: '#' + h.id, text: h.text })]); }))
    ]);
    var older = T().posts[1];
    var pager = el('nav', { class: 'pager', 'aria-label': u.older + ' / ' + u.newer }, [
      el('a', { class: 'tile pager-tile', href: '#' }, [pattern(older.id, 'pager-pattern'), el('span', { class: 'pager-text' }, [el('span', { class: 'small', text: u.older }), el('span', { class: 'pager-title', text: older.title })])]),
      el('a', { class: 'tile pager-tile', href: 'index.html#writing' }, [pattern('writing', 'pager-pattern'), el('span', { class: 'pager-text' }, [el('span', { class: 'small', text: u.newer }), el('span', { class: 'pager-title', text: u.newerNone })])])
    ]);
    main.appendChild(el('article', { class: 'reading' }, [head, toc, body]));
    main.appendChild(pager);
  }

  function renderProjects(main) {
    var u = U();
    main.appendChild(el('header', { class: 'page-head' }, [el('h1', { class: 'display', text: u.projectsTitle }), el('p', { class: 'intro', text: u.projectsIntro })]));
    main.appendChild(el('div', { class: 'project-list' }, [0, 1, 2].map(function (i) { return projectTile(i, true); })));
  }

  function renderSystem(main) {
    var u = U();
    main.appendChild(el('header', { class: 'page-head' }, [el('h1', { class: 'display', text: u.systemTitle }), el('p', { class: 'intro', text: u.systemIntro })]));

    var keys = ['bg', 'surface', 'text', 'muted', 'cobalt', 'persimmon', 'mustard', 'pine'];
    var fill = { persimmon: true, mustard: true };
    var tokens = el('div', { class: 'token-grid' }, ['light', 'dark'].map(function (mode) {
      return el('div', { class: 'token-col' }, [
        el('h3', { text: u[mode] }),
        el('ul', { class: 'tokens' }, keys.map(function (k) {
          var sw = el('span', { class: 'token-swatch', 'aria-hidden': 'true' });
          sw.style.background = PALETTE[mode][k];
          return el('li', null, [sw, el('span', { class: 'token-name', text: u.roles[k] + (fill[k] && mode === 'light' ? ' (' + u.fillOnly + ')' : '') }), el('code', { text: PALETTE[mode][k] })]);
        }))
      ]);
    }));
    main.appendChild(section('tokens', u.tokens, [tokens], 'sheet'));

    var sizes = ['t-display', 't-h2', 't-h3', 't-body', 't-small', 't-code'];
    var px = ['clamp 44–88 px', '32 px', '20 px', '18 px', '15 px', '15 px'];
    main.appendChild(section('type', u.type, [el('ul', { class: 'type-scale' }, sizes.map(function (cls, i) {
      return el('li', null, [el('span', { class: 'type-role small', text: u.typeRoles[i] + ', ' + px[i] }), el('span', { class: cls, text: u.typeSample })]);
    }))], 'sheet'));

    main.appendChild(section('spacing', u.spacing, [
      el('p', { text: u.spacingText }),
      el('ul', { class: 'space-scale' }, [4, 8, 16, 24, 32, 48, 64].map(function (n) {
        var bar = el('span', { class: 'space-bar', 'aria-hidden': 'true' }); bar.style.width = n + 'px';
        return el('li', null, [bar, el('span', { text: n + ' px' })]);
      }))
    ], 'sheet'));

    var t = T();
    var demoQuote = el('blockquote', null, [el('p', { text: u.quoteText })]);
    var input = el('input', { id: 'seed-input', type: 'text', value: u.fieldDefault, 'aria-describedby': 'seed-help', autocomplete: 'off', spellcheck: 'false' });
    var demoTile = el('div', { class: 'tile seed-demo' });
    function drawDemo() {
      demoTile.textContent = '';
      demoTile.appendChild(pattern(input.value || ' '));
    }
    input.addEventListener('input', drawDemo);
    drawDemo();

    main.appendChild(section('components', u.components, [
      el('div', { class: 'comp-grid' }, [
        el('div', { class: 'comp' }, [el('h3', { text: u.buttons }), el('p', { class: 'ctas' }, [
          el('button', { type: 'button', class: 'btn btn-primary', text: u.primary }), el('button', { type: 'button', class: 'btn', text: u.secondary })])]),
        el('div', { class: 'comp' }, [el('h3', { text: u.linksTitle }), el('p', null, [u.linkSentence[0], el('a', { href: '#components', text: u.linkSentence[1] }), u.linkSentence[2]])]),
        el('div', { class: 'comp' }, [el('h3', { text: u.tags }), tagList(['Bitcoin', 'AI', 'Software Engineering', 'Banking'].map(function (x, i) { return [t.posts[0].tags[0], t.posts[1].tags[0], t.posts[2].tags[1], t.posts[0].tags[1]][i]; }), ['Bitcoin', 'AI', 'Software Engineering', 'Banking'])]),
        el('div', { class: 'comp' }, [el('h3', { text: u.quote }), demoQuote]),
        el('div', { class: 'comp comp-wide' }, [el('h3', { text: u.code }), el('pre', { tabindex: '0', 'aria-label': 'js' }, [el('code', { text: 'function fnv1a(str) {\n  let h = 0x811c9dc5;\n  for (const ch of str) {\n    h ^= ch.charCodeAt(0);\n    h = Math.imul(h, 0x01000193) >>> 0;\n  }\n  return h;\n}' })])]),
        el('div', { class: 'comp comp-wide' }, [el('h3', { text: u.card }), el('div', { class: 'mosaic one' }, [postTile(3)])])
      ])
    ], 'sheet'));

    main.appendChild(section('signature', u.anatomy, [
      el('p', { text: u.anatomyText }),
      el('div', { class: 'seed-lab' }, [
        el('div', { class: 'field' }, [el('label', { for: 'seed-input', text: u.field }), input, el('p', { id: 'seed-help', class: 'small', text: u.fieldHelp })]),
        demoTile
      ])
    ], 'sheet'));
  }

  /* ---------- chrome ---------- */

  function renderChrome() {
    var t = T(), u = U();
    root.setAttribute('lang', lang);
    document.querySelector('[data-ui="skip"]').textContent = u.skip;
    document.querySelector('[data-notice]').textContent = t.sampleNotice;
    var nav = document.getElementById('nav');
    nav.setAttribute('aria-label', u.main);
    nav.textContent = '';
    var items = [['home', 'index.html'], ['projects', 'projects.html'], ['blog', 'index.html#writing'], ['about', 'index.html#about'], ['contact', 'index.html#contact']];
    nav.appendChild(el('ul', null, items.map(function (it) {
      var a = el('a', { href: it[1], text: t.nav[it[0]] });
      if ((it[0] === 'home' && page === 'home') || (it[0] === 'projects' && page === 'projects') || (it[0] === 'blog' && page === 'article')) a.setAttribute('aria-current', 'page');
      return el('li', null, [a]);
    })));
    var lt = document.getElementById('lang-toggle');
    lt.textContent = u.langButton;
    lt.setAttribute('lang', lang === 'en' ? 'de' : 'en');

    var f = document.getElementById('footer');
    f.textContent = '';
    f.appendChild(el('div', { class: 'footer-inner' }, [
      el('nav', { 'aria-label': u.pages }, [el('ul', null, [
        ['index.html', u.home], ['article.html', u.article], ['projects.html', u.projectsTitle], ['system.html', u.system], ['../index.html', u.overview]
      ].map(function (x) { return el('li', null, [el('a', { href: x[0], text: x[1] })]); }))]),
      el('ul', { class: 'legal' }, [
        el('li', null, [el('a', { href: '#', text: t.footer.imprint })]),
        el('li', null, [el('a', { href: '#', text: t.footer.privacy })]),
        el('li', null, [el('a', { href: '#', text: t.footer.rss })])
      ]),
      el('p', { class: 'small', text: t.footer.copyright })
    ]));
    document.querySelectorAll('[data-seed]').forEach(function (n) { n.innerHTML = patternSVG(n.getAttribute('data-seed'), 3, 3); });
  }

  function applyTheme() {
    root.setAttribute('data-theme', theme);
    document.getElementById('theme-toggle').textContent = theme === 'dark' ? U().themeLight : U().themeDark;
  }

  function render() {
    renderChrome();
    applyTheme();
    var main = document.getElementById('main');
    main.textContent = '';
    ({ home: renderHome, article: renderArticle, projects: renderProjects, system: renderSystem })[page](main);
  }

  document.getElementById('lang-toggle').addEventListener('click', function () {
    lang = lang === 'en' ? 'de' : 'en';
    store('preview-lang', lang);
    render();
  });
  document.getElementById('theme-toggle').addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    store('preview-theme', theme);
    applyTheme();
  });

  render();
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
