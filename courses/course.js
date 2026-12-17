/* Waitlist forms.
   Submissions are stored in the folio_courses database (table course_signups)
   through the Neon function at `endpoint`. If that request fails, the form
   tries FormSubmit, which emails andrew.antoshkin@gmail.com after he confirms
   the address once. If both fail, the page offers a mailto. */
(function () {
  var form = document.querySelector("[data-waitlist]");
  if (!form) return;
  form.setAttribute("novalidate", "");

  var status = form.querySelector("[data-status]");
  var ok = form.querySelector("[data-ok]");
  var fields = form.querySelector("[data-fields]");
  var button = form.querySelector("[data-submit]");
  var tier = form.querySelector("[name='Тариф']");
  var subject = form.querySelector("[name='_subject']");
  var next = form.querySelector("[name='_next']");
  var honey = form.querySelector("[name='_honey']");
  var course = form.getAttribute("data-course-name") || "Курс";
  var courseId = form.getAttribute("data-course") || course;
  var endpoint = "https://br-long-mud-aq0xbz60-coursesignups.compute.c-8.us-east-1.aws.neon.tech/";
  var mailbox = "https://formsubmit.co/ajax/andrew.antoshkin@gmail.com";
  var started = Date.now();
  var sent = false;

  if (next) next.value = location.origin + location.pathname + "?sent=1";

  function syncSubject() {
    if (!subject || !tier) return;
    subject.value = "Лист ожидания: " + course + " — " + tier.value;
  }

  function clearInvalid() {
    form.querySelectorAll(".is-invalid").forEach(function (el) { el.classList.remove("is-invalid"); });
  }

  function setStatus(kind, html) {
    if (!status) return;
    status.className = "form-status" + (kind ? " is-" + kind : "");
    status.innerHTML = html || "";
  }

  function showOk() {
    sent = true;
    if (fields) fields.hidden = true;
    if (ok) ok.hidden = false;
    setStatus("", "");
    if (ok) ok.focus();
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validate() {
    clearInvalid();
    var name = form.querySelector("[name='name']");
    var email = form.querySelector("[name='email']");
    var nameVal = name.value.trim().replace(/\s+/g, " ");
    var emailVal = email.value.trim();
    name.value = nameVal;
    email.value = emailVal;

    if (nameVal.length < 2) {
      name.closest(".field").classList.add("is-invalid");
      setStatus("err", "Впиши имя.");
      name.focus();
      return false;
    }
    if (!validEmail(emailVal)) {
      email.closest(".field").classList.add("is-invalid");
      setStatus("err", "Похоже, в почте ошибка.");
      email.focus();
      return false;
    }
    if (tier && !tier.value) {
      tier.closest(".field").classList.add("is-invalid");
      setStatus("err", "Выбери тариф.");
      tier.focus();
      return false;
    }
    return true;
  }

  document.querySelectorAll("[data-tier]").forEach(function (el) {
    el.addEventListener("click", function () {
      if (!tier) return;
      tier.value = el.getAttribute("data-tier");
      syncSubject();
      var signup = document.getElementById("signup");
      if (signup) signup.scrollIntoView({ behavior: "smooth", block: "start" });
      var name = form.querySelector("[name='name']");
      if (name) name.focus({ preventScroll: true });
    });
  });

  if (tier) tier.addEventListener("change", syncSubject);
  syncSubject();

  var params = new URLSearchParams(location.search);
  if (params.get("sent") === "1") {
    showOk();
    history.replaceState(null, "", location.pathname);
    var signup = document.getElementById("signup");
    if (signup) signup.scrollIntoView({ block: "start" });
  }

  var reset = form.querySelector("[data-reset]");
  if (reset) {
    reset.addEventListener("click", function () {
      sent = false;
      if (honey) honey.value = "";
      if (fields) fields.hidden = false;
      if (ok) ok.hidden = true;
      if (button) { button.disabled = false; button.textContent = button.getAttribute("data-label") || "Записаться"; }
      setStatus("", "");
      var name = form.querySelector("[name='name']");
      if (name) name.focus();
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sent) return;
    if (honey && honey.value) {
      showOk();
      return;
    }
    if (Date.now() - started < 800) {
      setStatus("err", "Подожди секунду и отправь ещё раз.");
      return;
    }
    if (!validate()) return;
    syncSubject();

    button.disabled = true;
    var label = button.textContent;
    button.textContent = "Отправляю…";
    setStatus("", "");

    var payload = {
      name: form.querySelector("[name='name']").value,
      email: form.querySelector("[name='email']").value,
      course: courseId,
      tier: tier.value,
      _subject: subject.value,
      _template: "table",
      _captcha: "false",
      _honey: ""
    };
    payload["Курс"] = form.querySelector("[name='Курс']").value;
    payload["Тариф"] = tier.value;

    var mailto = "mailto:andrew.antoshkin@gmail.com?subject=" + encodeURIComponent(subject.value)
      + "&body=" + encodeURIComponent(payload.name + "\n" + payload.email + "\n" + payload["Курс"] + "\n" + payload["Тариф"]);

    function fail() {
      button.disabled = false;
      button.textContent = label;
      setStatus("err", "Не получилось отправить. Напиши на <a href=\"" + mailto + "\">andrew.antoshkin@gmail.com</a> — заявка дойдёт почтой.");
    }

    function post(url) {
      var ctrl = new AbortController();
      var kill = setTimeout(function () { ctrl.abort(); }, 8000);
      return fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      }).then(function (res) {
        clearTimeout(kill);
        var type = res.headers.get("content-type") || "";
        if (!res.ok || type.indexOf("application/json") === -1) return null;
        return res.json().then(function (data) {
          return (data && (data.ok === true || data.success === true || data.success === "true")) ? data : null;
        });
      }).catch(function () { clearTimeout(kill); return null; });
    }

    post(endpoint).then(function (saved) {
      if (saved) { showOk(); return; }
      return post(mailbox).then(function (savedMail) {
        if (savedMail) showOk();
        else fail();
      });
    });
  });
})();

/* Early-bird seats. The first 50 sign-ups per course get the early price.
   The count comes from GET <endpoint>?course=<id>, which returns only numbers:
   { ok: true, course, count, limit }. If the request fails, the block shows
   the limit without a live number. */
(function () {
  var box = document.querySelector("[data-seats]");
  if (!box) return;
  var course = box.getAttribute("data-course");
  var limit = parseInt(box.getAttribute("data-limit") || "50", 10);
  var endpoint = "https://br-long-mud-aq0xbz60-coursesignups.compute.c-8.us-east-1.aws.neon.tech/";
  var ctrl = new AbortController();
  var kill = setTimeout(function () { ctrl.abort(); }, 6000);

  function plural(n) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return "место";
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "места";
    return "мест";
  }

  function render(left) {
    box.setAttribute("data-state", "live");
    document.querySelectorAll("[data-seats-left]").forEach(function (el) { el.textContent = String(left); });
    document.querySelectorAll("[data-seats-word]").forEach(function (el) { el.textContent = plural(left) + " из " + limit; });
    var bar = box.querySelector("[data-seats-bar]");
    if (bar) bar.style.width = Math.max(0, Math.min(100, left / limit * 100)) + "%";
    var note = box.querySelector("[data-seats-note]");
    if (note) note.textContent = left > 0
      ? "Счётчик считает реальные заявки на этот курс."
      : "Места по ранней цене закончились. Запись в лист ожидания открыта.";
  }

  fetch(endpoint + "?course=" + encodeURIComponent(course), { signal: ctrl.signal, headers: { Accept: "application/json" } })
    .then(function (res) { clearTimeout(kill); return res.ok ? res.json() : null; })
    .then(function (data) {
      if (!data || data.ok !== true || typeof data.count !== "number") return;
      var lim = typeof data.limit === "number" ? data.limit : limit;
      limit = lim;
      render(Math.max(0, lim - data.count));
    })
    .catch(function () { clearTimeout(kill); });
})();

/* Mobile sticky CTA: shows after the hero, hides while the form is on screen. */
(function () {
  var bar = document.querySelector("[data-mcta]");
  var hero = document.querySelector(".hero");
  var form = document.querySelector("#signup");
  if (!bar || !hero || !("IntersectionObserver" in window)) return;
  var heroOut = false, formIn = false;
  function upd() { bar.classList.toggle("on", heroOut && !formIn); }
  new IntersectionObserver(function (e) { heroOut = !e[0].isIntersecting; upd(); }).observe(hero);
  if (form) new IntersectionObserver(function (e) { formIn = e[0].isIntersecting; upd(); }).observe(form);
})();

/* Header nav: highlight the section that is on screen. */
(function () {
  var nav = document.querySelector("[data-spy]");
  if (!nav) return;
  var items = [];
  nav.querySelectorAll("a[href^='#'],a[data-target]").forEach(function (a) {
    var id = a.getAttribute("data-target") || a.getAttribute("href").slice(1);
    var el = document.getElementById(id);
    if (el) items.push({ a: a, el: el });
  });
  items.sort(function (x, y) { return x.el.getBoundingClientRect().top - y.el.getBoundingClientRect().top; });
  var tick = false;
  function upd() {
    tick = false;
    var cur = null;
    items.forEach(function (it) { if (it.el.getBoundingClientRect().top <= 140) cur = it; });
    var last = items[items.length - 1];
    if (cur === last && last.el.getBoundingClientRect().bottom < 140) cur = null;
    items.forEach(function (it) { it.a.classList.toggle("on", it === cur); });
  }
  window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();

/* «В основе курса»: subtle reveal of story chapters on scroll. */
(function () {
  var els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-reveal");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();

/* Gooey nav: two blobs follow the hovered link (or the section on screen); the second one lags,
   so the liquid stretches between them. Text stays above the filtered layer. */
(function () {
  var nav = document.querySelector(".nav");
  var goo = nav && nav.querySelector(".goo");
  if (!goo) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var blobs = goo.children, pad = 10, links = nav.querySelectorAll("a");
  var hovered = null, ready = false;
  nav.classList.add("has-goo");

  function put(link) {
    var n = nav.getBoundingClientRect(), r = link.getBoundingClientRect();
    for (var i = 0; i < blobs.length; i++) {
      var s = blobs[i].style;
      s.width = r.width + "px";
      s.height = r.height + "px";
      s.transform = "translate(" + (r.left - n.left + pad) + "px," + (r.top - n.top + pad) + "px)";
      s.opacity = "1";
    }
  }
  function hide() { for (var i = 0; i < blobs.length; i++) blobs[i].style.opacity = "0"; }
  function rest() {
    var on = nav.querySelector("a.on");
    if (on) put(on); else hide();
  }
  function settle() { if (hovered) put(hovered); else rest(); }

  links.forEach(function (a) {
    a.addEventListener("pointerenter", function () { hovered = a; put(a); });
    a.addEventListener("focus", function () { hovered = a; put(a); });
    a.addEventListener("blur", function () { hovered = null; rest(); });
  });
  nav.addEventListener("pointerleave", function () { hovered = null; rest(); });
  new MutationObserver(function () { if (!hovered) rest(); })
    .observe(nav, { attributes: true, attributeFilter: ["class"], subtree: true });
  window.addEventListener("resize", settle);

  nav.classList.add("no-t");
  rest();
  requestAnimationFrame(function () { requestAnimationFrame(function () { nav.classList.remove("no-t"); ready = true; }); });
})();

/* Cursor spotlight: a soft glow follows the pointer over cards. */
(function () {
  if (!window.matchMedia || !window.matchMedia("(hover: hover)").matches) return;
  var cards = document.querySelectorAll(".fcard,.plan,.eb,.feats li,.acard,.form,.row");
  cards.forEach(function (el) {
    el.classList.add("spot");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  });
})();

/* Page wipe between the dark landings and the light «About» page. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLOR = "#f4ecda", MATCH = /^\/courses\/about\/?$/;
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

/* Pause the teaser blobs while the card is off screen. */
(function () {
  var el = document.querySelector(".teaser");
  if (!el || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (e) { el.classList.toggle("off", !e[0].isIntersecting); }).observe(el);
})();
