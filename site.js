// Prior · la page d'accueil qui bouge : le tour de l'auto, l'histoire qui défile, la signature à essayer, le calcul.
// Aucun pisteur, rien n'est envoyé : tout se passe dans le navigateur du visiteur.
(function () {
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fr = function () { return document.documentElement.getAttribute("data-l") === "fr"; };

  // la barre prend un filet quand on descend
  var barre = document.querySelector(".barre");
  addEventListener("scroll", function () { barre.classList.toggle("ombre", scrollY > 8); }, { passive: true });

  // entrées à l'écran
  var vus = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); vus.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".vient").forEach(function (el) { vus.observe(el); });

  // ---- le tour de l'auto ----
  var tour = document.querySelector(".tour");
  if (tour) {
    var cadre = tour.querySelector(".cadre"), imgs = cadre.querySelectorAll("img");
    var pins = cadre.querySelectorAll(".marque-pin"), etiq = cadre.querySelector(".etiquette");
    var points = tour.querySelectorAll(".anneau button"), compteur = cadre.querySelector(".compte");
    var angles = {
      fr: ["Avant", "Avant droit", "Côté droit", "Arrière droit", "Arrière", "Arrière gauche", "Côté gauche", "Avant gauche"],
      en: ["Front", "Front right", "Right side", "Rear right", "Rear", "Rear left", "Left side", "Front left"]
    };
    var i = 2, auto = null, depart = null, base = 0;
    function montre(n) {
      i = (n + 8) % 8;
      imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); });
      points.forEach(function (p, k) { p.classList.toggle("on", k === i); });
      var pin = null;
      pins.forEach(function (p) { var ici = +p.dataset.angle === i; p.classList.toggle("on", ici); if (ici) pin = p; });
      compteur.textContent = (i + 1) + "/8 · " + angles[fr() ? "fr" : "en"][i];
      if (pin) {
        etiq.querySelector(".rond").style.background = pin.dataset.c;
        etiq.querySelector(".quoi").textContent = fr() ? pin.dataset.fr : pin.dataset.en;
        etiq.querySelector(".ou").textContent = angles[fr() ? "fr" : "en"][i];
        etiq.querySelector(".h").textContent = pin.dataset.h;
        etiq.classList.add("on");
      } else etiq.classList.remove("on");
    }
    function arrete() { if (auto) { clearInterval(auto); auto = null; } }
    function tourne() { if (!calme && !auto) auto = setInterval(function () { montre(i + 1); }, 1500); }
    cadre.addEventListener("pointerdown", function (e) { arrete(); depart = e.clientX; base = i; cadre.setPointerCapture(e.pointerId); });
    cadre.addEventListener("pointermove", function (e) {
      if (depart === null) return;
      var pas = Math.round((depart - e.clientX) / 46);
      if ((base + pas + 8) % 8 !== i) montre(base + pas);
    });
    ["pointerup", "pointercancel"].forEach(function (t) { cadre.addEventListener(t, function () { depart = null; }); });
    cadre.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { arrete(); montre(i + 1); }
      if (e.key === "ArrowLeft") { arrete(); montre(i - 1); }
    });
    points.forEach(function (p, k) { p.addEventListener("click", function () { arrete(); montre(k); }); });
    // les photos se chargent toutes avant de tourner
    var restent = imgs.length;
    imgs.forEach(function (im) { var x = new Image(); x.onload = x.onerror = function () { if (--restent === 0) tourne(); }; x.src = im.src; });
    new MutationObserver(function () { montre(i); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
    montre(i);
  }

  // ---- l'histoire qui défile : le téléphone suit l'étape ----
  var ecrans = document.querySelectorAll(".scene img"), etapes = document.querySelectorAll(".etape");
  if (ecrans.length) {
    var suit = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var k = e.target.dataset.e;
        etapes.forEach(function (x) { x.classList.toggle("on", x === e.target); });
        ecrans.forEach(function (im) { im.classList.toggle("on", im.dataset.e === k); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    etapes.forEach(function (x) { suit.observe(x); });
  }

  // ---- la signature à essayer : elle se pose sur le rapport ----
  var pad = document.querySelector(".pad");
  if (pad) {
    var feuille = document.querySelector(".feuille"), copies = feuille.querySelectorAll("canvas");
    var c = pad.getContext("2d"), trace = false, a = null;
    function taille() {
      var r = pad.getBoundingClientRect(), d = devicePixelRatio || 1;
      pad.width = r.width * d; pad.height = r.height * d; c.setTransform(d, 0, 0, d, 0, 0);
      c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#111";
      copies.forEach(function (k) { var q = k.getBoundingClientRect(); k.width = q.width * d; k.height = q.height * d; });
    }
    function pose() {
      copies.forEach(function (k) {
        var x = k.getContext("2d"); x.clearRect(0, 0, k.width, k.height);
        // garder les proportions du trait : la signature tient dans la ligne
        var s = Math.min(k.width / pad.width, k.height / pad.height) * 1.0;
        x.drawImage(pad, 0, 0, pad.width * s, pad.height * s);
      });
      feuille.classList.add("signee");
    }
    function pt(e) { var r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    pad.addEventListener("pointerdown", function (e) { trace = true; a = pt(e); pad.setPointerCapture(e.pointerId); });
    pad.addEventListener("pointermove", function (e) {
      if (!trace) return; var b = pt(e);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); a = b;
    });
    ["pointerup", "pointercancel"].forEach(function (t) { pad.addEventListener(t, function () { if (trace) { trace = false; pose(); } }); });
    document.querySelector(".efface").addEventListener("click", function () {
      c.clearRect(0, 0, pad.width, pad.height);
      copies.forEach(function (k) { k.getContext("2d").clearRect(0, 0, k.width, k.height); });
      feuille.classList.remove("signee");
    });
    taille(); addEventListener("resize", taille);
    new MutationObserver(function () { setTimeout(taille, 0); feuille.classList.remove("signee"); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
  }

  // ---- le calcul : une réclamation évitée ----
  var curseur = document.querySelector("#cout");
  if (curseur) {
    var prix = 119.99;
    function calc() {
      var v = +curseur.value, f = fr();
      document.querySelectorAll(".cout-val").forEach(function (x) { x.textContent = f ? v.toLocaleString("fr-CA") + " $ US" : "US$" + v.toLocaleString("en-US"); });
      var fois = v / prix;
      var txt = fois < 1 ? (f ? (fois * 100).toFixed(0) + " %" : (fois * 100).toFixed(0) + "%") : (f ? fois.toFixed(1).replace(".", ",") : fois.toFixed(1)) + " ×";
      document.querySelectorAll(".fois").forEach(function (x) { x.textContent = txt; });
    }
    curseur.addEventListener("input", calc);
    new MutationObserver(calc).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
    calc();
  }
})();
