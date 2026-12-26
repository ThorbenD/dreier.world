/* 07 Whiteboard: design-system sheet. */
(function () {
  var TOKENS = [
    ['--bg', { en: 'Board', de: 'Tafel' }, '#F7F9FB', '#22272B'],
    ['--surface', { en: 'Section paper', de: 'Abschnittsfläche' }, '#FFFFFF', '#2B3136'],
    ['--text', { en: 'Black marker, body text', de: 'Schwarzer Marker, Fließtext' }, '#22262A', '#EEF0EC'],
    ['--muted', { en: 'Secondary text', de: 'Nebentext' }, '#545B63', '#B2B8BC'],
    ['--grid', { en: 'Dot grid, rules (fill only)', de: 'Punktraster, Linien (nur Fläche)' }, '#D9DEE4', '#3C444A'],
    ['--blue', { en: 'Blue marker: links', de: 'Blauer Marker: Links' }, '#1D5FD1', '#8DB4FF'],
    ['--red', { en: 'Red marker: caution', de: 'Roter Marker: Achtung' }, '#C62F28', '#FF8F87'],
    ['--green', { en: 'Green marker: done, status', de: 'Grüner Marker: erledigt, Status' }, '#1D7A44', '#7FD69D']
  ];

  var S = {
    en: {
      title: 'Design system', lead: 'The data sheet of the whiteboard direction: clean type, three marker colours with fixed meanings and a few hand-drawn notes per page.',
      colours: 'Colour tokens', token: 'Token', role: 'Role', light: 'Light', dark: 'Dark',
      markers: 'What the markers mean', mBlue: 'Blue is always a link.', mRed: 'Red marks caution, such as the sample notice.', mGreen: 'Green marks something done or shipped.',
      mRule: 'At most four annotations per page. Everything else stays typeset.',
      type: 'Type scale', spacing: 'Spacing', components: 'Components',
      buttons: 'Buttons', links: 'Links', tagsT: 'Tags', card: 'Card', quote: 'Quote', code: 'Code', form: 'Form field', notes: 'Annotations',
      inlineLink: 'An inline link sits in the sentence', visited: 'and stays blue after a visit.',
      email: 'Your email', emailHelp: 'Placeholder field, nothing is sent.', send: 'Send note',
      disabled: 'Not available',
      scale: [
        ['Display', 'Figtree 800, 3.2–5.6rem'], ['Heading 1', 'Figtree 800, 2.4rem'], ['Heading 2', 'Figtree 800, 1.75rem'],
        ['Heading 3', 'Figtree 600, 1.25rem'], ['Body', 'Figtree 400, 1.0625rem / 1.6'], ['Small', 'Figtree 400, 0.9rem'],
        ['Annotation', 'Caveat 500, 1.5rem, notes only'], ['Code', 'Victor Mono 400, 0.9rem']
      ]
    },
    de: {
      title: 'Designsystem', lead: 'Das Datenblatt der Whiteboard-Richtung: klare Typografie, drei Markerfarben mit fester Bedeutung und wenige handgezeichnete Notizen pro Seite.',
      colours: 'Farbtokens', token: 'Token', role: 'Rolle', light: 'Hell', dark: 'Dunkel',
      markers: 'Was die Marker bedeuten', mBlue: 'Blau ist immer ein Link.', mRed: 'Rot heißt Achtung, etwa beim Beispielhinweis.', mGreen: 'Grün heißt erledigt oder ausgeliefert.',
      mRule: 'Höchstens vier Notizen pro Seite. Alles andere bleibt gesetzt.',
      type: 'Schriftskala', spacing: 'Abstände', components: 'Bausteine',
      buttons: 'Buttons', links: 'Links', tagsT: 'Tags', card: 'Karte', quote: 'Zitat', code: 'Code', form: 'Formularfeld', notes: 'Notizen',
      inlineLink: 'Ein Link steht mitten im Satz', visited: 'und bleibt nach dem Besuch blau.',
      email: 'Deine E-Mail', emailHelp: 'Platzhalterfeld, es wird nichts gesendet.', send: 'Notiz senden',
      disabled: 'Nicht verfügbar',
      scale: [
        ['Display', 'Figtree 800, 3,2–5,6 rem'], ['Überschrift 1', 'Figtree 800, 2,4 rem'], ['Überschrift 2', 'Figtree 800, 1,75 rem'],
        ['Überschrift 3', 'Figtree 600, 1,25 rem'], ['Fließtext', 'Figtree 400, 1,0625 rem / 1,6'], ['Klein', 'Figtree 400, 0,9 rem'],
        ['Notiz', 'Caveat 500, 1,5 rem, nur für Notizen'], ['Code', 'Victor Mono 400, 0,9 rem']
      ]
    }
  };

  window.WhiteboardSystem = function (t, l, state, main, h) {
    var P = window.Preview, el = P.el, s = S[state.lang];
    var sec = function (id, title, kids) {
      return el('section', { class: 'sys-section', 'aria-labelledby': id }, [el('h2', { id: id, text: title })].concat(kids));
    };

    var rows = TOKENS.map(function (tk) {
      var sw = function (hex) {
        var sp = el('span', { class: 'swatch', 'aria-hidden': 'true' });
        sp.style.background = hex;
        return el('td', null, [sp, el('span', { class: 'hex', text: hex })]);
      };
      return el('tr', null, [el('th', { scope: 'row' }, [el('code', { text: tk[0] })]), el('td', { text: tk[1][state.lang] }), sw(tk[2]), sw(tk[3])]);
    });
    var table = el('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': s.colours + ' (' + s.light + ', ' + s.dark + ')' }, [
      el('table', { class: 'tokens' }, [
        el('thead', null, [el('tr', null, [s.token, s.role, s.light, s.dark].map(function (x) { return el('th', { scope: 'col', text: x }); }))]),
        el('tbody', null, rows)
      ])
    ]);

    var markers = el('ul', { class: 'marker-list' }, [
      el('li', null, [h.annotation('underline', 'blue', null, 'sys-line'), el('span', { text: s.mBlue })]),
      el('li', null, [h.annotation('underline', 'red', null, 'sys-line'), el('span', { text: s.mRed })]),
      el('li', null, [h.annotation('check', 'green', null, 'sys-check'), el('span', { text: s.mGreen })])
    ]);

    var classes = ['ts-display', 'ts-h1', 'ts-h2', 'ts-h3', 'ts-body', 'ts-small', 'ts-note', 'ts-code'];
    var scale = el('ul', { class: 'type-scale' }, s.scale.map(function (r, i) {
      return el('li', null, [
        el('span', { class: 'ts-label', text: r[0] + ': ' + r[1] }),
        el('span', { class: classes[i], text: i === 7 ? 'needsSecondApproval(t)' : (i === 6 ? 'start here' : (i < 2 ? t.hero.name : t.hero.role)) })
      ]);
    }));

    var spacing = el('ul', { class: 'spacing' }, [4, 8, 12, 16, 24, 32, 48, 72].map(function (n) {
      var bar = el('span', { class: 'space-bar', 'aria-hidden': 'true' });
      bar.style.width = n + 'px';
      return el('li', null, [bar, el('span', { text: n + ' px' })]);
    }));

    var p = t.projects[0];
    var comps = el('div', { class: 'comp-grid' }, [
      el('div', { class: 'comp' }, [el('h3', { text: s.buttons }), el('p', { class: 'cta-row' }, [
        el('a', { class: 'btn btn-primary', href: '#', text: t.hero.ctas[0].label }),
        el('a', { class: 'btn btn-secondary', href: '#', text: t.hero.ctas[2].label }),
        el('button', { class: 'btn btn-secondary', type: 'button', disabled: 'disabled', text: s.disabled })
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.links }), el('p', null, [
        s.inlineLink + ' ', el('a', { href: '#', text: t.posts[1].title }), ' ' + s.visited
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.tagsT }), h.tags(['Bitcoin', 'AI', 'Software Engineering', 'Banking'])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.card }), el('div', { class: 'project surface' }, [
        el('h4', null, [el('a', { href: 'projects.html#' + p.id, text: p.title })]),
        el('p', { class: 'project-summary', text: p.summary }), h.tags(p.tags), el('p', { class: 'status is-shipped', text: p.status })
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.quote }), el('blockquote', { class: 'quote' }, [el('p', { text: t.article.blocks.filter(function (b) { return b.type === 'quote'; })[0].text })])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.code }), el('figure', { class: 'code' }, [
        el('pre', { tabindex: '0', 'aria-label': 'TypeScript' }, [el('code', { text: 'const LARGE_TRANSFER_BTC = 5;\nif (t.amountBtc < LARGE_TRANSFER_BTC) return false;' })])
      ])]),
      el('div', { class: 'comp' }, [el('h3', { text: s.form }), el('form', { class: 'field', onsubmit: 'return false' }, [
        el('label', { for: 'sys-email', text: s.email }),
        el('input', { id: 'sys-email', type: 'email', name: 'email', placeholder: 'name@example.org', 'aria-describedby': 'sys-email-help', autocomplete: 'off' }),
        el('p', { id: 'sys-email-help', class: 'muted small', text: s.emailHelp }),
        el('button', { class: 'btn btn-primary', type: 'submit', text: s.send })
      ])]),
      el('div', { class: 'comp comp-notes' }, [el('h3', { text: s.notes }), el('div', { class: 'note-samples' }, [
        h.annotation('arrow', 'blue', state.lang === 'de' ? 'hier anfangen' : 'start here', 'sys-arrow'),
        h.annotation('circle', 'text', null, 'sys-circle'),
        h.annotation('check', 'green', state.lang === 'de' ? 'läuft' : 'shipped', 'sys-check-big')
      ])])
    ]);

    main.appendChild(el('div', { class: 'board system-board' }, [
      h.notice(t),
      el('header', { class: 'page-head' }, [el('h1', { text: s.title }), el('p', { class: 'lead', text: s.lead })]),
      sec('sys-colours', s.colours, [table]),
      sec('sys-markers', s.markers, [markers, el('p', { class: 'muted', text: s.mRule })]),
      sec('sys-type', s.type, [scale]),
      sec('sys-space', s.spacing, [spacing]),
      sec('sys-comp', s.components, [comps])
    ]));
  };
})();
