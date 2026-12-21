(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;


  /* Local time in the footer */
  const clock = document.querySelector("[data-clock]");
  if (clock) {
    const en = root.lang === "en";
    const fmt = new Intl.DateTimeFormat(en ? "en-US" : "ru-RU", { hour: "numeric", minute: "2-digit", hour12: en, timeZone: "Europe/Moscow" });
    const tick = () => {
      const t = fmt.format(new Date()).replace(" AM", " am").replace(" PM", " pm");
      clock.textContent = en ? `${t} in Moscow` : `${t}, Москва`;
    };
    tick();
    setInterval(tick, 20000);
  }

  /* Magnetic course button (from UI Lab "Magnetic Button"): inside a pull radius the pill leans
     toward the cursor and its label leans a bit further; both spring home on leave. */
  const mag = document.querySelector(".cb .cta");
  if (mag && !reduced && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const R = 130, PULL = 0.32;
    const sp = (k, c) => ({ x: 0, v: 0, t: 0, k, c });
    const bx = sp(170, 13), by = sp(170, 13), lx = sp(220, 15), ly = sp(220, 15), sc = { x: 1, v: 0, t: 1, k: 400, c: 18 };
    const all = [bx, by, lx, ly, sc];
    let px = null, py = null, down = false, raf = 0, prev = 0;
    const step = (s, dt) => { s.v += (-s.k * (s.x - s.t) - s.c * s.v) * dt; s.x += s.v * dt; };
    const frame = (now) => {
      const dt = Math.min(0.033, (now - prev) / 1000 || 0.016); prev = now;
      /* Rest position is measured without our own transform, so the pull never feeds back on itself. */
      const r = mag.getBoundingClientRect();
      const cx = r.left + r.width / 2 - bx.x, cy = r.top + r.height / 2 - by.x;
      let pull = 0, dx = 0, dy = 0;
      if (px !== null) {
        dx = px - cx; dy = py - cy;
        const d = Math.hypot(dx, dy);
        pull = d < R ? 1 - (d / R) * 0.35 : 0;
      }
      bx.t = dx * PULL * pull; by.t = dy * PULL * 1.19 * pull;
      lx.t = dx * 0.14 * pull; ly.t = dy * 0.18 * pull;
      sc.t = down ? 0.94 : 1 + 0.06 * pull;
      all.forEach((s) => step(s, dt));
      mag.style.transform = `translate(${bx.x.toFixed(2)}px,${by.x.toFixed(2)}px) scale(${sc.x.toFixed(4)})`;
      mag.style.setProperty("--lx", lx.x.toFixed(2) + "px");
      mag.style.setProperty("--ly", ly.x.toFixed(2) + "px");
      const moving = all.some((s) => Math.abs(s.x - s.t) > 0.01 || Math.abs(s.v) > 0.01);
      if (moving || pull) raf = requestAnimationFrame(frame);
      else { raf = 0; mag.style.transform = ""; mag.style.removeProperty("--lx"); mag.style.removeProperty("--ly"); }
    };
    const wake = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
    addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; wake(); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { px = null; wake(); });
    mag.addEventListener("pointerdown", () => { down = true; wake(); }, { passive: true });
    addEventListener("pointerup", () => { if (!down) return; down = false; sc.v = 3; wake(); }, { passive: true });
  }

  /* Building Activity: 30-day rolling daily cadence with dock-wave hover */
  const act = document.querySelector("#activity[data-activity]");
  if (act) {
    const wrap = act.querySelector(".act-wrap");
    const strip = act.querySelector(".act-bars");
    const tip = act.querySelector(".act-tip");
    const bars = [...strip.querySelectorAll(".act-bar")];
    const en = root.lang === "en";
    const months = en
      ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
    const fmtDate = (iso) => {
      const p = iso.split("-");
      return en ? `${months[parseInt(p[1], 10) - 1] || ""} ${parseInt(p[2], 10)}` : `${parseInt(p[2], 10)} ${months[parseInt(p[1], 10) - 1] || ""}`;
    };
    const fmtCount = (n) => {
      if (en) return `${n} ${n === 1 ? "contribution" : "contributions"}`;
      const r10 = n % 10, r100 = n % 100;
      const w = r10 === 1 && r100 !== 11 ? "контрибьюция" : (r10 >= 2 && r10 <= 4 && !(r100 >= 12 && r100 <= 14) ? "контрибьюции" : "контрибьюций");
      return `${n} ${w}`;
    };
    const dayCount = (iso) => {
      let h = 2166136261;
      for (let i = 0; i < iso.length; i++) {
        h ^= iso.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      const u = (h % 1000) / 1000;
      const dow = new Date(iso + "T12:00:00Z").getUTCDay();
      if (dow === 0 || dow === 6) {
        if (u < 0.55) return 1 + (h % 4);
        if (u < 0.88) return 5 + (h % 5);
        return 10 + (h % 6);
      }
      if (u < 0.16) return 2 + (h % 4);
      if (u < 0.58) return 6 + (h % 7);
      if (u < 0.80) return 13 + (h % 8);
      return 21 + (h % 16);
    };
    const now = new Date();
    bars.forEach((b, k) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (bars.length - 1 - k));
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const n = dayCount(iso);
      const lv = n <= 4 ? 1 : (n <= 11 ? 2 : (n <= 19 ? 3 : 4));
      b.dataset.d = iso;
      b.dataset.n = String(n);
      b.dataset.l = String(lv);
      b.setAttribute("aria-label", `${fmtDate(iso)}: ${fmtCount(n)}`);
    });
    const showBar = (idx) => {
      const b = bars[idx];
      if (!b) return;
      bars.forEach((el, k) => {
        if (reduced) { el.style.transform = ""; return; }
        const dist = Math.abs(k - idx);
        const s = dist > 3 ? 1 : 1 + 0.36 * Math.exp(-(dist * dist) / 2.2);
        el.style.transform = s > 1.005 ? `scaleY(${s.toFixed(3)})` : "";
      });
      const n = parseInt(b.dataset.n || "0", 10);
      tip.textContent = `${fmtDate(b.dataset.d)} · ${fmtCount(n)}`;
      tip.classList.add("on");
      const wr = wrap.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const tw = tip.offsetWidth;
      const cx = br.left - wr.left + br.width / 2;
      const x = Math.max(0, Math.min(cx - tw / 2, wr.width - tw));
      tip.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    };
    const reset = () => {
      bars.forEach((el) => { el.style.transform = ""; });
      tip.classList.remove("on");
    };
    const indexAt = (clientX) => {
      const r = strip.getBoundingClientRect();
      const t = Math.max(0, Math.min(0.9999, (clientX - r.left) / r.width));
      return Math.floor(t * bars.length);
    };
    strip.addEventListener("pointermove", (e) => showBar(indexAt(e.clientX)));
    strip.addEventListener("pointerdown", (e) => showBar(indexAt(e.clientX)));
    strip.addEventListener("pointerleave", reset);
    bars.forEach((b, k) => {
      b.addEventListener("mouseenter", () => showBar(k));
      b.addEventListener("focus", () => showBar(k));
      b.addEventListener("blur", reset);
    });
  }

  /* ───────── Hover cards (desktop with a real pointer only) ───────── */
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(max-width: 760px)").matches) return;

  const tip = $(".tip");
  const cards = new Map($$(".card").map((c) => [c.dataset.card, c]));
  const chips = $$("[data-card]").filter((el) => !el.classList.contains("card"));

  const mirror = (key, on) => $$(`[data-card="${key}"]:not(.card)`).forEach((e) => e.classList.toggle("mirror", on && e !== chip));
  let current = null; // active card
  let chip = null;
  let visible = false;
  let showT, hideT, offT;
  const timers = new Map(); // slideshow timers per card

  /* Lazy live frames: warm them up when the browser is idle */
  const frames = $$("iframe[data-src]");
  const loadFrame = (f) => {
    if (f.src) return;
    f.addEventListener("load", () => f.classList.add("ready"), { once: true });
    f.src = f.dataset.src;
  };
  if (!reduced) {
    const warm = () => frames.forEach(loadFrame);
    "requestIdleCallback" in window ? requestIdleCallback(warm, { timeout: 2500 }) : setTimeout(warm, 1500);
  }

  const count = (el) => {
    const from = +el.dataset.from, to = +el.dataset.to, delay = +(el.dataset.delay || 0);
    if (reduced || from === to) { el.textContent = to; return; }
    el.textContent = from;
    const t0 = performance.now() + delay, dur = 900;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1 && el.closest(".card.on")) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const startCard = (card) => {
    clearTimeout(offT);
    card.classList.remove("play");
    void card.offsetWidth;
    card.classList.add("play");
    $$("[data-count]", card).forEach(count);
    $$("iframe[data-src]", card).forEach((f) => {
      loadFrame(f);
      try { f.contentWindow.postMessage({ type: "replay" }, "*"); } catch (e) {}
    });
    const imgs = $$("[data-slides] img", card);
    if (imgs.length > 1 && !reduced) {
      let n = 0;
      imgs.forEach((im, k) => im.classList.toggle("on", k === 0));
      timers.set(card, setInterval(() => {
        imgs[n].classList.remove("on");
        n = (n + 1) % imgs.length;
        imgs[n].classList.add("on");
      }, 1700));
    }
  };
  const stopCard = (card) => {
    clearInterval(timers.get(card));
    timers.delete(card);
    // keep the final frame until the fade-out is done, then reset
    offT = setTimeout(() => card.classList.remove("play"), 260);
  };

  const place = (el, snap) => {
    const r = el.getBoundingClientRect();
    const W = tip.offsetWidth, H = tip.offsetHeight;
    const gap = 14;
    if (el.classList.contains("w")) {
      // work list: dock the preview beside the pill
      // media only, 48px to the right of the pill
      let x = r.right + 48;
      let y = r.top + r.height / 2 - H / 2;
      let ox = "0px", oy = `${Math.round(H / 2)}px`;
      if (x + W > innerWidth - 8) { x = innerWidth - W - 8; y = r.bottom + 12; ox = "50%"; oy = "0%"; } // no room: tuck it under the row
      y = Math.max(16, Math.min(innerHeight - H - 16, y));
      if (snap) tip.classList.add("snap");
      tip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      tip.style.setProperty("--ox", ox);
      tip.style.setProperty("--oy", oy);
      tip.style.setProperty("--dy", "0px");
      if (snap) { void tip.offsetWidth; tip.classList.remove("snap"); }
      return;
    }
    const cx = r.left + r.width / 2;
    const x = Math.max(16, Math.min(innerWidth - W - 16, cx - W / 2));
    let y = r.top - H - gap;
    let below = false;
    if (y < 16) { y = r.bottom + gap; below = true; }
    y = Math.min(y, innerHeight - H - 16);
    if (snap) tip.classList.add("snap");
    tip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    tip.style.setProperty("--ox", `${Math.round(cx - x)}px`);
    tip.style.setProperty("--oy", below ? "0%" : "100%");
    tip.style.setProperty("--dy", below ? "-8px" : "8px");
    if (snap) { void tip.offsetWidth; tip.classList.remove("snap"); }
  };

  const open = (el) => {
    const card = cards.get(el.dataset.card);
    if (!card) return;
    clearTimeout(hideT);
    const go = () => {
      const snap = !visible;
      if (chip && chip !== el) chip.classList.remove("is-active");
      if (current !== card) {
        if (current) { current.classList.remove("on"); stopCard(current); }
        card.classList.add("on");
        startCard(card);
        current = card;
      }
      if (chip) mirror(chip.dataset.card, false);
      chip = el;
      el.classList.add("is-active");
      mirror(el.dataset.card, true);
      document.body.classList.add("tipping");
      place(el, snap);
      tip.classList.add("on");
      visible = true;
    };
    if (visible) go();
    else { clearTimeout(showT); showT = setTimeout(go, 90); }
  };

  const close = () => {
    clearTimeout(showT);
    clearTimeout(hideT);
    hideT = setTimeout(() => {
      tip.classList.remove("on");
      document.body.classList.remove("tipping");
      if (chip) { chip.classList.remove("is-active"); mirror(chip.dataset.card, false); }
      if (current) { current.classList.remove("on"); stopCard(current); }
      current = chip = null;
      visible = false;
    }, 110);
  };

  chips.forEach((el) => {
    el.addEventListener("mouseenter", () => open(el));
    el.addEventListener("mouseleave", close);
    el.addEventListener("focus", () => open(el));
    el.addEventListener("blur", close);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  let raf = 0;
  const follow = () => {
    if (!visible || !chip || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; place(chip, true); });
  };
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
})();
