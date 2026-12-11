(() => {
  const root = document.documentElement;
  const isEn = root.lang === "en";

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

  /* 2. Architecture: 3 interactive layers (Tokens -> Core -> 65+ Services) */
  document.querySelectorAll("[data-pui-layers]").forEach((el) => {
    const rows = [...el.querySelectorAll("[data-layer]")];
    const note = el.querySelector("[data-layer-note]");
    const select = (idx) => {
      rows.forEach((r, i) => {
        const on = i === idx;
        r.classList.toggle("on", on);
        r.setAttribute("aria-pressed", String(on));
      });
      if (note && rows[idx]) note.textContent = rows[idx].dataset.note || "";
    };
    rows.forEach((r, i) => {
      r.addEventListener("click", () => select(i));
      r.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(i); }
      });
    });
    select(1);
  });

  /* 3. Live Semantic Token & Theme Switcher */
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

  /* 4. Interactive Design Gate checklist */
  document.querySelectorAll("[data-pui-gate]").forEach((el) => {
    const checks = [...el.querySelectorAll("[data-gate-check]")];
    const badge = el.querySelector("[data-gate-badge]");
    const countEl = el.querySelector("[data-gate-count]");
    const sync = () => {
      const passed = checks.filter((c) => c.classList.contains("on")).length;
      const total = checks.length;
      const ready = passed === total;
      if (countEl) countEl.textContent = `${passed} / ${total}`;
      if (badge) {
        badge.classList.toggle("is-pass", ready);
        badge.textContent = ready
          ? (isEn ? "Ready for release" : "Готово к релизу")
          : (isEn ? "Needs fixes" : "На доработку");
      }
    };
    checks.forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.classList.toggle("on");
        btn.setAttribute("aria-pressed", String(btn.classList.contains("on")));
        sync();
      });
    });
    sync();
  });

  /* 5. Interactive Adoption / Health Score simulator */
  document.querySelectorAll("[data-pui-health]").forEach((el) => {
    const rows = [...el.querySelectorAll("[data-hs-item]")];
    const adoptVal = el.querySelector("[data-hs-adopt]");
    const adoptBar = el.querySelector("[data-hs-adopt-bar]");
    const customVal = el.querySelector("[data-hs-custom]");
    const csiVal = el.querySelector("[data-hs-csi]");
    const presetBtns = [...el.querySelectorAll("[data-hs-preset]")];

    const state = rows.map((r) => ({
      el: r,
      btn: r.querySelector("[data-hs-btn]"),
      weight: parseInt(r.dataset.weight || "10", 10),
      detached: r.dataset.init === "detached",
    }));

    const render = () => {
      let adopt = 60;
      let custom = 15;
      let csi = 81;
      state.forEach((s) => {
        if (s.detached) {
          adopt -= s.weight;
          custom += Math.round(s.weight * 0.9);
          csi -= Math.round(s.weight * 0.55);
        }
        s.el.classList.toggle("is-detached", s.detached);
        if (s.btn) {
          s.btn.textContent = s.detached
            ? (isEn ? "Restore DS" : "Вернуть в ДС")
            : (isEn ? "Detach" : "Открепить");
        }
      });
      adopt = Math.max(12, Math.min(92, adopt));
      custom = Math.max(5, Math.min(72, custom));
      csi = Math.max(42, Math.min(96, csi));
      if (adoptVal) adoptVal.textContent = `${adopt}%`;
      if (adoptBar) adoptBar.style.width = `${adopt}%`;
      if (customVal) customVal.textContent = `${custom}%`;
      if (csiVal) csiVal.textContent = `${csi}%`;
      const allClean = state.every((s) => !s.detached);
      const allDetached = state.every((s) => s.detached);
      presetBtns.forEach((b) => {
        const p = b.dataset.hsPreset;
        b.classList.toggle("on", (p === "after" && allClean) || (p === "before" && allDetached));
      });
    };

    state.forEach((s) => {
      if (s.btn) s.btn.addEventListener("click", () => { s.detached = !s.detached; render(); });
    });
    presetBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const det = b.dataset.hsPreset === "before";
        state.forEach((s) => { s.detached = det; });
        render();
      });
    });
    render();
  });
})();
