// The liveliness slider: a line that is calm on the left and restless on the right.
// The real <input> stays on top, invisible, so mouse and keyboard work as usual.
const input = document.getElementById("energy");
const NS = "http://www.w3.org/2000/svg";
const W = 168;
const H = 30;
const R = 11; // half of the native thumb, so drawing and input line up

const wave = (x) => {
  const t = (x - R) / (W - 2 * R);
  return H / 2 + Math.sin(t * t * 21) * 5.5 * t;
};

// three slightly different takes on one shape; motion.js makes them breathe
function sketch(name, width, height, points) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", `ink energy-${name}`);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("aria-hidden", "true");
  for (let frame = 0; frame < 3; frame++) {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("class", `f${frame}`);
    path.setAttribute(
      "d",
      points
        .map(([x, y], i) => {
          const dx = Math.sin(i * 1.7 + frame * 2.1) * 0.35;
          const dy = Math.sin(i * 0.9 + frame * 2.6) * 0.55;
          return `${i ? "L" : "M"}${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}`;
        })
        .join(" "),
    );
    svg.append(path);
  }
  return svg;
}

const line = Array.from({ length: (W - 2 * R) / 3 + 1 }, (_, i) => [R + i * 3, wave(R + i * 3)]);
// a loop and a half, the way a hand fills in a dot
const dot = Array.from({ length: 40 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2 - 2;
  const r = 8 - (i / 40) * 1.6;
  return [11 + Math.cos(a) * r, 11 + Math.sin(a) * r];
});

const box = document.createElement("span");
box.className = "energy";
input.replaceWith(box);
const fill = document.createElement("span");
fill.className = "energy-done";
fill.append(sketch("fill", W, H, line));
const knob = sketch("knob", 22, 22, dot);
box.append(sketch("track", W, H, line), fill, knob, input);

function place() {
  const x = R + ((input.value - input.min) / (input.max - input.min)) * (W - 2 * R);
  fill.style.width = `${x}px`;
  knob.style.transform = `translate(${x - 11}px, ${wave(x) - 11}px)`;
}
input.addEventListener("input", place);
place();
