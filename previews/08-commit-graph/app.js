/* 08 Commit Graph: posts are commits on main, projects are feature branches that merge back. */
(function () {
  var P = window.Preview, el = P.el, svg = P.svg;

  var L = {
    en: {
      skip: 'Skip to content', system: 'Design system', overview: 'All ten directions',
      toLang: 'Deutsch', toLangTitle: 'Switch to German',
      dark: 'Dark', light: 'Light', darkLabel: 'Dark (colour mode)', lightLabel: 'Light (colour mode)',
      minutes: function (n) { return n + ' min read'; },
      history: 'History', historyLead: 'Newest at the top. Writing lands on main, projects grow on their own branches and merge back when they are ready.',
      laneMain: 'main: writing', laneFeature: 'feature: projects', laneSide: 'side branch: hobbies',
      head: 'HEAD', initial: 'Initial commit', branch: 'branch', mergedInto: 'merged into main',
      contactText: 'Working on custody, AI for compliance teams or something close to it? I am happy to compare notes.',
      contactAddress: 'Placeholder address: hello@example.org',
      contents: 'On this page', parent: 'Parent commit, older post', child: 'Back to the history',
      placeholder: 'Image placeholder', projectsLead: 'Each project is a branch: forked from main, a few commits of its own, merged back once it was useful.',
      projectImage: 'Project image placeholder', words: function (n) { return '+' + n + ' words'; }
    },
    de: {
      skip: 'Zum Inhalt springen', system: 'Designsystem', overview: 'Alle zehn Richtungen',
      toLang: 'English', toLangTitle: 'Auf Englisch umschalten',
      dark: 'Dunkel', light: 'Hell', darkLabel: 'Dunkel (Farbmodus)', lightLabel: 'Hell (Farbmodus)',
      minutes: function (n) { return n + ' Min. Lesezeit'; },
      history: 'Verlauf', historyLead: 'Das Neueste steht oben. Artikel landen auf main, Projekte wachsen auf eigenen Zweigen und werden zurückgeführt, sobald sie fertig sind.',
      laneMain: 'main: Artikel', laneFeature: 'feature: Projekte', laneSide: 'Nebenzweig: Hobbys',
      head: 'HEAD', initial: 'Erster Commit', branch: 'Zweig', mergedInto: 'in main zusammengeführt',
      contactText: 'Du arbeitest an Verwahrung, KI für Compliance-Teams oder etwas Ähnlichem? Ich tausche mich gern aus.',
      contactAddress: 'Platzhalter-Adresse: hallo@example.org',
      contents: 'Auf dieser Seite', parent: 'Eltern-Commit, älterer Artikel', child: 'Zurück zum Verlauf',
      placeholder: 'Bildplatzhalter', projectsLead: 'Jedes Projekt ist ein Zweig: von main abgezweigt, ein paar eigene Commits, zurückgeführt, sobald es nützlich war.',
      projectImage: 'Platzhalter für Projektbild', words: function (n) { return '+' + n + ' Wörter'; }
    }
  };

  var LANE_CLASS = ['lane-main', 'lane-feature', 'lane-side'];

  /* ---------- chrome ---------- */
  function chrome(t, l) {
    document.querySelector('[data-skip]').textContent = l.skip;
    var nav = document.getElementById('site-nav');
    nav.textContent = '';
    nav.setAttribute('aria-label', t.nav.home);
    var ul = el('ul');
    [
      ['index.html', t.nav.home, 'home'],
      ['projects.html', t.nav.projects, 'projects'],
      ['article.html', t.nav.blog, 'article'],
      ['index.html#about', t.nav.about],
      ['index.html#contact', t.nav.contact]
    ].forEach(function (i) {
      ul.appendChild(el('li', null, [el('a', { href: i[0], text: i[1], 'aria-current': i[2] && i[2] === P.page ? 'page' : null })]));
    });
    nav.appendChild(ul);

    var lt = document.querySelector('[data-action="toggle-lang"]');
    lt.textContent = l.toLang;
    lt.setAttribute('title', l.toLangTitle);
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
        ['system.html', l.system], ['../index.html', l.overview], ['#', t.footer.imprint], ['#', t.footer.privacy], ['#', t.footer.rss]
      ].map(function (x) {
        return el('li', null, [el('a', { href: x[0], text: x[1], 'aria-current': x[0] === 'system.html' && P.page === 'system' ? 'page' : null })]);
      }))
    ]));
  }

  function notice(t) { return el('p', { class: 'notice', text: t.sampleNotice }); }
  function tags(list) {
    return el('ul', { class: 'tags' }, list.map(function (x) { return el('li', { class: 'tag', text: x }); }));
  }
  function hash(id) { return el('code', { class: 'hash', text: P.shortHash(id) }); }

  /* ---------- the rail ---------- */
  var rails = [];

  function drawRail(list) {
    var old = list.querySelector(':scope > .rail');
    if (old) old.remove();
    var items = Array.prototype.filter.call(list.children, function (c) { return c.tagName === 'LI'; });
    if (!items.length) return;
    var cs = getComputedStyle(list);
    var lane = parseFloat(cs.getPropertyValue('--lane')) || 22;
    var x0 = parseFloat(cs.getPropertyValue('--rail-x')) || 12;
    var nodeY = parseFloat(cs.getPropertyValue('--node-y')) || 14;
    var ys = items.map(function (li) { return li.offsetTop + nodeY; });
    var xs = items.map(function (li) { return x0 + Number(li.dataset.lane || 0) * lane; });
    var h = list.offsetHeight;
    var paths = [];

    var mains = items.map(function (li, i) { return li.dataset.lane === '0' || !li.dataset.lane ? i : -1; }).filter(function (i) { return i >= 0; });
    if (mains.length > 1) {
      paths.push(svg('path', { d: 'M' + x0 + ' ' + ys[mains[0]] + ' V ' + ys[mains[mains.length - 1]], class: 'edge lane-main' }));
    }
    items.forEach(function (li, i) {
      if (li.dataset.lane === '0' || !li.dataset.lane) return;
      var fork = Number(li.dataset.fork), merge = Number(li.dataset.merge);
      var yf = ys[fork], ym = ys[merge], x1 = xs[i];
      var c = Math.min(34, (yf - ym) / 3);
      var d = 'M' + x0 + ' ' + yf +
        ' C ' + x0 + ' ' + (yf - c * 0.7) + ', ' + x1 + ' ' + (yf - c * 0.3) + ', ' + x1 + ' ' + (yf - c) +
        ' V ' + (ym + c) +
        ' C ' + x1 + ' ' + (ym + c * 0.3) + ', ' + x0 + ' ' + (ym + c * 0.7) + ', ' + x0 + ' ' + ym;
      paths.push(svg('path', { d: d, class: 'edge ' + LANE_CLASS[li.dataset.lane] }));
    });
    items.forEach(function (li, i) {
      var cls = 'node ' + LANE_CLASS[li.dataset.lane || 0];
      if (li.dataset.head) {
        paths.push(svg('circle', { cx: xs[i], cy: ys[i], r: 9, class: cls + ' node-head-ring' }));
        paths.push(svg('circle', { cx: xs[i], cy: ys[i], r: 5, class: cls + ' node-head' }));
      } else {
        paths.push(svg('circle', { cx: xs[i], cy: ys[i], r: li.dataset.merge !== undefined || li.dataset.lane === '0' ? 6 : 6, class: cls }));
      }
    });
    var width = x0 + 3 * lane;
    var rail = svg('svg', { class: 'rail', width: width, height: h, viewBox: '0 0 ' + width + ' ' + h, 'aria-hidden': 'true', focusable: 'false' }, paths);
    list.insertBefore(rail, list.firstChild);
  }

  function redrawAll() { rails.forEach(drawRail); }
  var raf = 0;
  function scheduleRedraw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(redrawAll); }
  window.addEventListener('resize', scheduleRedraw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleRedraw);

  function registerRail(list) {
    rails.push(list);
    if (window.ResizeObserver) new ResizeObserver(scheduleRedraw).observe(list);
  }

  /* ---------- placeholders ---------- */
  function graphPlaceholder(label, seed) {
    var h = parseInt(P.shortHash(seed), 16);
    var g = [svg('path', { d: 'M20 60 H300', class: 'edge lane-main' })];
    var a = 40 + (h % 50), b = a + 150 + (h % 40);
    g.push(svg('path', { d: 'M' + a + ' 60 C ' + (a + 20) + ' 60, ' + (a + 20) + ' 28, ' + (a + 40) + ' 28 H ' + (b - 40) + ' C ' + (b - 20) + ' 28, ' + (b - 20) + ' 60, ' + b + ' 60', class: 'edge lane-feature' }));
    [20, a, b, 300].forEach(function (x) { g.push(svg('circle', { cx: x, cy: 60, r: 6, class: 'node lane-main' })); });
    [a + 58, b - 58].forEach(function (x) { g.push(svg('circle', { cx: x, cy: 28, r: 5, class: 'node lane-feature' })); });
    return el('div', { class: 'placeholder', role: 'img', 'aria-label': label }, [
      svg('svg', { viewBox: '0 0 320 90', 'aria-hidden': 'true', focusable: 'false', class: 'placeholder-svg' }, g),
      el('span', { class: 'placeholder-label', 'aria-hidden': 'true', text: label })
    ]);
  }

  /* ---------- pages ---------- */
  function postEntry(p, lang, l, href) {
    return el('article', { class: 'entry-body' }, [
      el('p', { class: 'entry-meta' }, [
        hash(p.id),
        el('time', { datetime: p.date, text: P.fmtDate(p.date, lang) }),
        el('span', { text: l.minutes(p.readingMinutes) })
      ]),
      el('h3', { class: 'entry-title' }, [el('a', { href: href, text: p.title })]),
      el('p', { class: 'excerpt', text: p.excerpt }),
      tags(p.tags)
    ]);
  }

  function projectEntry(p, l) {
    return el('article', { class: 'entry-body' }, [
      el('p', { class: 'entry-meta' }, [
        hash(p.id),
        el('span', { class: 'branch-name lane-text-feature', text: 'feature/' + p.id }),
        el('span', { text: p.status })
      ]),
      el('h3', { class: 'entry-title' }, [el('a', { href: 'projects.html#' + p.id, text: p.title })]),
      el('p', { class: 'excerpt', text: p.summary }),
      tags(p.tags)
    ]);
  }

  function li(lane, extra, child) {
    var item = el('li', { class: 'commit ' + LANE_CLASS[lane] }, [child]);
    item.dataset.lane = String(lane);
    for (var k in extra || {}) item.dataset[k] = extra[k];
    return item;
  }

  function home(t, l, lang, main) {
    var hero = el('section', { class: 'hero', 'aria-labelledby': 'hero-title' }, [
      el('h1', { id: 'hero-title', class: 'hero-name', text: t.hero.name }),
      el('p', { class: 'hero-role', text: t.hero.role }),
      el('p', { class: 'hero-intro', text: t.hero.intro }),
      el('p', { class: 'cta-row' }, t.hero.ctas.map(function (c, i) {
        return el('a', { class: 'btn ' + (i === 0 ? 'btn-primary' : 'btn-secondary'), href: c.href, text: c.label });
      }))
    ]);

    var posts = t.posts, pr = t.projects;
    var sidePost = posts[3];
    var log = el('ol', { class: 'log', 'aria-label': l.history });
    var nowBody = el('section', { class: 'entry-body now', 'aria-labelledby': 'now-title' }, [
      el('p', { class: 'entry-meta' }, [el('span', { class: 'head-label', text: l.head }), el('span', { class: 'branch-name lane-text-main', text: 'main' })]),
      el('h3', { id: 'now-title', class: 'entry-title', text: t.now.title }),
      el('ul', { class: 'now-list' }, t.now.items.map(function (x) { return el('li', { text: x }); }))
    ]);
    // order (index): 0 HEAD, 1 post0, 2 custody, 3 post1, 4 review, 5 post2, 6 side post3, 7 ledger, 8 post4, 9 about
    log.appendChild(li(0, { head: '1' }, nowBody));
    log.appendChild(li(0, null, postEntry(posts[0], lang, l, 'article.html')));
    log.appendChild(li(1, { fork: '3', merge: '1' }, projectEntry(pr[0], l)));
    log.appendChild(li(0, null, postEntry(posts[1], lang, l, '#')));
    log.appendChild(li(1, { fork: '5', merge: '3' }, projectEntry(pr[1], l)));
    log.appendChild(li(0, null, postEntry(posts[2], lang, l, '#')));
    var side = li(2, { fork: '8', merge: '5' }, postEntry(sidePost, lang, l, '#'));
    log.appendChild(side);
    log.appendChild(li(1, { fork: '8', merge: '5' }, projectEntry(pr[2], l)));
    log.appendChild(li(0, null, postEntry(posts[4], lang, l, '#')));
    log.appendChild(li(0, null, el('section', { class: 'entry-body about', id: 'about', 'aria-labelledby': 'about-title' }, [
      el('span', { id: 'cv', class: 'anchor' }),
      el('p', { class: 'entry-meta' }, [hash('about'), el('span', { text: l.initial })]),
      el('h3', { id: 'about-title', class: 'entry-title', text: t.about.title }),
      el('p', { text: t.about.text })
    ])));

    var legend = el('ul', { class: 'legend' }, [
      [0, l.laneMain], [1, l.laneFeature], [2, l.laneSide]
    ].map(function (x) {
      return el('li', null, [el('span', { class: 'legend-dot ' + LANE_CLASS[x[0]], 'aria-hidden': 'true' }), el('span', { text: x[1] })]);
    }));

    var history = el('section', { class: 'history', id: 'writing', 'aria-labelledby': 'history-title' }, [
      el('header', { class: 'history-head' }, [
        el('h2', { id: 'history-title', text: l.history }),
        el('p', { class: 'muted', text: l.historyLead }),
        legend
      ]),
      log
    ]);

    var contact = el('section', { class: 'contact', id: 'contact', 'aria-labelledby': 'contact-title' }, [
      el('h2', { id: 'contact-title', text: t.nav.contact }),
      el('p', { text: l.contactText }),
      el('p', null, [el('a', { class: 'btn btn-primary', href: '#contact', text: t.hero.ctas[2].label })]),
      el('p', { class: 'muted small', text: l.contactAddress })
    ]);

    main.appendChild(el('div', { class: 'page home' }, [notice(t), hero, history, contact]));
    registerRail(log);
  }

  function article(t, l, lang, main) {
    var a = t.article;
    var toc = el('ol', { class: 'toc-list' });
    var body = el('div', { class: 'prose' });
    var words = 0;
    a.blocks.forEach(function (b) {
      if (b.text) words += b.text.split(/\s+/).length;
      if (b.items) b.items.forEach(function (i) { words += i.split(/\s+/).length; });
      if (b.type === 'h2') {
        var id = P.slugify(b.text);
        body.appendChild(el('h2', { id: id, text: b.text }));
        toc.appendChild(el('li', null, [el('a', { href: '#' + id, text: b.text })]));
      } else if (b.type === 'p') {
        body.appendChild(el('p', { text: b.text }));
      } else if (b.type === 'ul') {
        body.appendChild(el('ul', null, b.items.map(function (i) { return el('li', { text: i }); })));
      } else if (b.type === 'quote') {
        body.appendChild(el('blockquote', { class: 'quote' }, [el('p', { text: b.text })]));
      } else if (b.type === 'code') {
        var code = el('code', { class: 'lang-' + b.lang });
        b.code.split('\n').forEach(function (line, i, arr) {
          code.appendChild(el('span', { class: 'line', text: line }));
          if (i < arr.length - 1) code.appendChild(document.createTextNode('\n'));
        });
        body.appendChild(el('figure', { class: 'code' }, [
          el('figcaption', { text: 'policies/needs-second-approval.' + (b.lang === 'typescript' ? 'ts' : b.lang) }),
          el('pre', { tabindex: '0', 'aria-label': b.lang }, [code])
        ]));
      } else if (b.type === 'image') {
        body.appendChild(el('figure', { class: 'figure' }, [graphPlaceholder(b.alt, 'article-image'), el('figcaption', { text: b.caption })]));
      }
    });

    var older = t.posts[1];
    main.appendChild(el('div', { class: 'page article-page' }, [
      notice(t),
      el('article', { class: 'article', 'aria-labelledby': 'article-title' }, [
        el('header', { class: 'article-head' }, [
          el('p', { class: 'entry-meta' }, [
            hash(t.posts[0].id),
            el('time', { datetime: a.date, text: P.fmtDate(a.date, lang) }),
            el('span', { text: l.minutes(a.readingMinutes) }),
            el('span', { class: 'lane-text-feature', text: l.words(words) })
          ]),
          el('h1', { id: 'article-title', text: a.title }),
          tags(a.tags)
        ]),
        el('nav', { class: 'toc', 'aria-labelledby': 'toc-title' }, [el('h2', { id: 'toc-title', text: l.contents }), toc]),
        body,
        el('nav', { class: 'pager', 'aria-label': l.parent + ' / ' + l.child }, [
          el('a', { class: 'pager-link', href: '#', rel: 'prev' }, [
            el('span', { class: 'pager-dir' }, [hash(older.id), ' ' + l.parent]),
            el('span', { class: 'pager-title', text: older.title })
          ]),
          el('a', { class: 'pager-link pager-next', href: 'index.html#writing' }, [
            el('span', { class: 'pager-dir', text: l.child }),
            el('span', { class: 'pager-title', text: l.history })
          ])
        ])
      ])
    ]));
  }

  function projects(t, l, lang, main) {
    var list = el('ol', { class: 'project-list' });
    t.projects.forEach(function (p) {
      list.appendChild(el('li', { class: 'project' }, [
        el('div', { class: 'project-text' }, [
          el('p', { class: 'entry-meta' }, [hash(p.id), el('span', { class: 'branch-name lane-text-feature', text: 'feature/' + p.id })]),
          el('h2', { id: p.id, text: p.title }),
          el('p', { class: 'status', text: p.status }),
          el('p', { text: p.summary }),
          tags(p.tags),
          el('ul', { class: 'link-row' }, p.links.map(function (k) { return el('li', null, [el('a', { href: k.href, text: k.label })]); }))
        ]),
        graphPlaceholder(l.projectImage + ': ' + p.title, p.id)
      ]));
    });
    main.appendChild(el('div', { class: 'page projects-page' }, [
      notice(t),
      el('header', { class: 'page-head' }, [el('h1', { text: t.nav.projects }), el('p', { class: 'lead', text: l.projectsLead })]),
      list
    ]));
  }

  P.onRender(function (t, state) {
    var l = L[state.lang];
    rails = [];
    document.title = t.hero.name + ' – ' + ({ home: t.nav.home, article: t.article.title, projects: t.nav.projects, system: l.system })[P.page];
    chrome(t, l);
    var main = document.getElementById('main');
    main.textContent = '';
    if (P.page === 'home') home(t, l, state.lang, main);
    else if (P.page === 'article') article(t, l, state.lang, main);
    else if (P.page === 'projects') projects(t, l, state.lang, main);
    else window.CommitSystem(t, l, state, main, { notice: notice, tags: tags, hash: hash, graphPlaceholder: graphPlaceholder, registerRail: registerRail, li: li, postEntry: postEntry });
    redrawAll();
  });

  P.render();
})();
