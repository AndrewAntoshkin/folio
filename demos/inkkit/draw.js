// Pencil cursor and free drawing on the page background. Esc clears.
(() => {
  if (!matchMedia("(pointer: fine)").matches) return;

  const UI = "a,button,input,textarea,select,label,pre,[role=tab],[role=option],[contenteditable],.piece,.draw-bar,.kit-card,.spec,.tools,.theme-toggle";
  const NS = "http://www.w3.org/2000/svg";
  const pencil = (line, body) =>
    "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32' fill='none' stroke='" + line + "' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'>" +
    "<path d='M3 29l2-8L21 5q2-2 4 0l2 2q2 2 0 4L11 27z' fill='" + body + "'/><path d='M18 8l6 6M5 21l6 6'/><path d='M3 29l1-4 3 3z' fill='#ff4b1f'/></svg>";

  const style = document.createElement("style");
  style.textContent = `
    html, body { cursor: url("data:image/svg+xml,${encodeURIComponent(pencil("#151515", "#fff"))}") 3 29, crosshair; }
    html[data-theme="dark"], html[data-theme="dark"] body { cursor: url("data:image/svg+xml,${encodeURIComponent(pencil("#eceae4", "#161615"))}") 3 29, crosshair; }
    .piece, pre, .spec, .kit-card { cursor: auto; }
    a, button, select, label, [role=tab], [role=option] { cursor: pointer; }
    input, textarea { cursor: text; }
    input[type="checkbox"], input[type="radio"] { cursor: pointer; }
    body { position: relative; }
    .doodle { position: absolute; top: 0; left: 0; z-index: -1; pointer-events: none; overflow: hidden; }
    .doodle path { fill: none; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .draw-bar { position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 20; display: flex; gap: 10px; padding: 10px 12px; background: var(--paper); color: var(--fg); border: 1px solid var(--line); font: 14px Pangolin, system-ui, sans-serif; border-radius: 12px; cursor: auto; }
    .draw-bar[hidden] { display: none; }
    .draw-bar button { white-space: nowrap; }
    .draw-bar button:disabled { opacity: .35; cursor: default; }
    body.drawing { user-select: none; -webkit-user-select: none; }
  `;
  document.head.append(style);

  const svg = document.createElementNS(NS, "svg");
  svg.classList.add("doodle");
  svg.setAttribute("aria-hidden", "true");
  document.body.prepend(svg);

  const fit = () => {
    svg.setAttribute("width", 0);
    svg.setAttribute("height", 0);
    svg.setAttribute("width", document.documentElement.clientWidth);
    svg.setAttribute("height", document.documentElement.scrollHeight);
  };
  addEventListener("resize", fit);

  let path = null;
  let d = "";

  // history: every entry can be undone and redone, including "clear"
  const done = [];
  const undone = [];
  const bar = document.createElement("div");
  bar.className = "draw-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Рисунок");
  bar.hidden = true;
  bar.innerHTML =
    '<button type="button" data-act="undo">Отменить</button>' +
    '<button type="button" data-act="redo">Вернуть</button>' +
    '<button type="button" data-act="clear">Стереть</button>';
  document.body.append(bar);
  const [undoBtn, redoBtn, clearBtn] = bar.children;
  let sketched = false;

  const sync = () => {
    bar.hidden = !done.length && !undone.length;
    undoBtn.disabled = !done.length;
    redoBtn.disabled = !undone.length;
    clearBtn.disabled = !svg.childElementCount;
    // sketch the buttons once they have a size
    if (!bar.hidden && !sketched) {
      sketched = true;
      Promise.all([import("./vendor/index.js"), import("./icons.js?v=6")]).then(([{ drawablyButton }, { drawIcon }]) => {
        drawIcon(undoBtn, "arrow-back-up");
        drawIcon(redoBtn, "arrow-forward-up", { after: true });
        drawIcon(clearBtn, "trash");
        drawablyButton(undoBtn);
        drawablyButton(redoBtn);
        drawablyButton(clearBtn, { tone: "danger" });
      });
    }
  };
  const record = (entry) => {
    done.push(entry);
    undone.length = 0;
    sync();
  };
  const undo = () => {
    const entry = done.pop();
    if (!entry) return;
    if (entry.cleared) svg.append(...entry.cleared);
    else entry.stroke.remove();
    undone.push(entry);
    sync();
  };
  const redo = () => {
    const entry = undone.pop();
    if (!entry) return;
    if (entry.cleared) svg.replaceChildren();
    else svg.append(entry.stroke);
    done.push(entry);
    sync();
  };
  const clear = () => {
    if (!svg.childElementCount) return;
    const cleared = [...svg.children];
    svg.replaceChildren();
    record({ cleared });
  };
  bar.addEventListener("click", (e) => {
    const act = e.target.closest("button")?.dataset.act;
    if (act) ({ undo, redo, clear })[act]();
  });
  const point = (e) => `${e.pageX.toFixed(1)} ${e.pageY.toFixed(1)}`;

  addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.pointerType === "touch" || e.target.closest(UI)) return;
    // leave the scrollbar alone
    if (e.clientX >= document.documentElement.clientWidth) return;
    e.preventDefault();
    fit();
    document.body.classList.add("drawing");
    path = document.createElementNS(NS, "path");
    path.style.stroke = "var(--doodle, #ff4b1f)";
    d = `M${point(e)} l0.1 0`;
    path.setAttribute("d", d);
    svg.append(path);
  });

  addEventListener("pointermove", (e) => {
    if (!path) return;
    d += ` L${point(e)}`;
    path.setAttribute("d", d);
  });

  const stop = () => {
    if (path) record({ stroke: path });
    path = null;
    document.body.classList.remove("drawing");
  };
  addEventListener("pointerup", stop);
  addEventListener("pointercancel", stop);
  addEventListener("blur", stop);

  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      stop();
      clear();
      return;
    }
    if (!(e.metaKey || e.ctrlKey) || e.code !== "KeyZ" || e.target.closest("input,textarea")) return;
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  });
})();
