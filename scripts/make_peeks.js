// Renders the 3:2 hover-preview images in img/peek/ from real screens and page content.
// Needs the site served on :8080 (python3 scripts/serve.py) and Playwright.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "img", "peek");
const BASE = "http://localhost:8080";
const W = 900, H = 600;

const cover = (file, pos = "center") =>
  `<div style="width:${W}px;height:${H}px;background:#f3f2ef url(${BASE}${file}) ${pos}/cover no-repeat"></div>`;

const terminal = (bg, title, code) => `
<div style="width:${W}px;height:${H}px;background:url(${BASE}${bg}) center/cover;display:grid;place-items:center;font-family:ui-monospace,Menlo,monospace">
  <div style="width:760px;border-radius:18px;background:#121212;box-shadow:0 24px 60px rgba(0,0,0,.35);overflow:hidden">
    <div style="display:flex;align-items:center;gap:8px;padding:14px 18px;background:#1e1e1e">
      <i style="width:12px;height:12px;border-radius:50%;background:#ff5f57"></i><i style="width:12px;height:12px;border-radius:50%;background:#febc2e"></i><i style="width:12px;height:12px;border-radius:50%;background:#28c840"></i>
      <span style="margin-left:10px;color:#8a8a8a;font-size:15px">${title}</span>
    </div>
    <pre style="margin:0;padding:22px 26px 26px;color:#e8e6e1;font-size:20px;line-height:30px;white-space:pre;overflow:hidden;height:330px">${code}</pre>
  </div>
</div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const shot = async (name, html) => {
    await p.goto(`${BASE}/ds-eval`, { waitUntil: "domcontentloaded" });
    await p.setContent(`<body style="margin:0">${html}</body>`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 84 });
  };

  await shot("pulse-ui", `<div style="width:${W}px;height:${H}px;background:#f6f6f6 url(${BASE}/img/pulse-ui/overview.jpg) 80% 50%/230% auto no-repeat"></div>`);
  await shot("open-social", cover("/img/open-social/screens.jpg"));
  await shot("intent-os", cover("/img/demos/intent-os-1.jpg"));

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const firstCode = async (slug) => {
    await p.goto(`${BASE}/${slug}`, { waitUntil: "networkidle" });
    return p.evaluate(() => {
      const all = [...document.querySelectorAll(".prose pre code")].map((c) => c.textContent);
      return all.sort((a, b) => Math.min(b.split("\n").length, 10) - Math.min(a.split("\n").length, 10))[0];
    });
  };
  const tools = {
    "agent-ui": ["/img/gen/agent-ui.jpg", "agent-ui"],
    "figma-to-design-md": ["/img/gen/figma-to-design-md.jpg", "figma-to-design-md"],
    "ds-lint": ["/img/gen/ds-lint.jpg", "ds-lint"],
    "ds-coverage": ["/img/gen/ds-coverage.jpg", "ds-coverage"],
  };
  for (const [slug, [bg, title]] of Object.entries(tools)) {
    const code = (await firstCode(slug)).split("\n").slice(0, 10).map((l) => (l.length > 44 ? l.slice(0, 43) + "…" : l)).join("\n");
    await shot(slug, terminal(bg, title, esc(code)));
  }

  // ds-eval: the real headline-metric block on its gradient cover
  await p.goto(`${BASE}/ds-eval`, { waitUntil: "networkidle" });
  const stat = await p.evaluate(() => document.querySelector(".case-stat").outerHTML);
  await p.setContent(
    `<link rel="stylesheet" href="${BASE}/style.css"><body style="margin:0"><div class="prose" style="margin:0;width:${W}px;height:${H}px;display:grid;place-items:center;background:url(${BASE}/img/gen/ds-eval.jpg) center/cover">` +
      `<div style="width:780px;padding:8px 36px;border-radius:22px;background:#fdfdfc;box-shadow:0 24px 60px rgba(0,0,0,.22);transform:scale(1.0)">${stat.replace('class="case-stat"', 'class="case-stat" style="margin:0;border:0;padding:30px 0"')}</div></div></body>`,
    { waitUntil: "networkidle" }
  );
  await p.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, "ds-eval.jpg"), type: "jpeg", quality: 84 });

  // ui-lab: the real page
  const c2 = await b.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 0.75, colorScheme: "dark" });
  const q = await c2.newPage();
  await q.goto(`${BASE}/ui-lab`, { waitUntil: "networkidle" });
  await q.waitForTimeout(800);
  await q.screenshot({ path: path.join(OUT, "ui-lab.jpg"), type: "jpeg", quality: 84 });

  // articles: their own cover art, cropped to 3:2
  const arts = {
    "site-for-agents": "/assets/site-for-agents.jpg",
    "agent-experience": "/assets/agent-experience.jpg",
    "apres-prompt": "/assets/apres-prompt.jpg",
    "ai-changes-processes": "/assets/ai-processes-agents.png",
  };
  for (const [slug, f] of Object.entries(arts)) await shot(slug, cover(f));

  await b.close();
})();
