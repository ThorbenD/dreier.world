/*
 * Static mock of the dreier.world terminal for the phase-1 look concepts.
 * Not the real engine (that lives in src/terminal on another branch). It only
 * has to feel right: prompt, autosuggestion, Tab, history, chips, clickable
 * output, a few commands and gags. Each concept passes its look via
 * window.CONCEPT = { id, style: "rainbow" | "lean" | "pills", read, post, cv, hooks }.
 */
(function () {
  "use strict";
  var C = window.SITE_CONTENT, X = window.SITE_EXTRA, cfg = window.CONCEPT;
  var KEY_LANG = "concept-lang", KEY_THEME = "concept-theme-" + cfg.id;
  var qs = new URLSearchParams(location.search);
  var lang = qs.get("lang") || localStorage.getItem(KEY_LANG) || (navigator.language || "en").slice(0, 2);
  if (lang !== "de") lang = "en";
  var theme = qs.get("theme") || localStorage.getItem(KEY_THEME) || cfg.themes[0];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cwd = "~", history = [], hIdx = -1, lastOk = true;

  var root = document.getElementById("term");
  var out = root.querySelector("[data-out]");
  var input = root.querySelector("[data-input]");
  var ghost = root.querySelector("[data-ghost]");
  var promptEl = root.querySelector("[data-prompt]");
  var chipsEl = root.querySelector("[data-chips]");

  function T() { return C[lang]; }
  function E() { return X[lang]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmtDate(iso) { return new Date(iso + "T12:00:00").toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function now() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }

  /* ---------- glyphs (Nerd Font: Powerline + Octicons only) ---------- */
  var G = { home: "", dir: "", branch: "", ok: "", err: "", clock: "", term: "", key: "",
    file: "", link: "", book: "", case: "", person: "", mail: "", hist: "", cap: "",
    sparkle: "", zap: "⚡", globe: "", stack: "", commit: "", desktop: "", play: "",
    r: "", rThin: "", l: "", lThin: "", capL: "", capR: "" };
  window.GLYPH = G;

  /* ---------- prompt ---------- */
  function seg(cls, text) { return '<span class="seg seg-' + cls + '">' + text + "</span>"; }
  function sep(glyph, from, to) {
    return '<span class="sep" aria-hidden="true" style="color:var(--s-' + from + ');background:' + (to ? "var(--s-" + to + ")" : "transparent") + '">' + glyph + "</span>";
  }
  function pathIcon() { return cwd === "~" ? G.home : G.dir; }
  function renderPrompt(cmdText) {
    var s = cfg.style, h = "", time = now();
    var status = lastOk ? G.ok : G.err;
    if (s === "rainbow") {
      h = '<span class="pl">' + seg("os", G.key + " dw") + sep(G.r, "os", "dir") + seg("dir", pathIcon() + " " + esc(cwd)) + sep(G.r, "dir", "git") +
        seg("git", G.branch + " main") + sep(G.r, "git", null) + "</span>" +
        '<span class="pr" aria-hidden="true">' + sep(G.l, "st", null) + seg("st", status) + sep(G.l, "time", "st") + seg("time", time + " " + G.clock) + "</span>" +
        '<span class="line2"><span class="chev">❯</span> ' + (cmdText != null ? '<span class="cmd">' + esc(cmdText) + "</span>" : "") + "</span>";
    } else if (s === "lean") {
      h = '<span class="pl"><span class="frame">╭─</span> <span class="p-dir">' + pathIcon() + " " + esc(cwd) + '</span> <span class="p-on">on</span> <span class="p-git">' +
        G.branch + ' main</span></span><span class="fill" aria-hidden="true"></span><span class="pr" aria-hidden="true"><span class="p-st ' + (lastOk ? "ok" : "bad") + '">' + status +
        '</span> <span class="p-time">' + time + '</span> <span class="frame">─╮</span></span>' +
        '<span class="line2"><span class="frame">╰─</span><span class="chev">❯</span> ' + (cmdText != null ? '<span class="cmd">' + esc(cmdText) + "</span>" : "") + "</span>";
    } else {
      var pill = function (cls, t) { return '<span class="pill pill-' + cls + '"><span class="cap" aria-hidden="true">' + G.capL + '</span><span class="in">' + t + '</span><span class="cap" aria-hidden="true">' + G.capR + "</span></span>"; };
      h = '<span class="pl">' + pill("os", G.term) + pill("dir", esc(cwd)) + pill("git", G.branch + " main") + "</span>" +
        '<span class="chev">❯</span> ' + (cmdText != null ? '<span class="cmd">' + esc(cmdText) + "</span>" : "") +
        '<span class="pr" aria-hidden="true">' + pill("time", time) + "</span>";
    }
    return h;
  }
  var field = root.querySelector("[data-field]");
  function drawPrompt() {
    var had = document.activeElement === input;
    field.remove();
    promptEl.innerHTML = renderPrompt(null);
    var ch = promptEl.querySelector(".chev");
    ch.parentNode.insertBefore(field, ch.nextSibling);
    if (had) input.focus({ preventScroll: true });
  }

  /* ---------- output helpers ---------- */
  function block(html, cls) {
    var d = document.createElement("div");
    d.className = "blk" + (cls ? " " + cls : "");
    d.innerHTML = html;
    out.appendChild(d);
    return d;
  }
  function run(cmd, label) { return '<button type="button" class="tok" data-cmd="' + esc(cmd) + '">' + esc(label || cmd) + "</button>"; }
  function href(url, label) { return '<a class="tok" href="' + esc(url) + '">' + esc(label) + " " + G.link + "</a>"; }
  function muted(s) { return '<span class="mut">' + s + "</span>"; }
  function scroll() { root.querySelector("[data-scroll]").scrollTop = 1e9; }

  /* ---------- virtual file system ---------- */
  function fs() {
    var t = T();
    return {
      "~": ["about.md", "now.md", "contact.txt", "blog/", "projects/", "cv/", "journey/"],
      "~/blog": t.posts.map(function (p) { return p.id + ".md"; }),
      "~/projects": t.projects.map(function (p) { return p.id + ".md"; }),
      "~/cv": ["cv.md"],
      "~/journey": ["timeline.md"]
    };
  }
  function resolve(p) {
    if (!p || p === "~" || p === "~/") return "~";
    if (p === "..") return cwd === "~" ? "~" : "~";
    p = p.replace(/\/$/, "");
    if (p.indexOf("~/") === 0) return p;
    return cwd === "~" ? "~/" + p : cwd + "/" + p;
  }

  /* ---------- commands ---------- */
  var L = function (en, de) { return lang === "de" ? de : en; };
  var cmds = {
    help: { s: ["show the commands", "zeigt die Befehle"], run: function (a) {
      var all = a[0] === "--all", rows = Object.keys(cmds).filter(function (k) { return all || !cmds[k].hidden; });
      block('<div class="tbl">' + rows.map(function (k) {
        return '<div class="row">' + run(k) + '<span class="mut">' + esc(cmds[k].s[lang === "de" ? 1 : 0]) + (cmds[k].hidden ? " " + G.sparkle : "") + "</span></div>";
      }).join("") + "</div>" + (all ? "" : muted(L("There are more. Some commands only show up in ", "Es gibt noch mehr. Manche Befehle zeigt erst ") + run("help --all") + ".")));
    } },
    about: { s: ["who is Thorben", "wer ist Thorben"], alias: ["whoami"], run: function () {
      block('<p class="h">' + esc(T().hero.name) + "</p><p>" + esc(T().about.text) + "</p>" + muted(L("More: ", "Mehr: ") + run("now") + " " + run("journey") + " " + run("cv")));
    } },
    now: { s: ["what I'm doing now", "was mich gerade beschäftigt"], run: function () {
      block('<p class="h">' + esc(T().now.title) + '</p><ul class="ul">' + T().now.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>");
    } },
    ls: { s: ["list files", "listet Dateien"], run: function (a) {
      var p = resolve(a[0] || "."), list = fs()[a[0] ? p : cwd];
      if (!list) return fail(L("ls: no such directory: ", "ls: Verzeichnis nicht gefunden: ") + (a[0] || cwd));
      var base = a[0] ? p : cwd;
      block('<div class="ls">' + list.map(function (f) {
        var full = (base === "~" ? "~/" : base + "/") + f;
        return f.slice(-1) === "/" ? run("cd " + full, G.dir + " " + f) : run("cat " + full, G.file + " " + f);
      }).join("") + "</div>");
    } },
    cd: { s: ["change directory", "wechselt das Verzeichnis"], run: function (a) {
      var p = resolve(a[0]);
      if (!fs()[p]) return fail("cd: " + L("no such directory: ", "Verzeichnis nicht gefunden: ") + (a[0] || ""));
      cwd = p; cmds.ls.run([]);
    } },
    cat: { s: ["show a file", "zeigt eine Datei"], run: function (a) {
      var p = resolve(a[0] || ""), m;
      if (p === "~/about.md") return cmds.about.run([]);
      if (p === "~/now.md") return cmds.now.run([]);
      if (p === "~/contact.txt") return cmds.contact.run([]);
      if (p === "~/cv/cv.md") return cmds.cv.run([]);
      if (p === "~/journey/timeline.md") return cmds.journey.run([]);
      if ((m = p.match(/^~\/blog\/(.+)\.md$/))) return cmds.read.run([m[1]]);
      if ((m = p.match(/^~\/projects\/(.+)\.md$/))) return cmds.projects.run([m[1]]);
      fail("cat: " + L("no such file: ", "Datei nicht gefunden: ") + (a[0] || ""));
    } },
    projects: { s: ["what I have built", "was ich gebaut habe"], run: function (a) {
      var ps = T().projects.filter(function (p) { return !a[0] || p.id === a[0]; });
      block(ps.map(function (p) {
        return '<div class="item"><p class="h">' + G.case + " " + esc(p.title) + ' <span class="tag">' + esc(p.status) + "</span></p><p>" + esc(p.summary) + '</p><p class="mut">' + p.tags.map(esc).join("  ") + "</p></div>";
      }).join("") + muted(href(cfg.read + "#projects", E().ui.readMore)));
    } },
    blog: { s: ["latest writing", "neueste Artikel"], run: function () {
      block('<div class="tbl">' + T().posts.map(function (p) {
        return '<div class="row"><span class="mut date">' + fmtDate(p.date) + "</span>" + run("read " + p.id, p.title) + "</div>";
      }).join("") + "</div>");
    } },
    read: { s: ["read an article, or open reading mode", "liest einen Artikel oder öffnet den Lesemodus"], complete: function () { return T().posts.map(function (p) { return p.id; }); }, run: function (a) {
      if (!a[0]) { block(muted(L("Opening reading mode… ", "Lesemodus wird geöffnet … ") + href(cfg.read, E().ui.readingMode))); return setTimeout(function () { location.href = cfg.read; }, reduce ? 0 : 500); }
      var p = T().posts.filter(function (x) { return x.id === a[0]; })[0];
      if (!p) return fail("read: " + L("no article called ", "kein Artikel namens ") + a[0] + ". " + run("blog"));
      var h = '<p class="h big">' + esc(p.title) + '</p><p class="mut">' + fmtDate(p.date) + "  " + p.readingMinutes + " " + E().ui.minutes + "</p>";
      if (p.id === T().posts[0].id) {
        T().article.blocks.slice(0, 7).forEach(function (b) {
          if (b.type === "p") h += "<p>" + esc(b.text) + "</p>";
          else if (b.type === "h2") h += '<p class="h">## ' + esc(b.text) + "</p>";
          else if (b.type === "ul") h += '<ul class="ul">' + b.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
        });
        h += muted("…");
      } else h += "<p>" + esc(p.excerpt) + "</p>";
      block(h + "<p>" + href(cfg.post, E().ui.readMore) + "</p>", "article");
    } },
    cv: { s: ["curriculum vitae", "Lebenslauf"], run: function () {
      block(E().cv.map(function (s) {
        return '<p class="h">' + esc(s.title) + '</p><div class="tbl">' + s.items.map(function (i) {
          return '<div class="row"><span class="mut date">' + esc(i.period || "") + "</span><span>" + esc(i.title) + (i.org ? muted(", " + esc(i.org)) : "") + (i.text ? "<br>" + muted(esc(i.text)) : "") + "</span></div>";
        }).join("") + "</div>";
      }).join("") + "<p>" + href(cfg.cv, E().ui.cvTitle + " (" + E().ui.readingMode + ")") + "</p>");
    } },
    journey: { s: ["how I got here", "wie ich hierher kam"], alias: ["history"], run: function () {
      block('<div class="tl">' + E().journey.map(function (j) {
        return '<div class="row"><span class="date">' + j.date + "</span><span>" + esc(j.title) + "<br>" + muted(esc(j.text)) + "</span></div>";
      }).join("") + "</div>");
    } },
    contact: { s: ["how to reach me", "wie du mich erreichst"], run: function () {
      block(E().contact.map(function (c) { return "<p>" + (c.key === "mail" ? G.mail : G.globe) + " " + href(c.href, c.label) + "</p>"; }).join(""));
    } },
    lang: { s: ["switch language: lang de | lang en", "Sprache wechseln: lang de | lang en"], complete: function () { return ["de", "en"]; }, run: function (a) {
      var n = a[0] || (lang === "de" ? "en" : "de");
      if (n !== "de" && n !== "en") return fail("lang: de | en");
      setLang(n); block(muted(L("Language: English", "Sprache: Deutsch")));
    } },
    theme: { s: ["switch colours", "Farben wechseln"], run: function () {
      var i = cfg.themes.indexOf(theme); setTheme(cfg.themes[(i + 1) % cfg.themes.length]);
      block(muted("theme: " + theme));
    } },
    clear: { s: ["clear the screen (Ctrl+L)", "leert den Bildschirm (Strg+L)"], run: function () { out.innerHTML = ""; } },
    desktop: { s: ["a desktop with windows (soon)", "ein Desktop mit Fenstern (bald)"], run: function () {
      block(G.desktop + " " + L("The desktop is being built. Until then: ", "Der Desktop entsteht gerade. Bis dahin: ") + href(cfg.read, E().ui.readingMode));
    } },
    play: { s: ["a small game world (soon)", "eine kleine Spielwelt (bald)"], run: function () {
      block(G.play + " " + L("The game world is still under construction. Until then: ", "Die Spielwelt ist noch im Bau. Bis dahin: ") + href(cfg.read, E().ui.readingMode));
    } },
    sudo: { hidden: true, s: ["you are not root here", "hier bist du nicht root"], run: function () {
      block(L("Nice try. Even I need two approvals for that.", "Netter Versuch. Dafür brauche selbst ich zwei Freigaben."));
    } },
    rm: { hidden: true, s: ["please don't", "bitte nicht"], run: function () {
      block(L("Deletion requested. A four-eyes check has been scheduled for… never.", "Löschung beantragt. Das Vier-Augen-Prinzip prüft das … nie."));
    } },
    vim: { hidden: true, s: ["the classic", "der Klassiker"], run: function () {
      block(L("You are now in vim. Just kidding. Type :q if it helps.", "Du bist jetzt in vim. Kleiner Scherz. Tippe :q, wenn es hilft."));
    } },
    exit: { hidden: true, s: ["there is no exit", "es gibt keinen Ausgang"], run: function () {
      block(L("There is no exit. But there is a ", "Es gibt keinen Ausgang. Aber einen ") + href(cfg.read, E().ui.readingMode) + ".");
    } }
  };
  cmds[":q"] = { hidden: true, s: ["see vim", "siehe vim"], run: function () { block(muted(L("Phew.", "Puh."))); } };
  var aliases = {};
  Object.keys(cmds).forEach(function (k) { (cmds[k].alias || []).forEach(function (a) { aliases[a] = k; }); });

  function fail(msg) { lastOk = false; block(esc(msg), "err"); }
  function lev(a, b) {
    var m = [], i, j;
    for (i = 0; i <= b.length; i++) m[i] = [i];
    for (j = 0; j <= a.length; j++) m[0][j] = j;
    for (i = 1; i <= b.length; i++) for (j = 1; j <= a.length; j++)
      m[i][j] = Math.min(m[i - 1][j - 1] + (b[i - 1] === a[j - 1] ? 0 : 1), m[i][j - 1] + 1, m[i - 1][j] + 1);
    return m[b.length][a.length];
  }

  function exec(line, opts) {
    line = String(line).replace(/\s+/g, " ").trim().slice(0, 500);
    block(renderPrompt(line), "echo");
    lastOk = true;
    if (!line) { drawPrompt(); return; }
    history.push(line); hIdx = history.length;
    var parts = line.split(" "), name = parts[0].toLowerCase(), args = parts.slice(1);
    if (name === "rm" || name === "sudo") args = [];
    name = aliases[name] || name;
    var c = cmds[name];
    if (c) c.run(args);
    else {
      var best = Object.keys(cmds).concat(Object.keys(aliases)).filter(function (k) { return !(cmds[k] && cmds[k].hidden); })
        .map(function (k) { return [k, lev(name, k)]; }).sort(function (x, y) { return x[1] - y[1]; })[0];
      fail(L("command not found: ", "Befehl nicht gefunden: ") + name);
      block(best && best[1] <= 2 ? L("Did you mean ", "Meintest du ") + run(best[0]) + "?" : muted(L("Type ", "Tippe ") + run("help") + L(" or tap a suggestion below.", " oder nimm einen Vorschlag unten.")));
    }
    if (cfg.hooks && cfg.hooks.exec) cfg.hooks.exec(line, lastOk);
    drawPrompt(); updateChips(name); scroll();
  }

  /* ---------- suggestions, completion ---------- */
  var follow = { about: ["journey", "cv", "contact"], cv: ["projects", "contact", "read"], projects: ["blog", "cv", "contact"], blog: ["read " + C.en.posts[0].id, "projects", "cv"],
    read: ["blog", "cv", "contact"], contact: ["cv", "projects", "about"], journey: ["cv", "projects", "blog"] };
  function updateChips(after) {
    var list = after && follow[after] ? follow[after].concat(["help"]) : null;
    chipsEl.innerHTML = (list ? list.map(function (c) { return run(c); }) : E().ui.intents.map(function (i) { return '<button type="button" class="tok chip" data-cmd="' + i.cmd + '"><span class="chip-l">' + esc(i.label) + '</span> <code>' + i.cmd + "</code></button>"; }).concat([run(cfg.read ? "read" : "help", E().ui.readingMode)])).join("");
  }
  function candidates(v) {
    var parts = v.split(" ");
    if (parts.length === 1) return Object.keys(cmds).filter(function (k) { return !cmds[k].hidden && k.indexOf(parts[0]) === 0; });
    var c = cmds[aliases[parts[0]] || parts[0]], pre = parts.slice(1).join(" ");
    var opts = c && c.complete ? c.complete() : [];
    if (["cd", "cat", "ls"].indexOf(parts[0]) >= 0) {
      var f = fs(), dir = pre.indexOf("/") >= 0 ? resolve(pre.slice(0, pre.lastIndexOf("/"))) : cwd;
      var prefix = pre.indexOf("/") >= 0 ? pre.slice(0, pre.lastIndexOf("/") + 1) : "";
      opts = (f[dir] || []).map(function (x) { return prefix + x; });
    }
    return opts.filter(function (o) { return o.indexOf(pre) === 0; }).map(function (o) { return parts[0] + " " + o; });
  }
  function suggest() {
    var v = input.value, s = "";
    if (v) {
      var h = history.slice().reverse().filter(function (x) { return x.indexOf(v) === 0 && x !== v; })[0];
      s = h || candidates(v)[0] || "";
    }
    ghost.innerHTML = '<span class="g-typed">' + esc(v) + "</span>" + (s ? esc(s.slice(v.length)) : "");
    ghost.dataset.full = s;
  }

  input.addEventListener("input", suggest);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); var v = input.value; input.value = ""; suggest(); exec(v); }
    else if (e.key === "Tab") {
      e.preventDefault();
      var c = candidates(input.value);
      if (c.length === 1) input.value = c[0] + (c[0].slice(-1) === "/" ? "" : " ");
      else if (c.length > 1) {
        var pre = c.reduce(function (a, b) { var i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); });
        if (pre.length > input.value.length) input.value = pre; else block(c.map(function (x) { return run(x, x.split(" ").pop()); }).join(" "), "ls");
      }
      suggest(); scroll();
    } else if (e.key === "ArrowRight" && ghost.dataset.full && input.selectionStart === input.value.length) { input.value = ghost.dataset.full; suggest(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) { hIdx--; input.value = history[hIdx]; suggest(); } }
    else if (e.key === "ArrowDown") { e.preventDefault(); if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; } else { hIdx = history.length; input.value = ""; } suggest(); }
    else if (e.ctrlKey && e.key.toLowerCase() === "l") { e.preventDefault(); out.innerHTML = ""; }
    else if (e.ctrlKey && e.key.toLowerCase() === "c") { e.preventDefault(); block(renderPrompt(input.value + "^C"), "echo"); input.value = ""; suggest(); scroll(); }
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cmd]");
    if (b) { exec(b.getAttribute("data-cmd")); if (window.matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true }); return; }
    if (!e.target.closest("a,button") && !window.getSelection().toString() && window.matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  });

  /* ---------- language, theme ---------- */
  function setLang(n) {
    lang = n; localStorage.setItem(KEY_LANG, n);
    document.documentElement.lang = n;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = E().ui[el.getAttribute("data-t")]; });
    document.querySelectorAll("[data-notice]").forEach(function (el) { el.textContent = T().sampleNotice; });
    input.setAttribute("aria-label", L("Command", "Befehl"));
    updateChips();
  }
  function setTheme(n) { theme = n; localStorage.setItem(KEY_THEME, n); document.documentElement.dataset.theme = n; }
  document.querySelectorAll('[data-action="toggle-lang"]').forEach(function (b) { b.addEventListener("click", function () { exec("lang " + (lang === "de" ? "en" : "de")); }); });
  document.querySelectorAll('[data-action="toggle-theme"]').forEach(function (b) { b.addEventListener("click", function () { exec("theme"); }); });

  /* ---------- boot ---------- */
  function greet() {
    var g = cfg.greeting ? cfg.greeting(T(), E(), { run: run, href: href, muted: muted, esc: esc, G: G, lang: lang }) : null;
    block(g || '<p class="h big">' + esc(T().hero.name) + "</p><p>" + esc(T().hero.role) + "</p><p>" + esc(E().shortBio) + "</p>", "greet");
    block(muted(E().ui.tryThese), "hint");
  }
  function boot() {
    setTheme(theme); setLang(lang); drawPrompt(); updateChips();
    var lines = cfg.boot ? cfg.boot(lang) : [];
    if (reduce || !lines.length || qs.get("boot") === "0") { greet(); return; }
    var bootEl = block("", "boot"), i = 0, done = false;
    function finish() { if (done) return; done = true; bootEl.remove(); greet(); window.removeEventListener("keydown", finish); }
    window.addEventListener("keydown", finish);
    (function next() {
      if (done) return;
      if (i >= lines.length) return setTimeout(finish, 250);
      bootEl.insertAdjacentHTML("beforeend", "<div>" + lines[i++] + "</div>");
      setTimeout(next, 110);
    })();
  }
  boot();
  if (window.matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  window.TERM = { exec: exec };
})();
