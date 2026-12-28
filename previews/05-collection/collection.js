// 05 Collection: renders the shared sample content as a small museum of work.
// Every project and post is an object with a museum label and an inventory number.
(function () {
  'use strict';

  var C = window.SITE_CONTENT;
  var root = document.documentElement;
  var page = document.body.dataset.page;
  var params = new URLSearchParams(location.search);

  // ---- state -------------------------------------------------------------
  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }
  function pick(name, allowed, fallback) {
    var q = params.get(name);
    if (allowed.indexOf(q) >= 0) return q;
    var s = stored('preview-' + name);
    return allowed.indexOf(s) >= 0 ? s : fallback;
  }
  var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var lang = pick('lang', ['en', 'de'], 'en');
  var theme = pick('theme', ['light', 'dark'], systemDark ? 'dark' : 'light');

  // ---- interface strings (only the preview's own chrome) ------------------
  var UI = {
    en: {
      skip: 'Skip to content',
      house: 'The collection of',
      system: 'Design system',
      overview: 'All previews',
      langBtn: 'Deutsch', langLabel: 'Auf Deutsch lesen',
      dark: 'Dark room', light: 'Light room',
      themeLabelDark: 'Switch to dark mode', themeLabelLight: 'Switch to light mode',
      inv: 'Inv.', material: 'Material', status: 'Status', minutes: function (n) { return n + ' min reading'; },
      works: 'Selected works',
      worksNote: 'Three pieces from the workshop, hung in the order they were made.',
      writing: 'Latest writing',
      writingNote: 'Shorter pieces on paper. The newest one is on display in full.',
      allWorks: 'All works in the collection',
      portraitTitle: 'Portrait of the curator',
      portraitMaterial: 'Placeholder, no photograph yet',
      placeholder: 'Placeholder',
      visit: 'Visitor information',
      visitText: 'Questions about a piece, or about working together? I answer every message myself.',
      cvTitle: 'Curriculum vitae',
      cvText: 'A CV is available on request. This preview only links a placeholder.',
      contactTitle: 'Contact',
      contactText: 'Write a short note; the address on the live site will replace this placeholder.',
      contents: 'In this text',
      older: 'Older text', newer: 'Back to the collection',
      readFull: 'Read the full text',
      projectsIntro: 'Each work hangs with its full label: what it is, what it is made of and where it stands today.',
      sysTitle: 'Design system',
      sysIntro: 'The data sheet of the Collection direction: tokens, type and the parts every page is built from.',
      colour: 'Colour tokens', token: 'Token', lightMode: 'Light', darkMode: 'Dark', use: 'Use',
      type: 'Type scale', spacing: 'Spacing', components: 'Components',
      buttons: 'Buttons', links: 'Links', tags: 'Material line (tags)', cards: 'Museum label (card)',
      quote: 'Quote', code: 'Code', form: 'Form field',
      primary: 'Get in touch', secondary: 'See projects',
      linkSample: 'A link inside running text looks like this, and it keeps its underline.',
      fieldLabel: 'Your name', fieldHint: 'Only used to reply to you.',
      inline: 'Inline code uses Azeret Mono:',
      tokenUse: {
        bg: 'Gallery wall, page background', surface: 'Label cards, code, inputs', text: 'Body and headings',
        muted: 'Dates, inventory numbers, captions', rule: 'Lines and object frames, fill only', accent: 'Links and focus only'
      }
    },
    de: {
      skip: 'Zum Inhalt springen',
      house: 'Die Sammlung von',
      system: 'Design-System',
      overview: 'Alle Vorschauen',
      langBtn: 'English', langLabel: 'Read in English',
      dark: 'Dunkler Raum', light: 'Heller Raum',
      themeLabelDark: 'Dunkelmodus einschalten', themeLabelLight: 'Hellmodus einschalten',
      inv: 'Inv.', material: 'Material', status: 'Stand', minutes: function (n) { return n + ' Min. Lesezeit'; },
      works: 'Ausgewählte Arbeiten',
      worksNote: 'Drei Stücke aus der Werkstatt, gehängt in der Reihenfolge, in der sie entstanden sind.',
      writing: 'Neueste Texte',
      writingNote: 'Kürzere Arbeiten auf Papier. Die neueste ist vollständig ausgestellt.',
      allWorks: 'Alle Arbeiten der Sammlung',
      portraitTitle: 'Porträt des Kurators',
      portraitMaterial: 'Platzhalter, noch kein Foto',
      placeholder: 'Platzhalter',
      visit: 'Besucherinformation',
      visitText: 'Fragen zu einem Stück oder zur Zusammenarbeit? Ich beantworte jede Nachricht selbst.',
      cvTitle: 'Lebenslauf',
      cvText: 'Ein Lebenslauf ist auf Anfrage erhältlich. Diese Vorschau verlinkt nur einen Platzhalter.',
      contactTitle: 'Kontakt',
      contactText: 'Schreiben Sie eine kurze Nachricht; die Adresse der echten Seite ersetzt diesen Platzhalter.',
      contents: 'In diesem Text',
      older: 'Älterer Text', newer: 'Zurück zur Sammlung',
      readFull: 'Ganzen Text lesen',
      projectsIntro: 'Jede Arbeit hängt mit vollständigem Etikett: was sie ist, woraus sie besteht und wo sie heute steht.',
      sysTitle: 'Design-System',
      sysIntro: 'Das Datenblatt der Richtung Collection: Tokens, Schrift und die Bausteine, aus denen jede Seite besteht.',
      colour: 'Farbtokens', token: 'Token', lightMode: 'Hell', darkMode: 'Dunkel', use: 'Einsatz',
      type: 'Schriftgrößen', spacing: 'Abstände', components: 'Bausteine',
      buttons: 'Schaltflächen', links: 'Links', tags: 'Materialzeile (Tags)', cards: 'Museumsetikett (Karte)',
      quote: 'Zitat', code: 'Code', form: 'Formularfeld',
      primary: 'Kontakt aufnehmen', secondary: 'Projekte ansehen',
      linkSample: 'Ein Link im Fließtext sieht so aus und behält seine Unterstreichung.',
      fieldLabel: 'Ihr Name', fieldHint: 'Wird nur für die Antwort verwendet.',
      inline: 'Inline-Code nutzt Azeret Mono:',
      tokenUse: {
        bg: 'Galeriewand, Seitenhintergrund', surface: 'Etiketten, Code, Eingabefelder', text: 'Fließtext und Überschriften',
        muted: 'Daten, Inventarnummern, Bildunterschriften', rule: 'Linien und Rahmen, nur Fläche', accent: 'Nur Links und Fokus'
      }
    }
  };

  var TOKENS = [
    ['bg', '#E9EAEC', '#1E2023'],
    ['surface', '#FFFFFF', '#2A2D31'],
    ['text', '#222428', '#ECEDEF'],
    ['muted', '#50545B', '#B0B4BA'],
    ['rule', '#C4C7CC', '#3E4248'],
    ['accent', '#2338C8', '#9AA8FF']
  ];

  // ---- helpers -----------------------------------------------------------
  function h(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (attrs[k] === null || attrs[k] === undefined) continue;
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'cls') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) e.appendChild(x); });
      else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }
  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function year(iso) { return iso.slice(0, 4); }
  function slug(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  // Inventory numbers are the item's real position in the collection:
  // projects are accessions 01–03, posts follow in the order they were written (oldest first).
  function projectInv(i) { return '2026.' + pad(i + 1); }
  function postInv(t, i) { return '2026.' + pad(t.projects.length + (t.posts.length - i)); }

  // ---- placeholder objects (SVG, drawn in the wall's own greys) -----------
  var SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  var DRAW = {
    // custody policy engine: a key held between nested frames (approvals)
    'custody-policy-engine': function (g) {
      g.appendChild(s('rect', { x: 40, y: 40, width: 320, height: 220, class: 'o-line' }));
      g.appendChild(s('rect', { x: 80, y: 75, width: 240, height: 150, class: 'o-line' }));
      g.appendChild(s('rect', { x: 120, y: 110, width: 160, height: 80, class: 'o-fill-soft' }));
      g.appendChild(s('circle', { cx: 170, cy: 150, r: 18, class: 'o-fill' }));
      g.appendChild(s('rect', { x: 186, y: 145, width: 70, height: 10, class: 'o-fill' }));
      g.appendChild(s('rect', { x: 236, y: 155, width: 8, height: 14, class: 'o-fill' }));
      g.appendChild(s('rect', { x: 222, y: 155, width: 8, height: 10, class: 'o-fill' }));
    },
    // review assistant: a page of text lines with two marked passages
    'review-assistant': function (g) {
      g.appendChild(s('rect', { x: 110, y: 30, width: 180, height: 240, class: 'o-paper' }));
      for (var i = 0; i < 11; i++) {
        var w = [140, 128, 150, 96, 140, 150, 118, 140, 132, 80, 144][i];
        g.appendChild(s('rect', { x: 130, y: 56 + i * 18, width: w, height: 5, class: (i === 3 || i === 7) ? 'o-fill' : 'o-fill-soft' }));
      }
      g.appendChild(s('line', { x1: 300, y1: 110, x2: 340, y2: 110, class: 'o-line' }));
      g.appendChild(s('line', { x1: 300, y1: 182, x2: 340, y2: 182, class: 'o-line' }));
      g.appendChild(s('circle', { cx: 346, cy: 110, r: 5, class: 'o-fill' }));
      g.appendChild(s('circle', { cx: 346, cy: 182, r: 5, class: 'o-fill' }));
    },
    // ledger replay: a column of booking rows, one replayed below
    'ledger-replay': function (g) {
      for (var i = 0; i < 7; i++) {
        g.appendChild(s('rect', { x: 60, y: 40 + i * 28, width: 280, height: 18, class: i === 4 ? 'o-fill' : 'o-fill-soft' }));
        g.appendChild(s('rect', { x: 60, y: 40 + i * 28, width: 40, height: 18, class: 'o-fill-mid' }));
      }
      g.appendChild(s('path', { d: 'M 350 160 C 380 160 380 250 340 250 L 100 250', class: 'o-line' }));
      g.appendChild(s('path', { d: 'M 112 242 L 100 250 L 112 258', class: 'o-line' }));
    },
    portrait: function (g) {
      g.appendChild(s('rect', { x: 70, y: 30, width: 260, height: 300, class: 'o-paper' }));
      g.appendChild(s('circle', { cx: 200, cy: 140, r: 56, class: 'o-fill-soft' }));
      g.appendChild(s('path', { d: 'M 105 330 C 110 250 150 215 200 215 C 250 215 290 250 295 330 Z', class: 'o-fill-soft' }));
    },
    diagram: function (g) {
      var xs = [40, 150, 260];
      xs.forEach(function (x, i) {
        g.appendChild(s('rect', { x: x, y: 115, width: 90, height: 60, class: i === 2 ? 'o-fill' : 'o-line' }));
        if (i < 2) {
          g.appendChild(s('line', { x1: x + 90, y1: 145, x2: x + 110, y2: 145, class: 'o-line' }));
          g.appendChild(s('path', { d: 'M ' + (x + 104) + ' 139 L ' + (x + 110) + ' 145 L ' + (x + 104) + ' 151', class: 'o-line' }));
        }
      });
      g.appendChild(s('circle', { cx: 195, cy: 80, r: 10, class: 'o-fill-mid' }));
      g.appendChild(s('circle', { cx: 225, cy: 80, r: 10, class: 'o-fill-mid' }));
    }
  };
  function object(kind, label, ui, size) {
    var tall = kind === 'portrait';
    var svg = s('svg', { viewBox: tall ? '0 0 400 360' : '0 0 400 300', 'aria-hidden': 'true', focusable: 'false' });
    var g = s('g', {});
    (DRAW[kind] || DRAW.diagram)(g);
    svg.appendChild(g);
    return h('figure', { cls: 'object object--' + (size || 'm') + (tall ? ' object--tall' : '') },
      h('div', { cls: 'object__mount', role: 'img', 'aria-label': label },
        svg,
        h('span', { cls: 'object__ph', 'aria-hidden': 'true', text: ui.placeholder })
      )
    );
  }

  // The signature: a museum label with title, year, material, wall text and inventory number.
  function label(o, ui) {
    var titleEl = o.href
      ? h(o.level || 'h3', { cls: 'label__title' }, h('a', { href: o.href, text: o.title }))
      : h(o.level || 'h3', { cls: 'label__title', text: o.title });
    return h('div', { cls: 'label' + (o.large ? ' label--large' : '') },
      titleEl,
      o.year ? h('p', { cls: 'label__year', text: o.year }) : null,
      o.material ? h('p', { cls: 'label__material' }, h('span', { cls: 'label__key', text: ui.material + ' ' }), o.material) : null,
      o.status ? h('p', { cls: 'label__material' }, h('span', { cls: 'label__key', text: ui.status + ' ' }), o.status) : null,
      o.text ? h('p', { cls: 'label__text', text: o.text }) : null,
      o.links ? h('ul', { cls: 'label__links' }, o.links.map(function (l) { return h('li', {}, h('a', { href: l.href, text: l.label })); })) : null,
      h('p', { cls: 'label__inv', text: ui.inv + ' ' + o.inv })
    );
  }

  // ---- chrome ------------------------------------------------------------
  function masthead(t, ui) {
    var links = [
      ['home', 'index.html', t.nav.home],
      ['projects', 'projects.html', t.nav.projects],
      ['article', 'article.html', t.nav.blog],
      ['system', 'system.html', ui.system]
    ];
    var nav = h('nav', { cls: 'nav', 'aria-label': lang === 'de' ? 'Hauptnavigation' : 'Main' },
      h('ul', {}, links.map(function (l) {
        return h('li', {}, h('a', { href: l[1], text: l[2], 'aria-current': page === l[0] ? 'page' : null }));
      }))
    );
    var tools = h('div', { cls: 'tools' },
      h('button', { type: 'button', cls: 'tool', 'data-action': 'toggle-lang', lang: lang === 'en' ? 'de' : 'en', 'aria-label': ui.langLabel, text: ui.langBtn }),
      h('button', { type: 'button', cls: 'tool', 'data-action': 'toggle-theme', text: theme === 'dark' ? ui.light : ui.dark })
    );
    var house = h('a', { cls: 'house', href: 'index.html' },
      h('span', { cls: 'house__pre', text: ui.house }),
      h('span', { cls: 'house__name', text: t.hero.name })
    );
    var mh = document.getElementById('masthead');
    mh.textContent = '';
    mh.appendChild(h('div', { cls: 'masthead__inner' }, house, nav, tools));
    mh.appendChild(h('p', { cls: 'notice', role: 'note', text: t.sampleNotice }));
  }
  function colophon(t, ui) {
    var f = document.getElementById('colophon');
    f.textContent = '';
    f.appendChild(h('div', { cls: 'colophon__inner' },
      h('p', { cls: 'colophon__copy', text: t.footer.copyright }),
      h('ul', { cls: 'colophon__links' },
        h('li', {}, h('a', { href: '#', text: t.footer.imprint })),
        h('li', {}, h('a', { href: '#', text: t.footer.privacy })),
        h('li', {}, h('a', { href: '#', text: t.footer.rss })),
        h('li', {}, h('a', { href: 'system.html', text: ui.system })),
        h('li', {}, h('a', { href: '../index.html', text: ui.overview }))
      )
    ));
  }

  // ---- pages -------------------------------------------------------------
  function projectPiece(t, ui, p, i, opts) {
    return h('article', { cls: 'piece piece--' + (i + 1) },
      object(p.id, p.title + '. ' + ui.placeholder + '.', ui, opts && opts.size),
      label({
        title: p.title, href: opts && opts.full ? null : 'projects.html#' + p.id, year: '2026',
        material: p.tags.join(', '), status: opts && opts.full ? p.status : null,
        text: p.summary, links: opts && opts.full ? p.links : null, inv: projectInv(i), large: opts && opts.full, level: opts && opts.full ? 'h2' : 'h3'
      }, ui)
    );
  }
  function postLabel(t, ui, p, i, level) {
    return h('article', { cls: 'sheet sheet--' + (i + 1) },
      label({
        title: p.title, href: i === 0 ? 'article.html' : '#', level: level,
        year: fmtDate(p.date) + ', ' + ui.minutes(p.readingMinutes),
        material: p.tags.join(', '), text: p.excerpt, inv: postInv(t, i)
      }, ui)
    );
  }

  function home(t, ui, main) {
    var ctas = h('ul', { cls: 'ctas' }, t.hero.ctas.map(function (c, i) {
      return h('li', {}, h('a', { cls: 'btn' + (i === 0 ? ' btn--primary' : ''), href: c.href, text: c.label }));
    }));
    main.appendChild(h('section', { cls: 'hall', 'aria-labelledby': 'hall-title' },
      h('div', { cls: 'hall__text' },
        h('h1', { id: 'hall-title', cls: 'hall__name', text: t.hero.name }),
        h('p', { cls: 'hall__role', text: t.hero.role }),
        h('p', { cls: 'hall__intro', text: t.hero.intro }),
        ctas
      ),
      h('div', { cls: 'piece piece--portrait' },
        object('portrait', ui.portraitTitle + '. ' + ui.placeholder + '.', ui, 'portrait'),
        label({ title: ui.portraitTitle, level: 'p', year: '2026', material: ui.portraitMaterial, inv: '2026.00' }, ui)
      )
    ));

    main.appendChild(h('section', { cls: 'room', 'aria-labelledby': 'works-title' },
      h('header', { cls: 'room__head' },
        h('h2', { id: 'works-title', text: ui.works }),
        h('p', { text: ui.worksNote })
      ),
      h('div', { cls: 'wall' }, t.projects.map(function (p, i) { return projectPiece(t, ui, p, i); })),
      h('p', { cls: 'room__more' }, h('a', { href: 'projects.html', text: ui.allWorks }))
    ));

    main.appendChild(h('section', { cls: 'room', 'aria-labelledby': 'writing-title' },
      h('header', { cls: 'room__head' },
        h('h2', { id: 'writing-title', text: ui.writing }),
        h('p', { text: ui.writingNote })
      ),
      h('div', { cls: 'sheets' }, t.posts.map(function (p, i) { return postLabel(t, ui, p, i); }))
    ));

    main.appendChild(h('section', { cls: 'room room--note', 'aria-labelledby': 'about-title' },
      h('div', { cls: 'note' },
        h('h2', { id: 'about-title', text: t.about.title }),
        h('p', { cls: 'note__text', text: t.about.text })
      ),
      h('div', { cls: 'note note--now' },
        h('h2', { text: t.now.title }),
        h('ul', { cls: 'now' }, t.now.items.map(function (x) { return h('li', { text: x }); }))
      )
    ));

    main.appendChild(h('section', { cls: 'desk', id: 'contact', 'aria-labelledby': 'desk-title' },
      h('h2', { id: 'desk-title', text: ui.visit }),
      h('p', { cls: 'desk__lead', text: ui.visitText }),
      h('div', { cls: 'desk__cards' },
        h('div', { cls: 'label', id: 'cv' },
          h('h3', { cls: 'label__title', text: ui.cvTitle }),
          h('p', { cls: 'label__text', text: ui.cvText }),
          h('p', {}, h('a', { href: '#cv', text: t.hero.ctas[1].label }))
        ),
        h('div', { cls: 'label' },
          h('h3', { cls: 'label__title', text: ui.contactTitle }),
          h('p', { cls: 'label__text', text: ui.contactText }),
          h('p', {}, h('a', { cls: 'btn btn--primary', href: '#contact', text: t.hero.ctas[2].label }))
        )
      )
    ));
  }

  function articlePage(t, ui, main) {
    var a = t.article;
    var toc = h('ol', { cls: 'toc__list' });
    var body = h('div', { cls: 'essay__body' });
    var figN = 0;
    a.blocks.forEach(function (b) {
      if (b.type === 'h2') {
        var id = slug(b.text);
        body.appendChild(h('h2', { id: id, text: b.text }));
        toc.appendChild(h('li', {}, h('a', { href: '#' + id, text: b.text })));
      } else if (b.type === 'p') {
        body.appendChild(h('p', { text: b.text }));
      } else if (b.type === 'ul') {
        body.appendChild(h('ul', { cls: 'essay__list' }, b.items.map(function (x) { return h('li', { text: x }); })));
      } else if (b.type === 'quote') {
        body.appendChild(h('blockquote', { cls: 'wallquote' }, h('p', { text: b.text })));
      } else if (b.type === 'code') {
        body.appendChild(h('pre', { cls: 'code', tabindex: '0', 'aria-label': b.lang }, h('code', { text: b.code })));
      } else if (b.type === 'image') {
        figN++;
        var f = object('diagram', b.alt, ui, 'wide');
        f.appendChild(h('figcaption', { cls: 'label label--caption' },
          h('p', { cls: 'label__text', text: b.caption }),
          h('p', { cls: 'label__inv', text: ui.inv + ' ' + postInv(t, 0) + '.' + figN })
        ));
        body.appendChild(f);
      }
    });

    main.appendChild(h('article', { cls: 'essay' },
      h('header', { cls: 'essay__head' },
        label({ title: a.title, level: 'h1', year: fmtDate(a.date) + ', ' + ui.minutes(a.readingMinutes), material: a.tags.join(', '), inv: postInv(t, 0), large: true }, ui)
      ),
      h('nav', { cls: 'toc', 'aria-labelledby': 'toc-title' },
        h('h2', { id: 'toc-title', cls: 'toc__title', text: ui.contents }), toc
      ),
      body,
      h('nav', { cls: 'pager', 'aria-label': lang === 'de' ? 'Weitere Texte' : 'More writing' },
        h('a', { cls: 'pager__link', href: '#', rel: 'prev' },
          h('span', { cls: 'pager__dir', text: ui.older }), h('span', { cls: 'pager__title', text: t.posts[1].title })),
        h('a', { cls: 'pager__link pager__link--next', href: 'index.html' },
          h('span', { cls: 'pager__dir', text: ui.newer }), h('span', { cls: 'pager__title', text: t.hero.name }))
      )
    ));
  }

  function projectsPage(t, ui, main) {
    main.appendChild(h('header', { cls: 'room__head room__head--page' },
      h('h1', { text: t.nav.projects }),
      h('p', { text: ui.projectsIntro })
    ));
    main.appendChild(h('div', { cls: 'gallery' }, t.projects.map(function (p, i) {
      var piece = projectPiece(t, ui, p, i, { full: true, size: 'l' });
      piece.id = p.id;
      return piece;
    })));
  }

  function systemPage(t, ui, main) {
    main.appendChild(h('header', { cls: 'room__head room__head--page' },
      h('h1', { text: ui.sysTitle }), h('p', { text: ui.sysIntro })));

    var rows = TOKENS.map(function (tk) {
      return h('tr', {},
        h('th', { scope: 'row' }, h('code', { text: '--' + tk[0] })),
        h('td', {}, h('span', { cls: 'swatch', style: 'background:' + tk[1] }), tk[1]),
        h('td', {}, h('span', { cls: 'swatch', style: 'background:' + tk[2] }), tk[2]),
        h('td', { text: ui.tokenUse[tk[0]] })
      );
    });
    var sec = function (title, id) { return h('section', { cls: 'spec', 'aria-labelledby': id }, h('h2', { id: id, text: title })); };

    var colour = sec(ui.colour, 's-colour');
    colour.appendChild(h('div', { cls: 'table-wrap' },
      h('table', { cls: 'tokens' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: ui.token }), h('th', { scope: 'col', text: ui.lightMode }), h('th', { scope: 'col', text: ui.darkMode }), h('th', { scope: 'col', text: ui.use }))),
        h('tbody', {}, rows))));
    main.appendChild(colour);

    var type = sec(ui.type, 's-type');
    [
      ['t-display', 'Familjen Grotesk 700, 4.5rem / 0.95', t.hero.name],
      ['t-h2', 'Familjen Grotesk 700, 2rem / 1.1', ui.works],
      ['t-h3', 'Familjen Grotesk 700, 1.125rem / 1.25', t.projects[0].title],
      ['t-lead', 'Petrona 400, 1.375rem / 1.5', t.hero.role],
      ['t-body', 'Petrona 400, 1.125rem / 1.6', t.about.text],
      ['t-small', 'Familjen Grotesk 500, 0.875rem / 1.4, tabular figures', ui.inv + ' 2026.08, ' + fmtDate(t.posts[0].date)]
    ].forEach(function (r) {
      type.appendChild(h('div', { cls: 'typerow' }, h('p', { cls: 'typerow__spec', text: r[1] }), h('p', { cls: r[0], text: r[2] })));
    });
    main.appendChild(type);

    var sp = sec(ui.spacing, 's-space');
    sp.appendChild(h('ul', { cls: 'spacing' }, [['--s1', 0.25], ['--s2', 0.5], ['--s3', 1], ['--s4', 1.5], ['--s5', 2.5], ['--s6', 4], ['--s7', 7]].map(function (x) {
      return h('li', {}, h('span', { cls: 'spacing__bar', style: 'width:' + x[1] + 'rem' }), h('code', { text: x[0] }), ' ' + x[1] + 'rem');
    })));
    main.appendChild(sp);

    var comp = sec(ui.components, 's-comp');
    var grid = h('div', { cls: 'specimens' });
    var spec = function (title, node) { return h('div', { cls: 'specimen' }, h('h3', { cls: 'specimen__title', text: title }), node); };
    grid.appendChild(spec(ui.buttons, h('p', { cls: 'ctas' }, h('a', { cls: 'btn btn--primary', href: '#contact', text: ui.primary }), ' ', h('a', { cls: 'btn', href: 'projects.html', text: ui.secondary }))));
    grid.appendChild(spec(ui.links, h('p', { cls: 'body-sample' }, h('a', { href: 'article.html', text: ui.linkSample }))));
    grid.appendChild(spec(ui.tags, h('p', { cls: 'label__material' }, h('span', { cls: 'label__key', text: ui.material + ' ' }), t.projects[0].tags.join(', '))));
    grid.appendChild(spec(ui.cards, label({ title: t.projects[1].title, year: '2026', material: t.projects[1].tags.join(', '), text: t.projects[1].summary, inv: projectInv(1) }, ui)));
    var q = t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0];
    grid.appendChild(spec(ui.quote, h('blockquote', { cls: 'wallquote' }, h('p', { text: q.text }))));
    var c = t.article.blocks.filter(function (b) { return b.type === 'code'; })[0];
    grid.appendChild(spec(ui.code, h('div', {},
      h('p', { cls: 'body-sample' }, ui.inline + ' ', h('code', { text: 'needsSecondApproval()' })),
      h('pre', { cls: 'code', tabindex: '0', 'aria-label': c.lang }, h('code', { text: c.code.split('\n').slice(0, 4).join('\n') })))));
    grid.appendChild(spec(ui.form, h('div', { cls: 'field' },
      h('label', { for: 'f-name', text: ui.fieldLabel }),
      h('input', { id: 'f-name', type: 'text', autocomplete: 'name', 'aria-describedby': 'f-hint' }),
      h('p', { id: 'f-hint', cls: 'field__hint', text: ui.fieldHint }))));
    comp.appendChild(grid);
    main.appendChild(comp);
  }

  // ---- render --------------------------------------------------------------
  function render() {
    var t = C[lang];
    var ui = UI[lang];
    root.lang = lang;
    root.dataset.theme = theme;
    var titles = { home: t.hero.name, article: t.article.title, projects: t.nav.projects, system: ui.system };
    document.title = titles[page] + (page === 'home' ? '' : ' | ' + t.hero.name);
    var skip = document.querySelector('.skip');
    if (skip) skip.textContent = ui.skip;

    masthead(t, ui);
    var main = document.getElementById('main');
    main.textContent = '';
    if (page === 'home') home(t, ui, main);
    else if (page === 'article') articlePage(t, ui, main);
    else if (page === 'projects') projectsPage(t, ui, main);
    else systemPage(t, ui, main);
    colophon(t, ui);
  }

  document.addEventListener('click', function (ev) {
    var target = ev.target.closest('[data-action]');
    if (!target) return;
    var action = target.dataset.action;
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
