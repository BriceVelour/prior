// Une seule langue à la fois : le choix du visiteur (gardé sur son appareil), sinon la langue de son téléphone.
(function () {
  // Le mode clair ou sombre choisi dans l'appli (?theme=clair|sombre), gardé le temps de la visite.
  var p = new URLSearchParams(location.search), t = p.get("theme");
  try { if (t === "clair" || t === "sombre") sessionStorage.setItem("prior.theme", t); else t = sessionStorage.getItem("prior.theme"); } catch (e) {}
  if (t === "clair" || t === "sombre") document.documentElement.setAttribute("data-t", t);
  // Les guides n'ont qu'une langue, écrite dans la page : on n'y touche pas.
  if (document.documentElement.hasAttribute("data-l")) return;
  var q = p.get("lang"), garde = null;
  try { garde = localStorage.getItem("prior.lang"); } catch (e) {}
  var l = q || garde || ((navigator.languages || [navigator.language || "en"])[0] || "en");
  l = /^fr/i.test(l) ? "fr" : "en";
  function pose(x) {
    document.documentElement.setAttribute("data-l", x);
    document.documentElement.lang = x;
    document.querySelectorAll(".langue button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === x); });
    // les noms lus par VoiceOver, dans la langue de la page
    document.querySelectorAll("[data-label-" + x + "]").forEach(function (e) { e.setAttribute("aria-label", e.getAttribute("data-label-" + x)); });
    var t = document.querySelector('meta[name="titre-' + x + '"]'); if (t) document.title = t.content;
  }
  pose(l);
  document.addEventListener("DOMContentLoaded", function () {
    pose(l);
    document.querySelectorAll(".langue button").forEach(function (b) {
      b.addEventListener("click", function () { l = b.dataset.l; try { localStorage.setItem("prior.lang", l); } catch (e) {} pose(l); });
    });
  });
})();
