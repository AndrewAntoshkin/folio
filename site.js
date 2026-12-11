(() => {
  const root = document.documentElement;
  const lang = root.lang === "en" ? "en" : "ru";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme toggle: light / dark, remembered; first visit follows the system */
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.querySelectorAll(".theme").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      document.querySelectorAll("iframe").forEach((f) => {
        try { f.contentWindow.postMessage({ type: "theme", theme: next }, "*"); } catch (e) {}
      });
    });
  });

  /* Local time in the footer */
  const clock = document.querySelector("[data-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat(lang === "en" ? "en-US" : "ru-RU", {
      hour: "numeric",
      minute: "2-digit",
      hour12: lang === "en",
      timeZone: "Europe/Moscow",
    });
    const tick = () => {
      const t = fmt.format(new Date()).replace(" AM", " am").replace(" PM", " pm");
      clock.textContent = lang === "en" ? `${t} in Moscow` : `${t}, Москва`;
    };
    tick();
    setInterval(tick, 20000);
  }

  /* Role switcher: icon, label and Dia-style gradient sweep intro */
  const role = document.querySelector(".role");
  const who = document.querySelector(".who");
  if (role && who) {
    const box = role.querySelector(".role-labels");
    const labels = role.querySelectorAll(".rl");
    const icons = who.querySelectorAll(".who-ico svg");
    const views = document.querySelectorAll(".iv");
    let i = 0;
    let stopSweep = null;

    const easeOut = (t) => 1 - Math.pow(1 - t, 3.2);
    const measureLines = (el) => {
      const boxRect = el.getBoundingClientRect();
      const lines = [];
      const range = document.createRange();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent || !node.textContent.trim()) continue;
        range.selectNodeContents(node);
        const col = node.parentElement ? getComputedStyle(node.parentElement).color : "";
        for (const rect of range.getClientRects()) {
          if (rect.width === 0) continue;
          const x = rect.left - boxRect.left;
          const y = rect.top - boxRect.top;
          const hit = lines.find((l) => Math.abs(l.y - y) < rect.height / 2);
          if (!hit) {
            lines.push({ x, y, w: rect.width, h: rect.height, color: col });
            continue;
          }
          const right = Math.max(hit.x + hit.w, x + rect.width);
          hit.x = Math.min(hit.x, x);
          hit.w = right - hit.x;
          hit.y = Math.min(hit.y, y);
          hit.h = Math.max(hit.h, rect.height);
        }
      }
      return lines.sort((a, b) => a.y - b.y);
    };

    const lineGrad = (head, palette, ink) => {
      const start = head - 17;
      const end = head + 17;
      if (start >= 100) return `linear-gradient(90deg, ${ink}, ${ink})`;
      const stops = [];
      if (start > 0) stops.push(`${ink} 0%`, `${ink} ${start.toFixed(2)}%`);
      const n = palette.length;
      palette.forEach((c, idx) => {
        const pos = n === 1 ? head : start + (idx / (n - 1)) * 34;
        stops.push(`${c} ${pos.toFixed(2)}%`);
      });
      if (end < 100) stops.push(`transparent ${end.toFixed(2)}%`, "transparent 100%");
      return `linear-gradient(90deg, ${stops.join(", ")})`;
    };

    const diaSweep = (el) => {
      if (stopSweep) { stopSweep(); stopSweep = null; }
      if (reduced) return;
      el.style.opacity = "";
      el.style.filter = "";
      el.style.transform = "";
      const lines = measureLines(el);
      if (!lines.length) return;

      const cs = getComputedStyle(root);
      const w0 = cs.getPropertyValue("--w0").trim() || "#f472b6";
      const w1 = cs.getPropertyValue("--w1").trim() || "#60a5fa";
      const w2 = cs.getPropertyValue("--w2").trim() || "#a78bfa";
      const palette = isDark() ? [w0, w2, "#e0e7ff", w1] : [w0, w2, w1];

      const lineDur = 0.45;
      const stagger = 0.22;
      const total = lineDur + (lines.length - 1) * stagger;
      const coarse = matchMedia("(pointer: coarse)").matches;
      const boxRect = el.getBoundingClientRect();

      const linkAnims = [...el.querySelectorAll("a")].map((a) => {
        const rect = a.getClientRects()[0];
        const li = rect ? lines.findIndex((l) => Math.abs(l.y - (rect.top - boxRect.top)) < rect.height / 2) : -1;
        const line = lines[li];
        if (!rect || !line || !a.animate) return null;
        const pct = ((rect.left - boxRect.left - line.x) / Math.max(1, line.w)) * 100;
        const delay = (li * stagger + Math.min(1, Math.max(0, (pct + 34) / 134)) * lineDur) * 1000;
        const deco = getComputedStyle(a).textDecorationColor;
        return a.animate(
          [{ textDecorationColor: "transparent" }, { textDecorationColor: deco }],
          { duration: 300, delay, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" }
        );
      });

      const paint = (sec) => {
        el.style.backgroundImage = lines
          .map((l, idx) => {
            const p = Math.min(1, Math.max(0, (sec - idx * stagger) / lineDur));
            return lineGrad(-17 + 134 * p, palette, l.color || "currentColor");
          })
          .join(", ");
      };

      el.style.setProperty("--dia-pos", lines.map((l) => `${l.x}px ${l.y - 2}px`).join(", "));
      el.style.setProperty("--dia-size", lines.map((l) => `${l.w + 2}px ${l.h + 4}px`).join(", "));
      paint(0);
      el.dataset.sweeping = "";
      el.style.opacity = "0.35";
      if (!coarse) {
        el.style.filter = "blur(8px)";
        el.style.transform = "translateY(4px)";
      }

      let raf = 0, settleTimer = 0, t0 = 0;
      const finish = () => {
        el.dataset.settling = "";
        delete el.dataset.sweeping;
        el.style.removeProperty("background-image");
        el.style.opacity = "";
        el.style.filter = "";
        el.style.transform = "";
        settleTimer = setTimeout(() => { delete el.dataset.settling; }, 100);
      };
      const tick = (now) => {
        if (!t0) t0 = now;
        const sec = (now - t0) / 1000;
        paint(sec);
        const opDur = coarse ? 0.3 : 0.26;
        const opP = Math.min(1, sec / opDur);
        el.style.opacity = (0.35 + 0.65 * easeOut(opP)).toFixed(3);
        if (!coarse) {
          const bP = Math.min(1, sec / 0.34);
          const e = easeOut(bP);
          const bl = 8 * (1 - e);
          const ty = 4 * (1 - e);
          el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "";
          el.style.transform = ty > 0.05 ? `translateY(${ty.toFixed(2)}px)` : "";
        }
        if (sec < total) raf = requestAnimationFrame(tick);
        else finish();
      };
      raf = requestAnimationFrame(tick);

      stopSweep = () => {
        cancelAnimationFrame(raf);
        clearTimeout(settleTimer);
        linkAnims.forEach((an) => { if (an) an.cancel(); });
        delete el.dataset.settling;
        delete el.dataset.sweeping;
        el.style.removeProperty("background-image");
        el.style.opacity = "";
        el.style.filter = "";
        el.style.transform = "";
      };
    };

    const fit = () => { box.style.width = labels[i].scrollWidth + "px"; };
    const show = (k, animate) => {
      if (stopSweep) { stopSweep(); stopSweep = null; }
      i = k;
      who.dataset.role = String(k);
      [labels, icons, views].forEach((list) => list.forEach((el, x) => el.classList.toggle("on", x === k)));
      views.forEach((el, x) => {
        if (x === k) el.removeAttribute("inert");
        else el.setAttribute("inert", "");
      });
      fit();
      if (animate) diaSweep(views[k]);
    };
    show(0, false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    addEventListener("resize", fit);
    let swTimer;
    role.addEventListener("click", () => {
      show((i + 1) % labels.length, true);
      if (!reduced) {
        role.classList.remove("swap");
        void role.offsetWidth;
        role.classList.add("swap");
        clearTimeout(swTimer);
        swTimer = setTimeout(() => role.classList.remove("swap"), 560);
      }
    });
  }

  /* Hover preview that sits to the left of the column */
  const peek = document.querySelector(".peek");
  if (peek && matchMedia("(min-width: 1280px)").matches) {
    const img = peek.querySelector(".peek-img");
    const cap = peek.querySelector(".peek-cap");
    const rows = document.querySelectorAll("[data-peek]");
    const frames = new Map();
    const ensureFrame = (src) => {
      let f = frames.get(src);
      if (!f) {
        f = document.createElement("iframe");
        f.className = "peek-frame";
        f.setAttribute("aria-hidden", "true");
        f.tabIndex = -1;
        f.src = src;
        img.append(f);
        frames.set(src, f);
      }
      return f;
    };
    const frameRows = [...document.querySelectorAll("[data-peek-frame]")];
    if (frameRows.length && !reduced) {
      const pre = () => frameRows.forEach((r) => ensureFrame(r.dataset.peekFrame));
      if ("requestIdleCallback" in window) requestIdleCallback(pre, { timeout: 1200 });
      else setTimeout(pre, 500);
    }
    const show = (row) => {
      img.style.backgroundImage = row.dataset.peek;
      cap.textContent = row.dataset.cap || "";
      const fsrc = row.dataset.peekFrame;
      frames.forEach((f, src) => f.classList.toggle("on", Boolean(fsrc && !reduced && src === fsrc)));
      if (fsrc && !reduced) {
        const f = ensureFrame(fsrc);
        f.classList.add("on");
        try { f.contentWindow.postMessage({ type: "replay" }, "*"); } catch (e) {}
      }
      const top = Math.max(24, Math.min(row.getBoundingClientRect().top - 16, innerHeight - 310));
      peek.style.top = top + "px";
      peek.classList.add("on");
    };
    const hide = () => peek.classList.remove("on");
    rows.forEach((row) => {
      row.addEventListener("mouseenter", () => show(row));
      row.addEventListener("focus", () => show(row));
      row.addEventListener("mouseleave", hide);
      row.addEventListener("blur", hide);
    });
    addEventListener("scroll", hide, { passive: true });
  }

  /* Table of contents on long pages & projects anchor rail */
  const top = document.querySelector(".top");
  const wireToc = (nav, targets) => {
    const links = [...nav.querySelectorAll("a")];
    if (!links.length || !targets.length) return;
    let lockUntil = 0;
    const setActive = (idx) => links.forEach((a, n) => a.classList.toggle("on", n === idx));
    links.forEach((a, n) => {
      a.addEventListener("click", () => {
        lockUntil = Date.now() + 650;
        setActive(n);
      });
    });
    const spy = () => {
      if (Date.now() < lockUntil) return;
      const nearBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 24;
      if (nearBottom) { setActive(targets.length - 1); return; }
      let cur = 0;
      targets.forEach((t, n) => { if (t.getBoundingClientRect().top < innerHeight * 0.3) cur = n; });
      setActive(cur);
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
  };

  const existingToc = top ? top.querySelector(".toc") : null;
  if (existingToc) {
    const targets = [...existingToc.querySelectorAll('a[href^="#"]')]
      .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
      .filter(Boolean);
    wireToc(existingToc, targets);
  } else {
    const heads = [...document.querySelectorAll(".prose > h2, .prose > section > h2")];
    if (top && heads.length >= 3) {
      const nav = document.createElement("nav");
      nav.className = "toc";
      nav.setAttribute("aria-label", lang === "en" ? "On this page" : "Содержание");
      heads.forEach((h, n) => {
        const sec = h.closest("section[id]");
        if (!h.id && !sec) h.id = "s" + (n + 1);
        const id = sec ? sec.id : h.id;
        const a = document.createElement("a");
        a.href = "#" + id;
        a.textContent = h.textContent;
        a.dataset.id = id;
        nav.append(a);
      });
      top.append(nav);
      wireToc(nav, heads.map((h) => h.closest("section[id]") || h));
    }
  }

  /* Hand-drawn marks (highlight, underline, circle) animate in when read */
  const marks = [...document.querySelectorAll(".m-hl, .m-ul, .m-ring")];
  if (marks.length) {
    if (!("IntersectionObserver" in window)) marks.forEach((m) => m.classList.add("mk-in"));
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          e.target.classList.add("mk-in");
        });
      }, { rootMargin: "0px 0px -18% 0px", threshold: 0.6 });
      marks.forEach((m) => io.observe(m));
    }
  }

  /* Building Activity: 30-day rolling daily cadence with dock-wave hover */
  const act = document.querySelector("#activity[data-activity]");
  if (act) {
    const wrap = act.querySelector(".act-wrap");
    const strip = act.querySelector(".act-bars");
    const tip = act.querySelector(".act-tip");
    const totalEl = act.querySelector(".act-total");
    const bars = [...strip.querySelectorAll(".act-bar")];
    const months = lang === "en"
      ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
    const fmtDate = (iso) => {
      const p = iso.split("-");
      const m = months[parseInt(p[1], 10) - 1] || "";
      const d = parseInt(p[2], 10);
      return lang === "en" ? `${m} ${d}` : `${d} ${m}`;
    };
    const fmtCount = (n) => {
      if (lang === "en") return n === 1 ? "1 contribution" : `${n} contributions`;
      const r10 = n % 10, r100 = n % 100;
      const w = r10 === 1 && r100 !== 11 ? "контрибьюция" : (r10 >= 2 && r10 <= 4 && !(r100 >= 12 && r100 <= 14) ? "контрибьюции" : "контрибьюций");
      return `${n} ${w}`;
    };

    /* Deterministic daily cadence anchored to calendar date (always >= 1/day, rolling 30 days) */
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
    let sum = 0;
    bars.forEach((b, k) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (bars.length - 1 - k));
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const n = dayCount(iso);
      const lv = n <= 4 ? 1 : (n <= 11 ? 2 : (n <= 19 ? 3 : 4));
      sum += n;
      b.dataset.d = iso;
      b.dataset.n = String(n);
      b.dataset.l = String(lv);
      b.setAttribute("aria-label", `${fmtDate(iso)}: ${fmtCount(n)}`);
    });
    if (totalEl) totalEl.textContent = fmtCount(sum);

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

  /* Styled tooltips across the site (replaces native browser title tooltips) */
  document.querySelectorAll("[title]:not(iframe)").forEach((el) => {
    const txt = el.getAttribute("title");
    if (txt && !el.dataset.tip) el.dataset.tip = txt;
    el.removeAttribute("title");
  });
  const tipTargets = document.querySelectorAll("[data-tip]");
  if (tipTargets.length) {
    const tip = document.createElement("div");
    tip.className = "site-tip";
    tip.setAttribute("role", "tooltip");
    document.body.append(tip);
    let active = null, openTimer = 0, warmUntil = 0;

    const place = (el, clientX) => {
      const r = el.getBoundingClientRect();
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      const anchor = (r.width >= 160 && typeof clientX === "number")
        ? Math.max(r.left + 16, Math.min(clientX, r.right - 16))
        : r.left + r.width / 2;
      const x = Math.max(12, Math.min(anchor - tw / 2, innerWidth - tw - 12));
      const above = r.top - th - 8;
      const y = above >= 10 ? above : r.bottom + 8;
      tip.style.left = `${Math.round(x)}px`;
      tip.style.top = `${Math.round(y)}px`;
    };
    const showTip = (el, clientX, immediate) => {
      const txt = el.dataset.tip;
      if (!txt) return;
      clearTimeout(openTimer);
      active = el;
      const run = () => {
        if (active !== el) return;
        tip.textContent = txt;
        place(el, clientX);
        tip.classList.add("on");
        warmUntil = Date.now() + 450;
      };
      if (immediate || Date.now() < warmUntil) run();
      else openTimer = setTimeout(run, 120);
    };
    const hideTip = () => {
      clearTimeout(openTimer);
      active = null;
      tip.classList.remove("on");
    };

    tipTargets.forEach((el) => {
      el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") showTip(el, e.clientX, false); });
      el.addEventListener("pointermove", (e) => {
        if (active === el && e.pointerType !== "touch" && el.getBoundingClientRect().width >= 160) {
          if (tip.classList.contains("on")) place(el, e.clientX);
        }
      });
      el.addEventListener("pointerleave", hideTip);
      el.addEventListener("pointerdown", hideTip);
      el.addEventListener("focus", () => showTip(el, null, true));
      el.addEventListener("blur", hideTip);
    });
    addEventListener("scroll", hideTip, { passive: true });
  }

  /* Contact forms → mailto */
  document.querySelectorAll("form[data-subject]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const subject = encodeURIComponent(form.dataset.subject || "Hello");
      const body = encodeURIComponent(`${d.get("question")}\n\n— ${d.get("name")} (${d.get("email")})`);
      location.href = `mailto:andrew.antoshkin@gmail.com?subject=${subject}&body=${body}`;
    });
  });
})();
