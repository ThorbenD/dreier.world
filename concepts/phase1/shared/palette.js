/* Concept-only colour scheme switcher for B. Sets <html data-palette>, remembers the choice, ?palette= overrides. */
(function () {
  var P = [["salbei", "Salbei", "#0a6b64", "#8c2a66"], ["tresor", "Tresor", "#2448b8", "#c9a45c"], ["fjord", "Fjord", "#0f5280", "#a8401f"], ["flieder", "Flieder", "#5b3aa8", "#1f6b4f"]];
  var KEY = "concept-palette-b", q = new URLSearchParams(location.search).get("palette");
  var cur = q || localStorage.getItem(KEY) || "fjord";
  if (!P.some(function (p) { return p[0] === cur; })) cur = "fjord";
  document.documentElement.dataset.palette = cur;
  function bar() {
    var d = document.createElement("div");
    d.className = "palbar"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Farbschema für Konzept B");
    d.innerHTML = '<span class="pal-l">Farbschema</span>' + P.map(function (p) {
      return '<button type="button" data-pal="' + p[0] + '" aria-pressed="' + (p[0] === cur) + '"><span class="sw" aria-hidden="true" style="background:linear-gradient(135deg,' + p[2] + " 50%," + p[3] + ' 50%)"></span>' + p[1] + "</button>";
    }).join("");
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pal]"); if (!b) return;
      cur = b.getAttribute("data-pal"); localStorage.setItem(KEY, cur); document.documentElement.dataset.palette = cur;
      d.querySelectorAll("[data-pal]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
    var host = document.querySelector(".page");
    if (host) host.insertBefore(d, host.firstChild); else document.body.insertBefore(d, document.body.firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar); else bar();
})();
