/* 08 Commit Graph: design-system sheet. */
(function () {
  var TOKENS = [
    ['--bg', { en: 'Page', de: 'Seite' }, '#F7F7FB', '#15131F'],
    ['--surface', { en: 'Raised surface, code', de: 'Fläche, Code' }, '#FFFFFF', '#1E1B2B'],
    ['--text', { en: 'Body text', de: 'Fließtext' }, '#1D1B2E', '#ECEAF7'],
    ['--muted', { en: 'Meta, hashes', de: 'Metadaten, Hashes' }, '#575470', '#ABA6C4'],
    ['--rule', { en: 'Rules, borders (fill only)', de: 'Linien, Rahmen (nur Fläche)' }, '#DCDAE8', '#34304A'],
    ['--main', { en: 'Branch main: writing, links', de: 'Zweig main: Artikel, Links' }, '#5B3FD1', '#A897FF'],
    ['--feature', { en: 'Feature branches: projects', de: 'Feature-Zweige: Projekte' }, '#0B7A60', '#4FD1A8'],
    ['--side', { en: 'Side branch: hobbies', de: 'Nebenzweig: Hobbys' }, '#B8460B', '#FF9A62']
  ];

  var S = {
    en: {
      title: 'Design system', lead: 'The data sheet of the commit-graph direction: a literate serif for reading, an expressive grotesque for structure and one rail that turns time into a graph.',
      colours: 'Colour tokens', token: 'Token', role: 'Role', light: 'Light', dark: 'Dark',
      graph: 'The rail', graphText: 'Each item is a node. Its short id is a hash of the item id, so it never changes. The top node is HEAD: what I am working on now.',
      type: 'Type scale', spacing: 'Spacing', components: 'Components',
      buttons: 'Buttons', links: 'Links', tagsT: 'Tags', card: 'Card', quote: 'Quote', code: 'Code', form: 'Form field',
      inlineLink: 'Links in running text are violet like main', visited: 'and keep their underline.',
      email: 'Your email', emailHelp: 'Placeholder field, nothing is sent.', send: 'Send message', disabled: 'Not available',
      scale: [
        ['Display', 'Bricolage 800, width 75, 3–6rem'], ['Heading 1', 'Bricolage 800, 2.6rem'], ['Heading 2', 'Bricolage 600, 1.8rem'],
        ['Heading 3', 'Bricolage 600, 1.3rem'], ['Body', 'Literata 400, 1.125rem / 1.7'], ['Italic', 'Literata 400 italic'],
        ['Meta', 'Bricolage 400, 0.9rem, tabular figures'], ['Code and hashes', 'Martian Mono 400, 0.8rem']
      ]
    },
    de: {
      title: 'Designsystem', lead: 'Das Datenblatt der Commit-Graph-Richtung: eine lesefreundliche Serifenschrift für Text, eine ausdrucksstarke Grotesk für Struktur und eine Schiene, die Zeit zu einem Graphen macht.',
      colours: 'Farbtokens', token: 'Token', role: 'Rolle', light: 'Hell', dark: 'Dunkel',
      graph: 'Die Schiene', graphText: 'Jeder Eintrag ist ein Knoten. Seine kurze ID ist ein Hash der Eintrags-ID und ändert sich nie. Der oberste Knoten ist HEAD: woran ich gerade arbeite.',
      type: 'Schriftskala', spacing: 'Abstände', components: 'Bausteine',
      buttons: 'Buttons', links: 'Links', tagsT: 'Tags', card: 'Karte', quote: 'Zitat', code: 'Code', form: 'Formularfeld',
      inlineLink: 'Links im Fließtext sind violett wie main', visited: 'und behalten ihre Unterstreichung.',
      email: 'Deine E-Mail', emailHelp: 'Platzhalterfeld, es wird nichts gesendet.', send: 'Nachricht senden', disabled: 'Nicht verfügbar',
      scale: [
        ['Display', 'Bricolage 800, Breite 75, 3–6 rem'], ['Überschrift 1', 'Bricolage 800, 2,6 rem'], ['Überschrift 2', 'Bricolage 600, 1,8 rem'],
        ['Überschrift 3', 'Bricolage 600, 1,3 rem'], ['Fließtext', 'Literata 400, 1,125 rem / 1,7'], ['Kursiv', 'Literata 400 kursiv'],
        ['Meta', 'Bricolage 400, 0,9 rem, Tabellenziffern'], ['Code und Hashes', 'Martian Mono 400, 0,8 rem']
      ]
    }
  };

  window.CommitSystem = function (t, l, state, main, h) {
    var P = window.Preview, el = P.el, s = S[state.lang];
    var sec = function (id, title, kids) {
      return el('section', { class: 'sys-section', 'aria-labelledby': id }, [el('h2', { id: id, text: title })].concat(kids));
    };
    var sw = function (hex) {
      var sp = el('span', { class: 'swatch', 'aria-hidden': 'true' });
      sp.style.background = hex;
      return el('td', null, [sp, el('span', { class: 'hex', text: hex })]);
    };
    var table = el('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': s.colours + ' (' + s.light + ', ' + s.dark + ')' }, [
      el('table', { class: 'tokens' }, [
        el('thead', null, [el('tr', null, [s.token, s.role, s.light, s.dark].map(function (x) { return el('th', { scope: 'col', text: x }); }))]),
        el('tbody', null, TOKENS.map(function (tk) {
          return el('tr', null, [el('th', { scope: 'row' }, [el('code', { text: tk[0] })]), el('td', { text: tk[1][state.lang] }), sw(tk[2]), sw(tk[3])]);
        }))
      ])
    ]);

    var demo = el('ol', { class: 'log log-demo', 'aria-label': s.graph });
    demo.appendChild(h.li(0, { head: '1' }, el('div', { class: 'entry-body' }, [
      el('p', { class: 'entry-meta' }, [el('span', { class: 'head-label', text: 'HEAD' }), el('span', { class: 'branch-name lane-text-main', text: 'main' })]),
      el('p', { class: 'entry-title-sm', text: t.now.items[0] })
    ])));
    demo.appendChild(h.li(1, { fork: '3', merge: '0' }, el('div', { class: 'entry-body' }, [
      el('p', { class: 'entry-meta' }, [h.hash(t.projects[0].id), el('span', { class: 'branch-name lane-text-feature', text: 'feature/' + t.projects[0].id })]),
      el('p', { class: 'entry-title-sm', text: t.projects[0].title })
    ])));
    demo.appendChild(h.li(2, { fork: '3', merge: '0' }, el('div', { class: 'entry-body' }, [
      el('p', { class: 'entry-meta' }, [h.hash(t.posts[3].id), el('span', { class: 'branch-name lane-text-side', text: 'side/' + t.posts[3].id })]),
      el('p', { class: 'entry-title-sm', text: t.posts[3].title })
    ])));
    demo.appendChild(h.li(0, null, el('div', { class: 'entry-body' }, [
      el('p', { class: 'entry-meta' }, [h.hash(t.posts[0].id), el('span', { class: 'branch-name lane-text-main', text: 'main' })]),
      el('p', { class: 'entry-title-sm', text: t.posts[0].title })
    ])));

    var classes = ['ts-display', 'ts-h1', 'ts-h2', 'ts-h3', 'ts-body', 'ts-italic', 'ts-meta', 'ts-code'];
    var samples = [t.hero.name, t.hero.name, t.nav.projects, t.projects[0].title, t.hero.role, t.posts[4].excerpt, P.fmtDate(t.posts[0].date, state.lang), P.shortHash(t.posts[0].id) + ' needsSecondApproval(t)'];
    var scale = el('ul', { class: 'type-scale' }, s.scale.map(function (r, i) {
      return el('li', null, [el('span', { class: 'ts-label', text: r[0] + ': ' + r[1] }), el('span', { class: classes[i], text: samples[i] })]);
    }));

    var spacing = el('ul', { class: 'spacing' }, [4, 8, 12, 16, 24, 32, 48, 72].map(function (n) {
      var bar = el('span', { class: 'space-bar', 'aria-hidden': 'true' });
      bar.style.width = n + 'px';
      return el('li', null, [bar, el('span', { text: n + ' px' })]);
    }));

    var p = t.projects[1];
    var comps = el('div', { class: 'comp-grid' }, [
      el('div', { class: 'comp' }, [el('h3', { text: s.buttons }), el('p', { class: 'cta-row' }, [
        el('a', { class: 'btn btn-primary', href: '#', text: t.hero.ctas[0].label }),
        el('a', { class: 'btn btn-secondary', href: '#', text: t.hero.ctas[1].label }),
        el('button', { class: 'btn btn-secondary', type: 'button', disabled: 'disabled', text: s.disabled })
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.links }), el('p', { class: 'prose-sample' }, [s.inlineLink + ' ', el('a', { href: '#', text: t.posts[2].title }), ' ' + s.visited])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.tagsT }), h.tags(['Bitcoin', 'AI', 'Software Engineering', 'Banking'])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.card }), el('div', { class: 'card' }, [
        el('p', { class: 'entry-meta' }, [h.hash(p.id), el('span', { class: 'branch-name lane-text-feature', text: 'feature/' + p.id })]),
        el('h4', null, [el('a', { href: 'projects.html#' + p.id, text: p.title })]),
        el('p', { text: p.summary }), h.tags(p.tags)
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.quote }), el('blockquote', { class: 'quote' }, [el('p', { text: t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0].text })])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.code }), el('figure', { class: 'code' }, [
        el('figcaption', { text: 'policies/limits.ts' }),
        el('pre', { tabindex: '0', 'aria-label': 'TypeScript' }, [el('code', null, [
          el('span', { class: 'line', text: 'const LARGE_TRANSFER_BTC = 5;' }), document.createTextNode('\n'),
          el('span', { class: 'line', text: 'if (t.amountBtc < LARGE_TRANSFER_BTC) return false;' })
        ])])
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.form }), el('form', { class: 'field', onsubmit: 'return false' }, [
        el('label', { for: 'sys-email', text: s.email }),
        el('input', { id: 'sys-email', type: 'email', name: 'email', placeholder: 'name@example.org', 'aria-describedby': 'sys-email-help', autocomplete: 'off' }),
        el('p', { id: 'sys-email-help', class: 'muted small', text: s.emailHelp }),
        el('button', { class: 'btn btn-primary', type: 'submit', text: s.send })
      ])])
    ]);

    main.appendChild(el('div', { class: 'page system-page' }, [
      h.notice(t),
      el('header', { class: 'page-head' }, [el('h1', { text: s.title }), el('p', { class: 'lead', text: s.lead })]),
      sec('sys-colours', s.colours, [table]),
      sec('sys-graph', s.graph, [el('p', { class: 'muted', text: s.graphText }), demo]),
      sec('sys-type', s.type, [scale]),
      sec('sys-space', s.spacing, [spacing]),
      sec('sys-comp', s.components, [comps])
    ]));
    h.registerRail(demo);
  };
})();
