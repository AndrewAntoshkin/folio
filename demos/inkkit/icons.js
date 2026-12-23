// Icon shapes: Tabler Icons (MIT), see LICENSE.tabler.txt. Drawn here with a slightly uneven pen. Icons stay still.
const SHAPES = {"arrow-back-up": ["M9 14l-4 -4l4 -4", "M5 10h11a4 4 0 1 1 0 8h-1"], "arrow-down": ["M12 5l0 14", "M18 13l-6 6", "M6 13l6 6"], "arrow-forward-up": ["M15 14l4 -4l-4 -4", "M19 10h-11a4 4 0 1 0 0 8h1"], "bell": ["M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6", "M9 17v1a3 3 0 0 0 6 0v-1"], "bookmark": ["M18 7v14l-6 -4l-6 4v-14a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4"], "check": ["M5 12l5 5l10 -10"], "command": ["M7 9a2 2 0 1 1 2 -2v10a2 2 0 1 1 -2 -2h10a2 2 0 1 1 -2 2v-10a2 2 0 1 1 2 2h-10"], "copy": ["M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666", "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"], "download": ["M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2", "M7 11l5 5l5 -5", "M12 4l0 12"], "heart": ["M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"], "home": ["M5 12l-2 0l9 -9l9 9l-2 0", "M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7", "M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"], "mail": ["M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10", "M3 7l9 6l9 -6"], "moon": ["M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008"], "pencil": ["M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4", "M13.5 6.5l4 4"], "plus": ["M12 5l0 14", "M5 12l14 0"], "refresh": ["M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4", "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"], "search": ["M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0", "M21 21l-6 -6"], "send": ["M10 14l11 -11", "M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5"], "settings": ["M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065", "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"], "star": ["M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245"], "sun": ["M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0", "M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7"], "trash": ["M4 7l16 0", "M10 11l0 6", "M14 11l0 6", "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12", "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"], "user": ["M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0", "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"], "x": ["M18 6l-12 12", "M6 6l12 12"]};

export const iconNames = Object.keys(SHAPES);

const NS = "http://www.w3.org/2000/svg";
const newSeed = () => 1 + ((Math.random() * 1e9) | 0);
const random = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

// split a path into pen strokes, each a list of evenly spaced points
function strokes(d) {
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  const count = Math.max(2, Math.ceil(length / 0.6));
  const step = length / count;
  const out = [[]];
  let prev;
  for (let i = 0; i <= count; i++) {
    const p = path.getPointAtLength(i * step);
    if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) > step * 1.6) out.push([]);
    out.at(-1).push(p);
    prev = p;
  }
  return out.filter((s) => s.length > 1);
}

function sketch(name, seed) {
  const rnd = random(seed);
  return SHAPES[name].flatMap(strokes).map((points) => {
    const [a, b] = [rnd() * 6.3, rnd() * 6.3];
    const d = points
      .map((p, i) => {
        const x = p.x + 0.16 * Math.sin(i * 0.28 + a);
        const y = p.y + 0.16 * Math.sin(i * 0.25 + b);
        return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    return path;
  });
}

/** Puts a hand-drawn icon inside `el` (at the start, or at the end with `after`). */
export function drawIcon(el, name, { seed = newSeed(), after = false } = {}) {
  if (!SHAPES[name]) throw new Error(`inkkit: unknown icon "${name}"`);
  const host = document.createElement("span");
  host.className = "ink-i";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "ink-icon");
  const look = { viewBox: "0 0 24 24", width: "1.2em", height: "1.2em", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" };
  for (const [k, v] of Object.entries(look)) svg.setAttribute(k, v);
  svg.setAttribute("aria-hidden", "true");
  svg.append(...sketch(name, seed));
  host.append(svg);
  el[after ? "append" : "prepend"](host);
  const resketch = (next = newSeed()) => svg.replaceChildren(...sketch(name, next));
  return { resketch, destroy: () => host.remove() };
}
