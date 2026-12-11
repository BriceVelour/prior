// Prior · la page d'accueil qui bouge : le tour de l'auto, l'histoire qui défile, la signature à essayer, le calcul.
// Aucun pisteur, rien n'est envoyé : tout se passe dans le navigateur du visiteur.
(function () {
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fr = function () { return document.documentElement.getAttribute("data-l") === "fr"; };

  // la barre prend un filet quand on descend
  var barre = document.querySelector(".barre");
  addEventListener("scroll", function () { barre.classList.toggle("ombre", scrollY > 8); }, { passive: true });

  // le cercle orange reste sur la rayure de la photo, quel que soit le recadrage (même calcul que object-fit:cover et object-position:50% 40%)
  var affiche = document.querySelector(".affiche"), repere = affiche && affiche.querySelector(".repere"), fond = affiche && affiche.querySelector(".fond");
  function vise() {
    var iw = fond.naturalWidth, ih = fond.naturalHeight; if (!iw) return;
    var W = affiche.clientWidth, H = affiche.clientHeight, s = Math.max(W / iw, H / ih), d = repere.offsetWidth / 2;
    repere.style.left = ((W - iw * s) * 0.5 + 0.70 * iw * s - d) + "px";
    repere.style.top = ((H - ih * s) * 0.4 + 0.30 * ih * s - d) + "px";
  }
  if (repere && fond) { if (fond.complete) vise(); fond.addEventListener("load", vise); addEventListener("resize", vise); }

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
    var points = tour.querySelectorAll(".pellicule button"), compteur = cadre.querySelector(".compte");
    var orbite = tour.querySelectorAll(".orbite .p"), pris = [1, 1, 1, 1, 1, 1, 1, 1], attente = 0, lance = false, vu = false, pret = false;
    var angles = {
      fr: ["Avant", "Avant droit", "Côté droit", "Arrière droit", "Arrière", "Arrière gauche", "Côté gauche", "Avant gauche"],
      en: ["Front", "Front right", "Right side", "Rear right", "Rear", "Rear left", "Left side", "Front left"]
    };
    var i = 2, auto = null, depart = null, base = 0;
    function montre(n, photo) {
      i = (n + 8) % 8;
      if (photo) { pris[i] = 1; cadre.classList.remove("clic"); void cadre.offsetWidth; cadre.classList.add("clic"); }
      imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); });
      points.forEach(function (p, k) { p.classList.toggle("on", k === i); p.classList.toggle("pris", !!pris[k]); p.setAttribute("aria-label", angles[fr() ? "fr" : "en"][k]); });
      orbite.forEach(function (p, k) { p.classList.toggle("on", k === i); p.classList.toggle("pris", !!pris[k]); });
      var pin = null;
      pins.forEach(function (p) { var ici = +p.dataset.angle === i; p.classList.toggle("on", ici); if (ici) pin = p; });
      compteur.textContent = (i + 1) + "/8 · " + angles[fr() ? "fr" : "en"][i];
      // le texte de remplacement suit l'angle montré et la langue
      var alt = (fr() ? "VUS, " : "SUV, ") + angles[fr() ? "fr" : "en"][i].toLowerCase() + (pin ? (fr() ? ", marque " : ", mark ") + (fr() ? pin.dataset.fr : pin.dataset.en) : "");
      imgs.forEach(function (im, k) { im.alt = k === i ? alt : ""; });
      if (pin) {
        etiq.querySelector(".rond").style.background = pin.dataset.c;
        etiq.querySelector(".quoi").textContent = fr() ? pin.dataset.fr : pin.dataset.en;
        etiq.querySelector(".ou").textContent = angles[fr() ? "fr" : "en"][i];
        etiq.querySelector(".h").textContent = pin.dataset[fr() ? "hfr" : "hen"];
        etiq.classList.add("on");
      } else etiq.classList.remove("on");
    }
    // la séance de photos : les 8 angles se prennent un par un, puis « 8/8, prêt à signer », et ça recommence
    function arrete() { if (auto) { clearInterval(auto); auto = null; } lance = true; tour.classList.remove("complet"); pris = [1, 1, 1, 1, 1, 1, 1, 1]; }
    function debut() { pris = [0, 0, 0, 0, 0, 0, 0, 0]; attente = 0; tour.classList.remove("complet"); montre(0, true); }
    function seance() {
      if (document.hidden || !vu) return;
      if (tour.classList.contains("complet")) { if (++attente >= 2) debut(); return; }
      if (pris.every(Boolean)) { tour.classList.add("complet"); attente = 0; return; }
      montre(i + 1, true);
    }
    function tourne() { if (calme || auto || lance || !vu || !pret) return; lance = true; debut(); auto = setInterval(seance, 1500); }
    new IntersectionObserver(function (es) { vu = es[0].isIntersecting; tourne(); }, { threshold: 0.45 }).observe(cadre);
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
    imgs.forEach(function (im) { var x = new Image(); x.onload = x.onerror = function () { if (--restent === 0) { pret = true; tourne(); } }; x.src = im.src; });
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

  // les points du carrousel des étapes (téléphone) : ils suivent le défilement, un toucher y mène
  var rail = document.querySelector(".etapes"), ronds = [].slice.call(document.querySelectorAll(".histoire .points button"));
  if (rail && ronds.length) {
    var largeur = function () { return etapes[1].offsetLeft - etapes[0].offsetLeft; };
    var actif = function () {
      var k = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2 ? ronds.length - 1 : Math.round(rail.scrollLeft / largeur());
      ronds.forEach(function (b, x) { b.classList.toggle("on", x === k); });
    };
    rail.addEventListener("scroll", function () { requestAnimationFrame(actif); }, { passive: true });
    ronds.forEach(function (b, x) { b.addEventListener("click", function () { rail.scrollTo({ left: Math.min(x * largeur(), rail.scrollWidth - rail.clientWidth), behavior: calme ? "auto" : "smooth" }); }); });
  }

  // ---- la signature à essayer : elle se pose sur le rapport ----
  var pad = document.querySelector(".pad");
  if (pad) {
    var feuille = document.querySelector(".feuille"), copies = feuille.querySelectorAll("canvas");
    var c = pad.getContext("2d"), trace = false, a = null, boite = null;
    function garde(p) { if (!boite) boite = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; boite.x0 = Math.min(boite.x0, p.x); boite.y0 = Math.min(boite.y0, p.y); boite.x1 = Math.max(boite.x1, p.x); boite.y1 = Math.max(boite.y1, p.y); }
    var avant = "";
    function taille() {
      var r = pad.getBoundingClientRect(), d = devicePixelRatio || 1;
      // au téléphone, la barre d'adresse qui bouge au défilement envoie « resize » : on ne vide la signature que si la taille change vraiment
      var cle = [Math.round(r.width), Math.round(r.height), d, feuille.offsetWidth].concat([].map.call(copies, function (k) { return k.offsetWidth + "/" + k.offsetHeight; })).join("x");
      if (cle === avant) return;
      avant = cle;
      var w = (r.width * d) | 0, h = (r.height * d) | 0;
      if (pad.width !== w || pad.height !== h) { boite = null; feuille.classList.remove("signee"); pad.width = w; pad.height = h; }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#111";
      copies.forEach(function (k) { var q = k.getBoundingClientRect(); k.width = q.width * d; k.height = q.height * d; });
      if (boite) pose();
    }
    function pose() {
      copies.forEach(function (k) {
        var x = k.getContext("2d"); x.clearRect(0, 0, k.width, k.height);
        if (!boite) return;
        // seulement ce qui est dessiné, proportions gardées : la signature remplit la ligne au lieu d'être écrasée dans un coin
        var d = pad.width / pad.getBoundingClientRect().width, m = 3;
        var sx = Math.max(0, (boite.x0 - m) * d), sy = Math.max(0, (boite.y0 - m) * d);
        var sw = Math.min(pad.width - sx, (boite.x1 - boite.x0 + 2 * m) * d), sh = Math.min(pad.height - sy, (boite.y1 - boite.y0 + 2 * m) * d);
        var s = Math.min(k.width / sw, k.height / sh);
        x.drawImage(pad, sx, sy, sw, sh, 0, k.height - sh * s, sw * s, sh * s);
      });
      feuille.classList.add("signee");
    }
    function pt(e) { var r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    pad.addEventListener("pointerdown", function (e) { trace = true; a = pt(e); garde(a); pad.setPointerCapture(e.pointerId); });
    pad.addEventListener("pointermove", function (e) {
      if (!trace) return; var b = pt(e);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); garde(b); a = b;
    });
    ["pointerup", "pointercancel"].forEach(function (t) { pad.addEventListener(t, function () { if (trace) { trace = false; pose(); } }); });
    document.querySelector(".efface").addEventListener("click", function () {
      c.clearRect(0, 0, pad.width, pad.height); boite = null;
      copies.forEach(function (k) { k.getContext("2d").clearRect(0, 0, k.width, k.height); });
      feuille.classList.remove("signee");
    });
    taille(); addEventListener("resize", taille);
    // l'image du rapport se charge tard (seulement celle de la langue montrée) : on remesure quand elle arrive
    feuille.querySelectorAll("img").forEach(function (im) { im.addEventListener("load", taille); });
    new MutationObserver(function () { setTimeout(taille, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
  }

  // ---- le rapport à son nom : le nom tapé, les dates d'aujourd'hui, rien ne quitte le navigateur ----
  var champ = document.querySelector("#entreprise");
  if (champ) {
    var fe = document.querySelector(".feuille"), ovNom = fe.querySelector(".ov-nom"), ovDate = fe.querySelector(".ov-date"), ovSigne = fe.querySelector(".ov-signe");
    var rond = ovNom.querySelector(".rond"), nom = ovNom.querySelector(".nom"), imprime = document.querySelector(".imprime");
    var MOIS = { fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
                 frc: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
                 en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
                 enc: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
    var PETITS = ["de", "du", "des", "la", "le", "les", "l", "d", "et", "the", "and", "of", "&"];
    function quand(d, court) {
      var f = fr(), j = d.getDate(), m = d.getMonth(), a = d.getFullYear(), h = d.getHours(), mi = ("0" + d.getMinutes()).slice(-2);
      if (f) return j + " " + MOIS[court ? "frc" : "fr"][m] + " " + a + " à " + h + ":" + mi;
      return MOIS[court ? "enc" : "en"][m] + " " + j + ", " + a + " at " + ((h % 12) || 12) + ":" + mi + (h < 12 ? " AM" : " PM");
    }
    function initiales(t) {
      var mots = t.split(/[\s'’\-]+/).filter(function (w) { return w && PETITS.indexOf(w.toLowerCase()) < 0 && /[\p{L}\p{N}]/u.test(w); });
      return mots.slice(0, 2).map(function (w) { return w.match(/[\p{L}\p{N}]/u)[0].toUpperCase(); }).join("");
    }
    function ajuste() {
      nom.style.fontSize = "";
      nom.classList.toggle("deux", nom.textContent.length > 28);
      var place = ovNom.clientWidth - rond.offsetWidth - parseFloat(getComputedStyle(ovNom).columnGap || 0) - parseFloat(getComputedStyle(ovNom).paddingLeft) - 4;
      var k = Math.min(1, place / nom.scrollWidth, ovNom.clientHeight / nom.scrollHeight);
      if (k < 1) nom.style.fontSize = (parseFloat(getComputedStyle(nom).fontSize) * k) + "px";
    }
    var signeA = null;
    function remplis() {
      var t = champ.value.trim(), signe = fe.classList.contains("signee");
      champ.placeholder = fr() ? "Le nom de votre entreprise" : "Your business name";
      ovNom.hidden = !t;
      if (t) { nom.textContent = t; rond.textContent = initiales(t) || "?"; ajuste(); }
      ovDate.hidden = !(t || signe);
      if (!ovDate.hidden) ovDate.textContent = quand(new Date(), false);
      if (signe && !signeA) signeA = new Date();
      if (!signe) signeA = null;
      ovSigne.hidden = !signe;
      if (signe) ovSigne.textContent = quand(signeA, true);
      imprime.hidden = !t;
    }
    champ.addEventListener("input", remplis);
    champ.addEventListener("keydown", function (e) { if (e.key === "Enter") champ.blur(); });
    // au téléphone, le rapport est au-dessus du champ : on le montre dès que le nom est tapé
    champ.addEventListener("change", function () {
      if (champ.value.trim() && matchMedia("(max-width: 900px)").matches) fe.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
    new MutationObserver(remplis).observe(fe, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(function () { setTimeout(remplis, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
    addEventListener("resize", function () { if (!ovNom.hidden) ajuste(); });
    imprime.addEventListener("click", function () {
      document.documentElement.classList.add("impression");
      window.print();
    });
    addEventListener("afterprint", function () { document.documentElement.classList.remove("impression"); });
    remplis();
  }

  // ---- le calcul : une réclamation évitée, et le curseur qui s'arrête sur les vrais jugements ----
  // ---- une seule monnaie à la fois : les vrais prix de l'App Store au Canada et aux États-Unis ----
  var PRIX = { CA: { an: 149.99, mois: 19.99 }, US: { an: 119.99, mois: 14.99 } };
  var CANADA = /^America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Regina|Halifax|Moncton|Glace_Bay|Goose_Bay|St_Johns|Whitehorse|Dawson|Dawson_Creek|Yellowknife|Iqaluit|Rankin_Inlet|Cambridge_Bay|Swift_Current|Fort_Nelson|Creston|Atikokan|Blanc-Sablon|Nipigon|Thunder_Bay|Rainy_River|Resolute|Inuvik)$/;
  function devineDevise() {
    try { var d = localStorage.getItem("prior.devise"); if (d === "CA" || d === "US") return d; } catch (e) {}
    var zone = ""; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    var langs = (navigator.languages || [navigator.language || ""]).join(",");
    return CANADA.test(zone) || /-CA\b/i.test(langs) ? "CA" : (zone.indexOf("America/") === 0 ? "US" : "CA");
  }
  var devise = devineDevise();
  function montant(v, f, d) {
    var dec = v % 1 ? 2 : 0;
    if (f) return v.toLocaleString("fr-CA", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (d === "CA" ? "\u00a0$\u00a0CA" : "\u00a0$\u00a0US");
    return (d === "CA" ? "CA$" : "US$") + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function affichePrix() {
    var f = fr(), p = PRIX[devise], eco = Math.floor((1 - p.an / (p.mois * 12)) * 100), parMois = Math.round(p.an / 12 * 2) / 2;
    document.querySelectorAll("[data-prix]").forEach(function (x) {
      var k = x.getAttribute("data-prix"); if (k === "ici" || k === "autre") return;
      var en = x.closest("[lang]") && x.closest("[lang]").getAttribute("lang") === "en", ff = !en;
      if (k === "an" || k === "mois") x.textContent = montant(p[k], ff, devise);
      else if (k === "nom") x.textContent = ff ? (devise === "CA" ? "Prix en dollars canadiens." : "Prix en dollars américains.") : (devise === "CA" ? "Prices in Canadian dollars." : "Prices in US dollars.");
      else if (k === "eco") x.textContent = ff ? "Environ " + montant(parMois, true, devise).replace(",5\u00a0", ",50\u00a0") + " par mois · " + eco + "\u00a0% de moins que le mensuel" : "About " + montant(parMois, false, devise).replace(/\.5$/, ".50") + " a month · " + eco + "% less than monthly";
    });
    var ici = document.querySelector('[data-prix="ici"]'), autre = document.querySelector('[data-prix="autre"]');
    if (ici) ici.textContent = f ? (devise === "CA" ? "Prix au Canada." : "Prix aux États-Unis.") : (devise === "CA" ? "Prices for Canada." : "Prices for the United States.");
    if (autre) autre.textContent = f ? (devise === "CA" ? "Voir en $\u00a0US" : "Voir en $\u00a0CA") : (devise === "CA" ? "Show in US$" : "Show in CA$");
  }
  document.querySelectorAll('[data-prix="autre"]').forEach(function (b) {
    b.addEventListener("click", function () {
      devise = devise === "CA" ? "US" : "CA";
      try { localStorage.setItem("prior.devise", devise); } catch (e) {}
      affichePrix(); if (window.priorCalc) window.priorCalc();
    });
  });
  new MutationObserver(affichePrix).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
  affichePrix();

  var curseur = document.querySelector("#cout");
  if (curseur) {
    var TAUX = 0.65; // 1 $ CA compté au plus bas, pour ne rien gonfler
    var CAS = [
      { v: 1331.70, src: "2024 BCCRT 491", url: "https://decisions.civilresolutionbc.ca/crt/crtd/en/526203/1/document.do",
        fr: "Un client réclamait ce remboursement à une entreprise d’esthétique auto. Aucune photo\u00a0: toutes ses demandes sont rejetées.",
        en: "A customer wanted this refund from a detailing business. No photos: every claim was dismissed." },
      { v: 1800, src: "2018 BCCRT 365", url: "https://decisions.civilresolutionbc.ca/crt/crtd/en/316684/1/document.do",
        fr: "Un conducteur réclamait ce montant à un lave-auto. La vidéo du lave-auto l’a montré\u00a0: demande rejetée.",
        en: "A driver claimed this from a car wash. The car wash’s own video showed what happened: dismissed." },
      { v: 2032.35, src: { fr: "Tribunal de la C.-B. · Daily Hive, 16 sept. 2026", en: "B.C. tribunal · Daily Hive, Sept. 16, 2026" }, url: "https://dailyhive.com/vancouver/bc-car-wash-tribunal-damage",
        fr: "Le client avait des photos d’avant, pas le lave-auto\u00a0: il a dû payer ce montant.",
        en: "The customer had photos from before, the car wash didn’t: it had to pay this." },
      { v: 5000, src: "2022 BCCRT 243", url: "https://decisions.civilresolutionbc.ca/crt/crtd/en/521092/1/document.do",
        fr: "Réclamés à un lave-auto pour de la peinture écaillée. Sans photo d’avant ni date, la demande est rejetée.",
        en: "Claimed from a car wash for chipped paint. No photo from before, no date: the claim was dismissed." }
    ];
    var min = +curseur.min, max = +curseur.max, crans = document.querySelector(".crans"), rangee = document.querySelector(".vrais-montants");
    var bloc = document.querySelector(".cas-reel"), generaux = document.querySelectorAll(".resultat .general");
    function argent(v, f, ca) { return montant(v, f, ca ? "CA" : "US"); }
    var boutons = CAS.map(function (c, k) {
      var t = document.createElement("i"); t.style.left = ((c.v - min) / (max - min) * 100) + "%"; crans.appendChild(t);
      var b = document.createElement("button"); b.type = "button";
      b.addEventListener("click", function () { curseur.value = c.v; calc(); });
      rangee.appendChild(b); return b;
    });
    function calc() {
      var v = +curseur.value, f = fr(), cas = null, prix = PRIX[devise].an, enCA = devise === "CA";
      CAS.forEach(function (c) { if (Math.abs(v - c.v) <= (max - min) * 0.012) cas = c; });
      if (cas && v !== cas.v) { curseur.value = cas.v; v = cas.v; }
      if (!cas) v = Math.round(v / 10) * 10;
      document.querySelectorAll(".cout-val").forEach(function (x) { x.textContent = argent(v, f, enCA || !!cas); });
      boutons.forEach(function (b, k) { b.textContent = argent(CAS[k].v, f, true); b.classList.toggle("on", CAS[k] === cas); b.setAttribute("aria-pressed", String(CAS[k] === cas)); });
      [].forEach.call(crans.children, function (t, k) { t.classList.toggle("on", CAS[k] === cas); });
      var txt;
      if (cas) {
        var n = Math.floor((enCA ? cas.v : cas.v * TAUX) / prix);
        txt = f ? "au moins " + n + "\u00a0×" : "at least " + n + "×";
        bloc.hidden = false;
        bloc.querySelector(".cas-txt").textContent = f ? cas.fr : cas.en;
        var s = bloc.querySelector(".cas-src"); s.href = cas.url; s.textContent = typeof cas.src === "string" ? cas.src : cas.src[f ? "fr" : "en"];
        bloc.querySelector(".cas-note").textContent = enCA
          ? (f ? "Montant réel du jugement, en dollars canadiens." : "The real amount of the judgment, in Canadian dollars.")
          : (f ? "Jugement canadien, converti au plus bas (1\u00a0$\u00a0CA = 0,65\u00a0$\u00a0US) pour ne rien gonfler." : "Canadian judgment, converted low (CA$1 = US$0.65) so nothing is inflated.");
      } else {
        var fois = v / prix;
        txt = fois < 1 ? (fois * 100).toFixed(0) + (f ? "\u00a0%" : "%") : (f ? fois.toFixed(1).replace(".", ",") + "\u00a0×" : fois.toFixed(1) + "×");
        bloc.hidden = true;
      }
      generaux.forEach(function (p) { p.classList.toggle("cache-cas", !!cas); });
      document.querySelectorAll(".fois").forEach(function (x) { x.textContent = txt; x.classList.toggle("cas", !!cas); });
    }
    window.priorCalc = calc;
    curseur.addEventListener("input", calc);
    new MutationObserver(calc).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
    calc();
  }
})();

// Les vrais cas tournent tout seuls (pause au survol, au toucher, au clavier), et la pub joue quand on la voit.
(function () {
  var piste = document.querySelector(".piste"); if (!piste) return;
  var points = [].slice.call(document.querySelectorAll(".points button")), n = points.length, i = 0, pause = false;
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function pas() { var c = piste.querySelector(".un"); return c ? c.getBoundingClientRect().width + 16 : 1; }
  function va(k, doux) { i = (k + n) % n; piste.scrollTo({ left: i * pas(), behavior: doux && !calme ? "smooth" : "auto" }); }
  function marque() { var k = Math.round(piste.scrollLeft / pas()); i = k; points.forEach(function (p, x) { p.classList.toggle("on", x === k); }); }
  piste.addEventListener("scroll", function () { window.requestAnimationFrame(marque); }, { passive: true });
  points.forEach(function (p, x) { p.addEventListener("click", function () { pause = true; va(x, true); }); });
  ["pointerenter", "focusin", "touchstart"].forEach(function (e) { piste.addEventListener(e, function () { pause = true; }, { passive: true }); });
  piste.addEventListener("pointerleave", function () { pause = false; });
  piste.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") va(i + 1, true); if (e.key === "ArrowLeft") va(i - 1, true); });
  var visible = false;
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(piste);
  if (!calme) setInterval(function () { if (visible && !pause && !document.hidden) va(i + 1, true); }, 6500);

  var pub = document.querySelector(".pub"); if (!pub) return;
  var son = pub.querySelector(".son");
  function film() { return [].slice.call(pub.querySelectorAll("video")).filter(function (v) { return v.offsetParent !== null; })[0]; }
  // l'image d'attente de la vidéo : seulement celle de la langue montrée (le visiteur ne télécharge pas les deux)
  function afficheVideo() { var v = film(); if (v && !v.poster) v.poster = v.dataset.poster; }
  afficheVideo();
  new MutationObserver(function () { setTimeout(afficheVideo, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-l"] });
  new IntersectionObserver(function (es) {
    var v = film(); if (!v) return;
    pub.querySelectorAll("video").forEach(function (x) { if (x !== v) x.pause(); });
    if (es[0].isIntersecting && !calme) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
  }, { threshold: 0.5 }).observe(pub);
  son.addEventListener("click", function () {
    var v = film(); if (!v) return; v.muted = !v.muted; son.setAttribute("aria-pressed", String(!v.muted));
    if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  });
  document.querySelectorAll(".langue button").forEach(function (b) { b.addEventListener("click", function () {
    pub.querySelectorAll("video").forEach(function (x) { x.pause(); x.muted = true; }); son.setAttribute("aria-pressed", "false");
    setTimeout(function () { var v = film(); if (v && !calme) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }, 60);
  }); });
})();

