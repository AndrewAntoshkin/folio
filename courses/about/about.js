/* Pause looping animations while their block is off screen. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle("off", !e.isIntersecting); });
  });
  document.querySelectorAll(".ab-hero,.ab-pick").forEach(function (el) { io.observe(el); });
})();

/* Reveal blocks of the essay on scroll. Without JS or with reduced motion everything stays visible. */
(function () {
  var els = document.querySelectorAll("[data-r]");
  if (!els.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-ab");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
  els.forEach(function (el) { io.observe(el); });
})();

/* Page wipe between the dark landings and the light «About» page. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLOR = "#0b0b0c", MATCH = /^\/courses\/(ai-product|design-engineering)\/?$/;
  function clear() { var w = document.querySelector(".wipe"); if (w) w.remove(); }
  window.addEventListener("pageshow", function (e) { if (e.persisted) clear(); });
  if (reduce) return;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    var url;
    try { url = new URL(a.href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin || !MATCH.test(url.pathname) || url.pathname === location.pathname) return;
    e.preventDefault();
    var r = a.getBoundingClientRect();
    var x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    var w = document.createElement("div");
    w.className = "wipe";
    w.style.setProperty("--wc", COLOR);
    w.style.setProperty("--wx", x + "px");
    w.style.setProperty("--wy", y + "px");
    document.body.appendChild(w);
    w.getBoundingClientRect();
    w.classList.add("go");
    var done = false;
    function go() { if (done) return; done = true; location.href = a.href; }
    w.addEventListener("transitionend", go);
    setTimeout(go, 800);
  });
})();
