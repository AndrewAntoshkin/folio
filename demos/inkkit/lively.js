// Springy feedback for every control. Delegated, so new pieces get it too.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const SPRING = "cubic-bezier(.34, 1.6, .64, 1)";
  const STILL = ".icons, .theme-toggle, .picker, .top-link";

  const squash = (el, depth = 0.09) =>
    el.animate(
      { scale: [1, 1 - depth, 1 + depth * 0.7, 1 - depth * 0.25, 1] },
      { duration: 460, easing: "ease-out" },
    );

  // where the selection was before the page's own click handler moved it
  let from = null;
  document.addEventListener("click", (e) => {
    const tab = e.target.closest?.(".drawably-tabs > button");
    from = tab && tab.parentElement.querySelector('[aria-selected="true"]')?.getBoundingClientRect();
  }, true);

  document.addEventListener("click", (e) => {
    const button = e.target.closest?.("button");
    if (!button || button.closest(STILL) || button.disabled) return;
    squash(button);

    if (from && button.matches(".drawably-tabs > button")) {
      const to = button.getBoundingClientRect();
      const line = button.querySelector(".drawably-svg");
      if (line && from.left !== to.left) {
        line.style.transformOrigin = "left center";
        line.animate(
          { transform: [`translateX(${from.left - to.left}px) scaleX(${from.width / to.width})`, "none"] },
          { duration: 520, easing: "cubic-bezier(.34, 1.35, .64, 1)" },
        );
      }
    }

    if (button.matches(".drawably-pager > button")) {
      button.querySelectorAll(".drawably-blob").forEach((blob) => {
        blob.style.transformBox = "fill-box";
        blob.style.transformOrigin = "center";
        blob.animate({ scale: [0.2, 1] }, { duration: 420, easing: SPRING });
      });
    }
  });

  document.addEventListener("change", (e) => {
    const input = e.target;
    if (input.matches('[type="range"], .picker input')) return;
    const host = input.closest(".drawably-chip") ?? input.closest(".drawably-host") ?? input.parentElement;
    squash(host, input.matches('[type="checkbox"], [type="radio"]') ? 0.22 : 0.05);
  });

  document.addEventListener("focusin", (e) => {
    if (!e.target.matches('textarea, input:not([type="checkbox"], [type="radio"], [type="range"])') || e.target.closest(STILL)) return;
    e.target.parentElement.animate({ scale: [1, 1.05, 1] }, { duration: 380, easing: SPRING });
  });
})();
