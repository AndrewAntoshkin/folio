(() => {
  const isEn = document.documentElement.lang === "en";

  const SHADES = isEn
    ? [
        { hex: "#0d0d0d", role: "Shell background", desc: "Window frame and left section rail" },
        { hex: "#151515", role: "Sidebar", desc: "Contextual navigation for the active module" },
        { hex: "#171717", role: "Canvas", desc: "Main reading and work surface" },
        { hex: "#1c1c1c", role: "Cards & drawer", desc: "Content blocks, thread panels, half-screen drawer" },
        { hex: "#202020", role: "Interactive surface", desc: "Controls, inputs, and search fields" },
        { hex: "#262626", role: "Elevated surface", desc: "Quick actions, focused rows, and pills" },
        { hex: "#2e2e2e", role: "Popovers", desc: "Dropdown pickers and active states" },
      ]
    : [
        { hex: "#0d0d0d", role: "Каркас окна", desc: "Фон оболочки и левый рельс разделов" },
        { hex: "#151515", role: "Сайдбар", desc: "Контекстная навигация выбранного модуля" },
        { hex: "#171717", role: "Основной фон", desc: "Рабочая область чтения и списков" },
        { hex: "#1c1c1c", role: "Карточки и дровер", desc: "Блоки контента, треды и половинный дровер" },
        { hex: "#202020", role: "Интерактивный слой", desc: "Поля ввода, поиск и базовые контролы" },
        { hex: "#262626", role: "Приподнятый слой", desc: "Быстрые действия, активные строки и кнопки" },
        { hex: "#2e2e2e", role: "Поповеры", desc: "Выпадающие пикеры дровера и активные состояния" },
      ];

  document.querySelectorAll("[data-garry-palette]").forEach((el) => {
    const swatches = [...el.querySelectorAll("[data-shade-idx]")];
    const hexEl = el.querySelector("[data-shade-hex]");
    const roleEl = el.querySelector("[data-shade-role]");
    const descEl = el.querySelector("[data-shade-desc]");
    const semToggle = el.querySelector("[data-sem-toggle]");
    let semOn = true;

    const selectShade = (idx) => {
      const s = SHADES[idx] || SHADES[3];
      swatches.forEach((b, i) => {
        const on = i === idx;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      if (hexEl) hexEl.textContent = s.hex;
      if (roleEl) roleEl.textContent = s.role;
      if (descEl) descEl.textContent = s.desc;
    };

    swatches.forEach((b) => {
      b.addEventListener("click", () => selectShade(parseInt(b.dataset.shadeIdx || "0", 10)));
    });

    if (semToggle) {
      const syncSem = () => {
        el.classList.toggle("is-mono", !semOn);
        semToggle.classList.toggle("on", semOn);
        semToggle.textContent = semOn
          ? (isEn ? "Semantic color: On" : "Семантика цвета: Вкл")
          : (isEn ? "Semantic color: Off" : "Семантика цвета: Выкл");
      };
      semToggle.addEventListener("click", () => { semOn = !semOn; syncSem(); });
      syncSem();
    }

    selectShade(3);
  });
})();
