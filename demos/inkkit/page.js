import { ink } from "./inkkit.js?v=6";

const $ = (s) => document.querySelector(s);
const each = (s, fn) => document.querySelectorAll(s).forEach(fn);

const icon = (s, name) => ink.icon($(s), name);

icon("#del", "trash");
icon("#ok", "check");
icon("#retry", "refresh");
icon("#rewrite", "refresh");
icon("[data-copy=agent]", "copy");
each(".code [data-copy]", (el) => ink.icon(el, "copy"));

document.fonts.load('16px "Pangolin"', 'Аяaz').finally(() => {
  ink.button($("#done"), { variant: "solid" });
  ink.button($("#cancel"));
  ink.button($("#save"), { variant: "scribble" });
  ink.button($("#wait"), { state: "loading" });
  ink.button($("#retry"), { state: "error" });
  ink.button($("#ok"), { variant: "solid", state: "success" });
  ink.button($("#del"), { tone: "danger" });
  each(".radio", (el) => ink.radio(el));
  ink.checkbox($("#check"));
  ink.toggle($("#tog"));
  ink.input($("#name"));
  ink.textarea($("#msg"));
  ink.select($("#tool"));
  ink.divider($("#rule"));
  ink.highlight($("#fresh"), { fill: "#ff4b1f" });
  // на узком экране подсказка скрыта, и стрелка тянулась бы из угла
  if ($("#hint").offsetParent) ink.arrow($("#hint"), $("#done"), { stroke: "#ff4b1f" });
  each(".code, .calls li", (el) => ink.card(el));
});

const usage = `import { ink } from "./inkkit.js";
// в HTML: <link rel="stylesheet" href="vendor/style.css">

ink.button(done, { variant: "solid" });
ink.toggle(wrap, { seed: 42 });`;

const agent = `# inkkit\n\nHand-drawn UI over real HTML controls. A new seeded stroke on every mount.\n\n\`\`\`js\n${usage}\n\`\`\`\n\nink.<name>(el, { seed, roughness, stroke, fill, width }) returns { resketch(seed), destroy() }.\nink.arrow(from, to) and ink.tooltip(tip, target) take two elements.\n`;

const install = `<link rel="stylesheet" href="vendor/style.css">
<script type="module">
  import { ink } from "./inkkit.js";
</script>`;
const texts = { install, usage, agent };
each("[data-copy]", (btn) =>
  btn.addEventListener("click", async () => {
    const slot = btn.querySelector("[data-label]") ?? btn;
    const label = slot.textContent;
    try {
      await navigator.clipboard.writeText(texts[btn.dataset.copy]);
      slot.textContent = "скопировано";
    } catch {
      slot.textContent = "не скопировалось";
    }
    setTimeout(() => (slot.textContent = label), 1400);
  }),
);

const links = [...document.querySelectorAll(".toc a")];
new IntersectionObserver(([e]) => $(".toc").classList.toggle("is-in", !e.isIntersecting), { threshold: 0.05 }).observe($("#top"));
const spy = new IntersectionObserver(
  (entries) => {
    const hit = entries.find((e) => e.isIntersecting);
    if (hit) links.forEach((a) => (a.hash === `#${hit.target.id}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  },
  { rootMargin: "-40% 0px -45% 0px" },
);
links.forEach((a) => spy.observe($(a.hash)));
