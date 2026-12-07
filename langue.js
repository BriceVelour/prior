// Une seule langue à la fois : le choix du visiteur (gardé sur son appareil), sinon la langue de son téléphone.
(function () {
  var q = new URLSearchParams(location.search).get("lang");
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
