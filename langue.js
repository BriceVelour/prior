// Une seule langue à la fois : le choix du visiteur (gardé sur son appareil), sinon la langue de son téléphone.
(function () {
  // Le mode clair ou sombre choisi dans l'appli (?theme=clair|sombre), gardé le temps de la visite.
  var p = new URLSearchParams(location.search), t = p.get("theme");
  try { if (t === "clair" || t === "sombre") sessionStorage.setItem("prior.theme", t); else t = sessionStorage.getItem("prior.theme"); } catch (e) {}
  if (t === "clair" || t === "sombre") document.documentElement.setAttribute("data-t", t);
  var q = p.get("lang");
  var l = q || localStorage.getItem("prior.lang") || ((navigator.languages || [navigator.language || "en"])[0] || "en");
  l = /^fr/i.test(l) ? "fr" : "en";
  function pose(x) {
    document.documentElement.setAttribute("data-l", x);
    document.documentElement.lang = x;
    document.querySelectorAll(".langue button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === x); });
    var t = document.querySelector('meta[name="titre-' + x + '"]'); if (t) document.title = t.content;
  }
  pose(l);
  document.addEventListener("DOMContentLoaded", function () {
    pose(l);
    document.querySelectorAll(".langue button").forEach(function (b) {
      b.addEventListener("click", function () { l = b.dataset.l; localStorage.setItem("prior.lang", l); pose(l); });
    });
  });
})();
