/* copy link */
(() => {
  const b = document.querySelector(".copy");
  if (!b) return;
  let t;
  b.addEventListener("click", async () => {
    const url = b.hasAttribute("data-hash") ? location.href : location.href.split("#")[0];
    try { await navigator.clipboard.writeText(url); }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    const en = document.documentElement.lang === "en";
    b.classList.add("done");
    b.setAttribute("aria-label", en ? "Link copied" : "Ссылка скопирована");
    clearTimeout(t);
    t = setTimeout(() => { b.classList.remove("done"); b.setAttribute("aria-label", en ? "Copy link" : "Скопировать ссылку"); }, 1800);
  });
})();

/* copy buttons for install commands and prompts */
(() => {
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
  };
  document.querySelectorAll(".cp").forEach((b) => {
    let t;
    b.addEventListener("click", async () => {
      await copyText(b.closest(".cmd").querySelector("code").textContent);
      b.classList.add("done");
      b.setAttribute("aria-label", b.dataset.done);
      clearTimeout(t);
      t = setTimeout(() => { b.classList.remove("done"); b.setAttribute("aria-label", b.dataset.label); }, 1800);
    });
  });
})();

/* v2 section pages: dash TOC (current section + dock-like magnification on hover, one floating label) */
(() => {
  const nav = document.querySelector(".toc");
  if (!nav) return;
  const links = [...nav.querySelectorAll("a")];
  const map = links
    .map((a) => ({ a, el: document.getElementById(a.getAttribute("href").slice(1)) }))
    .filter((x) => x.el);

  /* current section */
  let frame = 0;
  const update = () => {
    frame = 0;
    const line = innerHeight * 0.32;
    let cur = map[0];
    for (const m of map) if (m.el.getBoundingClientRect().top <= line) cur = m;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = map[map.length - 1];
    for (const m of map) m.a.classList.toggle("on", m === cur);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();

  /* hover: scale by distance from the hovered dash, label follows it */
  const SCALE = [1, 0.72, 0.58, 0.44];
  const tip = document.createElement("div");
  tip.className = "toc-tip";
  tip.setAttribute("aria-hidden", "true");
  document.body.appendChild(tip);

  const reset = () => {
    nav.classList.remove("hovering");
    links.forEach((a) => { a.classList.remove("hv"); a.firstElementChild.style.removeProperty("--s"); });
    tip.classList.remove("show");
  };
  const focusOn = (i) => {
    nav.classList.add("hovering");
    links.forEach((a, j) => {
      a.classList.toggle("hv", j === i);
      a.firstElementChild.style.setProperty("--s", SCALE[Math.min(Math.abs(j - i), SCALE.length - 1)]);
    });
    const r = links[i].getBoundingClientRect();
    tip.textContent = links[i].dataset.label;
    tip.style.top = r.top + r.height / 2 + "px";
    tip.style.left = r.left - 12 + "px";
    tip.classList.add("show");
  };
  links.forEach((a, i) => {
    a.addEventListener("pointerenter", () => focusOn(i));
    a.addEventListener("focus", () => focusOn(i));
    a.addEventListener("blur", reset);
  });
  nav.addEventListener("pointerleave", reset);
})();
