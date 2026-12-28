/* Preview core: language/theme state, toggles, small DOM helpers.
   Contract: html[lang], html[data-theme], data-action toggles,
   localStorage preview-lang / preview-theme, ?lang= & ?theme= override. */
(function () {
  var params = new URLSearchParams(location.search);
  var root = document.documentElement;

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }
  function pick(name, allowed, fallback) {
    var q = params.get(name);
    if (allowed.indexOf(q) >= 0) { store('preview-' + name, q); return q; }
    var s = stored('preview-' + name);
    return allowed.indexOf(s) >= 0 ? s : fallback;
  }

  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var state = {
    lang: pick('lang', ['en', 'de'], 'en'),
    theme: pick('theme', ['light', 'dark'], mq && mq.matches ? 'dark' : 'light')
  };
  root.lang = state.lang;
  root.dataset.theme = state.theme;

  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue;
        if (k === 'text') e.textContent = attrs[k];
        else if (k === 'class') e.className = attrs[k];
        else e.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, children) {
    var e = document.createElementNS(SVG_NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    (children || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function fmtDate(iso, lang, opts) {
    var p = iso.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB',
      Object.assign({ day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }, opts || {})).format(d);
  }

  function slugify(s) {
    return s.toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /* FNV-1a, returned as 7 hex chars: a short, stable, commit-like id. */
  function shortHash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    var h2 = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
    return (h.toString(16) + h2.toString(16)).padStart(16, '0').slice(0, 7);
  }

  var renderers = [];
  function onRender(fn) { renderers.push(fn); }
  function render() {
    root.lang = state.lang;
    root.dataset.theme = state.theme;
    var t = window.SITE_CONTENT[state.lang];
    renderers.forEach(function (fn) { fn(t, state); });
  }

  document.addEventListener('click', function (ev) {
    var target = ev.target.closest('[data-action]');
    if (!target) return;
    var action = target.dataset.action;
    if (action === 'toggle-lang') {
      state.lang = state.lang === 'en' ? 'de' : 'en';
      store('preview-lang', state.lang);
    } else if (action === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      store('preview-theme', state.theme);
    } else {
      return;
    }
    render();
  });

  window.Preview = {
    state: state, el: el, svg: svg, fmtDate: fmtDate, slugify: slugify,
    shortHash: shortHash, onRender: onRender, render: render,
    page: document.body.dataset.page,
    reducedMotion: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    /* ?lang= / ?theme= are used for screenshots and the comparison canvas: show the final state, no entrance motion. */
    staticView: params.has('lang') || params.has('theme')
  };
})();
