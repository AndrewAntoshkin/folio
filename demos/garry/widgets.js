(() => {
  const isEn = document.documentElement.lang === "en";

  /* 1. Fragmented 6 apps -> 1 Garry workspace */
  document.querySelectorAll("[data-garry-merge]").forEach((el) => {
    const btn = el.querySelector("[data-gm-toggle]");
    const cap = el.querySelector("[data-gm-cap]");
    let merged = false;
    const render = () => {
      el.classList.toggle("is-merged", merged);
      if (btn) {
        btn.textContent = merged
          ? (isEn ? "Show 6 apps" : "Показать 6 приложений")
          : (isEn ? "Unify in Garry" : "Собрать в Garry");
      }
      if (cap) {
        cap.textContent = merged
          ? (isEn
              ? "1 window · shared context graph · Garry links every call, task, email, file and event"
              : "1 окно · общий граф контекста · Garry связывает звонки, задачи, почту, файлы и встречи")
          : (isEn
              ? "6 separate tools — decisions stay trapped in tabs and have to be stitched together by hand"
              : "6 разных инструментов — решения распадаются по вкладкам и склеиваются вручную");
      }
    };
    btn?.addEventListener("click", () => { merged = !merged; render(); });
    el.querySelector(".gwf-merge-stage")?.addEventListener("click", () => { merged = !merged; render(); });
    render();
  });

  /* 2. Interactive 7-shade surface scale + semantic color toggle */
  const SHADES = [
    { hex: "#0d0d0d", role: ["Фон окна (canvas)", "Window canvas"], desc: ["Самый глубокий тон: подложка всего десктопного окна и пустого пространства.", "Deepest backdrop behind the entire desktop shell and outer canvas."] },
    { hex: "#151515", role: ["Рейл и шапка окна", "Rail & titlebar"], desc: ["Боковая панель навигации и верхняя строка вкладок — отделены от контента без единой рамки.", "Left section rail and top tab bar — separated by tone with zero heavy borders."] },
    { hex: "#171717", role: ["Рабочая область и сайдбар", "Main stage & sidebar"], desc: ["Базовая поверхность списков, писем, сетки календаря и дроверов.", "Base surface for lists, email reader, calendar grid, and half-screen drawers."] },
    { hex: "#1c1c1c", role: ["Карточки и блоки", "Cards & containers"], desc: ["Правые блоки нарративной Главной, карточки сводок Garry и вложенные панели.", "Right-column cards on Home, Garry summary boxes, and nested containers."] },
    { hex: "#202020", role: ["Hover и активная строка", "Hover & active row"], desc: ["Подсветка при наведении и выбранный элемент списка — мягкий контраст без вспышек.", "Row hover and active list selection — calm contrast without visual noise."] },
    { hex: "#262626", role: ["Кнопки, бейджи, инпуты", "Buttons, chips & inputs"], desc: ["Контролы действий, теги-пилюли, поля ввода и мини-кнопки в шапках.", "Action buttons, pill chips, inputs, and secondary header controls."] },
    { hex: "#2e2e2e", role: ["Поповеры и активные контролы", "Popovers & active states"], desc: ["Верхний слой глубины: выпадающие пикеры дровера, активные табы и hover кнопок.", "Highest elevation layer: drawer inline pickers, active toggles, and button hovers."] },
  ];

  document.querySelectorAll("[data-garry-palette]").forEach((el) => {
    const btns = [...el.querySelectorAll("[data-shade-idx]")];
    const roleEl = el.querySelector("[data-shade-role]");
    const descEl = el.querySelector("[data-shade-desc]");
    const hexEl = el.querySelector("[data-shade-hex]");
    const semToggle = el.querySelector("[data-sem-toggle]");
    let semOn = true;

    const pickShade = (idx) => {
      const s = SHADES[idx] || SHADES[3];
      btns.forEach((b, i) => {
        const on = i === idx;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      if (hexEl) hexEl.textContent = s.hex;
      if (roleEl) roleEl.textContent = isEn ? s.role[1] : s.role[0];
      if (descEl) descEl.textContent = isEn ? s.desc[1] : s.desc[0];
    };

    const syncSem = () => {
      el.classList.toggle("is-mono", !semOn);
      if (semToggle) {
        semToggle.classList.toggle("on", semOn);
        semToggle.setAttribute("aria-pressed", String(semOn));
        semToggle.textContent = semOn
          ? (isEn ? "Semantic color: On" : "Семантика цвета: Вкл")
          : (isEn ? "Semantic color: Off" : "Семантика цвета: Выкл");
      }
    };

    btns.forEach((b, i) => b.addEventListener("click", () => pickShade(i)));
    semToggle?.addEventListener("click", () => { semOn = !semOn; syncSem(); });
    pickShade(3);
    syncSem();
  });

  /* 3. Interactive 7-module shell inspector */
  document.querySelectorAll("[data-garry-modules]").forEach((el) => {
    const btns = [...el.querySelectorAll("[data-mod]")];
    const titleEl = el.querySelector("[data-mod-title]");
    const sbEl = el.querySelector("[data-mod-sb]");
    const viewEl = el.querySelector("[data-mod-view]");
    const garryEl = el.querySelector("[data-mod-garry]");
    const linksEl = el.querySelector("[data-mod-links]");

    const select = (idx) => {
      const b = btns[idx];
      if (!b) return;
      btns.forEach((x, i) => {
        const on = i === idx;
        x.classList.toggle("on", on);
        x.setAttribute("aria-pressed", String(on));
      });
      if (titleEl) titleEl.textContent = b.dataset.title || "";
      if (sbEl) sbEl.textContent = b.dataset.sb || "";
      if (viewEl) viewEl.textContent = b.dataset.view || "";
      if (garryEl) garryEl.textContent = b.dataset.garry || "";
      if (linksEl) {
        const items = (b.dataset.links || "").split("|").filter(Boolean);
        linksEl.innerHTML = items.map((t) => `<span class="pui-chip">${t}</span>`).join("");
      }
    };

    btns.forEach((b, i) => b.addEventListener("click", () => select(i)));
    select(0);
  });

  /* 4. Interactive Provenance Chain explorer */
  document.querySelectorAll("[data-garry-chain]").forEach((el) => {
    const steps = [...el.querySelectorAll("[data-chain-step]")];
    const badgeEl = el.querySelector("[data-ch-badge]");
    const titleEl = el.querySelector("[data-ch-title]");
    const bodyEl = el.querySelector("[data-ch-body]");
    const actEl = el.querySelector("[data-ch-act]");

    const select = (idx) => {
      const s = steps[idx];
      if (!s) return;
      steps.forEach((x, i) => {
        const on = i === idx;
        x.classList.toggle("on", on);
        x.setAttribute("aria-pressed", String(on));
      });
      if (badgeEl) badgeEl.textContent = s.dataset.badge || "";
      if (titleEl) titleEl.textContent = s.dataset.title || "";
      if (bodyEl) bodyEl.textContent = s.dataset.body || "";
      if (actEl) actEl.textContent = s.dataset.act || "";
    };

    steps.forEach((s, i) => s.addEventListener("click", () => select(i)));
    select(1);
  });

  /* 5. Interactive Call -> Create tasks action card */
  document.querySelectorAll("[data-garry-extract]").forEach((el) => {
    const items = [...el.querySelectorAll("[data-ex-item]")];
    const btn = el.querySelector("[data-ex-run]");
    const reset = el.querySelector("[data-ex-reset]");
    const status = el.querySelector("[data-ex-status]");
    let created = false;

    const pluralRu = (n) => (n === 1 ? "задачу" : (n >= 2 && n <= 4 ? "задачи" : "задач"));
    const sync = () => {
      const n = items.filter((i) => i.classList.contains("on")).length;
      el.classList.toggle("is-done", created);
      if (btn) {
        btn.disabled = n === 0 || created;
        btn.textContent = created
          ? (isEn ? `Created ${n} tasks with timestamps` : `Создано ${n} ${pluralRu(n)} с таймкодами`)
          : (isEn ? `Create ${n} ${n === 1 ? "task" : "tasks"}` : `Создать ${n} ${pluralRu(n)}`);
      }
      if (reset) reset.hidden = !created;
      if (status) {
        status.classList.toggle("is-pass", created);
        status.textContent = created
          ? (isEn ? "Added to tracker" : "В трекере")
          : (isEn ? `${n} of ${items.length} selected` : `Выбрано ${n} из ${items.length}`);
      }
    };

    items.forEach((it) => {
      it.addEventListener("click", () => {
        if (created) return;
        it.classList.toggle("on");
        it.setAttribute("aria-pressed", String(it.classList.contains("on")));
        sync();
      });
    });
    btn?.addEventListener("click", () => {
      if (items.some((i) => i.classList.contains("on"))) { created = true; sync(); }
    });
    reset?.addEventListener("click", () => { created = false; sync(); });
    sync();
  });
})();
