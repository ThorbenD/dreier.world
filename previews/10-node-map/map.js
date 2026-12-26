/*
 * 10 · Node Map: projects and posts as nodes linked to the topics they touch.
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
  var narrowQuery = window.matchMedia('(max-width: 700px)');

  var UI = {
    en: {
      skip: 'Skip to content', langButton: 'Deutsch', themeDark: 'Dark mode', themeLight: 'Light mode', main: 'Main',
      topics: { btc: 'Bitcoin', da: 'Digital Assets', ai: 'AI', se: 'Software Engineering', bank: 'Banking' },
      mapTitle: 'Map of topics', mapHint: 'Choose a topic to see what connects to it.',
      showAll: 'Show all', listView: 'List view', mapView: 'Map view',
      showing: function (n, t) { return t ? n + (n === 1 ? ' item' : ' items') + ' about ' + t : 'All ' + n + ' items'; },
      project: 'Project', post: 'Post', unlinked: 'Not linked to a topic',
      selected: 'Selected projects', allProjects: 'All projects', writing: 'Latest writing', readMin: function (n) { return n + ' min read'; },
      cvTitle: 'CV', cvText: 'A one-page CV will be available here as a PDF. This preview contains no real CV data.',
      contactTitle: 'Get in touch', contactText: 'If one of these topics touches your work, I would like to hear about it. Send me a short note.',
      email: 'Write an email', emailNote: 'Placeholder address, not in use.',
      contents: 'Contents', published: 'Published', inMap: 'Where this post sits', figure: 'Image placeholder',
      older: 'Older post', newer: 'Newer post', newerNone: 'Back to all writing',
      projectsTitle: 'Projects', projectsIntro: 'Three sample projects, each with the topics it connects to. The colours are the same as on the map.',
      status: 'Status', pages: 'Pages', home: 'Home', article: 'Sample article', system: 'Design system', overview: 'All directions',
      systemTitle: 'Design system', systemIntro: 'Tokens, type and components of this direction. One sans family, thin grey edges and one colour per topic.',
      tokens: 'Colour tokens', light: 'Light', dark: 'Dark', fillOnly: 'fill only', type: 'Type scale', spacing: 'Spacing',
      spacingText: 'Spacing follows a 4 px base with steps that grow by roughly one and a half.',
      components: 'Components', buttons: 'Buttons', primary: 'Primary action', secondary: 'Secondary action', toggleBtn: 'Topic filter',
      linksTitle: 'Links', linkSentence: ['Body copy with ', 'a link inside it', ' and more text after.'], tags: 'Tags', card: 'List entry', quote: 'Quote', code: 'Code',
      quoteText: 'A topic is only as useful as the things it connects.',
      field: 'Search nodes', fieldHelp: 'Placeholder field. Nothing is searched or sent.', fieldPlaceholder: 'custody, AI, testing',
      sigTitle: 'Signature: the topic graph', sigText: 'Hubs are topics, nodes are projects and posts, and an edge means the item is tagged with that topic. The layout is computed once by hand, so nothing moves on its own. Selecting a topic highlights its edges and dims the rest; the list view shows the same nodes.',
      roles: { bg: 'Background', surface: 'Surface', text: 'Text', muted: 'Muted text', edge: 'Edge', btc: 'Topic Bitcoin (amber)', ai: 'Topic AI (violet)', se: 'Topic Software Engineering (teal)', bank: 'Topic Banking (slate blue)' },
      typeRoles: ['Display, Geologica 600, sharp', 'Heading, Geologica 600, sharp', 'Subheading, Geologica 600', 'Body, Geologica 400', 'Lead, Geologica 300', 'Small, Geologica 400', 'Code, Spline Sans Mono 400'],
      typeSample: 'Topics, nodes and edges'
    },
    de: {
      skip: 'Zum Inhalt springen', langButton: 'English', themeDark: 'Dunkelmodus', themeLight: 'Hellmodus', main: 'Hauptnavigation',
      topics: { btc: 'Bitcoin', da: 'Digital Assets', ai: 'KI', se: 'Software Engineering', bank: 'Bankwesen' },
      mapTitle: 'Themenkarte', mapHint: 'Wähle ein Thema, um zu sehen, was damit verbunden ist.',
      showAll: 'Alle zeigen', listView: 'Listenansicht', mapView: 'Kartenansicht',
      showing: function (n, t) { return t ? n + (n === 1 ? ' Eintrag' : ' Einträge') + ' zu ' + t : 'Alle ' + n + ' Einträge'; },
      project: 'Projekt', post: 'Artikel', unlinked: 'Mit keinem Thema verbunden',
      selected: 'Ausgewählte Projekte', allProjects: 'Alle Projekte', writing: 'Neueste Artikel', readMin: function (n) { return n + ' Min. Lesezeit'; },
      cvTitle: 'Lebenslauf', cvText: 'Hier steht später ein einseitiger Lebenslauf als PDF. Diese Vorschau enthält keine echten Lebenslaufdaten.',
      contactTitle: 'Kontakt', contactText: 'Wenn eines dieser Themen deine Arbeit berührt, freue ich mich über eine kurze Nachricht.',
      email: 'E-Mail schreiben', emailNote: 'Platzhalter-Adresse, nicht in Gebrauch.',
      contents: 'Inhalt', published: 'Veröffentlicht', inMap: 'Wo dieser Artikel liegt', figure: 'Bildplatzhalter',
      older: 'Älterer Artikel', newer: 'Neuerer Artikel', newerNone: 'Zurück zu allen Artikeln',
      projectsTitle: 'Projekte', projectsIntro: 'Drei Beispielprojekte, jeweils mit den Themen, die sie verbinden. Die Farben sind dieselben wie auf der Karte.',
      status: 'Stand', pages: 'Seiten', home: 'Start', article: 'Beispielartikel', system: 'Designsystem', overview: 'Alle Richtungen',
      systemTitle: 'Designsystem', systemIntro: 'Farben, Schrift und Bausteine dieser Richtung. Eine serifenlose Familie, dünne graue Kanten und eine Farbe pro Thema.',
      tokens: 'Farbwerte', light: 'Hell', dark: 'Dunkel', fillOnly: 'nur Fläche', type: 'Schriftgrade', spacing: 'Abstände',
      spacingText: 'Abstände folgen einer 4-px-Basis mit Stufen, die jeweils um etwa die Hälfte wachsen.',
      components: 'Bausteine', buttons: 'Schaltflächen', primary: 'Hauptaktion', secondary: 'Nebenaktion', toggleBtn: 'Themenfilter',
      linksTitle: 'Links', linkSentence: ['Fließtext mit ', 'einem Link darin', ' und weiterem Text danach.'], tags: 'Schlagwörter', card: 'Listeneintrag', quote: 'Zitat', code: 'Code',
      quoteText: 'Ein Thema ist nur so nützlich wie das, was es verbindet.',
      field: 'Knoten suchen', fieldHelp: 'Platzhalterfeld. Es wird nichts gesucht oder gesendet.', fieldPlaceholder: 'Verwahrung, KI, Testen',
      sigTitle: 'Signature: der Themengraph', sigText: 'Knotenpunkte sind Themen, Knoten sind Projekte und Artikel, und eine Kante bedeutet, dass der Eintrag mit diesem Thema verschlagwortet ist. Das Layout ist einmal von Hand berechnet, nichts bewegt sich von selbst. Die Auswahl eines Themas hebt seine Kanten hervor und dimmt den Rest; die Listenansicht zeigt dieselben Knoten.',
      roles: { bg: 'Hintergrund', surface: 'Fläche', text: 'Text', muted: 'Gedämpfter Text', edge: 'Kante', btc: 'Thema Bitcoin (Bernstein)', ai: 'Thema KI (Violett)', se: 'Thema Software Engineering (Petrol)', bank: 'Thema Bankwesen (Schieferblau)' },
      typeRoles: ['Display, Geologica 600, scharf', 'Überschrift, Geologica 600, scharf', 'Zwischentitel, Geologica 600', 'Fließtext, Geologica 400', 'Einleitung, Geologica 300', 'Klein, Geologica 400', 'Code, Spline Sans Mono 400'],
      typeSample: 'Themen, Knoten und Kanten'
    }
  };

  var PALETTE = {
    light: { bg: '#EEF0F2', surface: '#FFFFFF', text: '#1B2330', muted: '#4F5968', edge: '#B9C2CE', btc: '#9A5B00', ai: '#7A3FB8', se: '#0E6F7C', bank: '#3D5A80' },
    dark: { bg: '#121820', surface: '#1A222C', text: '#E6EBF1', muted: '#A6B1BF', edge: '#34404F', btc: '#F2A93B', ai: '#C39BF0', se: '#5CC8D6', bank: '#9DB6D8' }
  };

  var TOPIC_KEYS = ['btc', 'da', 'ai', 'se', 'bank'];
  /* Tags that name a topic (English tags, the German ones share their index). Other tags get a neutral dot. */
  var TAG_TOPIC = { 'Bitcoin': 'btc', 'Digital Assets': 'da', 'AI': 'ai', 'LLM': 'ai', 'Software Engineering': 'se', 'Banking': 'bank' };

  /* Pre-computed layouts, in viewBox units. Label side: r(ight), l(eft), b(elow). */
  var LAYOUTS = {
    wide: {
      w: 1000, h: 640,
      hubs: { btc: [330, 200], da: [130, 440], ai: [720, 190], se: [790, 470], bank: [470, 470] },
      nodes: {
        'reading-a-whitepaper-slowly': [350, 50, 'r'], 'custody-policy-engine': [30, 180, 'r'], 'keys-policies-patience': [320, 330, 'r'],
        'ai-that-cites-its-sources': [640, 330, 'r'], 'review-assistant': [930, 70, 'l'], 'from-tickets-to-architecture': [520, 610, 'r'],
        'ledger-replay': [960, 600, 'l'], 'sourdough-and-debugging': [130, 600, 'r']
      }
    },
    narrow: {
      w: 360, h: 820,
      hubs: { btc: [100, 150], da: [70, 330], ai: [240, 470], se: [130, 690], bank: [250, 290] },
      nodes: {
        'reading-a-whitepaper-slowly': [180, 40, 'r'], 'custody-policy-engine': [20, 230, 'r'], 'keys-policies-patience': [160, 220, 'r'],
        'ai-that-cites-its-sources': [140, 400, 'r'], 'review-assistant': [190, 560, 'r'], 'from-tickets-to-architecture': [20, 610, 'r'],
        'ledger-replay': [220, 760, 'r'], 'sourdough-and-debugging': [20, 470, 'r']
      }
    }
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
  var selectedTopic = null;
  var listMode = false;

  darkQuery.addEventListener('change', function (e) {
    if (read('preview-theme')) return;
    theme = e.matches ? 'dark' : 'light';
    applyTheme();
  });

  function U() { return UI[lang]; }
  function T() { return C[lang]; }

  /* ---------- helpers ---------- */

  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (attrs[k] == null) return;
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function svg(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }

  function topicsOf(enTags) {
    var out = [];
    enTags.forEach(function (t) { var k = TAG_TOPIC[t]; if (k && out.indexOf(k) < 0) out.push(k); });
    return out;
  }

  /** All map items in tab order: projects first, then posts, newest first. */
  function items() {
    var t = T();
    var list = t.projects.map(function (p, i) {
      return { id: p.id, kind: 'project', title: p.title, href: 'projects.html#' + p.id, topics: topicsOf(C.en.projects[i].tags) };
    });
    return list.concat(t.posts.map(function (p, i) {
      return { id: p.id, kind: 'post', title: p.title, href: i === 0 ? 'article.html' : '#', date: p.date, topics: topicsOf(C.en.posts[i].tags) };
    }));
  }

  function dot(topic) { return el('span', { class: 'dot dot-' + (topic || 'none'), 'aria-hidden': 'true' }); }

  function tagList(labels, enTags) {
    return el('ul', { class: 'tags' }, labels.map(function (label, i) {
      return el('li', { class: 'tag' }, [dot(TAG_TOPIC[enTags[i]]), el('span', { text: label })]);
    }));
  }

  function section(id, title, kids, cls) {
    return el('section', { class: 'block' + (cls ? ' ' + cls : ''), id: id, 'aria-labelledby': id + '-h' }, [
      el('h2', { class: 'block-title', id: id + '-h', text: title })
    ].concat(kids));
  }

  /* ---------- the map ---------- */

  function buildMap() {
    var u = U();
    var layout = LAYOUTS[narrowQuery.matches ? 'narrow' : 'wide'];
    var all = items();
    var wrap = el('div', { class: 'map-wrap' });

    var controls = el('div', { class: 'map-controls' });
    var topicBar = el('ul', { class: 'topic-bar', 'aria-label': u.mapHint });
    TOPIC_KEYS.forEach(function (k) {
      var b = el('button', { type: 'button', class: 'topic-btn', 'data-topic': k, 'aria-pressed': 'false' }, [dot(k), el('span', { text: u.topics[k] })]);
      b.addEventListener('click', function () { select(selectedTopic === k ? null : k); });
      topicBar.appendChild(el('li', null, [b]));
    });
    var reset = el('button', { type: 'button', class: 'link-btn', text: u.showAll });
    reset.addEventListener('click', function () { select(null); });
    var viewBtn = el('button', { type: 'button', class: 'view-btn', 'aria-pressed': String(listMode), text: u.listView });
    viewBtn.addEventListener('click', function () { listMode = !listMode; update(); });
    controls.appendChild(topicBar);
    controls.appendChild(el('div', { class: 'map-actions' }, [reset, viewBtn]));
    var status = el('p', { class: 'map-status', 'aria-live': 'polite' });

    /* Spatial view: SVG for edges and dots, HTML links for the labels. */
    var map = el('div', { class: 'map' });
    map.style.aspectRatio = layout.w + ' / ' + layout.h;
    var s = svg('svg', { viewBox: '0 0 ' + layout.w + ' ' + layout.h, 'aria-hidden': 'true', focusable: 'false', class: 'map-svg' });
    var edgeLayer = svg('g', { class: 'edges' });
    var nodeLayer = svg('g', { class: 'nodes' });
    s.appendChild(edgeLayer); s.appendChild(nodeLayer);
    map.appendChild(s);

    var pct = function (x, y) { return { left: (x / layout.w * 100) + '%', top: (y / layout.h * 100) + '%' }; };
    var parts = { edges: [], nodes: [], labels: [], hubs: [] };

    TOPIC_KEYS.forEach(function (k) {
      var h = layout.hubs[k];
      var ring = svg('circle', { cx: h[0], cy: h[1], r: narrowQuery.matches ? 16 : 22, class: 'hub hub-' + k });
      nodeLayer.appendChild(ring);
      var hubLabel = el('span', { class: 'hub-label hub-label-' + k, 'aria-hidden': 'true', text: u.topics[k] });
      var p = pct(h[0], h[1]);
      hubLabel.style.left = p.left; hubLabel.style.top = p.top;
      map.appendChild(hubLabel);
      parts.hubs.push({ topic: k, ring: ring, label: hubLabel });
    });

    var labelList = el('ul', { class: 'map-labels' });
    all.forEach(function (it) {
      var n = layout.nodes[it.id];
      it.topics.forEach(function (k) {
        var h = layout.hubs[k];
        var line = svg('line', { x1: n[0], y1: n[1], x2: h[0], y2: h[1], class: 'edge' });
        edgeLayer.insertBefore(line, edgeLayer.firstChild);
        parts.edges.push({ topic: k, node: it.id, line: line });
      });
      var c = svg('circle', { cx: n[0], cy: n[1], r: it.kind === 'project' ? 8 : 5.5, class: 'node node-' + it.kind + (it.topics.length ? '' : ' node-loose') });
      nodeLayer.appendChild(c);
      parts.nodes.push({ item: it, circle: c });
      var a = el('a', { href: it.href, class: 'node-label side-' + n[2] + ' kind-' + it.kind }, [
        el('span', { class: 'node-kind', text: it.kind === 'project' ? u.project : u.post }),
        el('span', { class: 'node-title', text: it.title })
      ]);
      var p = pct(n[0], n[1]);
      var li = el('li', { class: 'node-item side-' + n[2] }, [a]);
      li.style.left = p.left; li.style.top = p.top;
      labelList.appendChild(li);
      parts.labels.push({ item: it, li: li });
    });
    map.appendChild(labelList);

    /* List view: the same nodes. */
    var list = el('ul', { class: 'node-list' }, all.map(function (it) {
      return el('li', { 'data-id': it.id }, [
        el('span', { class: 'dots' }, it.topics.length ? it.topics.map(dot) : [dot(null)]),
        el('a', { href: it.href, text: it.title }),
        el('span', { class: 'small', text: (it.kind === 'project' ? u.project : u.post) + (it.topics.length ? '' : ', ' + u.unlinked) })
      ]);
    }));

    function select(k) { selectedTopic = k; update(); }

    function update() {
      var k = selectedTopic;
      topicBar.querySelectorAll('.topic-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-topic') === k)); });
      reset.hidden = !k;
      viewBtn.setAttribute('aria-pressed', String(listMode));
      viewBtn.textContent = listMode ? u.mapView : u.listView;
      map.hidden = listMode;
      list.hidden = !listMode;
      wrap.classList.toggle('has-selection', !!k);
      var on = function (it) { return !k || it.topics.indexOf(k) >= 0; };
      parts.edges.forEach(function (e) { e.line.classList.toggle('on', e.topic === k); e.line.classList.toggle('off', !!k && e.topic !== k); e.line.style.stroke = e.topic === k ? 'var(--t-' + k + ')' : ''; });
      parts.hubs.forEach(function (h) { var off = !!k && h.topic !== k; h.ring.classList.toggle('off', off); h.label.classList.toggle('off', off); });
      parts.nodes.forEach(function (n) { n.circle.classList.toggle('off', !on(n.item)); });
      parts.labels.forEach(function (l) { l.li.classList.toggle('off', !on(l.item)); });
      list.querySelectorAll('li').forEach(function (li) {
        var it = all.filter(function (x) { return x.id === li.getAttribute('data-id'); })[0];
        li.hidden = !on(it);
      });
      var count = all.filter(on).length;
      status.textContent = u.showing(count, k ? u.topics[k] : null);
    }

    wrap.appendChild(controls);
    wrap.appendChild(status);
    wrap.appendChild(map);
    wrap.appendChild(list);
    update();
    return wrap;
  }

  /** A small static graph: one item and its topics. Used on the article and projects pages. */
  function miniGraph(title, topics, cls) {
    var u = U();
    var w = 240, h = 150, cx = 60, cy = 75;
    var box = el('div', { class: 'mini' + (cls ? ' ' + cls : '') });
    var s = svg('svg', { viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true', focusable: 'false' });
    var ys = topics.map(function (t, i) { return topics.length === 1 ? cy : 30 + i * (90 / Math.max(1, topics.length - 1)); });
    topics.forEach(function (t, i) {
      s.appendChild(svg('line', { x1: cx, y1: cy, x2: 150, y2: ys[i], class: 'edge on', style: 'stroke: var(--t-' + t + ')' }));
      s.appendChild(svg('circle', { cx: 150, cy: ys[i], r: 9, class: 'hub hub-' + t }));
    });
    s.appendChild(svg('circle', { cx: cx, cy: cy, r: 8, class: 'node node-project' }));
    box.appendChild(s);
    var labels = el('ul', { class: 'mini-labels' }, topics.map(function (t, i) {
      var li = el('li', { class: 'mini-hub hub-label-' + t, text: u.topics[t] });
      li.style.top = (ys[i] / h * 100) + '%';
      return li;
    }));
    box.appendChild(labels);
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', title + ': ' + topics.map(function (t) { return u.topics[t]; }).join(', '));
    return box;
  }

  /* ---------- pages ---------- */

  function renderHome(main) {
    var t = T(), u = U();
    main.appendChild(el('section', { class: 'hero', 'aria-labelledby': 'hero-h' }, [
      el('div', { class: 'hero-text' }, [
        el('h1', { id: 'hero-h', class: 'display', text: t.hero.name }),
        el('p', { class: 'role', text: t.hero.role }),
        el('p', { class: 'lead', text: t.hero.intro }),
        el('p', { class: 'ctas' }, t.hero.ctas.map(function (c, i) {
          return el('a', { href: c.href, class: 'btn' + (i === 0 ? ' btn-primary' : ''), text: c.label });
        }))
      ]),
      el('div', { class: 'hero-map', role: 'region', 'aria-labelledby': 'map-h' }, [
        el('h2', { id: 'map-h', class: 'map-title', text: u.mapTitle }),
        el('p', { class: 'map-hint small', text: u.mapHint }),
        buildMap()
      ])
    ]));

    main.appendChild(section('projects', u.selected, [
      el('ul', { class: 'entries' }, t.projects.map(function (p, i) {
        return el('li', { class: 'entry' }, [
          el('h3', { class: 'entry-title' }, [el('a', { href: 'projects.html#' + p.id, text: p.title })]),
          el('p', { class: 'entry-text', text: p.summary }),
          el('div', { class: 'entry-meta' }, [el('span', { class: 'small', text: p.status }), tagList(p.tags, C.en.projects[i].tags)])
        ]);
      })),
      el('p', { class: 'more' }, [el('a', { href: 'projects.html', text: u.allProjects })])
    ]));

    main.appendChild(section('writing', u.writing, [
      el('ul', { class: 'entries' }, t.posts.map(function (p, i) {
        return el('li', { class: 'entry' }, [
          el('p', { class: 'small entry-date' }, [el('time', { datetime: p.date, text: fmtDate(p.date) }), ', ' + u.readMin(p.readingMinutes)]),
          el('h3', { class: 'entry-title' }, [el('a', { href: i === 0 ? 'article.html' : '#', text: p.title })]),
          el('p', { class: 'entry-text', text: p.excerpt }),
          tagList(p.tags, C.en.posts[i].tags)
        ]);
      }))
    ]));

    main.appendChild(el('div', { class: 'columns' }, [
      el('section', { class: 'block', id: 'about', 'aria-labelledby': 'about-h' }, [el('h2', { class: 'block-title', id: 'about-h', text: t.about.title }), el('p', { text: t.about.text })]),
      el('section', { class: 'block', 'aria-labelledby': 'now-h' }, [el('h2', { class: 'block-title', id: 'now-h', text: t.now.title }),
        el('ul', { class: 'now-list' }, t.now.items.map(function (x) { return el('li', { text: x }); }))]),
      el('section', { class: 'block', id: 'cv', 'aria-labelledby': 'cv-h' }, [el('h2', { class: 'block-title', id: 'cv-h', text: u.cvTitle }), el('p', { text: u.cvText })])
    ]));

    main.appendChild(el('section', { class: 'contact', id: 'contact', 'aria-labelledby': 'contact-h' }, [
      el('h2', { class: 'block-title', id: 'contact-h', text: u.contactTitle }),
      el('p', { text: u.contactText }),
      el('p', { class: 'ctas' }, [el('a', { href: '#contact', class: 'btn btn-primary', text: u.email })]),
      el('p', { class: 'small', text: u.emailNote })
    ]));
  }

  function slug(s, i) { return 's' + (i + 1) + '-' + s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }

  function renderArticle(main) {
    var a = T().article, u = U();
    var heads = [];
    var body = el('div', { class: 'prose' });
    a.blocks.forEach(function (b) {
      if (b.type === 'h2') { var id = slug(b.text, heads.length); heads.push({ id: id, text: b.text }); body.appendChild(el('h2', { id: id, text: b.text })); }
      else if (b.type === 'p') body.appendChild(el('p', { text: b.text }));
      else if (b.type === 'ul') body.appendChild(el('ul', null, b.items.map(function (x) { return el('li', { text: x }); })));
      else if (b.type === 'quote') body.appendChild(el('blockquote', null, [el('p', { text: b.text })]));
      else if (b.type === 'code') body.appendChild(el('pre', { tabindex: '0', 'aria-label': b.lang }, [el('code', { text: b.code })]));
      else if (b.type === 'image') {
        var ph = el('div', { class: 'placeholder', role: 'img', 'aria-label': b.alt }, [el('span', { class: 'ph-label', 'aria-hidden': 'true', text: u.figure })]);
        ph.appendChild(placeholderSVG());
        body.appendChild(el('figure', { class: 'figure' }, [ph, el('figcaption', { text: b.caption })]));
      }
    });
    var topics = topicsOf(C.en.article.tags);
    var older = T().posts[1];
    main.appendChild(el('div', { class: 'article-layout' }, [
      el('aside', { class: 'article-side' }, [
        el('nav', { class: 'toc', 'aria-labelledby': 'toc-h' }, [
          el('h2', { id: 'toc-h', class: 'side-title', text: u.contents }),
          el('ol', null, heads.map(function (h) { return el('li', null, [el('a', { href: '#' + h.id, text: h.text })]); }))
        ]),
        el('div', { class: 'side-map' }, [el('h2', { class: 'side-title', text: u.inMap }), miniGraph(a.title, topics)])
      ]),
      el('article', { class: 'reading' }, [
        el('header', { class: 'article-head' }, [
          el('h1', { class: 'article-title', text: a.title }),
          el('p', { class: 'small' }, [u.published + ' ', el('time', { datetime: a.date, text: fmtDate(a.date) }), ', ' + u.readMin(a.readingMinutes)]),
          tagList(a.tags, C.en.article.tags)
        ]),
        body,
        el('nav', { class: 'pager', 'aria-label': u.older + ' / ' + u.newer }, [
          el('a', { href: '#', class: 'pager-link' }, [el('span', { class: 'small', text: u.older }), el('span', { class: 'pager-title', text: older.title })]),
          el('a', { href: 'index.html#writing', class: 'pager-link pager-next' }, [el('span', { class: 'small', text: u.newer }), el('span', { class: 'pager-title', text: u.newerNone })])
        ])
      ])
    ]));
  }

  /** Image placeholder in the map's own vocabulary: a faint node lattice. */
  function placeholderSVG() {
    var s = svg('svg', { viewBox: '0 0 640 320', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'xMidYMid slice' });
    var pts = [[80, 80], [220, 60], [360, 120], [520, 70], [140, 220], [300, 250], [460, 220], [590, 260]];
    var links = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 2], [5, 6], [6, 3], [6, 7], [1, 5]];
    links.forEach(function (l) { s.appendChild(svg('line', { x1: pts[l[0]][0], y1: pts[l[0]][1], x2: pts[l[1]][0], y2: pts[l[1]][1], class: 'edge' })); });
    pts.forEach(function (p) { s.appendChild(svg('circle', { cx: p[0], cy: p[1], r: 7, class: 'node node-ph' })); });
    return s;
  }

  function renderProjects(main) {
    var u = U(), t = T();
    main.appendChild(el('header', { class: 'page-head' }, [el('h1', { class: 'display', text: u.projectsTitle }), el('p', { class: 'lead', text: u.projectsIntro })]));
    main.appendChild(el('ul', { class: 'project-list' }, t.projects.map(function (p, i) {
      var en = C.en.projects[i];
      return el('li', { class: 'project', id: p.id }, [
        miniGraph(p.title, topicsOf(en.tags), 'project-graph'),
        el('div', { class: 'project-body' }, [
          el('h2', { class: 'project-title', text: p.title }),
          el('p', { class: 'small', text: u.status + ': ' + p.status }),
          el('p', { text: p.summary }),
          tagList(p.tags, en.tags),
          el('ul', { class: 'linkrow' }, p.links.map(function (l) { return el('li', null, [el('a', { href: l.href, text: l.label })]); }))
        ])
      ]);
    })));
  }

  function renderSystem(main) {
    var u = U(), t = T();
    main.appendChild(el('header', { class: 'page-head' }, [el('h1', { class: 'display', text: u.systemTitle }), el('p', { class: 'lead', text: u.systemIntro })]));
    var keys = ['bg', 'surface', 'text', 'muted', 'edge', 'btc', 'ai', 'se', 'bank'];
    main.appendChild(section('tokens', u.tokens, [el('div', { class: 'token-grid' }, ['light', 'dark'].map(function (mode) {
      return el('div', { class: 'token-col' }, [el('h3', { text: u[mode] }), el('ul', { class: 'tokens' }, keys.map(function (k) {
        var sw = el('span', { class: 'token-swatch', 'aria-hidden': 'true' });
        sw.style.background = PALETTE[mode][k];
        return el('li', null, [sw, el('span', { text: u.roles[k] + (k === 'edge' ? ' (' + u.fillOnly + ')' : '') }), el('code', { text: PALETTE[mode][k] })]);
      }))]);
    }))], 'sheet'));

    var cls = ['t-display', 't-h2', 't-h3', 't-body', 't-lead', 't-small', 't-code'];
    var px = ['clamp 40–76 px', '30 px', '20 px', '17 px', '21 px', '14 px', '15 px'];
    main.appendChild(section('type', u.type, [el('ul', { class: 'type-scale' }, cls.map(function (c, i) {
      return el('li', null, [el('span', { class: 'small', text: u.typeRoles[i] + ', ' + px[i] }), el('span', { class: c, text: u.typeSample })]);
    }))], 'sheet'));

    main.appendChild(section('spacing', u.spacing, [el('p', { text: u.spacingText }), el('ul', { class: 'space-scale' }, [4, 8, 12, 20, 32, 48, 72].map(function (n) {
      var bar = el('span', { class: 'space-bar', 'aria-hidden': 'true' }); bar.style.width = n + 'px';
      return el('li', null, [bar, el('span', { text: n + ' px' })]);
    }))], 'sheet'));

    var topicDemo = el('ul', { class: 'topic-bar' }, ['btc', 'ai'].map(function (k, i) {
      return el('li', null, [el('button', { type: 'button', class: 'topic-btn', 'aria-pressed': String(i === 0) }, [dot(k), el('span', { text: u.topics[k] })])]);
    }));
    main.appendChild(section('components', u.components, [el('div', { class: 'comp-grid' }, [
      el('div', null, [el('h3', { text: u.buttons }), el('p', { class: 'ctas' }, [el('button', { type: 'button', class: 'btn btn-primary', text: u.primary }), el('button', { type: 'button', class: 'btn', text: u.secondary })]),
        el('p', { class: 'small', text: u.toggleBtn }), topicDemo]),
      el('div', null, [el('h3', { text: u.linksTitle }), el('p', null, [u.linkSentence[0], el('a', { href: '#components', text: u.linkSentence[1] }), u.linkSentence[2]])]),
      el('div', null, [el('h3', { text: u.tags }), tagList([t.posts[0].tags[0], t.projects[0].tags[1], t.posts[1].tags[0], t.posts[2].tags[1], t.posts[0].tags[1], t.posts[3].tags[0]],
        ['Bitcoin', 'Digital Assets', 'AI', 'Software Engineering', 'Banking', 'Hobby'])]),
      el('div', null, [el('h3', { text: u.quote }), el('blockquote', null, [el('p', { text: u.quoteText })])]),
      el('div', { class: 'comp-wide' }, [el('h3', { text: u.code }), el('pre', { tabindex: '0', 'aria-label': 'js' }, [el('code', { text: "const edges = items.flatMap((item) =>\n  item.topics.map((topic) => ({ from: item.id, to: topic }))\n);" })])]),
      el('div', { class: 'comp-wide' }, [el('h3', { text: u.card }), el('ul', { class: 'entries' }, [el('li', { class: 'entry' }, [
        el('h3', { class: 'entry-title' }, [el('a', { href: 'projects.html#' + t.projects[2].id, text: t.projects[2].title })]),
        el('p', { class: 'entry-text', text: t.projects[2].summary }), tagList(t.projects[2].tags, C.en.projects[2].tags)])])]),
      el('div', { class: 'comp-wide field' }, [el('label', { for: 'search', text: u.field }), el('input', { id: 'search', type: 'search', placeholder: u.fieldPlaceholder, 'aria-describedby': 'search-help' }), el('p', { id: 'search-help', class: 'small', text: u.fieldHelp })])
    ])], 'sheet'));

    main.appendChild(section('signature', u.sigTitle, [el('p', { class: 'measure', text: u.sigText }), buildMap()], 'sheet'));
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
    var navItems = [['home', 'index.html'], ['projects', 'projects.html'], ['blog', 'index.html#writing'], ['about', 'index.html#about'], ['contact', 'index.html#contact']];
    nav.appendChild(el('ul', null, navItems.map(function (it) {
      var a = el('a', { href: it[1], text: t.nav[it[0]] });
      if ((it[0] === 'home' && page === 'home') || (it[0] === 'projects' && page === 'projects') || (it[0] === 'blog' && page === 'article')) a.setAttribute('aria-current', 'page');
      return el('li', null, [a]);
    })));
    var lt = document.getElementById('lang-toggle');
    lt.textContent = u.langButton;
    lt.setAttribute('lang', lang === 'en' ? 'de' : 'en');
    var mark = document.querySelector('.brand-mark');
    if (!mark.firstChild) {
      var m = svg('svg', { viewBox: '0 0 28 28', focusable: 'false' });
      m.appendChild(svg('line', { x1: 7, y1: 8, x2: 20, y2: 6, class: 'edge' }));
      m.appendChild(svg('line', { x1: 7, y1: 8, x2: 14, y2: 21, class: 'edge' }));
      m.appendChild(svg('line', { x1: 20, y1: 6, x2: 14, y2: 21, class: 'edge' }));
      [[7, 8, 'btc'], [20, 6, 'ai'], [14, 21, 'se']].forEach(function (p) { m.appendChild(svg('circle', { cx: p[0], cy: p[1], r: 3.5, class: 'hub hub-' + p[2] })); });
      mark.appendChild(m);
    }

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
  narrowQuery.addEventListener('change', function () { if (page === 'home' || page === 'system') render(); });

  render();
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
