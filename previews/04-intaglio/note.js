/* Intaglio preview: security-printing vocabulary (guilloché, microtext,
   watermark window) around calm, left-aligned reading text.
   Text is always inserted with textContent. */
(function () {
  'use strict';

  var CONTENT = window.SITE_CONTENT;
  var root = document.documentElement;
  var PAGE = document.body.getAttribute('data-page');
  var SVGNS = 'http://www.w3.org/2000/svg';

  var UI = {
    en: {
      skip: 'Skip to content', mainNav: 'Main', pagesNav: 'Preview pages',
      pages: { index: 'Home', projects: 'Projects', article: 'Article', system: 'Design system' },
      directions: 'All ten directions',
      toDark: 'Dark mode', toLight: 'Light mode', langButton: 'Deutsch',
      selected: 'Selected projects', latest: 'Latest writing', allProjects: 'All projects',
      status: 'Status', links: 'Links',
      minutes: function (n) { return n + ' min read'; },
      engraving: function (t) { return 'Engraving placeholder for ' + t; },
      engravingLabel: 'Engraving placeholder',
      portrait: 'Portrait placeholder: a watermark window with the initials TD',
      portraitCaption: 'Watermark window, portrait placeholder',
      cvTitle: 'CV', cvText: 'A one-page CV is available on request (placeholder).',
      contactTitle: 'Get in touch',
      contactText: 'If you work on custody, policy engines or AI in regulated teams, I would like to hear from you. I usually reply within a few days.',
      contactLink: 'Write an email', contactAddr: 'hello@example.com (placeholder)',
      contents: 'Contents', published: 'Published', tags: 'Topics',
      older: 'Older post', newer: 'Back to all writing',
      projectsIntro: 'Three sample projects from custody, AI and accounting software, each with its status and stack.',
      systemTitle: 'Design system',
      systemIntro: 'The specimen sheet of this direction: tokens, type, spacing, ornament and the components every page is printed from.',
      sys: {
        colours: 'Colour tokens', type: 'Type scale', spacing: 'Spacing', ornament: 'Ornament and motion', components: 'Components',
        token: 'Token', light: 'Light', dark: 'Dark', use: 'Use',
        uses: {
          bg: 'Security paper, page background', surface: 'Panels, code', text: 'Intaglio ink, body text', muted: 'Meta data, microtext',
          rule: 'Rules and frames (fill only)', line: 'Guilloché line work', accent: 'Links, focus, ornament centres'
        },
        typeRows: [['Display', 'Gloock 400'], ['Heading 2', 'Gloock 400'], ['Heading 3', 'Gloock 400'], ['Body', 'Spectral 400'], ['Italic, lead', 'Spectral 400 italic'], ['Code', 'Red Hat Mono 400']],
        sample: 'Keys, policies and patience',
        ornamentRows: [
          ['Rosette', 'Deterministic SVG, 0.6 px lines in the guilloché token, behind the home hero only.'],
          ['Microtext', 'Repeats “Thorben Dreier” at 6 px around framed openers; decorative and hidden from screen readers.'],
          ['Wave band', 'Three phase-shifted sine lines under section openers and as image placeholders.'],
          ['Motion', 'The rosette is engraved once on load in 2.4 s. With reduced motion it appears complete.']
        ],
        buttons: 'Buttons', primary: 'Primary action', secondary: 'Secondary action', disabled: 'Disabled',
        linksTitle: 'Links', linkSentence: 'Read more in ', linkText: 'an inline link inside running text',
        tagsTitle: 'Tags', card: 'Card', quote: 'Quote', code: 'Code', field: 'Form field',
        fieldLabel: 'Email address', fieldHint: 'Placeholder field, nothing is sent.', fieldPlaceholder: 'name@example.com',
        focusNote: 'Focus: 2 px outline in the accent token with 3 px offset on every interactive element.'
      }
    },
    de: {
      skip: 'Zum Inhalt springen', mainNav: 'Hauptnavigation', pagesNav: 'Vorschauseiten',
      pages: { index: 'Start', projects: 'Projekte', article: 'Artikel', system: 'Designsystem' },
      directions: 'Alle zehn Richtungen',
      toDark: 'Dunkler Modus', toLight: 'Heller Modus', langButton: 'English',
      selected: 'Ausgewählte Projekte', latest: 'Neueste Artikel', allProjects: 'Alle Projekte',
      status: 'Status', links: 'Links',
      minutes: function (n) { return n + ' Min. Lesezeit'; },
      engraving: function (t) { return 'Platzhalter für einen Stich zu ' + t; },
      engravingLabel: 'Platzhalter für einen Stich',
      portrait: 'Platzhalter für ein Porträt: ein Wasserzeichenfenster mit den Initialen TD',
      portraitCaption: 'Wasserzeichenfenster, Platzhalter für ein Porträt',
      cvTitle: 'Lebenslauf', cvText: 'Einen einseitigen Lebenslauf gibt es auf Anfrage (Platzhalter).',
      contactTitle: 'Kontakt aufnehmen',
      contactText: 'Wenn Sie an Verwahrung, Regelwerken oder KI in regulierten Teams arbeiten, freue ich mich über eine Nachricht. Ich antworte meist innerhalb weniger Tage.',
      contactLink: 'E-Mail schreiben', contactAddr: 'hallo@example.com (Platzhalter)',
      contents: 'Inhalt', published: 'Veröffentlicht', tags: 'Themen',
      older: 'Älterer Artikel', newer: 'Zurück zu allen Artikeln',
      projectsIntro: 'Drei Beispielprojekte aus Verwahrung, KI und Buchhaltungssoftware, jeweils mit Status und Technik.',
      systemTitle: 'Designsystem',
      systemIntro: 'Das Musterblatt dieser Richtung: Tokens, Schrift, Abstände, Ornament und die Bausteine, aus denen jede Seite gedruckt ist.',
      sys: {
        colours: 'Farbtokens', type: 'Schriftgrade', spacing: 'Abstände', ornament: 'Ornament und Bewegung', components: 'Bausteine',
        token: 'Token', light: 'Hell', dark: 'Dunkel', use: 'Verwendung',
        uses: {
          bg: 'Sicherheitspapier, Seitenhintergrund', surface: 'Flächen, Code', text: 'Tiefdruckfarbe, Fließtext', muted: 'Metadaten, Mikroschrift',
          rule: 'Linien und Rahmen (nur Fläche)', line: 'Guilloché-Linien', accent: 'Links, Fokus, Ornamentmitten'
        },
        typeRows: [['Display', 'Gloock 400'], ['Überschrift 2', 'Gloock 400'], ['Überschrift 3', 'Gloock 400'], ['Fließtext', 'Spectral 400'], ['Kursiv, Vorspann', 'Spectral 400 kursiv'], ['Code', 'Red Hat Mono 400']],
        sample: 'Schlüssel, Regeln und Geduld',
        ornamentRows: [
          ['Rosette', 'Deterministisches SVG, 0,6-px-Linien im Guilloché-Token, nur hinter dem Hero der Startseite.'],
          ['Mikroschrift', 'Wiederholt „Thorben Dreier“ in 6 px um gerahmte Eröffnungen; dekorativ und für Screenreader ausgeblendet.'],
          ['Wellenband', 'Drei phasenverschobene Sinuslinien unter Abschnittsüberschriften und als Bildplatzhalter.'],
          ['Bewegung', 'Die Rosette wird beim Laden einmal in 2,4 s gestochen. Mit reduzierter Bewegung erscheint sie sofort vollständig.']
        ],
        buttons: 'Schaltflächen', primary: 'Hauptaktion', secondary: 'Nebenaktion', disabled: 'Deaktiviert',
        linksTitle: 'Links', linkSentence: 'Mehr dazu in ', linkText: 'einem Link im laufenden Text',
        tagsTitle: 'Themen-Tags', card: 'Karte', quote: 'Zitat', code: 'Code', field: 'Formularfeld',
        fieldLabel: 'E-Mail-Adresse', fieldHint: 'Platzhalterfeld, es wird nichts gesendet.', fieldPlaceholder: 'name@example.com',
        focusNote: 'Fokus: 2-px-Rahmen im Akzent-Token mit 3 px Abstand an jedem bedienbaren Element.'
      }
    }
  };

  var TOKENS = [
    ['bg', '#F4F1F7', '#1A1424'], ['surface', '#FBFAFD', '#241C31'], ['text', '#2F2140', '#EDE7F4'], ['muted', '#5E5070', '#B7ABC8'],
    ['rule', '#CFC6DA', '#3D3150'], ['line', '#4F7383', '#6FA3B5'], ['accent', '#7A5C0A', '#E2C164']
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
  var firstRender = true;
  /* The rosette is engraved once per visit; later page loads show it complete. */
  var engraveNow = (function () {
    try { if (sessionStorage.getItem('intaglio-engraved')) return false; sessionStorage.setItem('intaglio-engraved', '1'); } catch (e) { /* no storage */ }
    return true;
  })();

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
  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00Z');
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
  }
  function time(iso) { return h('time', { datetime: iso, text: fmtDate(iso) }); }
  function tagList(tags) { return h('ul', { class: 'tags' }, tags.map(function (t) { return h('li', { class: 'tag', text: t }); })); }
  function button(label, href, variant) { return h('a', { class: 'btn ' + (variant || ''), href: href, text: label }); }
  function pts(list) { return list.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join(' ') + ' Z'; }

  /* ---------- ornament ---------- */
  /* Guilloché rosette: phase-shifted rose bands plus an epitrochoid core. Same input, same drawing. */
  function rosette(animate) {
    var g = s('g', { class: 'rosette-lines' });
    var N = 720, i, j, k, p;
    function band(base, amp, petals, count, shift, twist) {
      for (j = 0; j < count; j++) {
        p = [];
        for (i = 0; i < N; i++) {
          var a = (i / N) * Math.PI * 2;
          var r = base + amp * Math.sin(petals * a + j * shift) + twist * Math.sin((petals * 2 + 1) * a - j * shift * 0.5);
          p.push([r * Math.cos(a), r * Math.sin(a)]);
        }
        g.appendChild(s('path', { d: pts(p), pathLength: '1' }));
      }
    }
    band(212, 16, 30, 10, Math.PI / 10, 2);
    band(168, 22, 18, 12, Math.PI / 12, 3);
    band(118, 14, 24, 9, Math.PI / 9, 0);
    // Epitrochoid core (R = 60, r = 10, d = 34): closes after one turn.
    for (k = 0; k < 6; k++) {
      p = [];
      var R = 60, rr = 10, d = 30 + k * 2.4, rot = k * Math.PI / 36;
      for (i = 0; i < N; i++) {
        var t = (i / N) * Math.PI * 2;
        var x = (R + rr) * Math.cos(t) - d * Math.cos(((R + rr) / rr) * t);
        var y = (R + rr) * Math.sin(t) - d * Math.sin(((R + rr) / rr) * t);
        p.push([x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]);
      }
      g.appendChild(s('path', { d: pts(p), pathLength: '1' }));
    }
    return s('svg', { class: 'rosette' + (animate ? ' engrave' : ''), viewBox: '-240 -240 480 480', 'aria-hidden': 'true', focusable: 'false' }, g);
  }

  /* Wave band: three phase-shifted sine lines, used under openers and as image placeholders. */
  function waveBand(cls, height, lines) {
    var w = 600, ht = height || 24, n = lines || 3, g = s('g', null);
    for (var j = 0; j < n; j++) {
      var d = '';
      for (var x = 0; x <= w; x += 4) {
        var y = ht / 2 + (ht / 2 - 2) * Math.sin(x / 18 + j * (Math.PI * 2 / n)) * (0.55 + 0.45 * Math.sin(x / 140 + j));
        d += (x ? ' L' : 'M') + x + ' ' + y.toFixed(2);
      }
      g.appendChild(s('path', { d: d }));
    }
    return s('svg', { class: 'wave ' + (cls || ''), viewBox: '0 0 ' + w + ' ' + ht, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' }, g);
  }

  /* Microtext border: four strips repeating the name in tiny type. */
  function microtext(name) {
    var line = new Array(60).join(name + '  ');
    return ['top', 'right', 'bottom', 'left'].map(function (side) {
      return h('span', { class: 'micro micro-' + side, 'aria-hidden': 'true', text: line });
    });
  }
  function framed(cls, name) {
    var kids = Array.prototype.slice.call(arguments, 2);
    return h('div', { class: 'framed ' + (cls || '') }, microtext(name), h('div', { class: 'framed-inner' }, kids));
  }

  function opener(id, title, sub) {
    return h('div', { class: 'opener' }, h('h2', { id: id, text: title }), sub ? h('p', { class: 'opener-sub', text: sub }) : null, waveBand('opener-wave', 18, 3));
  }
  function section(id, title, body, cls, sub) {
    return h('section', { id: id, class: 'block ' + (cls || ''), 'aria-labelledby': id + '-title' }, opener(id + '-title', title, sub), body);
  }

  function watermark(u) {
    var svg = s('svg', { viewBox: '0 0 160 200', 'aria-hidden': 'true', focusable: 'false' });
    for (var i = 0; i < 9; i++) svg.appendChild(s('ellipse', { cx: '80', cy: '100', rx: String(76 - i * 7), ry: String(96 - i * 9), class: i === 0 ? 'wm-edge' : 'wm-ring' }));
    var tx = s('text', { x: '80', y: '114', 'text-anchor': 'middle', class: 'wm-initials' });
    tx.textContent = 'TD';
    svg.appendChild(tx);
    return h('figure', { class: 'watermark' }, h('div', { class: 'wm-window', role: 'img', 'aria-label': u.portrait }, svg), h('figcaption', { text: u.portraitCaption }));
  }
  function engraving(label, alt, wide) {
    return h('div', { class: 'engraving' + (wide ? ' engraving-wide' : ''), role: 'img', 'aria-label': alt },
      waveBand('engr-wave', 120, 9), h('span', { class: 'engr-label', 'aria-hidden': 'true', text: label }));
  }

  /* ---------- chrome ---------- */
  function header(t, u) {
    var nav = [[t.nav.home, 'index.html'], [t.nav.projects, 'projects.html'], [t.nav.blog, 'article.html'], [t.nav.about, 'index.html#about'], [t.nav.contact, 'index.html#contact']];
    return h('header', { class: 'site-head' },
      h('a', { class: 'skip', href: '#main', text: u.skip }),
      h('a', { class: 'brand', href: 'index.html' }, h('span', { class: 'brand-mark', 'aria-hidden': 'true', text: 'TD' }), h('span', { class: 'brand-name', text: t.hero.name })),
      h('nav', { class: 'main-nav', 'aria-label': u.mainNav }, h('ul', null, nav.map(function (n) {
        var cur = (n[1] === PAGE + '.html');
        return h('li', null, h('a', { href: n[1], 'aria-current': cur ? 'page' : null, text: n[0] }));
      }))),
      h('div', { class: 'toggles' },
        h('button', { type: 'button', class: 'toggle', 'data-action': 'toggle-lang', lang: lang === 'en' ? 'de' : 'en', text: u.langButton }),
        h('button', { type: 'button', class: 'toggle', 'data-action': 'toggle-theme', 'aria-pressed': theme === 'dark' ? 'true' : 'false', text: theme === 'light' ? u.toDark : u.toLight })),
      h('p', { class: 'notice', text: t.sampleNotice }));
  }
  function footer(t, u) {
    var pages = ['index', 'projects', 'article', 'system'];
    return h('footer', { class: 'site-foot' },
      h('div', { class: 'foot-micro', 'aria-hidden': 'true', text: new Array(40).join(t.hero.name + '  ') }),
      h('div', { class: 'foot-row' },
        h('nav', { 'aria-label': u.pagesNav }, h('ul', { class: 'foot-links' },
          pages.map(function (p) { return h('li', null, h('a', { href: p + '.html', 'aria-current': p === PAGE ? 'page' : null, text: u.pages[p] })); }),
          h('li', null, h('a', { href: '../index.html', text: u.directions })))),
        h('ul', { class: 'foot-links foot-legal' },
          h('li', null, h('a', { href: '#', text: t.footer.imprint })),
          h('li', null, h('a', { href: '#', text: t.footer.privacy })),
          h('li', null, h('a', { href: '#', text: t.footer.rss }))),
        h('p', { class: 'foot-copy', text: t.footer.copyright })));
  }

  /* ---------- blocks ---------- */
  function projectCard(p, u, headTag) {
    return h('article', { class: 'certificate' },
      h('div', { class: 'cert-inner' },
        engraving(u.engravingLabel, u.engraving(p.title)),
        h(headTag || 'h3', { class: 'cert-title', text: p.title }),
        h('p', { class: 'cert-status', text: p.status }),
        h('p', { class: 'cert-summary', text: p.summary }),
        tagList(p.tags),
        h('ul', { class: 'cert-links', 'aria-label': u.links }, p.links.map(function (l) { return h('li', null, h('a', { href: l.href, text: l.label })); }))));
  }
  function postList(t, u) {
    return h('ol', { class: 'posts' }, t.posts.map(function (p, i) {
      return h('li', { class: 'post' },
        h('p', { class: 'post-meta' }, time(p.date), h('span', { class: 'sep', 'aria-hidden': 'true', text: ' / ' }), h('span', { text: u.minutes(p.readingMinutes) })),
        h('h3', { class: 'post-title' }, h('a', { href: i === 0 ? 'article.html' : '#', text: p.title })),
        h('p', { class: 'post-excerpt', text: p.excerpt }),
        tagList(p.tags));
    }));
  }

  /* ---------- pages ---------- */
  function home(t, u) {
    var hero = h('section', { class: 'hero', 'aria-labelledby': 'hero-title' },
      framed('hero-frame', t.hero.name,
        h('div', { class: 'hero-stage' },
          rosette(firstRender && engraveNow),
          h('div', { class: 'hero-text' },
            h('h1', { id: 'hero-title', text: t.hero.name }),
            h('p', { class: 'hero-role', text: t.hero.role }))),
        h('p', { class: 'hero-intro', text: t.hero.intro }),
        h('div', { class: 'ctas' }, t.hero.ctas.map(function (c, i) { return button(c.label, c.href, i === 0 ? 'btn-primary' : ''); }))));
    var projects = section('projects', u.selected,
      [h('div', { class: 'certs' }, t.projects.map(function (p) { return projectCard(p, u); })),
        h('p', { class: 'more' }, h('a', { href: 'projects.html', text: u.allProjects }))]);
    var writing = section('writing', u.latest, h('div', { class: 'column' }, postList(t, u)));
    var about = section('about', t.about.title,
      h('div', { class: 'about' }, watermark(u),
        h('div', { class: 'about-text' }, h('p', { class: 'lead', text: t.about.text }),
          h('div', { id: 'cv', class: 'cv' }, h('h3', { text: u.cvTitle }), h('p', { text: u.cvText })))));
    var now = section('now', t.now.title, h('div', { class: 'column' }, h('ul', { class: 'now' }, t.now.items.map(function (it) { return h('li', { text: it }); }))));
    var contact = h('section', { id: 'contact', class: 'block contact', 'aria-labelledby': 'contact-title' },
      framed('contact-frame', t.hero.name,
        h('h2', { id: 'contact-title', text: u.contactTitle }),
        h('p', { text: u.contactText }),
        h('p', { class: 'contact-actions' }, button(u.contactLink, '#contact', 'btn-primary'), h('span', { class: 'contact-addr', text: u.contactAddr }))));
    return [hero, projects, writing, about, now, contact];
  }

  function articlePage(t, u) {
    var a = t.article, toc = [];
    var body = a.blocks.map(function (b, i) {
      switch (b.type) {
        case 'h2': { var id = slug(b.text) || 'section-' + i; toc.push({ id: id, text: b.text }); return h('h2', { id: id, text: b.text }); }
        case 'p': return h('p', { text: b.text });
        case 'ul': return h('ul', { class: 'bullets' }, b.items.map(function (it) { return h('li', { text: it }); }));
        case 'quote': return h('blockquote', { class: 'pull' }, waveBand('quote-wave', 14, 3), h('p', { text: b.text }), waveBand('quote-wave', 14, 3));
        case 'code': return h('figure', { class: 'code' }, h('figcaption', { text: b.lang }), h('pre', { tabindex: '0' }, h('code', { text: b.code })));
        case 'image': return h('figure', { class: 'figure' }, engraving(u.engravingLabel, b.alt, true), h('figcaption', { text: b.caption }));
        default: return null;
      }
    });
    return [h('article', { class: 'article' },
      h('header', { class: 'article-head' },
        h('p', { class: 'article-meta' }, time(a.date), h('span', { class: 'sep', 'aria-hidden': 'true', text: ' / ' }), h('span', { text: u.minutes(a.readingMinutes) })),
        h('h1', { text: a.title }),
        tagList(a.tags),
        waveBand('opener-wave', 18, 3)),
      h('nav', { class: 'toc', 'aria-labelledby': 'toc-title' }, h('h2', { id: 'toc-title', text: u.contents }),
        h('ol', null, toc.map(function (x) { return h('li', null, h('a', { href: '#' + x.id, text: x.text })); }))),
      h('div', { class: 'prose' }, body),
      h('nav', { class: 'prevnext', 'aria-label': lang === 'de' ? 'Weitere Artikel' : 'More posts' },
        h('a', { href: '#', rel: 'prev' }, h('span', { class: 'pn-label', text: u.older }), h('span', { class: 'pn-title', text: t.posts[1].title })),
        h('a', { href: 'index.html#writing' }, h('span', { class: 'pn-label', text: u.newer }), h('span', { class: 'pn-title', text: u.latest }))))];
  }

  function projectsPage(t, u) {
    return [h('div', { class: 'page-head' }, h('h1', { text: t.nav.projects }), h('p', { class: 'lead', text: u.projectsIntro }), waveBand('opener-wave', 18, 3)),
      h('div', { class: 'certs certs-page' }, t.projects.map(function (p) { return projectCard(p, u, 'h2'); }))];
  }

  function systemPage(t, u) {
    var y = u.sys;
    var colours = h('div', { class: 'scroll' }, h('table', { class: 'tokens' },
      h('thead', null, h('tr', null, [y.token, y.light, y.dark, y.use].map(function (c) { return h('th', { scope: 'col', text: c }); }))),
      h('tbody', null, TOKENS.map(function (r) {
        return h('tr', null, h('th', { scope: 'row' }, h('code', { text: '--' + r[0] })),
          h('td', null, h('span', { class: 'swatch', style: 'background:' + r[1] }), h('span', { class: 'hex', text: r[1] })),
          h('td', null, h('span', { class: 'swatch', style: 'background:' + r[2] }), h('span', { class: 'hex', text: r[2] })),
          h('td', { text: y.uses[r[0]] }));
      }))));
    var cls = ['ts-display', 'ts-h2', 'ts-h3', 'ts-body', 'ts-italic', 'ts-code'];
    var px = ['72 px', '40 px', '26 px', '19 px', '22 px', '15 px'];
    var type = h('ul', { class: 'typescale' }, y.typeRows.map(function (r, i) {
      return h('li', null, h('p', { class: 'ts-meta' }, h('span', { text: r[0] }), h('span', { text: r[1] + ', ' + px[i] })),
        h('p', { class: 'ts-sample ' + cls[i], text: i === 5 ? 'needsSecondApproval(t)' : y.sample }));
    }));
    var spacing = h('ul', { class: 'spacing' }, [4, 8, 12, 16, 24, 32, 48, 72].map(function (n) {
      return h('li', null, h('span', { class: 'sp-val', text: n + ' px' }), h('span', { class: 'sp-bar', style: 'width:' + n * 3 + 'px' }));
    }));
    var orn = h('div', { class: 'orn' }, h('div', { class: 'orn-specimen' }, rosette(false)),
      h('dl', { class: 'orn-list' }, y.ornamentRows.map(function (r) { return h('div', null, h('dt', { text: r[0] }), h('dd', { text: r[1] })); })));
    var quote = t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0].text;
    var comps = h('div', { class: 'comps' },
      h('div', { class: 'comp' }, h('h3', { text: y.buttons }), h('div', { class: 'ctas ctas-left' }, button(y.primary, '#', 'btn-primary'), button(y.secondary, '#', ''), h('button', { type: 'button', class: 'btn', disabled: true, text: y.disabled }))),
      h('div', { class: 'comp' }, h('h3', { text: y.linksTitle }), h('p', null, y.linkSentence, h('a', { href: '#', text: y.linkText }), '.')),
      h('div', { class: 'comp' }, h('h3', { text: y.tagsTitle }), tagList(['Bitcoin', 'Digital Assets', 'AI', 'Software Engineering', 'Banking'])),
      h('div', { class: 'comp' }, h('h3', { text: y.field }), h('div', { class: 'field' }, h('label', { for: 'f-email', text: y.fieldLabel }),
        h('input', { id: 'f-email', type: 'email', placeholder: y.fieldPlaceholder, 'aria-describedby': 'f-hint', autocomplete: 'off' }),
        h('p', { id: 'f-hint', class: 'hint', text: y.fieldHint }))),
      h('div', { class: 'comp' }, h('h3', { text: y.card }), projectCard(t.projects[1], u, 'h4')),
      h('div', { class: 'comp' }, h('h3', { text: y.quote }), h('blockquote', { class: 'pull' }, waveBand('quote-wave', 14, 3), h('p', { text: quote }), waveBand('quote-wave', 14, 3)),
        h('h3', { class: 'comp-sub', text: y.code }), h('figure', { class: 'code' }, h('figcaption', { text: 'typescript' }), h('pre', { tabindex: '0' }, h('code', { text: 'const LARGE_TRANSFER_BTC = 5;\nexport const needsReview = (btc: number) =>\n  btc >= LARGE_TRANSFER_BTC;' })))));
    return [h('div', { class: 'page-head' }, h('h1', { text: u.systemTitle }), h('p', { class: 'lead', text: u.systemIntro }), waveBand('opener-wave', 18, 3)),
      section('colours', y.colours, colours, 'sys'),
      section('type', y.type, type, 'sys'),
      section('spacing', y.spacing, [spacing, h('p', { class: 'muted', text: y.focusNote })], 'sys'),
      section('ornament', y.ornament, orn, 'sys'),
      section('components', y.components, comps, 'sys')];
  }

  /* ---------- render ---------- */
  function render() {
    var t = CONTENT[lang], u = UI[lang];
    var app = document.getElementById('app');
    var focused = document.activeElement && document.activeElement.getAttribute('data-action');
    var main = PAGE === 'article' ? articlePage(t, u) : PAGE === 'projects' ? projectsPage(t, u) : PAGE === 'system' ? systemPage(t, u) : home(t, u);
    app.replaceChildren(header(t, u), h('main', { id: 'main', class: 'main main-' + PAGE, tabindex: '-1' }, main), footer(t, u));
    document.title = u.pages[PAGE] + ' – ' + t.hero.name + ' (Intaglio preview)';
    if (focused) { var b = app.querySelector('[data-action="' + focused + '"]'); if (b) b.focus(); }
    if (firstRender && location.hash) { var target = document.getElementById(location.hash.slice(1)); if (target) target.scrollIntoView(); }
    firstRender = false;
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'toggle-lang') { lang = lang === 'en' ? 'de' : 'en'; root.setAttribute('lang', lang); store.set('preview-lang', lang); render(); }
    else if (action === 'toggle-theme') { theme = theme === 'light' ? 'dark' : 'light'; root.setAttribute('data-theme', theme); store.set('preview-theme', theme); render(); }
  });

  render();
})();
