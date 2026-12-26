/* Drawing Sheet preview: renders the shared sample content into a framed
   technical drawing. Text is always inserted with textContent. */
(function () {
  'use strict';

  var CONTENT = window.SITE_CONTENT;
  var root = document.documentElement;
  var PAGE = document.body.getAttribute('data-page');
  var SHEETS = ['index', 'projects', 'article', 'system'];
  var SVGNS = 'http://www.w3.org/2000/svg';

  var UI = {
    en: {
      name: 'Name', subject: 'Subject', rev: 'Rev.', date: 'Date', sheet: 'Sheet', note: 'Note',
      language: 'Language', mode: 'Mode', set: 'Set', directions: 'All ten directions',
      sheetNames: { index: 'Home', projects: 'Projects', article: 'Article', system: 'Design system' },
      sheetNav: 'Sheets', mainNav: 'Main', of: 'of',
      toDark: 'Blueprint (dark)', toLight: 'Drafting film (light)',
      toDarkLabel: 'Switch to dark mode', toLightLabel: 'Switch to light mode',
      langButton: 'Deutsch', langLabel: 'Switch to German',
      selected: 'Selected projects', latest: 'Latest writing',
      nProjects: function (n) { return n + ' projects'; },
      nPosts: function (n) { return n + ' posts, newest first'; },
      allProjects: 'All projects', readArticle: 'Read the article',
      status: 'Status', stack: 'Topics and stack', links: 'Links',
      revCols: ['Rev.', 'Date', 'Description', 'Reading time'],
      minutes: function (n) { return n + ' min'; },
      latestRev: 'Latest revision',
      portrait: 'Detail A', portraitCaption: 'Portrait placeholder, scale 2:1',
      view: function (t) { return 'View of ' + t + ' (placeholder image)'; },
      viewLabel: 'View, placeholder',
      contactTitle: 'Get in touch',
      contactText: 'If you work on custody, policy engines or AI in regulated teams, I would like to hear from you. I usually reply within a few days.',
      contactLink: 'Write an email', contactAddr: 'hello@example.com (placeholder)',
      cvTitle: 'CV', cvText: 'A one-page CV is available on request (placeholder).',
      contents: 'Contents', published: 'Published', reading: 'Reading time', tags: 'Tags',
      older: 'Older post', newer: 'Newer', backToWriting: 'All writing on the home sheet',
      projectsIntro: 'Three sample projects, each drawn as one part: what it does, what it is made of and where it stands.',
      systemTitle: 'Design system', systemIntro: 'The data sheet of this direction: tokens, type, spacing and the parts every page is assembled from.',
      sys: {
        colours: 'Colour tokens', type: 'Type scale', spacing: 'Spacing', lines: 'Line weights', components: 'Components',
        token: 'Token', light: 'Light, drafting film', dark: 'Dark, blueprint', use: 'Use',
        uses: {
          bg: 'Page background', surface: 'Cells, cards, code', text: 'Body text, frame', muted: 'Labels, meta data',
          grid: 'Grid, rules (fill only)', accent: 'Revision marks, focus, hover', highlight: 'Marker highlight (dark text on it)'
        },
        typeRows: [
          ['Display', 'Barlow Condensed 600'], ['Heading 2', 'Barlow Condensed 600'], ['Heading 3', 'Barlow Condensed 600'],
          ['Body', 'Barlow 400'], ['Small, meta', 'Barlow 500, tabular figures'], ['Code', 'JetBrains Mono 400']
        ],
        sample: 'Policies as code, reviewed like code',
        buttons: 'Buttons', primary: 'Primary action', secondary: 'Secondary action', disabled: 'Disabled',
        linksTitle: 'Links', linkText: 'An inline link inside running text', linkSentence: 'Read more in ',
        tagsTitle: 'Tags', card: 'Card', quote: 'Quote', code: 'Code', field: 'Form field',
        fieldLabel: 'Email address', fieldHint: 'Placeholder field, nothing is sent.', fieldPlaceholder: 'name@example.com',
        highlightTitle: 'Highlight', highlightText: 'Marker yellow is reserved for the one thing that matters on a sheet.',
        lineRows: [['Frame', '2 px'], ['Cell rule', '1 px'], ['Grid', '1 px, grid token'], ['Revision cloud', '1.5 px, accent']],
        focusNote: 'Focus: 2 px accent outline with 3 px offset on every interactive part.'
      }
    },
    de: {
      name: 'Name', subject: 'Gegenstand', rev: 'Rev.', date: 'Datum', sheet: 'Blatt', note: 'Hinweis',
      language: 'Sprache', mode: 'Modus', set: 'Satz', directions: 'Alle zehn Richtungen',
      sheetNames: { index: 'Start', projects: 'Projekte', article: 'Artikel', system: 'Designsystem' },
      sheetNav: 'Blätter', mainNav: 'Hauptnavigation', of: 'von',
      toDark: 'Blaupause (dunkel)', toLight: 'Zeichenfolie (hell)',
      toDarkLabel: 'Zum dunklen Modus wechseln', toLightLabel: 'Zum hellen Modus wechseln',
      langButton: 'English', langLabel: 'Auf Englisch umschalten',
      selected: 'Ausgewählte Projekte', latest: 'Neueste Artikel',
      nProjects: function (n) { return n + ' Projekte'; },
      nPosts: function (n) { return n + ' Artikel, neueste zuerst'; },
      allProjects: 'Alle Projekte', readArticle: 'Artikel lesen',
      status: 'Status', stack: 'Themen und Technik', links: 'Links',
      revCols: ['Rev.', 'Datum', 'Beschreibung', 'Lesezeit'],
      minutes: function (n) { return n + ' Min.'; },
      latestRev: 'Neueste Revision',
      portrait: 'Detail A', portraitCaption: 'Platzhalter für ein Porträt, Maßstab 2:1',
      view: function (t) { return 'Ansicht von ' + t + ' (Platzhalterbild)'; },
      viewLabel: 'Ansicht, Platzhalter',
      contactTitle: 'Kontakt aufnehmen',
      contactText: 'Wenn Sie an Verwahrung, Regelwerken oder KI in regulierten Teams arbeiten, freue ich mich über eine Nachricht. Ich antworte meist innerhalb weniger Tage.',
      contactLink: 'E-Mail schreiben', contactAddr: 'hallo@example.com (Platzhalter)',
      cvTitle: 'Lebenslauf', cvText: 'Einen einseitigen Lebenslauf gibt es auf Anfrage (Platzhalter).',
      contents: 'Inhalt', published: 'Veröffentlicht', reading: 'Lesezeit', tags: 'Themen',
      older: 'Älterer Artikel', newer: 'Neuer', backToWriting: 'Alle Artikel auf dem Startblatt',
      projectsIntro: 'Drei Beispielprojekte, jedes als ein Bauteil gezeichnet: was es tut, woraus es besteht und wo es steht.',
      systemTitle: 'Designsystem', systemIntro: 'Das Datenblatt dieser Richtung: Tokens, Schrift, Abstände und die Bauteile, aus denen jede Seite besteht.',
      sys: {
        colours: 'Farbtokens', type: 'Schriftgrade', spacing: 'Abstände', lines: 'Linienstärken', components: 'Bausteine',
        token: 'Token', light: 'Hell, Zeichenfolie', dark: 'Dunkel, Blaupause', use: 'Verwendung',
        uses: {
          bg: 'Seitenhintergrund', surface: 'Zellen, Karten, Code', text: 'Fließtext, Rahmen', muted: 'Beschriftungen, Metadaten',
          grid: 'Raster, Linien (nur Fläche)', accent: 'Revisionszeichen, Fokus, Hover', highlight: 'Markierung (dunkle Schrift darauf)'
        },
        typeRows: [
          ['Display', 'Barlow Condensed 600'], ['Überschrift 2', 'Barlow Condensed 600'], ['Überschrift 3', 'Barlow Condensed 600'],
          ['Fließtext', 'Barlow 400'], ['Klein, Metadaten', 'Barlow 500, Tabellenziffern'], ['Code', 'JetBrains Mono 400']
        ],
        sample: 'Regeln als Code, geprüft wie Code',
        buttons: 'Schaltflächen', primary: 'Hauptaktion', secondary: 'Nebenaktion', disabled: 'Deaktiviert',
        linksTitle: 'Links', linkText: 'ein Link im laufenden Text', linkSentence: 'Mehr dazu in ',
        tagsTitle: 'Themen-Tags', card: 'Karte', quote: 'Zitat', code: 'Code', field: 'Formularfeld',
        fieldLabel: 'E-Mail-Adresse', fieldHint: 'Platzhalterfeld, es wird nichts gesendet.', fieldPlaceholder: 'name@example.com',
        highlightTitle: 'Markierung', highlightText: 'Markergelb ist dem einen Punkt vorbehalten, auf den es auf dem Blatt ankommt.',
        lineRows: [['Rahmen', '2 px'], ['Zellenlinie', '1 px'], ['Raster', '1 px, Raster-Token'], ['Revisionswolke', '1,5 px, Akzent']],
        focusNote: 'Fokus: 2 px Akzentrahmen mit 3 px Abstand an jedem bedienbaren Teil.'
      }
    }
  };

  var TOKENS = [
    ['bg', '#F4F5F6', '#0E2238'], ['surface', '#FFFFFF', '#143052'], ['text', '#1F2428', '#E6EEF5'],
    ['muted', '#555C63', '#A9BCD0'], ['grid', '#C9D0D6', '#2E5279'], ['accent', '#B3141F', '#FFD23F'],
    ['highlight', '#FFD23F', '#FFD23F']
  ];

  /* ---------- state ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };
  var query = new URLSearchParams(location.search);
  if (query.get('lang') === 'en' || query.get('lang') === 'de') store.set('preview-lang', query.get('lang'));
  if (query.get('theme') === 'light' || query.get('theme') === 'dark') store.set('preview-theme', query.get('theme'));
  var lang = root.getAttribute('lang') === 'de' ? 'de' : 'en';
  var theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

  /* ---------- helpers ---------- */
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'text') el.textContent = v;
        else if (k === 'class') el.className = v;
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, kid) {
    if (kid === undefined || kid === null || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(el, k); }); return; }
    el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  function s(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  }
  function slug(text) {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function time(iso) { return h('time', { datetime: iso, class: 'num', text: iso }); }
  function revLetter(i, total) { return String.fromCharCode(64 + total - i); } // newest = highest letter

  /* Dimension line: |<---- label ---->| spanning its container. */
  function dimension(label) {
    return h('div', { class: 'dim', 'aria-hidden': 'true' }, h('span', { class: 'dim-label', text: label }));
  }
  function section(id, title, dimLabel, body, extraClass) {
    var hid = id + '-title';
    return h('section', { id: id, class: 'block ' + (extraClass || ''), 'aria-labelledby': hid },
      h('div', { class: 'block-head' }, h('h2', { id: hid, text: title }), dimLabel ? dimension(dimLabel) : null),
      body);
  }
  function tagList(tags) {
    return h('ul', { class: 'tags' }, tags.map(function (t) { return h('li', { class: 'tag', text: t }); }));
  }
  function button(label, href, variant) {
    return h('a', { class: 'btn ' + (variant || ''), href: href, text: label });
  }

  /* Revision delta: triangle with the revision letter. */
  function delta(letter) {
    return s('svg', { class: 'delta', viewBox: '0 0 24 22', width: '24', height: '22', 'aria-hidden': 'true' },
      s('path', { d: 'M12 1.5 L22.5 20.5 L1.5 20.5 Z' }),
      (function () { var t = s('text', { x: '12', y: '17.5', 'text-anchor': 'middle' }); t.textContent = letter; return t; })());
  }

  /* Revision cloud: scalloped outline around an element, recomputed on resize. */
  function scallopPath(w, h2, target) {
    var d = 'M0 0';
    var sides = [[w, 0], [0, h2], [-w, 0], [0, -h2]];
    sides.forEach(function (v) {
      var len = Math.abs(v[0] || v[1]);
      var n = Math.max(2, Math.round(len / target));
      var dx = v[0] / n, dy = v[1] / n;
      var r = (len / n) * 0.62;
      for (var i = 0; i < n; i++) d += ' a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 0 1 ' + dx.toFixed(2) + ' ' + dy.toFixed(2);
    });
    return d + ' Z';
  }
  function cloud(el) {
    var pad = 7;
    var svg = s('svg', { class: 'cloud', 'aria-hidden': 'true', focusable: 'false' });
    var path = s('path', {});
    svg.appendChild(path);
    el.appendChild(svg);
    function draw() {
      var w = el.offsetWidth + pad * 2, ht = el.offsetHeight + pad * 2;
      var m = 6;
      svg.setAttribute('width', w + m * 2);
      svg.setAttribute('height', ht + m * 2);
      svg.setAttribute('viewBox', (-m) + ' ' + (-m) + ' ' + (w + m * 2) + ' ' + (ht + m * 2));
      path.setAttribute('d', scallopPath(w, ht, 22));
    }
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(el);
  }

  /* ---------- sheet frame ---------- */
  function edges() {
    var cols = [], rows = [];
    for (var i = 1; i <= 8; i++) cols.push(h('span', { text: String(i) }));
    'ABCDEF'.split('').forEach(function (l) { rows.push(h('span', { text: l })); });
    return [
      h('div', { class: 'edge edge-top', 'aria-hidden': 'true' }, cols.map(function (c) { return c.cloneNode(true); })),
      h('div', { class: 'edge edge-bottom', 'aria-hidden': 'true' }, cols),
      h('div', { class: 'edge edge-left', 'aria-hidden': 'true' }, rows.map(function (c) { return c.cloneNode(true); })),
      h('div', { class: 'edge edge-right', 'aria-hidden': 'true' }, rows)
    ];
  }

  /* Title block: identity, revision, sheet index (navigation) and both toggles. */
  function titleBlock(t, u) {
    var newest = t.posts[0];
    var sheetNo = SHEETS.indexOf(PAGE) + 1;
    function cell(label, cls) {
      var kids = Array.prototype.slice.call(arguments, 2);
      return h('div', { class: 'tb-cell ' + (cls || '') }, h('span', { class: 'tb-label', text: label }), kids);
    }
    var sheetLinks = h('ol', { class: 'tb-sheets' }, SHEETS.map(function (p, i) {
      return h('li', null, h('a', { href: p + '.html', 'aria-current': p === PAGE ? 'page' : null },
        h('span', { class: 'num', text: String(i + 1) }), ' ', u.sheetNames[p]));
    }));
    var navItems = [
      [t.nav.home, 'index.html'], [t.nav.projects, 'projects.html'], [t.nav.blog, 'index.html#writing'],
      [t.nav.about, 'index.html#about'], [t.nav.contact, 'index.html#contact']
    ];
    return h('header', { class: 'titleblock' },
      h('a', { class: 'skip', href: '#main', text: lang === 'de' ? 'Zum Inhalt springen' : 'Skip to content' }),
      cell(u.name, 'tb-name', h('a', { href: 'index.html', class: 'tb-home', text: t.hero.name })),
      cell(u.subject, 'tb-subject', h('span', { text: t.hero.role })),
      cell(u.rev, 'tb-rev', h('span', { class: 'num', text: revLetter(0, t.posts.length) })),
      cell(u.date, 'tb-date', time(newest.date)),
      cell(u.sheet, 'tb-sheet', h('span', { class: 'num tb-sheetno', text: sheetNo + ' / ' + SHEETS.length })),
      h('nav', { class: 'tb-cell tb-sheetnav', 'aria-label': u.sheetNav }, h('span', { class: 'tb-label', text: u.sheetNav }), sheetLinks),
      h('nav', { class: 'tb-cell tb-mainnav', 'aria-label': u.mainNav }, h('ul', null, navItems.map(function (n) {
        return h('li', null, h('a', { href: n[1], text: n[0] }));
      }))),
      cell(u.language, 'tb-lang', h('button', { type: 'button', class: 'tb-toggle', 'data-action': 'toggle-lang', lang: lang === 'en' ? 'de' : 'en', text: u.langButton })),
      cell(u.mode, 'tb-mode', h('button', { type: 'button', class: 'tb-toggle', 'data-action': 'toggle-theme', text: theme === 'light' ? u.toDark : u.toLight })),
      cell(u.set, 'tb-set', h('a', { href: '../index.html', text: u.directions })),
      cell(u.note, 'tb-note', h('span', { class: 'notice', text: t.sampleNotice }))
    );
  }

  function footer(t, u) {
    return h('footer', { class: 'sheet-foot' },
      h('ul', { class: 'foot-links' },
        h('li', null, h('a', { href: '#', text: t.footer.imprint })),
        h('li', null, h('a', { href: '#', text: t.footer.privacy })),
        h('li', null, h('a', { href: '#', text: t.footer.rss })),
        h('li', null, h('a', { href: '../index.html', text: u.directions }))),
      h('p', { class: 'foot-copy', text: t.footer.copyright }));
  }

  /* ---------- placeholders ---------- */
  function hatchView(label, alt) {
    return h('figure', { class: 'view', role: 'img', 'aria-label': alt },
      h('span', { class: 'view-label', 'aria-hidden': 'true', text: label }));
  }
  function portrait(u) {
    var svg = s('svg', { viewBox: '0 0 200 200', class: 'portrait-svg', 'aria-hidden': 'true' },
      s('line', { x1: '100', y1: '8', x2: '100', y2: '192', class: 'centre' }),
      s('line', { x1: '8', y1: '100', x2: '192', y2: '100', class: 'centre' }),
      s('circle', { cx: '100', cy: '100', r: '78', class: 'outline' }),
      s('circle', { cx: '100', cy: '82', r: '28', class: 'outline' }),
      s('path', { d: 'M48 160 C58 128 80 118 100 118 C120 118 142 128 152 160', class: 'outline' }));
    var tx = s('text', { x: '100', y: '96', 'text-anchor': 'middle', class: 'initials' });
    tx.textContent = 'TD';
    svg.appendChild(tx);
    return h('figure', { class: 'portrait' },
      h('div', { class: 'portrait-frame', role: 'img', 'aria-label': u.portraitCaption }, svg),
      h('figcaption', null, h('strong', { text: u.portrait }), ' ', u.portraitCaption));
  }

  /* ---------- pages ---------- */
  function revisionList(t, u, limitHref) {
    var total = t.posts.length;
    var list = h('ol', { class: 'revs' },
      h('li', { class: 'rev rev-head', 'aria-hidden': 'true' }, u.revCols.map(function (c) { return h('span', { text: c }); })),
      t.posts.map(function (p, i) {
        var letter = revLetter(i, total);
        var href = i === 0 ? 'article.html' : '#';
        return h('li', { class: 'rev' + (i === 0 ? ' rev-latest' : '') },
          h('span', { class: 'rev-letter num' }, i === 0 ? delta(letter) : null, h('span', { text: letter })),
          h('span', { class: 'rev-date' }, time(p.date)),
          h('div', { class: 'rev-desc' },
            h('h3', null, h('a', { href: href, text: p.title })),
            h('p', { text: p.excerpt }),
            tagList(p.tags)),
          h('span', { class: 'rev-min num', text: u.minutes(p.readingMinutes) }),
          i === 0 ? h('span', { class: 'sr-only', text: u.latestRev }) : null);
      }));
    return list;
  }

  function projectCell(p, u, large) {
    return h('article', { class: 'part' + (large ? ' part-large' : '') },
      hatchView(u.viewLabel, u.view(p.title)),
      h('div', { class: 'part-body' },
        h(large ? 'h2' : 'h3', { text: p.title }),
        h('p', { class: 'part-summary', text: p.summary }),
        h('dl', { class: 'spec' },
          h('div', null, h('dt', { text: u.status }), h('dd', { text: p.status })),
          h('div', null, h('dt', { text: u.stack }), h('dd', null, tagList(p.tags))),
          h('div', null, h('dt', { text: u.links }), h('dd', null, h('ul', { class: 'part-links' }, p.links.map(function (l) {
            return h('li', null, h('a', { href: l.href, text: l.label }));
          })))))));
  }

  function home(t, u) {
    var hero = h('section', { class: 'hero', 'aria-labelledby': 'hero-title' },
      h('div', { class: 'hero-text' },
        h('h1', { id: 'hero-title', text: t.hero.name }),
        h('p', { class: 'hero-role', text: t.hero.role }),
        h('p', { class: 'hero-intro', text: t.hero.intro }),
        h('div', { class: 'ctas' }, t.hero.ctas.map(function (c, i) { return button(c.label, c.href, i === 0 ? 'btn-primary' : ''); }))),
      portrait(u));

    var projects = section('projects', u.selected, u.nProjects(t.projects.length),
      [h('div', { class: 'parts' }, t.projects.map(function (p) { return projectCell(p, u, false); })),
        h('p', { class: 'more' }, h('a', { href: 'projects.html', text: u.allProjects }))]);

    var writing = section('writing', u.latest, u.nPosts(t.posts.length), revisionList(t, u));

    var about = h('div', { class: 'pair' },
      section('about', t.about.title, null, [h('p', { class: 'lead', text: t.about.text }),
        h('div', { id: 'cv', class: 'cv' }, h('h3', { text: u.cvTitle }), h('p', { text: u.cvText }))], 'pair-a'),
      section('now', t.now.title, null, h('ul', { class: 'checklist' }, t.now.items.map(function (it) { return h('li', { text: it }); })), 'pair-b'));

    var contact = section('contact', u.contactTitle, null,
      h('div', { class: 'contact-box' },
        h('p', { text: u.contactText }),
        h('p', { class: 'contact-actions' }, button(u.contactLink, '#contact', 'btn-primary'), h('span', { class: 'contact-addr', text: u.contactAddr }))));

    return [hero, projects, writing, about, contact];
  }

  function articlePage(t, u) {
    var a = t.article;
    var toc = [];
    var body = a.blocks.map(function (b, i) {
      switch (b.type) {
        case 'h2': {
          var id = slug(b.text) || 'section-' + i;
          toc.push({ id: id, text: b.text });
          return h('h2', { id: id, text: b.text });
        }
        case 'p': return h('p', { text: b.text });
        case 'ul': return h('ul', { class: 'bullets' }, b.items.map(function (it) { return h('li', { text: it }); }));
        case 'quote': return h('blockquote', { class: 'callout' }, h('p', { text: b.text }));
        case 'code': return h('figure', { class: 'code' },
          h('figcaption', { class: 'code-lang', text: b.lang }),
          h('pre', { tabindex: '0' }, h('code', { class: 'language-' + b.lang, text: b.code })));
        case 'image': return h('figure', { class: 'figure' },
          h('div', { class: 'view view-wide', role: 'img', 'aria-label': b.alt },
            h('span', { class: 'view-label', 'aria-hidden': 'true', text: u.viewLabel })),
          h('figcaption', { text: b.caption }));
        default: return null;
      }
    });
    var older = t.posts[1];
    return [
      h('div', { class: 'article-layout' },
        h('nav', { class: 'toc', 'aria-label': u.contents },
          h('h2', { class: 'toc-title', text: u.contents }),
          h('ol', null, toc.map(function (x) { return h('li', null, h('a', { href: '#' + x.id, text: x.text })); }))),
        h('article', { class: 'article' },
          h('header', { class: 'article-head' },
            h('h1', { text: a.title }),
            h('dl', { class: 'meta' },
              h('div', null, h('dt', { text: u.published }), h('dd', null, time(a.date))),
              h('div', null, h('dt', { text: u.reading }), h('dd', { class: 'num', text: u.minutes(a.readingMinutes) })),
              h('div', null, h('dt', { text: u.tags }), h('dd', null, tagList(a.tags))))),
          body,
          h('nav', { class: 'prevnext', 'aria-label': lang === 'de' ? 'Weitere Artikel' : 'More posts' },
            h('a', { class: 'pn pn-older', href: '#', rel: 'prev' }, h('span', { class: 'pn-label', text: u.older }), h('span', { class: 'pn-title', text: older.title })),
            h('a', { class: 'pn pn-newer', href: 'index.html#writing' }, h('span', { class: 'pn-label', text: u.newer }), h('span', { class: 'pn-title', text: u.backToWriting })))))
    ];
  }

  function projectsPage(t, u) {
    return [
      h('div', { class: 'page-head' }, h('h1', { text: t.nav.projects }), h('p', { class: 'lead', text: u.projectsIntro }), dimension(u.nProjects(t.projects.length))),
      h('div', { class: 'parts-large' }, t.projects.map(function (p) { return projectCell(p, u, true); }))
    ];
  }

  function systemPage(t, u) {
    var y = u.sys;
    var colours = h('div', { class: 'scroll' }, h('table', { class: 'tokens' },
      h('thead', null, h('tr', null, h('th', { scope: 'col', text: y.token }), h('th', { scope: 'col', text: y.light }), h('th', { scope: 'col', text: y.dark }), h('th', { scope: 'col', text: y.use }))),
      h('tbody', null, TOKENS.map(function (r) {
        return h('tr', null,
          h('th', { scope: 'row' }, h('code', { text: '--' + r[0] })),
          h('td', null, h('span', { class: 'swatch', style: 'background:' + r[1] }), h('span', { class: 'num', text: r[1] })),
          h('td', null, h('span', { class: 'swatch', style: 'background:' + r[2] }), h('span', { class: 'num', text: r[2] })),
          h('td', { text: y.uses[r[0]] }));
      }))));
    var sizes = ['ts-display', 'ts-h2', 'ts-h3', 'ts-body', 'ts-small', 'ts-code'];
    var px = ['80 / 72 px', '36 px', '24 px', '18 px', '15 px', '15 px'];
    var type = h('ul', { class: 'typescale' }, y.typeRows.map(function (r, i) {
      return h('li', null,
        h('div', { class: 'ts-meta' }, h('span', { text: r[0] }), h('span', { class: 'num', text: r[1] + ', ' + px[i] })),
        h('p', { class: 'ts-sample ' + sizes[i], text: i === 5 ? 'needsSecondApproval(t)' : y.sample }));
    }));
    var steps = [4, 8, 12, 16, 24, 32, 48, 64];
    var spacing = h('ul', { class: 'spacing' }, steps.map(function (n) {
      return h('li', null, h('span', { class: 'num sp-val', text: n + ' px' }), h('span', { class: 'sp-bar', style: 'width:' + n * 3 + 'px' }));
    }));
    var lines = h('ul', { class: 'lines' }, y.lineRows.map(function (r, i) {
      return h('li', null, h('span', { class: 'line-sample line-' + i, 'aria-hidden': 'true' }), h('span', { text: r[0] }), h('span', { class: 'num muted', text: r[1] }));
    }));
    var p0 = t.projects[0];
    var comps = h('div', { class: 'comps' },
      h('div', { class: 'comp' }, h('h3', { text: y.buttons }), h('div', { class: 'ctas' },
        button(y.primary, '#', 'btn-primary'), button(y.secondary, '#', ''),
        h('button', { type: 'button', class: 'btn', disabled: true, text: y.disabled }))),
      h('div', { class: 'comp' }, h('h3', { text: y.linksTitle }), h('p', null, y.linkSentence, h('a', { href: '#', text: y.linkText }), '.')),
      h('div', { class: 'comp' }, h('h3', { text: y.tagsTitle }), tagList(['Bitcoin', 'Digital Assets', 'AI', 'Software Engineering', 'Banking'])),
      h('div', { class: 'comp' }, h('h3', { text: y.highlightTitle }), h('p', null, h('mark', { text: y.highlightText }))),
      h('div', { class: 'comp' }, h('h3', { text: y.card }), projectCell(p0, u, false)),
      h('div', { class: 'comp comp-wide' }, h('h3', { text: y.quote }), h('blockquote', { class: 'callout' }, h('p', { text: t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0].text }))),
      h('div', { class: 'comp comp-wide' }, h('h3', { text: y.code }), h('figure', { class: 'code' }, h('figcaption', { class: 'code-lang', text: 'typescript' }),
        h('pre', { tabindex: '0' }, h('code', { text: 'const LARGE_TRANSFER_BTC = 5;\nexport const needsReview = (btc: number) => btc >= LARGE_TRANSFER_BTC;' })))),
      h('div', { class: 'comp' }, h('h3', { text: y.field }), h('div', { class: 'field' },
        h('label', { for: 'f-email', text: y.fieldLabel }),
        h('input', { id: 'f-email', type: 'email', placeholder: y.fieldPlaceholder, 'aria-describedby': 'f-hint', autocomplete: 'off' }),
        h('p', { id: 'f-hint', class: 'hint', text: y.fieldHint }))));
    return [
      h('div', { class: 'page-head' }, h('h1', { text: u.systemTitle }), h('p', { class: 'lead', text: u.systemIntro })),
      section('colours', y.colours, null, colours),
      section('type', y.type, null, type),
      h('div', { class: 'pair' }, section('spacing', y.spacing, null, spacing, 'pair-a'), section('lines', y.lines, null, [lines, h('p', { class: 'muted', text: y.focusNote })], 'pair-b')),
      section('components', y.components, null, comps)
    ];
  }

  /* ---------- render ---------- */
  function render() {
    var t = CONTENT[lang], u = UI[lang];
    var app = document.getElementById('app');
    var focused = document.activeElement && document.activeElement.getAttribute('data-action');
    var main;
    if (PAGE === 'article') main = articlePage(t, u);
    else if (PAGE === 'projects') main = projectsPage(t, u);
    else if (PAGE === 'system') main = systemPage(t, u);
    else main = home(t, u);
    var sheet = h('div', { class: 'sheet' }, edges(),
      h('div', { class: 'sheet-inner' }, titleBlock(t, u), h('main', { id: 'main', class: 'main main-' + PAGE, tabindex: '-1' }, main), footer(t, u)));
    app.replaceChildren(sheet);
    var latest = app.querySelector('.rev-latest');
    if (latest) cloud(latest);
    document.title = u.sheetNames[PAGE] + ' – ' + t.hero.name + ' (Drawing Sheet preview)';
    if (focused) { var b = app.querySelector('[data-action="' + focused + '"]'); if (b) b.focus(); }
    if (location.hash) { var target = document.getElementById(location.hash.slice(1)); if (target && !render.done) target.scrollIntoView(); }
    render.done = true;
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'toggle-lang') {
      lang = lang === 'en' ? 'de' : 'en';
      root.setAttribute('lang', lang);
      store.set('preview-lang', lang);
      render();
    } else if (action === 'toggle-theme') {
      theme = theme === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', theme);
      store.set('preview-theme', theme);
      render();
    }
  });

  render();
})();
