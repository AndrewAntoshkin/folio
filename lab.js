/* v2 UI Lab: keep the picked experiment in view in the list, names under prev / next */
(() => {
  const rail = document.querySelector(".lab-rail");
  const items = rail ? [...rail.querySelectorAll(".lab-item")] : [];
  if (!items.length) return;
  /* replay button: icon instead of the "Запустить" label */
  const play = document.querySelector(".pg-play");
  if (play) {
    play.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>';
    play.setAttribute("aria-label", document.documentElement.lang === "en" ? "Play again" : "Запустить заново");
    play.addEventListener("click", () => {
      play.classList.remove("spin"); void play.offsetWidth; play.classList.add("spin");
      setTimeout(() => play.classList.remove("spin"), 600);
    });
  }
  const name = (a) => a.querySelector(".lab-title").textContent;

  const label = (btn, kind, text) => {
    let s = btn.querySelector("span");
    if (!s) { btn.insertAdjacentHTML("beforeend", "<span></span><b></b>"); s = btn.querySelector("span"); }
    s.textContent = kind;
    const b = btn.querySelector("b");
    b.textContent = text || "";
    b.style.fontWeight = "400";
  };
  let seen = null;
  const sync = () => {
    const i = items.findIndex((a) => a.classList.contains("is-on"));
    const prev = document.querySelector(".lv-arrow:first-child"), next = document.querySelector(".lv-arrow:last-child");
    if (i < 0 || !prev || !next) return;
    const en = document.documentElement.lang === "en";
    label(prev, en ? "Back" : "Назад", items[i - 1] && name(items[i - 1]));
    label(next, en ? "Next" : "Дальше", items[i + 1] && name(items[i + 1]));
    const slug = items[i].dataset.slug;
    if (seen && slug !== seen) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    seen = slug;
    const box = rail.getBoundingClientRect(), r = items[i].getBoundingClientRect();
    const pad = 12;
    if (r.top < box.top + pad) rail.scrollTop += r.top - box.top - pad;
    else if (r.bottom > box.bottom - pad) rail.scrollTop += r.bottom - box.bottom + pad;
  };
  new MutationObserver(sync).observe(rail, { subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("load", sync);
  sync();
})();
