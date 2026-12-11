(() => {
  const isEn = document.documentElement.lang === "en";

  /* 1. Graveyard: 6 button copies -> 1 canonical Pulse UI Button */
  document.querySelectorAll("[data-pui-graveyard]").forEach((el) => {
    const btn = el.querySelector("[data-gy-toggle]");
    const cap = el.querySelector("[data-gy-cap]");
    let merged = false;
    const render = () => {
      el.classList.toggle("is-merged", merged);
      if (btn) {
        btn.textContent = merged
          ? (isEn ? "Show 6 copies" : "Показать 6 копий")
          : (isEn ? "Merge into 1 Button" : "Свести в 1 Button");
      }
      if (cap) {
        cap.textContent = merged
          ? (isEn ? "1 Button · 1 owner · height 40px · --accent-primary" : "1 Button · 1 владелец · 40px · --accent-primary")
          : (isEn ? "6 local copies across services — different radii, greens, heights" : "6 локальных копий в сервисах — разные радиусы, оттенки и высоты");
      }
    };
    if (btn) btn.addEventListener("click", () => { merged = !merged; render(); });
    el.querySelector(".pui-gy-stage")?.addEventListener("click", () => { merged = !merged; render(); });
    render();
  });

  /* 2. Live Semantic Token & Theme Switcher */
  const THEMES = {
    pulseLight: {
      bg: "#ffffff", surface: "#f5f7f6", border: "#e2e7e5",
      fg: "#161a18", fg2: "#5c6661",
      accent: "#21a038", accentFg: "#ffffff", accentSoft: "#e7f6ea", accentText: "#167a29",
      radius: "12px", btnRadius: "10px",
      tokens: [
        ["--bg-surface", "#FFFFFF", "#ffffff"],
        ["--accent-primary", "green-60", "#21a038"],
        ["--accent-soft", "green-10", "#e7f6ea"],
        ["--radius-control", "10px", ""],
      ],
    },
    pulseDark: {
      bg: "#171c19", surface: "#1f2622", border: "#2c3630",
      fg: "#f0f4f1", fg2: "#99a69f",
      accent: "#30c44b", accentFg: "#071a0b", accentSoft: "rgba(48,196,75,0.16)", accentText: "#6ce681",
      radius: "12px", btnRadius: "10px",
      tokens: [
        ["--bg-surface", "#171C19", "#171c19"],
        ["--accent-primary", "green-50", "#30c44b"],
        ["--accent-soft", "green-90/16", "#1e3a24"],
        ["--radius-control", "10px", ""],
      ],
    },
    brandBlue: {
      bg: "#ffffff", surface: "#f3f6fb", border: "#dce4f2",
      fg: "#131926", fg2: "#5a667d",
      accent: "#2563eb", accentFg: "#ffffff", accentSoft: "#e8f0fe", accentText: "#1d4ed8",
      radius: "16px", btnRadius: "999px",
      tokens: [
        ["--bg-surface", "#FFFFFF", "#ffffff"],
        ["--accent-primary", "blue-60", "#2563eb"],
        ["--accent-soft", "blue-10", "#e8f0fe"],
        ["--radius-control", "999px", ""],
      ],
    },
    compact: {
      bg: "#ffffff", surface: "#f6f6f5", border: "#e3e3e0",
      fg: "#181817", fg2: "#63625e",
      accent: "#0f766e", accentFg: "#ffffff", accentSoft: "#e6f4f1", accentText: "#0d5f59",
      radius: "6px", btnRadius: "6px",
      tokens: [
        ["--bg-surface", "#FFFFFF", "#ffffff"],
        ["--accent-primary", "teal-70", "#0f766e"],
        ["--accent-soft", "teal-10", "#e6f4f1"],
        ["--radius-control", "6px", ""],
      ],
    },
  };

  document.querySelectorAll("[data-pui-tokens]").forEach((el) => {
    const tabs = [...el.querySelectorAll("[data-theme-id]")];
    const card = el.querySelector("[data-token-card]");
    const list = el.querySelector("[data-token-list]");
    const apply = (id) => {
      const th = THEMES[id] || THEMES.pulseLight;
      tabs.forEach((b) => {
        const on = b.dataset.themeId === id;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      if (card) {
        card.style.setProperty("--t-bg", th.bg);
        card.style.setProperty("--t-surface", th.surface);
        card.style.setProperty("--t-border", th.border);
        card.style.setProperty("--t-fg", th.fg);
        card.style.setProperty("--t-fg2", th.fg2);
        card.style.setProperty("--t-accent", th.accent);
        card.style.setProperty("--t-accent-fg", th.accentFg);
        card.style.setProperty("--t-accent-soft", th.accentSoft);
        card.style.setProperty("--t-accent-text", th.accentText);
        card.style.setProperty("--t-radius", th.radius);
        card.style.setProperty("--t-btn-radius", th.btnRadius);
      }
      if (list) {
        list.innerHTML = th.tokens.map(([name, val, swatch]) =>
          `<div class="pui-tk-row"><code>${name}</code><span class="pui-tk-val">${swatch ? `<i style="background:${swatch}"></i>` : ""}${val}</span></div>`
        ).join("");
      }
    };
    tabs.forEach((b) => b.addEventListener("click", () => apply(b.dataset.themeId)));
    apply("pulseLight");
  });
})();
