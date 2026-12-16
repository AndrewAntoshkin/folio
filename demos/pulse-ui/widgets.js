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
          : (isEn ? "6 local copies across services — different radii, shades, heights" : "6 локальных копий в сервисах — разные радиусы, оттенки и высоты");
      }
    };
    if (btn) btn.addEventListener("click", () => { merged = !merged; render(); });
    el.querySelector(".pui-gy-stage")?.addEventListener("click", () => { merged = !merged; render(); });
    render();
  });
})();
