/*
 * Renders the reading-mode mock pages (home, post, cv) from the shared sample
 * content. The real site renders this on the server with Astro; here it is
 * client-side so the three concepts share one set of words and differ only in
 * look. <body data-page="home|post|cv">, window.CONCEPT = { id, themes }.
 */
(function () {
  "use strict";
  var C = window.SITE_CONTENT, X = window.SITE_EXTRA, cfg = window.CONCEPT;
  var KEY_LANG = "concept-lang", KEY_THEME = "concept-theme-" + cfg.id;
  var qs = new URLSearchParams(location.search);
  var lang = qs.get("lang") || localStorage.getItem(KEY_LANG) || (navigator.language || "en").slice(0, 2);
  if (lang !== "de") lang = "en";
  var theme = qs.get("theme") || localStorage.getItem(KEY_THEME) || cfg.themes[0];
  var page = document.body.getAttribute("data-page");

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function L(en, de) { return lang === "de" ? de : en; }
  function date(iso) { return new Date(iso + "T12:00:00").toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); }
  var G = { term: "", book: "", case: "", mail: "", link: "", dl: "", rss: "", sun: "", moon: "" };

  function header(t, x) {
    var nav = [["read.html#posts", x.ui.postsTitle, "home"], ["read.html#projects", x.ui.projectsTitle, "home"], ["cv.html", x.ui.cvTitle, "cv"], ["read.html#about", t.nav.about, "home"]];
    return '<a class="skip" href="#main">' + L("Skip to content", "Zum Inhalt springen") + "</a>" +
      '<header class="site"><a class="brand" href="read.html">' + esc(t.hero.name) + "</a>" +
      '<nav class="nav" aria-label="' + L("Main", "Hauptnavigation") + '">' + nav.map(function (n) {
        return '<a href="' + n[0] + '"' + (page === "cv" && n[2] === "cv" ? ' aria-current="page"' : "") + ">" + esc(n[1]) + "</a>";
      }).join("") + "</nav>" +
      '<div class="tools"><button type="button" class="tool" data-action="toggle-lang" lang="' + (lang === "de" ? "en" : "de") + '">' + esc(x.ui.language) + "</button>" +
      '<button type="button" class="tool" data-action="toggle-theme" aria-label="' + esc(x.ui.theme) + '"><span class="ic" aria-hidden="true">' + (theme === cfg.themes[0] ? G.sun : G.moon) + "</span></button>" +
      '<a class="to-term" href="index.html"><span class="ic" aria-hidden="true">' + G.term + "</span> " + esc(x.ui.terminal) + "</a></div></header>" +
      '<p class="notice">' + esc(t.sampleNotice) + "</p>";
  }
  function footer(t) {
    return '<footer class="foot"><p>' + esc(t.footer.copyright) + '</p><nav aria-label="' + L("Legal", "Rechtliches") + '"><a href="#imprint">' + esc(t.footer.imprint) + '</a><a href="#privacy">' + esc(t.footer.privacy) + '</a><a href="#rss"><span class="ic" aria-hidden="true">' + G.rss + "</span> " + esc(t.footer.rss) + "</a></nav>" +
      '<p class="hint"><span class="ic" aria-hidden="true">' + G.term + "</span> " + L("Prefer typing? ", "Lieber tippen? ") + '<a href="index.html">' + L("Open the terminal", "Zum Terminal") + "</a></p></footer>";
  }
  function tags(list) { return '<ul class="tags">' + list.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul>"; }

  function home(t, x) {
    var rail = [["posts", x.ui.postsTitle], ["projects", x.ui.projectsTitle], ["now", x.ui.nowTitle], ["about", t.about.title], ["contact", x.ui.contactTitle]];
    return '<div class="wrap home"><aside class="rail" aria-label="' + L("On this page", "Auf dieser Seite") + '"><ol>' + rail.map(function (r) { return '<li><a href="#' + r[0] + '">' + esc(r[1]) + "</a></li>"; }).join("") + "</ol></aside>" +
      '<main id="main" class="main">' +
      '<section class="hero" aria-labelledby="h-name"><h1 id="h-name">' + esc(t.hero.name) + '</h1><p class="role">' + esc(t.hero.role) + '</p><p class="intro">' + esc(t.hero.intro) + "</p>" +
      '<p class="ctas"><a class="cta primary" href="cv.html">' + esc(t.hero.ctas[1].label) + '</a><a class="cta" href="#projects">' + esc(t.hero.ctas[0].label) + '</a><a class="cta" href="#contact">' + esc(t.hero.ctas[2].label) + "</a></p></section>" +
      '<section id="posts" class="posts"><h2>' + esc(x.ui.postsTitle) + '</h2><ol class="postlist">' + t.posts.map(function (p) {
        return '<li><article><p class="meta"><time datetime="' + p.date + '">' + date(p.date) + "</time> <span>" + p.readingMinutes + " " + esc(x.ui.minutes) + '</span></p><h3><a href="post.html">' + esc(p.title) + "</a></h3><p>" + esc(p.excerpt) + "</p>" + tags(p.tags) + "</article></li>";
      }).join("") + "</ol></section>" +
      '<section id="projects" class="projects"><h2>' + esc(x.ui.projectsTitle) + '</h2><div class="projlist">' + t.projects.map(function (p) {
        return '<article class="proj"><h3>' + esc(p.title) + '</h3><p class="status">' + esc(p.status) + "</p><p>" + esc(p.summary) + "</p>" + tags(p.tags) + '<p class="links">' + p.links.map(function (l) { return '<a href="' + l.href + '">' + esc(l.label) + "</a>"; }).join("") + "</p></article>";
      }).join("") + "</div></section>" +
      '<section id="now" class="now"><h2>' + esc(t.now.title) + '</h2><ul>' + t.now.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></section>" +
      '<section id="about" class="about"><h2>' + esc(t.about.title) + "</h2><p>" + esc(t.about.text) + "</p></section>" +
      '<section id="contact" class="contact"><h2>' + esc(x.ui.contactTitle) + '</h2><ul class="contactlist">' + x.contact.map(function (c) { return '<li><a href="' + c.href + '">' + esc(c.label) + "</a></li>"; }).join("") + "</ul></section>" +
      "</main></div>";
  }

  function post(t, x) {
    var a = t.article, h2s = a.blocks.filter(function (b) { return b.type === "h2"; });
    var body = a.blocks.map(function (b, i) {
      if (b.type === "p") return "<p>" + esc(b.text) + "</p>";
      if (b.type === "h2") return '<h2 id="s' + i + '">' + esc(b.text) + "</h2>";
      if (b.type === "ul") return "<ul>" + b.items.map(function (li) { return "<li>" + esc(li) + "</li>"; }).join("") + "</ul>";
      if (b.type === "quote") return "<blockquote><p>" + esc(b.text) + "</p></blockquote>";
      if (b.type === "code") return '<pre tabindex="0"><code class="language-' + esc(b.lang) + '">' + esc(b.code) + "</code></pre>";
      if (b.type === "image") return '<figure><div class="ph" role="img" aria-label="' + esc(b.alt) + '"></div><figcaption>' + esc(b.caption) + "</figcaption></figure>";
      return "";
    }).join("");
    var idx = 0;
    return '<div class="wrap post"><aside class="rail" aria-label="' + L("Contents", "Inhalt") + '"><ol>' + a.blocks.map(function (b, i) { return b.type === "h2" ? '<li><a href="#s' + i + '">' + esc(b.text) + "</a></li>" : ""; }).join("") + "</ol></aside>" +
      '<main id="main" class="main"><article class="prose"><header class="ph-head"><p class="back"><a href="read.html#posts">' + esc(x.ui.postsTitle) + '</a></p><h1>' + esc(a.title) + '</h1><p class="meta"><time datetime="' + a.date + '">' + date(a.date) + "</time> <span>" + a.readingMinutes + " " + esc(x.ui.minutes) + "</span></p>" + tags(a.tags) + "</header>" +
      body + '<p class="termhint"><span class="ic" aria-hidden="true">' + G.term + "</span> " + L("In the terminal: ", "Im Terminal: ") + '<a href="index.html"><code>read ' + esc(t.posts[0].id) + "</code></a></p></article></main></div>";
  }

  function cv(t, x) {
    return '<div class="wrap cv"><aside class="rail" aria-label="' + L("Sections", "Abschnitte") + '"><ol>' + x.cv.map(function (s, i) { return '<li><a href="#cv' + i + '">' + esc(s.title) + "</a></li>"; }).join("") + '<li><a href="#journey">' + esc(x.ui.journeyTitle) + "</a></li></ol></aside>" +
      '<main id="main" class="main"><header class="cv-head"><h1>' + esc(x.ui.cvTitle) + '</h1><p class="role">' + esc(t.hero.name) + ", " + esc(t.hero.role) + '</p><p class="ctas"><a class="cta primary" href="#pdf"><span class="ic" aria-hidden="true">' + G.dl + "</span> " + L("Download PDF (sample)", "PDF herunterladen (Beispiel)") + '</a><a class="cta" href="read.html#contact">' + esc(x.ui.contactTitle) + "</a></p></header>" +
      x.cv.map(function (s, i) {
        return '<section id="cv' + i + '" class="cvsec"><h2>' + esc(s.title) + '</h2><ol class="cvlist">' + s.items.map(function (it) {
          return '<li><p class="period">' + esc(it.period || "") + '</p><div><h3>' + esc(it.title) + "</h3>" + (it.org ? '<p class="org">' + esc(it.org) + "</p>" : "") + (it.text ? "<p>" + esc(it.text) + "</p>" : "") + "</div></li>";
        }).join("") + "</ol></section>";
      }).join("") +
      '<section id="journey" class="journey"><h2>' + esc(x.ui.journeyTitle) + '</h2><ol class="timeline">' + x.journey.map(function (j) {
        return '<li class="k-' + j.kind + '"><p class="year">' + j.date + '</p><div><h3>' + esc(j.title) + "</h3><p>" + esc(j.text) + "</p></div></li>";
      }).join("") + "</ol></section></main></div>";
  }

  function render() {
    var t = C[lang], x = X[lang];
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
    document.title = (page === "cv" ? x.ui.cvTitle : page === "post" ? t.article.title : t.hero.name) + " | dreier.world (" + L("concept ", "Konzept ") + cfg.id.toUpperCase() + ")";
    document.getElementById("app").innerHTML = header(t, x) + (page === "post" ? post(t, x) : page === "cv" ? cv(t, x) : home(t, x)) + footer(t);
    document.querySelector('[data-action="toggle-lang"]').onclick = function () { lang = lang === "de" ? "en" : "de"; localStorage.setItem(KEY_LANG, lang); render(); };
    document.querySelector('[data-action="toggle-theme"]').onclick = function () {
      theme = cfg.themes[(cfg.themes.indexOf(theme) + 1) % cfg.themes.length]; localStorage.setItem(KEY_THEME, theme); render();
      document.querySelector('[data-action="toggle-theme"]').focus();
    };
  }
  render();
})();
