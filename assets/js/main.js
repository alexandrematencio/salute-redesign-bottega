/* ============================================================================
   SALUTE! — Concept « BOTTEGA » · orchestration GSAP + Lenis (sobre)
   Motion éditoriale retenue : filets qui se dessinent, lignes qui montent,
   planches qui se révèlent par le bas. Pas de curseur custom, pas de preloader.
   Partagé index.html / epicerie.html — chaque effet protégé par son hook DOM.
   ========================================================================== */
(function () {
  "use strict";

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  if (!window.gsap) { document.documentElement.classList.remove("is-entering"); return; }
  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  var ST = window.ScrollTrigger;

  var lenis = null;

  /* ----------------------------------------------------- Smooth scroll ---- */
  function initLenis() {
    if (REDUCED || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  /* ------------------------------------------------------ Hours / status -- */
  var HOURS = [
    { day: "Lundi", closed: true },
    { day: "Mardi", spans: [["10:00", "14:00"], ["15:30", "19:30"]] },
    { day: "Mercredi", spans: [["10:00", "14:00"], ["15:30", "19:30"]] },
    { day: "Jeudi", spans: [["10:00", "14:00"], ["15:30", "19:30"]] },
    { day: "Vendredi", spans: [["10:00", "14:00"], ["15:30", "19:30"]] },
    { day: "Samedi", spans: [["10:00", "19:30"]] },
    { day: "Dimanche", closed: true }
  ];
  function toMin(s) { var p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmt(s) { return s.replace(":", "h").replace("h00", "h"); }

  function initStatus() {
    var now = new Date();
    var di = (now.getDay() + 6) % 7;
    var mins = now.getHours() * 60 + now.getMinutes();
    var today = HOURS[di], open = false, closesAt = null, opensAt = null;
    if (!today.closed) {
      var cur = today.spans.find(function (s) { return mins >= toMin(s[0]) && mins < toMin(s[1]); });
      if (cur) { open = true; closesAt = cur[1]; }
      else { var up = today.spans.find(function (s) { return mins < toMin(s[0]); }); if (up) opensAt = up[0]; }
    }

    var chip = $("[data-status]");
    if (chip) { var ct = $("[data-status-text]", chip); if (ct) ct.textContent = open ? "Aperto" : "Chiuso"; chip.classList.toggle("is-closed", !open); }

    var todayEl = $("[data-status-today]");
    if (todayEl) todayEl.textContent = open ? "Ouvert aujourd’hui" : "Fermé aujourd’hui";

    var live = $("[data-live]"), lt = $("[data-live-text]");
    if (live && lt) {
      var txt = "";
      if (open) txt = "Ouvert · ferme à " + fmt(closesAt);
      else if (opensAt) txt = "Fermé · ouvre à " + fmt(opensAt);
      else { for (var k = 1; k <= 7; k++) { var nd = HOURS[(di + k) % 7]; if (!nd.closed) { txt = "Fermé · ouvre " + nd.day.toLowerCase() + " à " + fmt(nd.spans[0][0]); break; } } }
      lt.textContent = txt || "Fermé"; live.classList.toggle("is-closed", !open);
    }

    var wrap = $("[data-hours]");
    if (wrap) {
      var html = "";
      HOURS.forEach(function (d, i) {
        var val = d.closed ? "Fermé" : d.spans.map(function (x) { return fmt(x[0]) + "–" + fmt(x[1]); }).join(" · ");
        html += '<div class="row' + (i === di ? " is-today" : "") + '"><span>' + d.day + "</span><span>" + val + "</span></div>";
      });
      wrap.innerHTML = html;
    }
  }

  /* ----------------------------------------------------------- Reveals ---- */
  function initReveals() {
    var lines = $$("[data-line] > *");
    var fades = $$("[data-fade]");
    var rules = $$("[data-rule]");
    var figs = $$("[data-fig]");

    if (REDUCED) {
      gsap.set(lines, { yPercent: 0 });
      gsap.set(fades, { opacity: 1, y: 0 });
      gsap.set(rules, { scaleX: 1 });
      gsap.set(figs, { clipPath: "inset(0 0 0% 0)" });
      var w = $("[data-words]"); if (w && window.SplitText) { /* leave as is */ }
      return;
    }

    gsap.set(lines, { yPercent: 115 });
    gsap.set(fades, { opacity: 0, y: 22 });
    gsap.set(rules, { scaleX: 0, transformOrigin: "left center" });
    gsap.set(figs, { clipPath: "inset(0 0 100% 0)" });

    ST.batch(lines, { start: "top 92%", onEnter: function (els) {
      gsap.to(els, { yPercent: 0, duration: 1, stagger: 0.1, ease: "power4.out", overwrite: true });
    } });
    ST.batch(fades, { start: "top 90%", onEnter: function (els) {
      gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", overwrite: true });
    } });
    rules.forEach(function (r) {
      gsap.to(r, { scaleX: 1, duration: 1, ease: "power3.inOut", scrollTrigger: { trigger: r, start: "top 94%" } });
    });
    figs.forEach(function (f) {
      gsap.to(f, { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: f, start: "top 88%" } });
    });

    // Mots du manifeste — lecture au défilement
    var words = $("[data-words]");
    if (words && window.SplitText) {
      var split = new window.SplitText(words, { type: "words" });
      gsap.set(split.words, { opacity: 0.16 });
      gsap.to(split.words, { opacity: 1, stagger: 0.06, ease: "none",
        scrollTrigger: { trigger: words, start: "top 80%", end: "bottom 62%", scrub: 1 } });
    }

    // Citation
    var q = $("[data-quote]");
    if (q && window.SplitText) {
      var qs = new window.SplitText(q, { type: "lines" });
      gsap.set(qs.lines, { opacity: 0, y: 24 });
      gsap.to(qs.lines, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: q, start: "top 80%" } });
    }
  }

  /* ----------------------------------------------------------- Parallax --- */
  function initParallax() {
    if (REDUCED) return;
    $$("[data-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none",
        scrollTrigger: { trigger: img.closest("[data-fig]") || img, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ------------------------------------------------------------ Ribbon ---- */
  function initRibbon() {
    var track = $("[data-ribbon]");
    if (!track || REDUCED) return;
    gsap.to(track, { xPercent: -50, duration: 48, ease: "none", repeat: -1 });
  }

  /* ----------------------------------------------- Index → preview (Banco) */
  function initPreview() {
    var index = $("[data-index]");
    if (!index) return;
    var rows = $$(".index__row a", index);
    var preview = $("[data-preview]");
    var imgs = preview ? $$(".frame img", preview) : [];
    var capWrap = preview ? $("[data-preview-cap]", preview) : null;
    rows.forEach(function (a, i) {
      var activate = function () {
        if (imgs.length) imgs.forEach(function (im, j) { im.classList.toggle("is-active", j === i); });
        if (capWrap) { var c = a.getAttribute("data-cap") || ""; if (capWrap.firstElementChild) capWrap.firstElementChild.textContent = c; }
      };
      a.addEventListener("mouseenter", activate);
      a.addEventListener("focus", activate);
    });
  }

  /* ------------------------------------------------- Ancres (scroll doux) -- */
  function initAnchors() {
    $$('a[href^="#"]').forEach(function (a) {
      if (a.closest("[data-menu]")) return;
      var href = a.getAttribute("href");
      if (!href || href === "#main" || href === "#") return;
      a.addEventListener("click", function (e) {
        var t = document.querySelector(href);
        if (!t) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(t, { offset: -64 });
        else t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
      });
    });
  }

  /* ------------------------------------------------- Transition de page --- */
  // Transitions pilotées par CSS (indépendantes du ticker GSAP) → l'overlay ne
  // peut jamais rester bloqué, même si une lib CDN ou les polices traînent.
  function leaveTransition(href) {
    var pt = $("[data-pt]");
    if (!pt) { window.location.href = href; return; }
    sessionStorage.setItem("saluteTransition", "1");
    if (lenis) lenis.stop();
    pt.classList.remove("is-exit", "no-anim");
    pt.classList.add("is-cover");          // monte du bas pour couvrir
    setTimeout(function () { window.location.href = href; }, 720);
  }
  function revealFromTransition() {
    var html = document.documentElement;
    var pt = $("[data-pt]");
    sessionStorage.removeItem("saluteTransition");
    if (!pt) { html.classList.remove("is-entering"); return; }
    pt.classList.add("is-cover");          // couvre, désormais AVEC transition
    html.classList.remove("is-entering");  // retire l'override transition:none
    pt.getBoundingClientRect();            // commit l'état couvert
    setTimeout(function () {
      pt.classList.remove("is-cover");
      pt.classList.add("is-exit");         // sort par le haut
    }, 40);
    var done = function (e) {
      if (e.propertyName !== "transform") return;
      pt.removeEventListener("transitionend", done);
      pt.classList.add("no-anim");
      pt.classList.remove("is-exit");      // réarme en bas, sans animation
      pt.getBoundingClientRect();
      pt.classList.remove("no-anim");
    };
    pt.addEventListener("transitionend", done);
  }
  function bindTransitionLinks() {
    $$("[data-transition-link]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (!href || a.target === "_blank") return;
        e.preventDefault();
        leaveTransition(href);
      });
    });
  }

  /* ------------------------------------------------------- Menu mobile ---- */
  function initMobileMenu() {
    var burger = $("[data-burger]"), menu = $("[data-menu]");
    if (!burger || !menu) return;
    var items = $$(".menu__list li > a", menu);
    var extras = [$(".menu .eyebrow", menu)].concat($$(".menu__foot a", menu)).filter(Boolean);
    var isOpen = false;

    function hide() { if (REDUCED) return; gsap.set(items, { yPercent: 120 }); gsap.set(extras, { opacity: 0, y: 12 }); }
    hide();

    function open() {
      if (isOpen) return; isOpen = true;
      burger.classList.add("is-open"); burger.setAttribute("aria-expanded", "true");
      menu.setAttribute("aria-hidden", "false"); menu.classList.add("is-visible");
      if (lenis) lenis.stop(); else document.body.style.overflow = "hidden";
      if (REDUCED) { menu.classList.add("is-open"); gsap.set(items, { yPercent: 0 }); gsap.set(extras, { opacity: 1, y: 0 }); }
      else {
        hide();
        requestAnimationFrame(function () { menu.classList.add("is-open"); });
        gsap.to(extras.slice(0, 1), { opacity: 1, y: 0, duration: 0.5, delay: 0.12, ease: "power3.out" });
        gsap.to(items, { yPercent: 0, duration: 0.7, stagger: 0.07, delay: 0.18, ease: "power4.out" });
        gsap.to(extras.slice(1), { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.4, ease: "power3.out" });
      }
      if (items[0]) items[0].focus({ preventScroll: true });
    }
    function close(instant) {
      if (!isOpen) return; isOpen = false;
      burger.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-hidden", "true"); menu.classList.remove("is-open");
      if (lenis) lenis.start(); else document.body.style.overflow = "";
      if (REDUCED || instant) menu.classList.remove("is-visible");
      else {
        gsap.to(items, { yPercent: 120, duration: 0.4, stagger: 0.03, ease: "power3.in" });
        gsap.to(extras, { opacity: 0, duration: 0.3 });
        gsap.delayedCall(0.7, function () { if (!isOpen) menu.classList.remove("is-visible"); });
      }
      burger.focus({ preventScroll: true });
    }

    burger.addEventListener("click", function () { isOpen ? close() : open(); });
    menu.addEventListener("click", function (e) { if (e.target === menu || (e.target.classList && e.target.classList.contains("menu__bg"))) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) close(); });
    menu.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !isOpen) return;
      var f = items.concat($$(".menu__foot a", menu)).filter(Boolean);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    items.forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (link.hasAttribute("data-transition-link")) { close(true); return; }
        var href = link.getAttribute("href") || "";
        if (href.charAt(0) === "#") {
          e.preventDefault();
          var t = document.querySelector(href);
          close();
          gsap.delayedCall(REDUCED ? 0 : 0.5, function () {
            if (lenis && t) lenis.scrollTo(t, { offset: -64 });
            else if (t) t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
          });
        } else close(true);
      });
    });

    var mq = window.matchMedia("(min-width: 821px)");
    var onMq = function (e) { if (e.matches && isOpen) close(true); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ----------------------------------------------------------- Boot -------- */
  function boot() {
    initLenis();
    initStatus();
    initReveals();
    initParallax();
    initRibbon();
    initPreview();
    initAnchors();
    bindTransitionLinks();
    initMobileMenu();
    if (window.SaluteEpicerie) window.SaluteEpicerie(gsap, ST, REDUCED);
    ST.refresh();
  }

  var entering = document.documentElement.classList.contains("is-entering");

  // On démarre dès que le DOM est prêt — JAMAIS sur window.load (sinon l'overlay
  // de transition attendrait le chargement des images + la CDN de polices et
  // pourrait rester affiché). Les scripts étant en fin de <body>, le DOM est prêt.
  function start() {
    if (REDUCED) {
      document.documentElement.classList.remove("is-entering");
      sessionStorage.removeItem("saluteTransition");
      boot();
      return;
    }
    boot();
    if (entering) revealFromTransition();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  // Recalcule les positions une fois images/polices arrivées (sans bloquer le rendu)
  window.addEventListener("load", function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
})();
