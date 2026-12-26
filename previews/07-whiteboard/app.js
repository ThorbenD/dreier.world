/* 07 Whiteboard: renders the shared content as a board with a few marker annotations. */
(function () {
  var P = window.Preview, el = P.el, svg = P.svg;

  var L = {
    en: {
      skip: 'Skip to content', system: 'Design system', overview: 'All ten directions',
      toLang: 'Deutsch', toLangLabel: 'Switch to German',
      dark: 'Dark', light: 'Light', darkLabel: 'Dark (colour mode)', lightLabel: 'Light (colour mode)',
      minutes: function (n) { return n + ' min read'; },
      latest: 'Latest writing', selected: 'Selected projects', allProjects: 'All projects',
      contactText: 'Questions about custody, AI in compliance or a project like these? Write me a short note.',
      contactAddress: 'Placeholder address: hello@example.org',
      startHere: 'start here', focus: 'current focus', shipped: 'shipped',
      contents: 'On this page', older: 'Older post', newer: 'Back to all writing',
      oneLine: 'the whole post in one line', simple: 'simple on purpose',
      placeholder: 'Image placeholder',
      projectsIntro: 'Three sample projects, each with the sketch I would draw to explain it.',
      sketch: 'Sketch placeholder',
      status: 'Status', stack: 'Topics and stack'
    },
    de: {
      skip: 'Zum Inhalt springen', system: 'Designsystem', overview: 'Alle zehn Richtungen',
      toLang: 'English', toLangLabel: 'Auf Englisch umschalten',
      dark: 'Dunkel', light: 'Hell', darkLabel: 'Dunkel (Farbmodus)', lightLabel: 'Hell (Farbmodus)',
      minutes: function (n) { return n + ' Min. Lesezeit'; },
      latest: 'Neueste Artikel', selected: 'Ausgewählte Projekte', allProjects: 'Alle Projekte',
      contactText: 'Fragen zu Verwahrung, KI in der Compliance oder zu einem Projekt wie diesen? Schreib mir eine kurze Nachricht.',
      contactAddress: 'Platzhalter-Adresse: hallo@example.org',
      startHere: 'hier anfangen', focus: 'gerade dran', shipped: 'läuft',
      contents: 'Auf dieser Seite', older: 'Älterer Artikel', newer: 'Zurück zu allen Artikeln',
      oneLine: 'der ganze Artikel in einem Satz', simple: 'absichtlich simpel',
      placeholder: 'Bildplatzhalter',
      projectsIntro: 'Drei Beispielprojekte, jeweils mit der Skizze, die ich zur Erklärung zeichnen würde.',
      sketch: 'Skizzen-Platzhalter',
      status: 'Status', stack: 'Themen und Stack'
    }
  };

  /* ---------- marker annotations ---------- */
  var firstRender = true;

  function stroke(d, extra) {
    return svg('path', Object.assign({ d: d, pathLength: '1' }, extra || {}));
  }

  function annotation(kind, colour, label, cls, delay) {
    var shape;
    if (kind === 'arrow') {
      shape = svg('svg', { viewBox: '0 0 220 120', class: 'mark-svg' }, [
        stroke('M14 12 C 40 70, 110 104, 196 92'),
        stroke('M176 76 L 198 92 L 174 106')
      ]);
    } else if (kind === 'circle') {
      shape = svg('svg', { viewBox: '0 0 300 60', preserveAspectRatio: 'none', class: 'mark-svg' }, [
        stroke('M60 5 C 150 1, 262 2, 290 14 C 300 24, 298 48, 250 55 C 180 60, 60 60, 18 52 C 2 46, 2 16, 26 8 C 50 2, 80 1, 104 3',
          { 'vector-effect': 'non-scaling-stroke' })
      ]);
    } else if (kind === 'check') {
      shape = svg('svg', { viewBox: '0 0 44 40', class: 'mark-svg' }, [
        stroke('M4 22 C 8 25, 12 29, 15 34 C 22 20, 30 10, 40 4')
      ]);
    } else if (kind === 'underline') {
      shape = svg('svg', { viewBox: '0 0 200 14', preserveAspectRatio: 'none', class: 'mark-svg' }, [
        stroke('M3 9 C 50 3, 120 13, 197 5', { 'vector-effect': 'non-scaling-stroke' })
      ]);
    } else if (kind === 'bracket') {
      shape = svg('svg', { viewBox: '0 0 30 200', preserveAspectRatio: 'none', class: 'mark-svg' }, [
        stroke('M24 4 C 10 6, 12 40, 12 90 C 12 98, 6 100, 3 100 C 6 100, 12 102, 12 110 C 12 160, 10 194, 24 196',
          { 'vector-effect': 'non-scaling-stroke' })
      ]);
    }
    var wrap = el('span', { class: 'mark mark-' + kind + ' ink-' + colour + ' ' + (cls || ''), 'aria-hidden': 'true' });
    wrap.style.setProperty('--d', (delay || 0) + 's');
    if (firstRender && !P.reducedMotion && !P.staticView) wrap.classList.add('draw');
    wrap.appendChild(shape);
    if (label) wrap.appendChild(el('span', { class: 'mark-note', text: label }));
    return wrap;
  }

  /* ---------- chrome ---------- */
  function chrome(t, l) {
    document.querySelector('[data-skip]').textContent = l.skip;
    var nav = document.getElementById('site-nav');
    nav.textContent = '';
    nav.setAttribute('aria-label', t.nav.home);
    var items = [
      ['index.html', t.nav.home, 'home'],
      ['projects.html', t.nav.projects, 'projects'],
      ['article.html', t.nav.blog, 'article'],
      ['index.html#about', t.nav.about],
      ['index.html#contact', t.nav.contact]
    ];
    var ul = el('ul');
    items.forEach(function (i) {
      var a = el('a', { href: i[0], text: i[1] });
      if (i[2] && i[2] === P.page) a.setAttribute('aria-current', 'page');
      ul.appendChild(el('li', null, [a]));
    });
    nav.appendChild(ul);

    var lt = document.querySelector('[data-action="toggle-lang"]');
    lt.textContent = l.toLang;
    lt.setAttribute('title', l.toLangLabel);
    lt.setAttribute('lang', P.state.lang === 'en' ? 'de' : 'en');
    var tt = document.querySelector('[data-action="toggle-theme"]');
    var dark = P.state.theme === 'dark';
    tt.textContent = dark ? l.light : l.dark;
    tt.setAttribute('aria-label', dark ? l.lightLabel : l.darkLabel);

    var f = document.getElementById('site-footer');
    f.textContent = '';
    f.appendChild(el('div', { class: 'footer-inner' }, [
      el('p', { class: 'footer-copy', text: t.footer.copyright }),
      el('ul', { class: 'footer-links' }, [
        el('li', null, [el('a', { href: 'system.html', text: l.system, 'aria-current': P.page === 'system' ? 'page' : null })]),
        el('li', null, [el('a', { href: '../index.html', text: l.overview })]),
        el('li', null, [el('a', { href: '#', text: t.footer.imprint })]),
        el('li', null, [el('a', { href: '#', text: t.footer.privacy })]),
        el('li', null, [el('a', { href: '#', text: t.footer.rss })])
      ])
    ]));
  }

  function notice(t) {
    return el('p', { class: 'notice', text: t.sampleNotice });
  }

  function tags(list) {
    return el('ul', { class: 'tags' }, list.map(function (x) { return el('li', { class: 'tag', text: x }); }));
  }

  function isShipped(p) { return p.id === 'custody-policy-engine'; }

  function postMeta(p, lang, l) {
    return el('p', { class: 'meta' }, [
      el('time', { datetime: p.date, text: P.fmtDate(p.date, lang) }),
      el('span', { text: l.minutes(p.readingMinutes) })
    ]);
  }

  /* ---------- placeholders ---------- */
  function sketch(kind, label) {
    var g = [];
    var box = function (x, y, w, h) { return svg('rect', { x: x, y: y, width: w, height: h, rx: 6 }); };
    var line = function (d) { return svg('path', { d: d }); };
    if (kind === 'custody-policy-engine' || kind === 'article') {
      g = [box(12, 40, 70, 44), box(122, 40, 76, 44), box(238, 22, 70, 34), box(238, 72, 70, 34),
        line('M84 62 L 118 62 M110 55 L 119 62 L 110 69'),
        line('M200 56 C 215 50, 222 40, 234 39 M200 68 C 215 74, 222 86, 234 89')];
    } else if (kind === 'review-assistant') {
      g = [box(40, 14, 120, 110), line('M58 36 H140 M58 52 H128 M58 68 H140 M58 84 H112 M58 100 H136'),
        svg('rect', { x: 54, y: 61, width: 92, height: 14, rx: 3, class: 'hl' }),
        line('M150 68 C 190 66, 210 60, 236 52'), box(238, 30, 72, 40)];
    } else {
      g = [box(24, 44, 76, 44), box(216, 44, 84, 44),
        line('M102 58 C 140 30, 180 30, 212 58 M204 50 L 213 59 L 202 62'),
        line('M214 76 C 180 106, 140 106, 104 78 M112 86 L 103 77 L 114 74')];
    }
    var s = svg('svg', { viewBox: '0 0 320 138', class: 'sketch-svg', 'aria-hidden': 'true', focusable: 'false' }, g);
    return el('div', { class: 'sketch', role: 'img', 'aria-label': label }, [s, el('span', { class: 'sketch-label', 'aria-hidden': 'true', text: label })]);
  }

  /* ---------- pages ---------- */
  function home(t, l, lang, main) {
    var hero = el('section', { class: 'hero board-block', 'aria-labelledby': 'hero-title' }, [
      el('h1', { id: 'hero-title', class: 'hero-name', text: t.hero.name }),
      el('p', { class: 'hero-role', text: t.hero.role }),
      el('p', { class: 'hero-intro', text: t.hero.intro }),
      el('p', { class: 'cta-row' }, t.hero.ctas.map(function (c, i) {
        return el('a', { class: 'btn ' + (i === 0 ? 'btn-primary' : 'btn-secondary'), href: c.href, text: c.label });
      }))
    ]);

    var nowList = el('ul', { class: 'now-list' });
    t.now.items.forEach(function (item, i) {
      var li = el('li', null, [el('span', { class: 'now-text', text: item })]);
      if (i === 0) {
        li.classList.add('is-focus');
        li.appendChild(annotation('circle', 'text', l.focus, 'focus-ring', 0.9));
      }
      nowList.appendChild(li);
    });
    var now = el('section', { class: 'now board-block surface', 'aria-labelledby': 'now-title' }, [
      el('h2', { id: 'now-title', text: t.now.title }), nowList
    ]);

    var arrow = annotation('arrow', 'blue', l.startHere, 'hero-arrow', 0.2);

    var projList = el('ul', { class: 'project-board' });
    t.projects.forEach(function (p, i) {
      var card = el('li', { class: 'project surface p' + i }, [
        el('h3', null, [el('a', { href: 'projects.html#' + p.id, text: p.title })]),
        el('p', { class: 'project-summary', text: p.summary }),
        tags(p.tags),
        el('p', { class: 'status' + (isShipped(p) ? ' is-shipped' : ''), text: p.status })
      ]);
      if (isShipped(p)) card.appendChild(annotation('check', 'green', l.shipped, 'ship-check', 0.6));
      projList.appendChild(card);
    });
    var projects = el('section', { class: 'projects-block', id: 'projects', 'aria-labelledby': 'projects-title' }, [
      el('div', { class: 'block-head' }, [
        el('h2', { id: 'projects-title', text: l.selected }),
        el('a', { href: 'projects.html', text: l.allProjects })
      ]),
      projList
    ]);

    var posts = el('ol', { class: 'post-list' });
    t.posts.forEach(function (p, i) {
      posts.appendChild(el('li', { class: 'post' }, [
        postMeta(p, lang, l),
        el('h3', null, [el('a', { href: i === 0 ? 'article.html' : '#', text: p.title })]),
        el('p', { class: 'excerpt', text: p.excerpt }),
        tags(p.tags)
      ]));
    });
    var writing = el('section', { class: 'writing-block', id: 'writing', 'aria-labelledby': 'writing-title' }, [
      el('h2', { id: 'writing-title', text: l.latest }), posts
    ]);

    var about = el('section', { class: 'about board-block surface', id: 'about', 'aria-labelledby': 'about-title' }, [
      el('span', { id: 'cv', class: 'anchor' }),
      el('h2', { id: 'about-title', text: t.about.title }),
      el('p', { text: t.about.text })
    ]);
    var contact = el('section', { class: 'contact board-block', id: 'contact', 'aria-labelledby': 'contact-title' }, [
      el('h2', { id: 'contact-title', text: t.nav.contact }),
      el('p', { text: l.contactText }),
      el('p', null, [el('a', { class: 'btn btn-primary', href: '#contact', text: t.hero.ctas[2].label })]),
      el('p', { class: 'muted small', text: l.contactAddress })
    ]);

    main.appendChild(el('div', { class: 'board home-board' }, [
      notice(t), hero, now, arrow, projects, writing,
      el('div', { class: 'side-stack' }, [about, contact])
    ]));
  }

  function article(t, l, lang, main) {
    var a = t.article;
    var toc = el('ol', { class: 'toc-list' });
    var body = el('div', { class: 'prose' });
    var quoteDone = false, codeDone = false;
    a.blocks.forEach(function (b) {
      if (b.type === 'h2') {
        var id = P.slugify(b.text);
        body.appendChild(el('h2', { id: id, text: b.text }));
        toc.appendChild(el('li', null, [el('a', { href: '#' + id, text: b.text })]));
      } else if (b.type === 'p') {
        body.appendChild(el('p', { text: b.text }));
      } else if (b.type === 'ul') {
        body.appendChild(el('ul', null, b.items.map(function (i) { return el('li', { text: i }); })));
      } else if (b.type === 'quote') {
        var q = el('blockquote', { class: 'quote' }, [el('p', { text: b.text })]);
        if (!quoteDone) {
          q.appendChild(annotation('underline', 'red', l.oneLine, 'quote-mark', 0.3));
          quoteDone = true;
        }
        body.appendChild(q);
      } else if (b.type === 'code') {
        var fig = el('figure', { class: 'code' }, [
          el('pre', { tabindex: '0', 'aria-label': b.lang }, [el('code', { class: 'lang-' + b.lang, text: b.code })]),
          el('figcaption', { text: b.lang })
        ]);
        if (!codeDone) {
          fig.appendChild(annotation('bracket', 'blue', l.simple, 'code-mark', 0.6));
          codeDone = true;
        }
        body.appendChild(fig);
      } else if (b.type === 'image') {
        body.appendChild(el('figure', { class: 'figure' }, [sketch('article', b.alt), el('figcaption', { text: b.caption })]));
      }
    });

    var older = t.posts[1];
    main.appendChild(el('div', { class: 'board article-board' }, [
      notice(t),
      el('article', { class: 'article', 'aria-labelledby': 'article-title' }, [
        el('header', { class: 'article-head' }, [
          el('h1', { id: 'article-title', text: a.title }),
          el('p', { class: 'meta' }, [
            el('time', { datetime: a.date, text: P.fmtDate(a.date, lang) }),
            el('span', { text: l.minutes(a.readingMinutes) })
          ]),
          tags(a.tags)
        ]),
        el('nav', { class: 'toc surface', 'aria-labelledby': 'toc-title' }, [
          el('h2', { id: 'toc-title', text: l.contents }), toc
        ]),
        body,
        el('nav', { class: 'pager', 'aria-label': l.older + ' / ' + l.newer }, [
          el('a', { class: 'pager-link', href: '#', rel: 'prev' }, [
            el('span', { class: 'pager-dir', text: l.older }), el('span', { class: 'pager-title', text: older.title })
          ]),
          el('a', { class: 'pager-link pager-next', href: 'index.html#writing' }, [
            el('span', { class: 'pager-dir', text: l.newer }), el('span', { class: 'pager-title', text: t.nav.blog })
          ])
        ])
      ])
    ]));
  }

  function projects(t, l, lang, main) {
    var list = el('ol', { class: 'project-pages' });
    t.projects.forEach(function (p) {
      var info = el('div', { class: 'project-info' }, [
        el('h2', { id: p.id, text: p.title }),
        el('p', { class: 'status' + (isShipped(p) ? ' is-shipped' : ''), text: p.status }),
        el('p', { text: p.summary }),
        tags(p.tags),
        el('ul', { class: 'link-row' }, p.links.map(function (k) { return el('li', null, [el('a', { href: k.href, text: k.label })]); }))
      ]);
      var item = el('li', { class: 'project-page surface' }, [info, sketch(p.id, l.sketch + ': ' + p.title)]);
      if (isShipped(p)) item.appendChild(annotation('check', 'green', l.shipped, 'ship-check', 0.4));
      list.appendChild(item);
    });
    main.appendChild(el('div', { class: 'board projects-board' }, [
      notice(t),
      el('header', { class: 'page-head' }, [el('h1', { text: t.nav.projects }), el('p', { class: 'lead', text: l.projectsIntro })]),
      list
    ]));
  }


  P.onRender(function (t, state) {
    var l = L[state.lang];
    document.title = t.hero.name + ' – ' + ({ home: t.nav.home, article: t.article.title, projects: t.nav.projects, system: l.system })[P.page];
    chrome(t, l);
    var main = document.getElementById('main');
    main.textContent = '';
    if (P.page === 'home') home(t, l, state.lang, main);
    else if (P.page === 'article') article(t, l, state.lang, main);
    else if (P.page === 'projects') projects(t, l, state.lang, main);
    else window.WhiteboardSystem(t, l, state, main, { notice: notice, tags: tags, annotation: annotation, sketch: sketch });
    firstRender = false;
  });

  P.render();
})();
