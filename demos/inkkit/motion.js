// Replaces the 3-frame flicker with continuous motion on every sketch on the page:
// lines breathe, a re-sketch flows from the old shape, and the pen gets livelier near the cursor.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const NUM = /-?\d*\.?\d+/g;
  const PERIOD = 2600;
  const sketches = new Map(); // svg -> { layers, visible, phase }
  const pointer = { x: -1e4, y: -1e4 };
  window.penEnergy = 1.6;

  const spline = (a, b, c, d, t) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t);
  const frameOf = (p) => p.dataset.i ?? p.getAttribute("class")?.match(/^f(\d)$/)?.[1];

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = sketches.get(e.target);
      if (s) s.visible = e.isIntersecting;
    }
  });

  function read(svg, now) {
    const paths = [...svg.children].filter((p) => p.tagName === "path");
    const layers = [];
    for (let i = 0; i < paths.length; i++) {
      if (frameOf(paths[i]) !== "0" || frameOf(paths[i + 1] ?? paths[i]) !== "1") continue;
      const set = paths.slice(i, i + 3);
      const nums = set.map((p) => (p.getAttribute("d").match(NUM) ?? []).map(Number));
      if (set.length < 3 || !nums.every((n) => n.length === nums[0].length)) continue;
      const [head, ...rest] = set;
      head.style.animation = "none";
      head.style.opacity = "1";
      rest.forEach((p) => (p.style.display = "none"));
      const host = svg.parentNode;
      host.__ink ??= [];
      const key = layers.length;
      const from = host.__ink[key]?.length === nums[0].length ? host.__ink[key] : null;
      layers.push({
        path: head,
        parts: set[0].getAttribute("d").split(NUM),
        nums,
        base: nums[0].map((v, k) => (v + nums[1][k] + nums[2][k]) / 3),
        host,
        key,
        from,
        born: now,
      });
    }
    return layers;
  }

  function draw(s, now, energy) {
    const phase = ((now / PERIOD + s.phase) % 1) * 3;
    const i = Math.floor(phase);
    const t = phase - i;
    for (const l of s.layers) {
      const [a, b, c, d] = [l.nums[(i + 2) % 3], l.nums[i], l.nums[(i + 1) % 3], l.nums[(i + 2) % 3]];
      const morph = l.from ? Math.max(0, Math.min(1, (now - l.born) / 450)) : 1;
      const ease = 1 - (1 - morph) ** 3;
      const out = l.base.map((base, k) => {
        const v = base + (spline(a[k], b[k], c[k], d[k], t) - base) * energy;
        return ease < 1 ? l.from[k] + (v - l.from[k]) * ease : v;
      });
      if (morph === 1) l.from = null;
      l.host.__ink[l.key] = out;
      let path = l.parts[0];
      for (let k = 0; k < out.length; k++) path += out[k].toFixed(2) + l.parts[k + 1];
      l.path.setAttribute("d", path);
    }
  }

  function adopt(svg) {
    const now = performance.now();
    const old = sketches.get(svg);
    const s = { layers: read(svg, now), visible: old?.visible ?? true, phase: old?.phase ?? Math.random() };
    sketches.set(svg, s);
    if (!old) io.observe(svg);
    draw(s, now, window.penEnergy);
  }

  const SKETCH = "svg.drawably-svg, svg.ink";
  new MutationObserver((records) => {
    const dirty = new Set();
    for (const r of records) {
      if (r.target.matches?.(SKETCH)) dirty.add(r.target);
      for (const n of r.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.matches(SKETCH)) dirty.add(n);
        n.querySelectorAll?.(SKETCH).forEach((x) => dirty.add(x));
      }
    }
    dirty.forEach(adopt);
  }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll(SKETCH).forEach(adopt);

  addEventListener("pointermove", (e) => ((pointer.x = e.clientX), (pointer.y = e.clientY)), { passive: true });

  let last = 0;
  (function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 32) return;
    last = now;
    for (const [svg, s] of sketches) {
      if (!svg.isConnected) {
        io.unobserve(svg);
        sketches.delete(svg);
        continue;
      }
      if (!s.visible || !s.layers.length) continue;
      const r = svg.getBoundingClientRect();
      const dx = Math.max(r.left - pointer.x, 0, pointer.x - r.right);
      const dy = Math.max(r.top - pointer.y, 0, pointer.y - r.bottom);
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / 140);
      draw(s, now, window.penEnergy * (1 + near * 1.4));
    }
  })(0);
})();
