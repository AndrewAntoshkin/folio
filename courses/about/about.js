(function () {
  var root = document.documentElement;
  var motion = root.classList.contains("js-ab");

  /* Hero intro: title, struck-out word, handwritten word. Starts once fonts are in. */
  if (motion) {
    var started = false;
    var start = function () { if (!started) { started = true; requestAnimationFrame(function () { root.classList.add("ready"); }); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
    setTimeout(start, 900);
  }

  /* Reveal blocks and draw marker strokes as they scroll in. */
  if (motion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    document.querySelectorAll("[data-r],[data-draw]").forEach(function (el) { io.observe(el); });
  }

  /* Top bar: solid after the hero, progress, current chapter, menu. */
  var tb = document.getElementById("tb"), now = document.getElementById("tb-now");
  var hero = document.querySelector(".hero"), stage = document.getElementById("stage");
  var chapters = [].slice.call(document.querySelectorAll("[data-ch]"));
  var menuLinks = [].slice.call(document.querySelectorAll(".mn a[href^='#']"));
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    tb.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    tb.classList.toggle("solid", y > hero.offsetHeight - 60);
    if (motion && y < hero.offsetHeight) {
      stage.style.setProperty("--py", (y * 0.35).toFixed(1) + "px");
      stage.style.setProperty("--ps", (1 + y / hero.offsetHeight * 0.06).toFixed(4));
    }
    var cur = null;
    for (var i = 0; i < chapters.length; i++) if (chapters[i].getBoundingClientRect().top < vh * 0.4) cur = chapters[i];
    tb.classList.toggle("has-now", !!cur);
    if (cur) now.textContent = cur.getAttribute("data-ch");
    menuLinks.forEach(function (a) { a.classList.toggle("on", !!cur && a.getAttribute("href") === "#" + cur.id); });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  var btn = document.getElementById("tb-menu"), mn = document.getElementById("mn");
  function setMenu(open) { mn.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
  btn.addEventListener("click", function (e) { e.stopPropagation(); setMenu(!mn.classList.contains("open")); });
  mn.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", function (e) { if (!mn.contains(e.target)) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mn.classList.contains("open")) { setMenu(false); btn.focus(); } });
})();

/* Page wipe to the dark landings. */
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
