// 06 Working Paper: renders the shared sample content as a research preprint
// with an abstract, numbered figures, sidenotes in the margin and a reference list.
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
  var wide = window.matchMedia('(min-width: 68rem)');

  // ---- interface strings (only the preview's own chrome) ------------------
  var UI = {
    en: {
      skip: 'Skip to content',
      series: 'Working papers',
      system: 'Design system',
      overview: 'All previews',
      langBtn: 'Deutsch', langLabel: 'Auf Deutsch lesen',
      dark: 'Dark', light: 'Light',
      abstract: 'Abstract',
      keywords: 'Keywords',
      minutes: function (n) { return n + ' min read'; },
      fig: 'Figure', listing: 'Listing', table: 'Table',
      portrait: 'Portrait placeholder. A photograph will replace this drawing.',
      portraitAlt: 'Placeholder for a portrait of Thorben Dreier',
      projects: 'Selected projects',
      projectsLead: 'Three pieces of work, each described the way I would summarise it for a colleague.',
      projectsPageLead: 'All sample projects in full, with status, stack and links.',
      writing: 'Latest writing',
      writingLead: 'Listed as references, newest first.',
      contact: 'Correspondence',
      contactText: 'Questions, comments or corrections are welcome. I read every message and usually reply within a few days.',
      cvText: 'A CV is available on request; this preview links a placeholder.',
      notePrefix: 'Note',
      noteStatus: 'Status',
      noteStack: 'Stack',
      contents: 'Contents',
      older: 'Older', newer: 'Newer',
      newerText: 'This is the latest paper. Back to the front page.',
      sysLead: 'The data sheet of the Working Paper direction: tokens, type, spacing and the components every page is built from.',
      colour: 'Colour tokens', token: 'Token', lightMode: 'Light', darkMode: 'Dark', use: 'Use',
      type: 'Type scale', spacing: 'Spacing', components: 'Components',
      buttons: 'Buttons', links: 'Links', tags: 'Keywords (tags)', cards: 'Entry (card)', sidenote: 'Sidenote and highlight',
      quote: 'Quote', code: 'Code', form: 'Form field',
      linkSample: 'A link in running text is teal and underlined.',
      fieldLabel: 'Your email address', fieldHint: 'Used only to reply to you. This preview sends nothing.',
      inline: 'Inline code uses Inconsolata:',
      sideSample: 'Sidenotes are set in Source Sans 3 and sit in the margin; on small screens the number opens them inline.',
      highlightSample: 'One sentence per page gets the marker.',
      tokenUse: {
        bg: 'Page background', surface: 'Code, tables, inline notes', text: 'Body and headings',
        muted: 'Meta, captions, sidenotes', rule: 'Rules and frames, fill only', accent: 'Links, note marks, focus',
        marker: 'Highlighted sentence, text keeps text colour'
      },
      notes: {
        abstract: 'This front page is set like a preprint on purpose. Papers are where I learned most of what I know about Bitcoin, so it felt honest.',
        article1: 'The careful part is the whole job. Cryptography is the easy chapter.',
        article2: 'Most of our arguments were about the word “transfer”. Is a batch one transfer or fifty?',
        article3: 'Examples also make the best test fixtures, so nothing written for the review is wasted.'
      }
    },
    de: {
      skip: 'Zum Inhalt springen',
      series: 'Arbeitspapiere',
      system: 'Design-System',
      overview: 'Alle Vorschauen',
      langBtn: 'English', langLabel: 'Read in English',
      dark: 'Dunkel', light: 'Hell',
      abstract: 'Zusammenfassung',
      keywords: 'Schlagwörter',
      minutes: function (n) { return n + ' Min. Lesezeit'; },
      fig: 'Abbildung', listing: 'Listing', table: 'Tabelle',
      portrait: 'Platzhalter für ein Porträt. Ein Foto ersetzt später diese Zeichnung.',
      portraitAlt: 'Platzhalter für ein Porträt von Thorben Dreier',
      projects: 'Ausgewählte Projekte',
      projectsLead: 'Drei Arbeiten, jeweils so beschrieben, wie ich sie einer Kollegin zusammenfassen würde.',
      projectsPageLead: 'Alle Beispielprojekte vollständig, mit Stand, Technik und Links.',
      writing: 'Neueste Texte',
      writingLead: 'Als Literaturliste, neueste zuerst.',
      contact: 'Korrespondenz',
      contactText: 'Fragen, Anmerkungen oder Korrekturen sind willkommen. Ich lese jede Nachricht und antworte meist innerhalb weniger Tage.',
      cvText: 'Ein Lebenslauf ist auf Anfrage erhältlich; diese Vorschau verlinkt einen Platzhalter.',
      notePrefix: 'Anmerkung',
      noteStatus: 'Stand',
      noteStack: 'Technik',
      contents: 'Inhalt',
      older: 'Älter', newer: 'Neuer',
      newerText: 'Dies ist der neueste Text. Zurück zur Startseite.',
      sysLead: 'Das Datenblatt der Richtung Working Paper: Tokens, Schrift, Abstände und die Bausteine, aus denen jede Seite besteht.',
      colour: 'Farbtokens', token: 'Token', lightMode: 'Hell', darkMode: 'Dunkel', use: 'Einsatz',
      type: 'Schriftgrößen', spacing: 'Abstände', components: 'Bausteine',
      buttons: 'Schaltflächen', links: 'Links', tags: 'Schlagwörter (Tags)', cards: 'Eintrag (Karte)', sidenote: 'Randnotiz und Markierung',
      quote: 'Zitat', code: 'Code', form: 'Formularfeld',
      linkSample: 'Ein Link im Fließtext ist petrolfarben und unterstrichen.',
      fieldLabel: 'Ihre E-Mail-Adresse', fieldHint: 'Nur für die Antwort. Diese Vorschau versendet nichts.',
      inline: 'Inline-Code nutzt Inconsolata:',
      sideSample: 'Randnotizen stehen in Source Sans 3 am Rand; auf kleinen Bildschirmen öffnet die Ziffer sie im Text.',
      highlightSample: 'Ein Satz pro Seite bekommt den Textmarker.',
      tokenUse: {
        bg: 'Seitenhintergrund', surface: 'Code, Tabellen, eingeblendete Notizen', text: 'Fließtext und Überschriften',
        muted: 'Metadaten, Bildunterschriften, Randnotizen', rule: 'Linien und Rahmen, nur Fläche', accent: 'Links, Notenzeichen, Fokus',
        marker: 'Markierter Satz, Text bleibt in Textfarbe'
      },
      notes: {
        abstract: 'Die Startseite ist absichtlich wie ein Preprint gesetzt. Das meiste über Bitcoin habe ich aus Papers gelernt, also passt es.',
        article1: 'Der sorgfältige Teil ist die eigentliche Arbeit. Kryptografie ist das leichte Kapitel.',
        article2: 'Die meisten Diskussionen drehten sich um das Wort „Überweisung“. Ist ein Sammelauftrag eine oder fünfzig?',
        article3: 'Beispiele sind außerdem die besten Testdaten, nichts für das Review Geschriebene ist verschwendet.'
      }
    }
  };

  var TOKENS = [
    ['bg', '#FFFFFF', '#191A1C'],
    ['surface', '#F5F5F2', '#222326'],
    ['text', '#1E1E1E', '#E8E6E3'],
    ['muted', '#5B5B5B', '#A8A6A2'],
    ['rule', '#DADAD5', '#37383B'],
    ['accent', '#0B6E69', '#5FC7BF'],
    ['marker', '#FFF1A8', '#4A4320']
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
  function fmtDate(iso, opts) {
    var d = new Date(iso + 'T12:00:00');
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', opts || { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function slug(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function sentences(text) { return text.split(/(?<=[.!?])\s+/); }

  // Sidenotes: a numbered mark (button, opens the note inline on small screens)
  // followed by the note itself, which floats into the right margin on wide screens.
  var noteCount = 0;
  function sidenote(content) {
    noteCount++;
    var id = 'sn-' + noteCount;
    var n = String(noteCount);
    var ref = h('button', { type: 'button', cls: 'sn-ref', 'aria-controls': id, 'aria-expanded': wide.matches ? 'true' : 'false', 'aria-label': UI[lang].notePrefix + ' ' + n, 'data-note': n }, n);
    var note = h('span', { cls: 'sidenote', id: id, role: 'note' }, h('span', { cls: 'sn-num', 'aria-hidden': 'true', text: n + ' ' }));
    (Array.isArray(content) ? content : [content]).forEach(function (c) {
      note.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return [ref, note];
  }
  // a paragraph with one sentence underlined by marker (index into sentences)
  function markedParagraph(text, idx, cls) {
    var parts = sentences(text);
    var p = h('p', { cls: cls || null });
    parts.forEach(function (sn, i) {
      if (i) p.appendChild(document.createTextNode(' '));
      p.appendChild(i === idx ? h('mark', { text: sn }) : document.createTextNode(sn));
    });
    return p;
  }

  // ---- placeholder figures ----------------------------------------------
  var SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  var PLOTS = {
    portrait: function (g) {
      g.appendChild(s('circle', { cx: 120, cy: 92, r: 38, class: 'f-line' }));
      g.appendChild(s('path', { d: 'M 50 220 C 54 160 86 140 120 140 C 154 140 186 160 190 220', class: 'f-line' }));
      g.appendChild(s('text', { x: 120, y: 98, 'text-anchor': 'middle', class: 'f-text' })).textContent = 'TD';
    },
    // policy engine: a decision tree
    'custody-policy-engine': function (g) {
      g.appendChild(s('rect', { x: 95, y: 20, width: 70, height: 28, class: 'f-line' }));
      [[40, 'f-line'], [150, 'f-line'], [210, 'f-fill']].forEach(function (b, i) {
        g.appendChild(s('path', { d: 'M 130 48 L ' + (b[0] + 25) + ' 100', class: 'f-thin' }));
        g.appendChild(s('rect', { x: b[0], y: 100, width: 50, height: 24, class: b[1] }));
      });
      g.appendChild(s('path', { d: 'M 175 124 L 175 160', class: 'f-thin' }));
      g.appendChild(s('rect', { x: 150, y: 160, width: 50, height: 24, class: 'f-line' }));
    },
    // review assistant: precision/recall-like curve with marked points
    'review-assistant': function (g) {
      g.appendChild(s('path', { d: 'M 30 180 L 30 20 M 30 180 L 240 180', class: 'f-thin' }));
      g.appendChild(s('path', { d: 'M 30 170 C 70 60 130 40 230 34', class: 'f-line' }));
      [[62, 104], [110, 58], [170, 42]].forEach(function (p) { g.appendChild(s('circle', { cx: p[0], cy: p[1], r: 4, class: 'f-fill' })); });
    },
    // ledger replay: two time series that should coincide
    'ledger-replay': function (g) {
      g.appendChild(s('path', { d: 'M 30 180 L 30 20 M 30 180 L 240 180', class: 'f-thin' }));
      g.appendChild(s('path', { d: 'M 30 150 L 70 120 L 110 130 L 150 80 L 190 90 L 230 50', class: 'f-line' }));
      g.appendChild(s('path', { d: 'M 30 150 L 70 120 L 110 130 L 150 80 L 190 104 L 230 66', class: 'f-dash' }));
    },
    diagram: function (g) {
      [20, 100, 180].forEach(function (x, i) {
        g.appendChild(s('rect', { x: x, y: 80, width: 60, height: 40, class: i === 2 ? 'f-fill' : 'f-line' }));
        if (i < 2) g.appendChild(s('path', { d: 'M ' + (x + 60) + ' 100 L ' + (x + 80) + ' 100 M ' + (x + 74) + ' 95 L ' + (x + 80) + ' 100 L ' + (x + 74) + ' 105', class: 'f-thin' }));
      });
      g.appendChild(s('circle', { cx: 120, cy: 50, r: 7, class: 'f-line' }));
      g.appendChild(s('circle', { cx: 140, cy: 50, r: 7, class: 'f-line' }));
    }
  };
  function figure(kind, n, caption, alt, cls) {
    var box = kind === 'portrait' ? '0 0 240 240' : kind === 'diagram' ? '0 30 260 110' : '0 0 260 200';
    var svg = s('svg', { viewBox: box, 'aria-hidden': 'true', focusable: 'false' });
    (PLOTS[kind] || PLOTS.diagram)(svg);
    var ui = UI[lang];
    return h('figure', { cls: 'fig' + (cls ? ' ' + cls : '') },
      h('div', { cls: 'fig__plate', role: 'img', 'aria-label': alt }, svg, h('span', { cls: 'fig__ph', 'aria-hidden': 'true', text: lang === 'de' ? 'Platzhalter' : 'Placeholder' })),
      h('figcaption', {}, h('span', { cls: 'fig__n', text: ui.fig + ' ' + n + '. ' }), caption)
    );
  }

  // ---- chrome ------------------------------------------------------------
  function runninghead(t, ui) {
    var links = [
      ['home', 'index.html', t.nav.home],
      ['projects', 'projects.html', t.nav.projects],
      ['article', 'article.html', t.nav.blog],
      ['system', 'system.html', ui.system]
    ];
    var el = document.getElementById('masthead');
    el.textContent = '';
    el.appendChild(h('div', { cls: 'rh' },
      h('a', { cls: 'rh__home', href: 'index.html' }, h('span', { cls: 'rh__name', text: t.hero.name }), h('span', { cls: 'rh__series', text: ui.series })),
      h('nav', { cls: 'rh__nav', 'aria-label': lang === 'de' ? 'Hauptnavigation' : 'Main' },
        h('ul', {}, links.map(function (l) {
          return h('li', {}, h('a', { href: l[1], text: l[2], 'aria-current': page === l[0] ? 'page' : null }));
        }))),
      h('div', { cls: 'rh__tools' },
        h('button', { type: 'button', cls: 'tool', 'data-action': 'toggle-lang', lang: lang === 'en' ? 'de' : 'en', 'aria-label': ui.langLabel, text: ui.langBtn }),
        h('button', { type: 'button', cls: 'tool', 'data-action': 'toggle-theme', text: theme === 'dark' ? ui.light : ui.dark }))
    ));
    el.appendChild(h('p', { cls: 'notice', role: 'note', text: t.sampleNotice }));
  }
  function footer(t, ui) {
    var f = document.getElementById('colophon');
    f.textContent = '';
    f.appendChild(h('div', { cls: 'foot' },
      h('p', { text: t.footer.copyright }),
      h('ul', {},
        h('li', {}, h('a', { href: '#', text: t.footer.imprint })),
        h('li', {}, h('a', { href: '#', text: t.footer.privacy })),
        h('li', {}, h('a', { href: '#', text: t.footer.rss })),
        h('li', {}, h('a', { href: 'system.html', text: ui.system })),
        h('li', {}, h('a', { href: '../index.html', text: ui.overview })))
    ));
  }

  // ---- shared parts --------------------------------------------------------
  function reference(t, ui, p, i) {
    var title = i === 0 ? h('a', { href: 'article.html', text: p.title }) : h('a', { href: '#', text: p.title });
    return h('li', { cls: 'ref' },
      h('span', { cls: 'ref__n', 'aria-hidden': 'true', text: '[' + (i + 1) + ']' }),
      h('p', { cls: 'ref__cite' },
        'Dreier, T. (' + fmtDate(p.date, { year: 'numeric' }) + '). ',
        h('cite', {}, title), '. ',
        h('span', { cls: 'ref__meta', text: fmtDate(p.date) + ', ' + ui.minutes(p.readingMinutes) + '. ' + ui.keywords + ': ' + p.tags.join(', ') + '.' })),
      h('p', { cls: 'ref__excerpt', text: p.excerpt })
    );
  }
  function projectEntry(t, ui, p, i, full) {
    var head = h(full ? 'h2' : 'h3', { cls: 'entry__title', id: full ? p.id : null, text: p.title });
    var note = sidenote([h('b', { text: ui.noteStatus + ': ' }), p.status + '. ', h('b', { text: ui.noteStack + ': ' }), p.tags.join(', ') + '.']);
    var body = h('p', { cls: 'entry__text' }, p.summary, note[0], note[1]);
    var parts = [head, body];
    if (full) {
      parts.unshift(figure(p.id, i + 1, p.title + ' (' + (lang === 'de' ? 'Platzhalter' : 'placeholder') + ')', p.title + ': ' + (lang === 'de' ? 'Platzhalter-Diagramm' : 'placeholder diagram'), 'fig--margin'));
      parts.push(h('ul', { cls: 'entry__links' }, p.links.map(function (l) { return h('li', {}, h('a', { href: l.href, text: l.label })); })));
    } else {
      parts.push(h('p', { cls: 'entry__more' }, h('a', { href: 'projects.html#' + p.id, text: p.links[0].label })));
    }
    return h(full ? 'section' : 'article', { cls: 'entry' }, parts);
  }

  // ---- pages -------------------------------------------------------------
  function home(t, ui, main) {
    var abstractNote = sidenote(ui.notes.abstract);
    var abs = markedParagraph(t.hero.intro, 0, 'abstract__text');
    abs.insertBefore(h('b', { cls: 'runin', text: ui.abstract + '. ' }), abs.firstChild);
    abs.appendChild(abstractNote[0]);
    abs.appendChild(abstractNote[1]);

    main.appendChild(h('header', { cls: 'title-block' },
      h('h1', { cls: 'title', text: t.hero.name }),
      h('p', { cls: 'subtitle', text: t.hero.role })
    ));
    main.appendChild(h('section', { cls: 'abstract', 'aria-label': ui.abstract },
      figure('portrait', 1, ui.portrait, ui.portraitAlt, 'fig--margin fig--portrait'),
      abs,
      h('ul', { cls: 'actions' }, t.hero.ctas.map(function (c, i) {
        return h('li', {}, h('a', { cls: 'btn' + (i === 0 ? ' btn--solid' : ''), href: c.href, text: c.label }));
      }))
    ));

    main.appendChild(h('section', { cls: 'sec', 'aria-labelledby': 'h-projects' },
      h('h2', { id: 'h-projects', text: ui.projects }),
      h('p', { cls: 'lead', text: ui.projectsLead }),
      t.projects.map(function (p, i) { return projectEntry(t, ui, p, i, false); })
    ));

    main.appendChild(h('section', { cls: 'sec', 'aria-labelledby': 'h-writing' },
      h('h2', { id: 'h-writing', text: ui.writing }),
      h('p', { cls: 'lead', text: ui.writingLead }),
      h('ol', { cls: 'refs' }, t.posts.map(function (p, i) { return reference(t, ui, p, i); }))
    ));

    main.appendChild(h('section', { cls: 'sec', 'aria-labelledby': 'h-about' },
      h('h2', { id: 'h-about', text: t.about.title }),
      h('p', { text: t.about.text }),
      h('h3', { cls: 'sub', text: t.now.title }),
      h('ul', { cls: 'now' }, t.now.items.map(function (x) { return h('li', { text: x }); }))
    ));

    main.appendChild(h('section', { cls: 'sec correspondence', id: 'contact', 'aria-labelledby': 'h-contact' },
      h('h2', { id: 'h-contact', text: ui.contact }),
      h('p', { text: ui.contactText }),
      h('p', { id: 'cv', cls: 'muted', text: ui.cvText }),
      h('ul', { cls: 'actions' },
        h('li', {}, h('a', { cls: 'btn btn--solid', href: '#contact', text: t.hero.ctas[2].label })),
        h('li', {}, h('a', { cls: 'btn', href: '#cv', text: t.hero.ctas[1].label })))
    ));
  }

  function articlePage(t, ui, main) {
    var a = t.article;
    var post = t.posts[0];
    var toc = h('ol', { cls: 'toc' });
    var body = [];
    var sec = 0, fig = 0, paras = 0;
    var notes = [ui.notes.article1, ui.notes.article2, ui.notes.article3];
    var noteAt = { 0: 0, 3: 1, 4: 2 }; // paragraph index → note
    a.blocks.forEach(function (b) {
      if (b.type === 'h2') {
        sec++;
        var id = slug(b.text);
        body.push(h('h2', { id: id }, h('span', { cls: 'secnum', text: sec + ' ' }), b.text));
        toc.appendChild(h('li', {}, h('a', { href: '#' + id, text: b.text })));
      } else if (b.type === 'p') {
        var p = paras === 0 ? markedParagraph(b.text, sentences(b.text).length - 1) : h('p', { text: b.text });
        if (noteAt[paras] !== undefined) {
          var n = sidenote(notes[noteAt[paras]]);
          p.appendChild(n[0]); p.appendChild(n[1]);
        }
        body.push(p);
        paras++;
      } else if (b.type === 'ul') {
        body.push(h('ul', { cls: 'list' }, b.items.map(function (x) { return h('li', { text: x }); })));
      } else if (b.type === 'quote') {
        body.push(h('blockquote', { cls: 'quote' }, h('p', { text: b.text })));
      } else if (b.type === 'code') {
        body.push(h('figure', { cls: 'listing' },
          h('pre', { tabindex: '0', 'aria-label': ui.listing + ' 1, ' + b.lang }, h('code', { text: b.code })),
          h('figcaption', {}, h('span', { cls: 'fig__n', text: ui.listing + ' 1. ' }), b.lang)));
      } else if (b.type === 'image') {
        fig++;
        body.push(figure('diagram', fig, b.caption, b.alt, 'fig--wide'));
      }
    });

    main.appendChild(h('article', { cls: 'paper' },
      h('header', { cls: 'title-block' },
        h('h1', { cls: 'title title--article', text: a.title }),
        h('p', { cls: 'byline' }, t.hero.name + ', ', h('time', { datetime: a.date, text: fmtDate(a.date) }), ', ' + ui.minutes(a.readingMinutes)),
        h('p', { cls: 'keywords' }, h('b', { text: ui.keywords + ': ' }), h('span', { cls: 'tags' }, a.tags.map(function (tg) { return h('span', { cls: 'tag', text: tg }); })))
      ),
      h('section', { cls: 'abstract', 'aria-label': ui.abstract },
        h('p', { cls: 'abstract__text' }, h('b', { cls: 'runin', text: ui.abstract + '. ' }), post.excerpt)),
      h('nav', { cls: 'contents', 'aria-labelledby': 'toc-h' }, h('h2', { id: 'toc-h', cls: 'contents__h', text: ui.contents }), toc),
      h('div', { cls: 'paper__body' }, body),
      h('nav', { cls: 'pager', 'aria-label': lang === 'de' ? 'Weitere Texte' : 'More writing' },
        h('a', { href: '#', rel: 'prev' }, h('span', { cls: 'pager__dir', text: ui.older }), h('span', { cls: 'pager__t', text: t.posts[1].title })),
        h('a', { href: 'index.html' }, h('span', { cls: 'pager__dir', text: ui.newer }), h('span', { cls: 'pager__t', text: ui.newerText })))
    ));
  }

  function projectsPage(t, ui, main) {
    main.appendChild(h('header', { cls: 'title-block' },
      h('h1', { cls: 'title', text: t.nav.projects }),
      h('p', { cls: 'subtitle', text: ui.projectsPageLead })));
    t.projects.forEach(function (p, i) { main.appendChild(projectEntry(t, ui, p, i, true)); });
  }

  function systemPage(t, ui, main) {
    main.appendChild(h('header', { cls: 'title-block' },
      h('h1', { cls: 'title', text: ui.system }),
      h('p', { cls: 'subtitle', text: ui.sysLead })));
    var sec = function (title, id) { return h('section', { cls: 'sec', 'aria-labelledby': id }, h('h2', { id: id, text: title })); };

    var colour = sec(ui.colour, 'sc');
    colour.appendChild(h('table', { cls: 'tokens' },
      h('caption', {}, h('span', { cls: 'fig__n', text: ui.table + ' 1. ' }), ui.colour),
      h('thead', {}, h('tr', {}, [ui.token, ui.lightMode, ui.darkMode, ui.use].map(function (x) { return h('th', { scope: 'col', text: x }); }))),
      h('tbody', {}, TOKENS.map(function (tk) {
        return h('tr', {},
          h('th', { scope: 'row' }, h('code', { text: '--' + tk[0] })),
          h('td', {}, h('span', { cls: 'swatch', style: 'background:' + tk[1] }), tk[1]),
          h('td', {}, h('span', { cls: 'swatch', style: 'background:' + tk[2] }), tk[2]),
          h('td', { text: ui.tokenUse[tk[0]] }));
      }))));
    main.appendChild(colour);

    var type = sec(ui.type, 'st');
    [
      ['ts-title', 'STIX Two Text 600, 2.75rem / 1.1', t.hero.name],
      ['ts-h2', 'STIX Two Text 600, 1.5rem / 1.25', ui.projects],
      ['ts-sub', 'STIX Two Text italic, 1.25rem / 1.4', t.hero.role],
      ['ts-body', 'STIX Two Text 400, 1.1875rem / 1.6', t.about.text],
      ['ts-note', 'Source Sans 3 400, 0.875rem / 1.45', ui.sideSample],
      ['ts-ui', 'Source Sans 3 600, 0.875rem / 1.2', t.nav.projects + ', ' + t.nav.blog + ', ' + ui.system]
    ].forEach(function (r) {
      type.appendChild(h('div', { cls: 'typerow' }, h('p', { cls: 'typerow__spec', text: r[1] }), h('p', { cls: r[0], text: r[2] })));
    });
    main.appendChild(type);

    var sp = sec(ui.spacing, 'ss');
    sp.appendChild(h('ul', { cls: 'spacing' }, [['--s1', 0.25], ['--s2', 0.5], ['--s3', 1], ['--s4', 1.5], ['--s5', 2.5], ['--s6', 4]].map(function (x) {
      return h('li', {}, h('span', { cls: 'spacing__bar', style: 'width:' + x[1] + 'rem' }), h('code', { text: x[0] }), ' ' + x[1] + 'rem');
    })));
    main.appendChild(sp);

    var comp = sec(ui.components, 'sk');
    var spec = function (title, nodes) { return h('div', { cls: 'specimen' }, h('h3', { cls: 'sub', text: title }), nodes); };
    comp.appendChild(spec(ui.buttons, h('ul', { cls: 'actions' },
      h('li', {}, h('a', { cls: 'btn btn--solid', href: '#', text: t.hero.ctas[2].label })),
      h('li', {}, h('a', { cls: 'btn', href: 'projects.html', text: t.hero.ctas[0].label })))));
    comp.appendChild(spec(ui.links, h('p', {}, h('a', { href: 'article.html', text: ui.linkSample }))));
    comp.appendChild(spec(ui.tags, h('p', { cls: 'keywords' }, h('b', { text: ui.keywords + ': ' }), h('span', { cls: 'tags' }, t.projects[0].tags.map(function (tg) { return h('span', { cls: 'tag', text: tg }); })))));
    var n = sidenote(ui.sideSample);
    var sn = markedParagraph(ui.highlightSample + ' ' + t.about.text, 0);
    sn.appendChild(n[0]); sn.appendChild(n[1]);
    comp.appendChild(spec(ui.sidenote, sn));
    comp.appendChild(spec(ui.cards, projectEntry(t, ui, t.projects[2], 2, false)));
    var q = t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0];
    comp.appendChild(spec(ui.quote, h('blockquote', { cls: 'quote' }, h('p', { text: q.text }))));
    var c = t.article.blocks.filter(function (b) { return b.type === 'code'; })[0];
    comp.appendChild(spec(ui.code, [
      h('p', {}, ui.inline + ' ', h('code', { text: 'LARGE_TRANSFER_BTC' })),
      h('figure', { cls: 'listing' }, h('pre', { tabindex: '0', 'aria-label': c.lang }, h('code', { text: c.code.split('\n').slice(0, 3).join('\n') })))]));
    comp.appendChild(spec(ui.form, h('div', { cls: 'field' },
      h('label', { for: 'f-mail', text: ui.fieldLabel }),
      h('input', { id: 'f-mail', type: 'email', autocomplete: 'email', 'aria-describedby': 'f-hint' }),
      h('p', { id: 'f-hint', cls: 'field__hint', text: ui.fieldHint }))));
    main.appendChild(comp);
  }

  // ---- render --------------------------------------------------------------
  function render() {
    var t = C[lang];
    var ui = UI[lang];
    noteCount = 0;
    root.lang = lang;
    root.dataset.theme = theme;
    var titles = { home: t.hero.name, article: t.article.title, projects: t.nav.projects, system: ui.system };
    document.title = titles[page] + (page === 'home' ? '' : ' | ' + t.hero.name);
    var skip = document.querySelector('.skip');
    if (skip) skip.textContent = ui.skip;
    runninghead(t, ui);
    var main = document.getElementById('main');
    main.textContent = '';
    if (page === 'home') home(t, ui, main);
    else if (page === 'article') articlePage(t, ui, main);
    else if (page === 'projects') projectsPage(t, ui, main);
    else systemPage(t, ui, main);
    footer(t, ui);
  }

  function syncNotes() {
    document.querySelectorAll('.sn-ref').forEach(function (b) {
      b.setAttribute('aria-expanded', wide.matches ? 'true' : String(b.classList.contains('is-open')));
    });
  }
  if (wide.addEventListener) wide.addEventListener('change', syncNotes);

  document.addEventListener('click', function (ev) {
    var ref = ev.target.closest('.sn-ref');
    if (ref) {
      if (wide.matches) return; // notes are always visible in the margin
      ref.classList.toggle('is-open');
      var note = document.getElementById(ref.getAttribute('aria-controls'));
      if (note) note.classList.toggle('is-open', ref.classList.contains('is-open'));
      syncNotes();
      return;
    }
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
