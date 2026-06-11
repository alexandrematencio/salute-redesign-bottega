/* ============================================================================
   SALUTE! — « BOTTEGA » · page Catalogue : révélation des planches + filtres.
   Exposé via window.SaluteEpicerie(gsap, ST, REDUCED), appelé par main.js::boot.
   ========================================================================== */
window.SaluteEpicerie = function (gsap, ST, REDUCED) {
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var plates = $$("[data-grid] .plate");
  var btns = $$("[data-filters] button");

  if (REDUCED) {
    gsap.set(plates, { opacity: 1, y: 0 });
  } else {
    gsap.set(plates, { opacity: 0, y: 36 });
    ST.batch(plates, {
      start: "top 92%",
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "power3.out", overwrite: true });
      }
    });
  }

  function applyFilter(key) {
    plates.forEach(function (p) {
      var match = key === "tous" || p.getAttribute("data-cat") === key;
      p.classList.toggle("is-hidden", !match);
    });
    var vis = plates.filter(function (p) { return !p.classList.contains("is-hidden"); });
    if (!REDUCED) {
      gsap.fromTo(vis, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.035, ease: "power3.out", overwrite: true });
    } else {
      gsap.set(vis, { opacity: 1, y: 0 });
    }
    if (ST) ST.refresh();
  }

  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      btns.forEach(function (x) { x.classList.remove("is-active"); });
      b.classList.add("is-active");
      applyFilter(b.getAttribute("data-filter"));
    });
  });
};
