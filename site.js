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

  /* Role switcher: icon, label and intro text change together */
  const role = document.querySelector(".role");
  const who = document.querySelector(".who");
  if (role && who) {
    const labels = role.querySelectorAll(".rl");
    const icons = who.querySelectorAll(".who-ico svg");
    const views = document.querySelectorAll(".iv");
    let i = 0;
    const show = (n) => {
      i = n;
      who.dataset.role = String(n);
      [labels, icons, views].forEach((list) => list.forEach((el, k) => el.classList.toggle("on", k === n)));
      views.forEach((el, k) => { if (k === n) el.removeAttribute("inert"); else el.setAttribute("inert", ""); });
    };
    show(0);
    role.addEventListener("click", () => {
      show((i + 1) % labels.length);
      role.classList.toggle("spin");
    });
  }

  /* Hover preview that sits to the left of the column */
  const peek = document.querySelector(".peek");
  if (peek && matchMedia("(min-width: 1240px)").matches) {
    const img = peek.querySelector(".peek-img");
    const cap = peek.querySelector(".peek-cap");
    const rows = document.querySelectorAll("[data-peek]");
    const show = (row) => {
      img.style.backgroundImage = row.dataset.peek;
      img.textContent = row.querySelector("b").textContent;
      cap.textContent = row.dataset.cap || "";
      const top = Math.max(24, Math.min(row.getBoundingClientRect().top - 6, innerHeight - 230));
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

  /* Table of contents on long pages */
  const top = document.querySelector(".top");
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
    const links = [...nav.querySelectorAll("a")];
    const targets = heads.map((h) => h.closest("section[id]") || h);
    const spy = () => {
      let cur = 0;
      targets.forEach((t, n) => { if (t.getBoundingClientRect().top < innerHeight * 0.3) cur = n; });
      links.forEach((a, n) => a.classList.toggle("on", n === cur));
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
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
