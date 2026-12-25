/* /oklch article: every swatch and number is computed here, nothing is a picture */
(() => {
  const $ = (id) => document.getElementById(id);
  const en = document.documentElement.lang === "en";
  const t = (ru, english) => (en ? english : ru);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── colour maths (OKLab, Björn Ottosson) ── */
  const enc = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const dec = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const clamp = (v) => Math.min(1, Math.max(0, v));

  const labToLin = (L, a, b) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
  };
  const lin = (L, C, H) => labToLin(L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180));
  const toP3 = ([r, g, b]) => [
    0.8224621 * r + 0.177538 * g,
    0.0331941 * r + 0.9668058 * g,
    0.0170827 * r + 0.0723974 * g + 0.9105199 * b,
  ];
  /* tight lower bound: near black a looser one lets impossible chroma through */
  const fits = (rgb) => rgb.every((v) => v >= -1e-9 && v <= 1.000001);
  const maxC = (L, H, p3) => {
    let lo = 0, hi = 0.45;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      const c = lin(L, mid, H);
      if (fits(p3 ? toP3(c) : c)) lo = mid; else hi = mid;
    }
    return lo;
  };
  /* sRGB 0..1, chroma reduced until the colour fits */
  const rgbOf = (L, C, H) => lin(L, Math.min(C, maxC(L, H)), H).map((v) => clamp(enc(clamp(v))));
  const css = (rgb) => `rgb(${rgb.map((v) => Math.round(v * 255)).join(" ")})`;
  const hex = (rgb) => "#" + rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
  const lum = (rgb) => { const [r, g, b] = rgb.map(dec); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const lstar = (rgb) => { const y = lum(rgb); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
  const contrastWhite = (rgb) => 1.05 / (lum(rgb) + 0.05);
  const hsl = (h, s, l) => {
    const a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)];
  };
  const hueOfHsl = ([r, g, b]) => {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (!d) return 0;
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  };
  const num = (v, d = 2) => String(+v.toFixed(d));

  /* run a loop only while the figure is on screen */
  const whileVisible = (el, step) => {
    let raf = 0, prev = 0;
    const tick = (now) => { step(Math.min(50, now - prev)); prev = now; raf = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { prev = performance.now(); raf = requestAnimationFrame(tick); }
    }).observe(el);
  };
  const once = (el, fn, threshold = 0.3) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };
  const press = (buttons, active) => buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === active)));
  const copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); done(true); } catch (e) { done(false); }
  };

  /* ── 1. hero: capsules float at their perceived lightness while hues rotate ── */
  (() => {
    const count = matchMedia("(max-width: 600px)").matches ? 12 : 18;
    const rows = [
      { el: $("hr-hsl"), at: (h) => hsl(h, 0.8, 0.55) },
      { el: $("hr-ok"), at: (h) => rgbOf(0.72, 0.12, h) },
    ];
    rows.forEach((r) => {
      const field = r.el.querySelector(".hr-field");
      r.caps = Array.from({ length: count }, () => field.appendChild(document.createElement("i")));
      const all = Array.from({ length: 360 }, (_, h) => lstar(r.at(h)));
      r.el.querySelector(".hr-head span").textContent = `${t("разброс светлоты", "lightness spread")} ${Math.round(Math.max(...all) - Math.min(...all))}`;
    });

    let phase = 20, gray = 0, grayTo = 0, lift = reduced ? 1 : 0, liftTo = lift, playing = !reduced, dirty = true;
    const draw = () => {
      rows.forEach((r) => r.caps.forEach((cap, i) => {
        const rgb = r.at((phase + (i * 360) / count) % 360);
        const y = enc(lum(rgb));
        cap.style.backgroundColor = css(rgb.map((v) => v + (y - v) * gray));
        cap.style.transform = `translateY(${((65 - lstar(rgb)) * 1.25 * lift).toFixed(2)}px)`;
      }));
    };
    draw();
    once($("hero"), () => { liftTo = 1; });
    whileVisible($("hero"), (dt) => {
      const k = reduced ? 1 : Math.min(1, dt / 220);
      if (playing) { phase = (phase + dt * 0.012) % 360; dirty = true; }
      if (Math.abs(grayTo - gray) > 0.001 || Math.abs(liftTo - lift) > 0.001) {
        gray += (grayTo - gray) * k;
        lift += (liftTo - lift) * k * 0.6;
        dirty = true;
      }
      if (dirty) { draw(); dirty = false; }
    });

    const bg = $("hero-gray"), bp = $("hero-play");
    bg.addEventListener("click", () => {
      grayTo = grayTo ? 0 : 1;
      bg.setAttribute("aria-pressed", String(!!grayTo));
    });
    const label = () => { bp.textContent = playing ? t("Пауза", "Pause") : t("Запустить", "Play"); };
    bp.addEventListener("click", () => { playing = !playing; label(); });
    label();
  })();

  /* ── 2. picker ── */
  (() => {
    const l = $("pk-l"), c = $("pk-c"), h = $("pk-h");
    /* smooth inside the gamut, a hard edge where sRGB ends */
    const track = (input, at, gamut) => {
      const stops = [];
      let prev = null;
      for (let i = 0; i <= 60; i++) {
        const v = +input.min + (i / 60) * (input.max - input.min);
        const [L, C, H] = at(v);
        const out = gamut && C > maxC(L, H) + 0.002;
        const color = out ? "#25262a" : css(rgbOf(L, C, H));
        const pos = ((i / 60) * 100).toFixed(2) + "%";
        if (prev && prev.out !== out) stops.push(`${prev.color} ${pos}`);
        stops.push(`${color} ${pos}`);
        prev = { out, color };
      }
      input.style.setProperty("--track", `linear-gradient(90deg, ${stops.join(",")})`);
    };
    const update = () => {
      const L = +l.value, C = +c.value, H = +h.value;
      const out = C > maxC(L, H) + 0.002;
      const rgb = rgbOf(L, C, H);
      $("pk-sw").style.background = css(rgb);
      $("pk-code").textContent = `oklch(${num(L, 3)} ${num(C, 3)} ${H})`;
      $("pk-hex").textContent = hex(rgb);
      $("pk-gm").textContent = out ? t("Вне sRGB, показан ближайший цвет", "Outside sRGB, showing the closest color") : t("Помещается в sRGB", "Fits in sRGB");
      $("pk-lo").textContent = num(L);
      $("pk-co").textContent = num(C, 3);
      $("pk-ho").textContent = H + "°";
      track(l, (v) => [v, C, H], true);
      track(c, (v) => [L, v, H], true);
      track(h, (v) => [L, C, v], false);
    };
    [l, c, h].forEach((i) => i.addEventListener("input", update));
    update();
  })();

  /* ── 3. buttons ── */
  (() => {
    const input = $("btn-l");
    const names = t(["Удалить", "Готово", "Открыть", "В избранное"], ["Delete", "Done", "Open", "Favorite"]);
    const okH = [28, 150, 262, 325], hslH = [35, 130, 230, 310];
    const make = (row) => names.map((n) => {
      const el = document.createElement("div");
      el.className = "bt-x";
      el.innerHTML = `<em>${n}</em><small></small>`;
      row.append(el);
      return el;
    });
    const ok = make($("btn-ok")), hs = make($("btn-hsl"));
    const paint = (el, rgb) => {
      const k = contrastWhite(rgb);
      el.firstChild.style.backgroundColor = css(rgb);
      el.lastChild.textContent = k.toFixed(1) + ":1";
      el.classList.toggle("low", k < 4.5);
    };
    const update = () => {
      const v = +input.value / 100;
      ok.forEach((el, i) => paint(el, rgbOf(v, 0.14, okH[i])));
      hs.forEach((el, i) => paint(el, hsl(hslH[i], 0.75, v)));
      $("btn-lo").textContent = input.value + "%";
    };
    input.addEventListener("input", update);
    update();
  })();

  /* ── 4. shade ramp and tokens ── */
  (() => {
    const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    const Ls = [0.975, 0.945, 0.89, 0.82, 0.73, 0.64, 0.56, 0.48, 0.4, 0.32, 0.24];
    const Cs = [0.08, 0.18, 0.36, 0.58, 0.82, 1, 1, 0.9, 0.76, 0.6, 0.45];
    const Hl = [97, 94, 87, 77, 66, 55, 47, 39, 31, 23, 15];
    const input = $("ramp-h"), said = $("ramp-said");
    let values = [];
    const all = () => values.map((v) => `--brand-${v.s}: ${v.text};`).join("\n");
    const say = (text) => (ok) => { said.textContent = ok ? `${t("Скопировано", "Copied")}: ${text}` : text; };

    const make = (box, tag) => steps.map((s, n) => {
      const el = document.createElement(tag);
      if (tag === "button") el.type = "button";
      el.style.setProperty("--n", n);
      el.innerHTML = tag === "button" ? `<i></i>${s}` : "<i></i>";
      box.append(el);
      return el;
    });
    const ok = make($("ramp-ok"), "button"), hs = make($("ramp-hsl"), "span");
    const rows = steps.map((s, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<button type="button"><i></i><span>--brand-${s}</span><em></em></button>`;
      $("tokens").append(li);
      li.firstChild.addEventListener("click", () => copy(values[i].text, say(values[i].text)));
      return li.firstChild;
    });

    const update = () => {
      const H = +input.value;
      const hh = hueOfHsl(rgbOf(0.64, 0.17, H));
      values = steps.map((s, i) => {
        const C = Math.min(0.19 * Cs[i], maxC(Ls[i], H));
        return { s, L: Ls[i], C, text: `oklch(${num(Ls[i], 3)} ${num(Math.floor(C * 1000) / 1000, 3)} ${H})` };
      });
      values.forEach((v, i) => {
        const color = css(rgbOf(v.L, v.C, H));
        ok[i].firstChild.style.backgroundColor = color;
        ok[i].setAttribute("aria-label", `${t("Скопировать", "Copy")} ${v.text}`);
        hs[i].firstChild.style.backgroundColor = css(hsl(hh, 0.8, Hl[i] / 100));
        rows[i].firstChild.style.backgroundColor = color;
        rows[i].lastChild.textContent = v.text;
      });
      $("ramp-ho").textContent = H + "°";
    };
    ok.forEach((el, i) => el.addEventListener("click", () => copy(values[i].text, say(values[i].text))));
    $("tk-copy").addEventListener("click", (e) => {
      const b = e.currentTarget;
      copy(all(), (done) => {
        b.textContent = done ? t("Скопировано", "Copied") : t("Не удалось", "Failed");
        setTimeout(() => { b.textContent = t("Скопировать", "Copy"); }, 1600);
      });
    });
    input.addEventListener("input", update);
    update();
    once($("scale"), () => $("scale").classList.add("in"));
  })();

  /* ── 5. real Agent UI tokens ── */
  (() => {
    const tokens = [
      ["background", 0.99, 0.115],
      ["card", 1, 0.175],
      ["muted", 0.955, 0.21],
      ["muted-fg", 0.52, 0.68],
      ["primary", 0.205, 0.922],
      ["foreground", 0.145, 0.985],
    ];
    const box = $("levels"), btns = [...document.querySelectorAll("#tokens-fig [data-theme]")];
    const els = tokens.map(([name], n) => {
      const el = document.createElement("div");
      el.className = "lv-x";
      el.style.setProperty("--n", n);
      const short = { background: "bg", "muted-fg": "m-fg", foreground: "fg" }[name] || name;
      el.innerHTML = `<div class="lv-track"><i></i></div><b></b><span data-short="${short}">${name}</span>`;
      box.append(el);
      return el;
    });
    let theme = 2, shown = false;
    const update = () => {
      box.style.backgroundColor = `oklch(${tokens[0][theme]} 0 0)`;
      box.style.color = theme === 1 ? "#222" : "#ddd";
      els.forEach((el, i) => {
        const L = tokens[i][theme], dot = el.querySelector("i"), room = dot.parentElement.clientHeight - dot.offsetHeight;
        dot.style.transform = `translateY(${((1 - (shown ? L : 0.5)) * room).toFixed(1)}px)`;
        dot.style.backgroundColor = `oklch(${L} 0 0)`;
        el.querySelector("b").textContent = num(L, 3);
      });
    };
    btns.forEach((b) => b.addEventListener("click", () => {
      theme = b.dataset.theme === "dark" ? 2 : 1;
      press(btns, b);
      update();
    }));
    addEventListener("resize", update);
    update();
    once(box, () => { shown = true; update(); });
  })();

  /* ── 6. gradients ── */
  (() => {
    const pairs = [
      [t("Синий и жёлтый", "Blue and yellow"), "#2f5bff", "#ffd21f"],
      [t("Красный и зелёный", "Red and green"), "#ff3b30", "#19c37d"],
      [t("Фиолетовый и оранжевый", "Purple and orange"), "#7c3aed", "#ff8a00"],
    ];
    const modes = [["sRGB", "srgb"], ["OKLab", "oklab"], ["OKLCH", "oklch"]];
    const rgbFromHex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
    const lab = (rgb) => {
      const [r, g, b] = rgb.map(dec);
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
      const m = Math.cbrt(0.211903495 * r + 0.6806995451 * g + 0.1073969566 * b);
      const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
      ];
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const at = (mode, a, b, t) => {
      if (mode === "srgb") return a.map((v, i) => lerp(v, b[i], t));
      const x = lab(a), y = lab(b);
      if (mode === "oklab") return labToLin(...x.map((v, i) => lerp(v, y[i], t))).map((v) => clamp(enc(clamp(v))));
      const pol = ([L, p, q]) => [L, Math.hypot(p, q), (Math.atan2(q, p) * 180) / Math.PI];
      const m = pol(x), n = pol(y);
      const dh = ((n[2] - m[2] + 540) % 360) - 180;
      return rgbOf(lerp(m[0], n[0], t), lerp(m[1], n[1], t), m[2] + dh * t);
    };
    const box = $("grads"), tabs = $("gr-pairs");
    let pair = 0, time = 0, held = null;
    const rows = modes.map(([name, mode]) => {
      const el = document.createElement("div");
      el.className = "gr";
      el.innerHTML = `<b>${name}</b><div class="gr-track"><i></i></div>`;
      box.append(el);
      const track = el.lastChild;
      track.addEventListener("pointermove", (e) => {
        const r = track.getBoundingClientRect();
        held = clamp((e.clientX - r.left) / r.width);
        move(held);
      });
      track.addEventListener("pointerleave", () => { held = null; });
      return { mode, track, dot: track.firstChild };
    });
    const move = (t) => {
      const a = rgbFromHex(pairs[pair][1]), b = rgbFromHex(pairs[pair][2]);
      rows.forEach((r) => {
        r.track.style.setProperty("--t", t * 100 + "%");
        r.dot.style.backgroundColor = css(at(r.mode, a, b, t));
      });
    };
    const select = (k) => {
      pair = k;
      const a = rgbFromHex(pairs[k][1]), b = rgbFromHex(pairs[k][2]);
      rows.forEach((r) => {
        /* sampled stops look the same in browsers without `in oklab` */
        const stops = Array.from({ length: 33 }, (_, i) => css(at(r.mode, a, b, i / 32)));
        r.track.style.background = `linear-gradient(90deg, ${stops.join(",")})`;
      });
      press([...tabs.children], tabs.children[k]);
      $("gr-a").textContent = pairs[k][1];
      $("gr-b").textContent = pairs[k][2];
      move(held ?? 0.5);
    };
    pairs.forEach(([name, from, to], i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = `<i style="background:${from}"></i><i style="background:${to}"></i>${name}`;
      btn.addEventListener("click", () => select(i));
      tabs.append(btn);
    });
    select(0);
    if (!reduced) whileVisible(box, (dt) => {
      if (held !== null) return;
      time += dt;
      move(0.5 - 0.38 * Math.cos(time / 1700));
    });
  })();

  /* ── 7. gamut: lightness × chroma for one hue ── */
  (() => {
    const cv = $("gm-c"), input = $("gm-h"), said = $("gm-said");
    const probe = document.createElement("canvas").getContext("2d", { colorSpace: "display-p3" });
    const wide = probe?.getContextAttributes?.().colorSpace === "display-p3";
    const space = wide ? "display-p3" : "srgb";
    const ctx = cv.getContext("2d", { colorSpace: space });
    const off = document.createElement("canvas");
    const octx = off.getContext("2d", { colorSpace: space });
    const MAX = 0.38, PAD = { l: 34, r: 8, t: 8, b: 30 };
    let w = 0, H = 340, d = 1, hue = +input.value, point = { L: 0.7, C: 0.11 }, auto = !reduced;

    const draw = () => {
      const pw = w - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const X = (C) => PAD.l + (C / MAX) * pw, Y = (L) => PAD.t + (1 - L) * ph;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, H);

      ctx.font = "400 10.5px 'Geist Mono', monospace";
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.fillStyle = "#62666d";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      [0, 0.25, 0.5, 0.75, 1].forEach((L) => {
        ctx.beginPath(); ctx.moveTo(PAD.l, Math.round(Y(L)) + 0.5); ctx.lineTo(w - PAD.r, Math.round(Y(L)) + 0.5); ctx.stroke();
        ctx.fillText(L === 1 ? "L 1" : String(L), 0, Y(L));
      });
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "center";
      [0.1, 0.2, 0.3].forEach((C) => ctx.fillText(String(C), X(C), H - 6));
      ctx.textAlign = "right";
      ctx.fillText(t("хрома", "chroma"), w - PAD.r, H - 6);

      /* colour field: every pixel is filled, the P3 outline then clips it, so edges stay smooth */
      const ow = 300, oh = 160;
      off.width = ow; off.height = oh;
      const img = octx.createImageData(ow, oh, { colorSpace: space });
      for (let y = 0; y < oh; y++) {
        const L = 1 - y / (oh - 1);
        const limit = maxC(L, hue, true);
        for (let x = 0; x < ow; x++) {
          let rgb = lin(L, Math.min((x / (ow - 1)) * MAX, limit), hue);
          if (wide) rgb = toP3(rgb);
          const i = (y * ow + x) * 4;
          for (let k = 0; k < 3; k++) img.data[i + k] = enc(clamp(rgb[k])) * 255;
          img.data[i + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);

      const edge = (p3) => {
        const path = new Path2D();
        for (let i = 0; i <= 120; i++) {
          const L = 1 - i / 120;
          path[i ? "lineTo" : "moveTo"](X(maxC(L, hue, p3)), Y(L));
        }
        return path;
      };
      const p3 = edge(true), srgb = edge(false);
      const area = new Path2D(p3);
      area.lineTo(X(0), Y(0));
      area.lineTo(X(0), Y(1));
      area.closePath();
      ctx.save();
      ctx.clip(area);
      ctx.drawImage(off, PAD.l, PAD.t, pw, ph);
      ctx.restore();

      ctx.lineJoin = "round";
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.stroke(srgb);
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.stroke(p3);
      ctx.setLineDash([]);

      /* name each outline at its widest point */
      const cusp = (p) => {
        let best = { C: 0, L: 0 };
        for (let i = 1; i < 100; i++) { const L = i / 100, C = maxC(L, hue, p); if (C > best.C) best = { C, L }; }
        return best;
      };
      const tag = (text, c, dy) => {
        const x = Math.min(X(c.C) + 12, w - 46), y = Y(c.L) + dy;
        ctx.fillStyle = "#191a1c";
        ctx.beginPath(); ctx.roundRect(x, y - 10, 42, 20, 10); ctx.fill();
        ctx.fillStyle = "#b4b7bd";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, x + 21, y + 0.5);
      };
      tag("P3", cusp(true), -12);
      tag("sRGB", cusp(false), 16);

      const px = X(point.C), py = Y(point.L);
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.beginPath(); ctx.moveTo(PAD.l, py); ctx.lineTo(px - 12, py); ctx.moveTo(px, py + 12); ctx.lineTo(px, H - PAD.b); ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fillStyle = css(rgbOf(point.L, point.C, hue));
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const where = point.C <= maxC(point.L, hue) ? t("помещается в sRGB", "fits in sRGB") : point.C <= maxC(point.L, hue, true) ? t("только для экранов P3", "P3 screens only") : t("такой цвет экран не покажет", "no screen can show this color");
      said.textContent = `oklch(${num(point.L)} ${num(point.C)} ${Math.round(hue)}): ${where}`;
      $("gm-ho").textContent = Math.round(hue) + "°";
    };
    const resize = () => {
      w = cv.clientWidth;
      H = w < 480 ? 260 : 340;
      d = Math.min(2, devicePixelRatio || 1);
      cv.style.height = H + "px";
      cv.width = Math.round(w * d);
      cv.height = Math.round(H * d);
      draw();
    };
    resize();
    addEventListener("resize", resize);
    document.fonts?.ready.then(draw);

    input.addEventListener("input", () => { auto = false; hue = +input.value; draw(); });
    cv.addEventListener("click", (e) => {
      const r = cv.getBoundingClientRect();
      auto = false;
      point = {
        C: clamp((e.clientX - r.left - PAD.l) / (r.width - PAD.l - PAD.r)) * MAX,
        L: 1 - clamp((e.clientY - r.top - PAD.t) / (r.height - PAD.t - PAD.b)),
      };
      draw();
    });
    /* the hue drifts until the reader takes over */
    let since = 0;
    whileVisible(cv, (dt) => {
      if (!auto) return;
      since += dt;
      if (since < 60) return;
      hue = (hue + since / 90) % 360;
      since = 0;
      input.value = Math.round(hue);
      draw();
    });
  })();
})();
