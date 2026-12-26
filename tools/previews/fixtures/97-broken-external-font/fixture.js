// Minimal fixture renderer: implements the preview folder contract
// (lang/theme state, toggles, sample notice, links) with as little as possible.
(function () {
  var C = window.SITE_CONTENT;
  var params = new URLSearchParams(location.search);
  var root = document.documentElement;
  var page = document.body.dataset.page;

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

  function el(tag, text, attrs) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    return e;
  }

  function renderMain(t, main) {
    if (page === 'home') {
      main.appendChild(el('h1', t.hero.name));
      main.appendChild(el('p', t.hero.role));
      main.appendChild(el('p', t.hero.intro));
      main.appendChild(el('h2', t.nav.projects));
      t.projects.forEach(function (p) { main.appendChild(el('p', p.title + ': ' + p.summary)); });
      main.appendChild(el('h2', t.nav.blog));
      t.posts.forEach(function (p) {
        main.appendChild(el('p', p.title + ' (' + p.date + ', ' + p.readingMinutes + ' min)'));
      });
    } else if (page === 'article') {
      main.appendChild(el('h1', t.article.title));
      main.appendChild(el('p', t.article.date + ' · ' + t.article.readingMinutes + ' min', { class: 'meta' }));
      t.article.blocks.forEach(function (b) {
        if (b.type === 'ul') {
          var ul = el('ul');
          b.items.forEach(function (i) { ul.appendChild(el('li', i)); });
          main.appendChild(ul);
        } else if (b.type === 'code') {
          var pre = el('pre');
          pre.appendChild(el('code', b.code));
          main.appendChild(pre);
        } else if (b.type === 'quote') {
          main.appendChild(el('blockquote', b.text));
        } else if (b.type === 'image') {
          main.appendChild(el('div', b.alt, { class: 'placeholder', role: 'img', 'aria-label': b.alt }));
        } else {
          main.appendChild(el(b.type, b.text));
        }
      });
    } else if (page === 'projects') {
      main.appendChild(el('h1', t.nav.projects));
      t.projects.forEach(function (p) {
        main.appendChild(el('h2', p.title));
        main.appendChild(el('p', p.summary + ' (' + p.status + ')'));
      });
    } else {
      main.appendChild(el('h1', 'Design system'));
      main.appendChild(el('p', 'Fixture tokens: --bg, --fg, --muted, --accent, --surface.'));
      main.appendChild(el('button', 'Button', { type: 'button' }));
    }
  }

  function render() {
    var t = C[lang];
    root.lang = lang;
    root.dataset.theme = theme;
    document.title = t.hero.name + ' · ' + page;

    var nav = document.getElementById('nav');
    nav.textContent = '';
    var ul = el('ul');
    [
      ['index.html', t.nav.home],
      ['article.html', t.nav.blog],
      ['projects.html', t.nav.projects],
      ['system.html', 'System'],
      ['../index.html', 'Overview']
    ].forEach(function (l) {
      var li = el('li');
      li.appendChild(el('a', l[1], { href: l[0] }));
      ul.appendChild(li);
    });
    nav.appendChild(ul);

    document.getElementById('lang-toggle').textContent = lang === 'en' ? 'Deutsch' : 'English';
    var themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) themeToggle.textContent = theme === 'dark' ? 'Light' : 'Dark';

    var main = document.getElementById('main');
    main.textContent = '';
    main.appendChild(el('p', t.sampleNotice, { class: 'notice' }));
    renderMain(t, main);

    document.getElementById('footer').textContent = t.footer.copyright + ' · ' + t.footer.imprint + ' · ' + t.footer.privacy;
  }

  document.addEventListener('click', function (ev) {
    var target = ev.target.closest('[data-action]');
    if (!target) return;
    if (target.dataset.action === 'toggle-lang') {
      lang = lang === 'en' ? 'de' : 'en';
      store('preview-lang', lang);
    } else if (target.dataset.action === 'toggle-theme') {
      theme = theme === 'dark' ? 'light' : 'dark';
      store('preview-theme', theme);
    } else {
      return;
    }
    render();
  });

  render();
})();
