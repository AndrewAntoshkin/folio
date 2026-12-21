/* Student cabinet for the Design Engineering course.
   Program and grading criteria come from data.js (built from the course landing).
   Progress lives in localStorage of this browser; there is no account and no server.

   Grading: if DE_COURSE.agentUrl is set, every submission is POSTed there as JSON
     { kind: "lesson" | "final", lesson?: {id, title, module, practice, criteria:[names]}, text, link }
   and the answer must look like
     { score: 0-100, summary, criteria:[{name, score, comment}], strengths:[], fixes:[], next }
   Without agentUrl (or if the request fails) the same shape is produced by simple local rules,
   so the whole flow can be tried without a backend. */
(function () {
  "use strict";
  var C = window.DE_COURSE;
  if (!C) return;
  var KEY = "de-cabinet-v1";
  var PASS = C.pass || 60;
  var FINAL_PASS = (C.final && C.final.pass) || 70;

  /* ---------- state ---------- */
  var S = (function () {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  })();
  S.lessons = S.lessons || {};
  S.drafts = S.drafts || {};
  S.final = S.final || null;
  S.finalOpen = !!S.finalOpen;
  S.profile = (S.profile && typeof S.profile === "object") ? S.profile : {};
  /* demo student: seeded on localhost only, so the public cabinet starts empty */
  var IS_DEV = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var CHANNELS = [
    { k: "email", label: "Почта", ph: "name@mail.com" },
    { k: "telegram", label: "Telegram", ph: "@username" },
    { k: "github", label: "GitHub", ph: "github.com/username" }
  ];
  var DEMO_CONTACTS = !IS_DEV ? [] : [
    { ch: "email", v: "andrew@antoshkin.tech" },
    { ch: "telegram", v: "@antoshkin" },
    { ch: "github", v: "github.com/antoshkin" }
  ];
  var DEMO_PROFILE = !IS_DEV ? {} : {
    name: "Андрей Антошкин",
    role: "Дизайнер",
    agent: "Cursor",
    project: "Pulse — AI-трекер привычек",
    pitch: "Для тех, кто бросает привычки на третий день: агент разбирает дневник, замечает срывы и предлагает следующий маленький шаг.",
    repo: "https://github.com/antoshkin/pulse",
    deploy: "https://pulse-ai.vercel.app",
    avatar: "/avatar.jpg"
  };
  if (S.profile.avatar === "/img/avatar.jpg") S.profile.avatar = DEMO_PROFILE.avatar || "";
  if (!S.profile.seeded) {
    Object.keys(DEMO_PROFILE).forEach(function (k) { if (!S.profile[k]) S.profile[k] = DEMO_PROFILE[k]; });
    S.profile.seeded = 1;
  }
  if (!Array.isArray(S.profile.contacts)) {
    var legacy = (S.profile.contact || "").trim();
    S.profile.contacts = (S.profile.seeded < 2 || !legacy) ? DEMO_CONTACTS.map(function (c) { return { ch: c.ch, v: c.v }; })
      : [{ ch: legacy.charAt(0) === "@" ? "telegram" : "email", v: legacy }, { ch: "telegram", v: "" }, { ch: "github", v: "" }];
    delete S.profile.contact;
  }
  while (S.profile.contacts.length < 3) S.profile.contacts.push({ ch: CHANNELS[S.profile.contacts.length].k, v: "" });
  S.profile.contacts.length = 3;
  S.profile.seeded = 2;
  if (!Array.isArray(S.log)) {
    S.log = [];
    Object.keys(S.lessons).forEach(function (k) { if (S.lessons[k] && S.lessons[k].at) S.log.push(S.lessons[k].at); });
    if (S.final && S.final.at) S.log.push(S.final.at);
  }
  if (!S.profile.startedAt) {
    var earliest = S.log.length ? Math.min.apply(null, S.log) : Date.now();
    S.profile.startedAt = earliest;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }

  /* ---------- program ---------- */
  var LESSONS = [];
  C.groups.forEach(function (g, gi) {
    g.modules.forEach(function (m) {
      m.group = g.name;
      m.gi = gi;
      m.lessons.forEach(function (title, i) {
        LESSONS.push({ id: m.n + "." + (i + 1), n: i + 1, title: title, mod: m });
      });
    });
  });
  var BY_ID = {};
  LESSONS.forEach(function (l) { BY_ID[l.id] = l; });
  var TOTAL = LESSONS.length;

  function res(id) { return S.lessons[id] && S.lessons[id].result; }
  function isDone(id) { var r = res(id); return !!r && r.score >= PASS; }
  function stats() {
    var done = 0, sum = 0;
    LESSONS.forEach(function (l) { if (isDone(l.id)) { done++; sum += res(l.id).score; } });
    return { done: done, sum: sum, avg: done ? Math.round(sum / done) : 0, left: TOTAL - done };
  }
  function nextLesson() {
    for (var i = 0; i < LESSONS.length; i++) if (!isDone(LESSONS[i].id)) return LESSONS[i];
    return null;
  }
  function modStats(m) {
    var done = 0, sum = 0;
    m.lessons.forEach(function (_, i) {
      var id = m.n + "." + (i + 1);
      if (isDone(id)) { done++; sum += res(id).score; }
    });
    return { done: done, total: m.lessons.length, avg: done ? Math.round(sum / done) : 0 };
  }
  function groupStats(g) {
    var done = 0, total = 0, sum = 0;
    g.modules.forEach(function (m) {
      var s = modStats(m);
      done += s.done; total += s.total; sum += s.avg * s.done;
    });
    return { done: done, total: total, avg: done ? Math.round(sum / done) : 0 };
  }

  /* ---------- dom helpers ---------- */
  function h(tag, props) {
    var el = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === false || v == null) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  function bar(pct, tone) {
    var i = h("i");
    i.style.width = Math.max(0, Math.min(100, pct)) + "%";
    return h("span", { class: "cab-bar" + (tone ? " " + tone : ""), role: "presentation" }, i);
  }
  function plural(n, a, b, c) {
    var m = n % 100, k = n % 10;
    if (m > 10 && m < 20) return c;
    if (k === 1) return a;
    if (k > 1 && k < 5) return b;
    return c;
  }

  /* ---------- grading ---------- */
  function words(t) { return t.match(/[\p{L}\p{N}][\p{L}\p{N}\-]*/gu) || []; }
  function norm(s) { return s.toLowerCase().replace(/ё/g, "е"); }
  function critScore(text, keys, link, bonus) {
    var n = words(text).length, t = norm(text), hits = 0;
    keys.forEach(function (k) { if (t.indexOf(norm(k)) > -1) hits++; });
    var need = Math.min(3, keys.length) || 1;
    var s = 60 * Math.min(1, hits / need) + Math.min(40, n * 0.8) + (link && bonus ? 5 : 0);
    return Math.min(100, Math.round(s));
  }
  function critHits(text, keys) {
    var t = norm(text), hits = 0;
    keys.forEach(function (k) { if (t.indexOf(norm(k)) > -1) hits++; });
    return hits;
  }
  function tier(s, pass) {
    if (s >= 85) return "Сильно. ";
    if (s >= 70) return "Хорошо. ";
    if (s >= pass) return "Засчитано, но поверхностно. ";
    return "Пока слабо. ";
  }
  function verdict(score, pass) {
    if (score >= 85) return "Отлично";
    if (score >= 70) return "Хорошо";
    if (score >= pass) return "Принято";
    return "Нужна доработка";
  }
  function validUrl(u) { return /^https?:\/\/[^\s.]+\.[^\s]+$/i.test((u || "").trim()); }

  function titleKeys(title) {
    return (norm(title).match(/[\p{L}\p{N}]{5,}/gu) || []).map(function (w) { return w.slice(0, 5); });
  }

  function gradeLocal(kind, ctx, text, link) {
    var n = words(text).length;
    var crits = [], strengths = [], fixes = [];
    var list;
    if (kind === "lesson") {
      var l = ctx;
      list = [{
        name: "Тема урока", keys: titleKeys(l.title),
        good: "Ответ по теме урока «" + l.title + "»: ключевые понятия названы.",
        fix: "Вернись к теме урока «" + l.title + "» и назови ключевые понятия своими словами."
      }].concat(l.mod.criteria);
    } else {
      list = C.final.criteria;
    }
    var minWords = kind === "lesson" ? 15 : 30;
    list.forEach(function (c) {
      var s = critScore(text, c.keys.length ? c.keys : ["#"], validUrl(link), kind === "lesson");
      if (c.keys.length === 0 && kind === "lesson") s = Math.max(s, Math.min(100, Math.round(Math.min(40, n * 0.8) + 40)));
      var hits = c.keys.length ? critHits(text, c.keys) : 0;
      var cover = c.keys.length ? " Затронуто опорных понятий: " + Math.min(hits, c.keys.length) + " из " + c.keys.length + "." : "";
      crits.push({ name: c.name, score: s, comment: tier(s, kind === "lesson" ? PASS : FINAL_PASS) + (s >= 70 ? c.good : c.fix) + cover });
    });
    var score = Math.round(crits.reduce(function (a, c) { return a + c.score; }, 0) / crits.length);
    if (n < minWords) {
      score = Math.min(score, PASS - 5);
      fixes.push("Ответ слишком короткий: напиши хотя бы " + minWords + " слов, в 3–4 предложениях.");
    }
    if (kind === "final" && !validUrl(link)) {
      score = Math.min(score, 50);
      fixes.push("Приложи рабочую ссылку на опубликованный продукт (https://…).");
    }
    crits.forEach(function (c, i) { (c.score >= 70 ? strengths : fixes).push((c.score >= 70 ? list[i].good : list[i].fix)); });
    if (kind === "lesson" && !validUrl(link) && Number(ctx.mod.n) >= 5) {
      fixes.push("Приложи ссылку на коммит, превью или файл: так проверка точнее.");
    }
    var sorted = crits.slice().sort(function (a, b) { return a.score - b.score; });
    var pass = kind === "lesson" ? PASS : FINAL_PASS;
    var lo = sorted[0], hi = sorted[sorted.length - 1];
    var summary = score >= pass
      ? "Принято. " + (hi.score - lo.score >= 8
          ? "Сильнее всего: " + hi.name.toLowerCase() + ". Подтянуть: " + lo.name.toLowerCase() + "."
          : "Критерии закрыты ровно, без явных провалов.")
      : "Пока не принято. Главное, что стоит поправить: " + sorted[0].name.toLowerCase() + ".";
    var paras = [
      "Ты написал " + n + " " + plural(n, "слово", "слова", "слов") + (validUrl(link) ? " и приложил ссылку" : "") + ". " +
        (hi.score - lo.score >= 8
          ? "Лучше всего раскрыт критерий «" + hi.name + "» (" + hi.score + "), слабее всего «" + lo.name + "» (" + lo.score + ")."
          : "Все критерии набрали близкие баллы: от " + lo.score + " до " + hi.score + ".") ,
      score >= pass
        ? (kind === "lesson" ? "Урок засчитан: порог " + pass + " пройден." : "Проект принят: порог " + pass + " пройден.")
        : "Порог " + pass + " не пройден, не хватает " + (pass - score) + " " + plural(pass - score, "балла", "баллов", "баллов") + ". Поправь пункты ниже и отправь ещё раз."
    ];
    var todo = [];
    if (lo.score < 85) todo.push("Раскрой подробнее «" + lo.name + "»: добавь конкретный пример из своей работы, а не общие слова.");
    if (n < (kind === "lesson" ? 60 : 90)) todo.push("Добавь деталей: что именно сделал, что не получилось и почему так решил.");
    if (!validUrl(link)) todo.push("Приложи ссылку на коммит, превью или файл, так оценка будет точнее.");
    return {
      score: score, verdict: verdict(score, pass), summary: summary, analysis: paras,
      todo: todo, criteria: crits, strengths: strengths, fixes: fixes, source: "local", words: n, hasLink: validUrl(link)
    };
  }

  function grade(kind, ctx, text, link) {
    var local = function () {
      return new Promise(function (resolve) {
        setTimeout(function () { resolve(gradeLocal(kind, ctx, text, link)); }, 900);
      });
    };
    if (!C.agentUrl) return local();
    var body = { kind: kind, text: text, link: link };
    if (S.profile && (S.profile.role || S.profile.agent || S.profile.project || S.profile.pitch || S.profile.repo || S.profile.deploy)) {
      body.profile = {
        role: S.profile.role || "",
        agent: S.profile.agent || "",
        project: S.profile.project || "",
        pitch: S.profile.pitch || "",
        repo: S.profile.repo || "",
        deploy: S.profile.deploy || ""
      };
    }
    if (kind === "lesson") {
      body.lesson = {
        id: ctx.id, title: ctx.title, module: ctx.mod.title, practice: ctx.mod.practice,
        criteria: ["Тема урока"].concat(ctx.mod.criteria.map(function (c) { return c.name; }))
      };
    }
    return fetch(C.agentUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var score = Math.max(0, Math.min(100, Math.round(Number(d.score))));
        if (isNaN(score)) throw new Error("score");
        return {
          score: score, verdict: verdict(score, kind === "lesson" ? PASS : FINAL_PASS), summary: d.summary || "",
          criteria: (d.criteria || []).map(function (c) { return { name: String(c.name), score: Math.round(c.score), comment: String(c.comment || "") }; }),
          strengths: d.strengths || [], fixes: d.fixes || [], next: d.next || "", source: "agent"
        };
      })
      .catch(function () {
        return local().then(function (r) { r.note = "Агент сейчас недоступен, оценка посчитана по локальным правилам."; return r; });
      });
  }

  /* ---------- course panel (right) ---------- */
  var panelEl = document.querySelector("[data-panel]");
  var appEl = document.getElementById("app");
  var pillEl = document.querySelector("[data-pill]");
  var userEl = document.querySelector("[data-user]");
  var view = document.getElementById("view");
  var openMods = {};

  function curRoute() {
    var m = (location.hash || "").match(/^#\/(lesson|final|profile)(?:\/([\d.]+))?/);
    if (!m) return { name: "home" };
    if (m[1] === "lesson" && BY_ID[m[2]]) return { name: "lesson", id: m[2] };
    if (m[1] === "final") return { name: "final" };
    if (m[1] === "profile") return { name: "profile" };
    return { name: "home" };
  }

  function userInitials(name) {
    var parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "";
    return ((parts[0][0] || "") + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }
  function userIconSvg() {
    return sv("svg", { viewBox: "0 0 24 24", width: 15, height: 15, fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
      sv("circle", { cx: 12, cy: 8.5, r: 3.5 }),
      sv("path", { d: "M5.5 19.5c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5" })
    ]);
  }
  function avatarNode(cls) {
    var p = S.profile || {};
    var el = h("span", { class: "cab-av" + (cls ? " " + cls : "") });
    if (p.avatar) {
      el.classList.add("has-img");
      el.appendChild(h("img", { src: p.avatar, alt: "" }));
    } else {
      var ini = userInitials(p.name);
      if (ini) {
        el.classList.add("has-ini");
        el.textContent = ini;
      } else {
        el.appendChild(userIconSvg());
      }
    }
    return el;
  }
  function renderUser(route) {
    if (!userEl) return;
    var p = S.profile || {};
    var active = route && route.name === "profile";
    userEl.classList.toggle("is-cur", !!active);
    userEl.setAttribute("aria-current", active ? "page" : "false");
    userEl.setAttribute("aria-label", p.name ? ("Профиль: " + p.name) : "Профиль");
    userEl.setAttribute("title", "Профиль");
    userEl.replaceChildren(avatarNode());
  }

  var ICONS = {
    done: [["circle", { cx: 8, cy: 8, r: 7, fill: "currentColor", stroke: "none" }], ["path", { d: "M4.9 8.2l2.1 2.1 4.1-4.3", fill: "none", stroke: "var(--ic-in)", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }]],
    retry: [["circle", { cx: 8, cy: 8, r: 6.2, fill: "none", stroke: "currentColor", "stroke-width": 1.6 }], ["path", { d: "M8 4.8v3.6", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round" }], ["circle", { cx: 8, cy: 11, r: .9, fill: "currentColor", stroke: "none" }]],
    cur: [["circle", { cx: 8, cy: 8, r: 7, fill: "currentColor", stroke: "none" }], ["path", { d: "M6.6 5.4v5.2L10.8 8z", fill: "var(--ic-in)", stroke: "none" }]],
    todo: [["circle", { cx: 8, cy: 8, r: 6.2, fill: "none", stroke: "currentColor", "stroke-width": 1.4, opacity: ".55" }]]
  };
  function icon(kind) {
    return sv("svg", { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": "true", class: "cab-ic " + kind },
      ICONS[kind].map(function (p) { return sv(p[0], p[1]); }));
  }
  function chevBtn() {
    return h("span", { class: "cab-chev", "aria-hidden": "true" });
  }

  function renderNav(route) {
    var st = stats();
    pillEl.textContent = st.done + " / " + TOTAL;
    renderUser(route);
    var fullWidth = route.name === "home" || route.name === "profile";
    appEl.classList.toggle("is-home", fullWidth);
    panelEl.hidden = fullWidth;
    if (fullWidth) { panelEl.replaceChildren(); return; }
    var cur = route.name === "lesson" ? BY_ID[route.id] : null;
    var pct = Math.round(st.done / TOTAL * 100);
    var root = h("div", { class: "cab-pn2" });
    root.appendChild(h("div", { class: "cab-ph" },
      h("div", { class: "cab-pt" }, h("h2", { text: "Программа курса" }), h("span", { text: st.done + " / " + TOTAL })),
      bar(pct, "g")));
    C.groups.forEach(function (g) {
      var gs = groupStats(g);
      root.appendChild(h("p", { class: "cab-pg" }, h("span", { text: g.name }), h("span", { text: gs.done + "/" + gs.total })));
      g.modules.forEach(function (m) {
        var ms = modStats(m);
        var isCur = !!cur && cur.mod === m;
        var d = h("details", { class: "cab-pc" + (isCur ? " is-cur" : "") + (ms.done === ms.total ? " is-done" : "") });
        if (isCur || openMods[m.n]) d.open = true;
        d.addEventListener("toggle", function () { openMods[m.n] = d.open; });
        d.appendChild(h("summary", null,
          h("span", { class: "cab-pn-n", text: m.n }),
          h("span", { class: "cab-pn-t", text: m.title }),
          h("span", { class: "cab-pn-c", text: ms.done + "/" + ms.total }),
          chevBtn()));
        var ul = h("ul", { class: "cab-plist" });
        m.lessons.forEach(function (title, i) {
          var id = m.n + "." + (i + 1), r = res(id);
          var here = !!cur && cur.id === id;
          var kind = here ? "cur" : isDone(id) ? "done" : r ? "retry" : "todo";
          ul.appendChild(h("li", null, h("a", { class: "cab-pr2" + (here ? " is-cur" : "") + (isDone(id) ? " is-done" : ""), href: "#/lesson/" + id, "aria-current": here ? "page" : false },
            icon(isDone(id) && !here ? "done" : kind),
            h("span", { class: "cab-pr2-t", text: title }),
            r ? h("span", { class: "cab-pr2-s", text: String(r.score), title: "Оценка агента" }) : null)));
        });
        d.appendChild(ul);
        root.appendChild(d);
      });
    });
    var fin = S.final && S.final.result;
    var finTxt = fin ? (fin.score >= FINAL_PASS ? String(fin.score) : "доработать") : (st.left === 0 || S.finalOpen ? "открыт" : "закрыт");
    root.appendChild(h("a", { class: "cab-pfin" + (route.name === "final" ? " is-cur" : ""), href: "#/final" },
      h("span", { class: "cab-pn-t", text: "Финал: итоговый проект" }),
      h("span", { class: "cab-pn-c", text: finTxt })));
    panelEl.replaceChildren(root);
  }

  /* ---------- result card ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function sv(tag, attrs, kids) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function tone(score, pass) { return score >= 70 ? "g" : score >= pass ? "a" : "r"; }

  function donut(score, pass) {
    var R = 54, C = 2 * Math.PI * R, cx = 70, cy = 70;
    var ang = pass / 100 * 2 * Math.PI - Math.PI / 2;
    var arc = sv("circle", { class: "cab-dn-v " + tone(score, pass), cx: cx, cy: cy, r: R, fill: "none", "stroke-width": 10, "stroke-linecap": "round", transform: "rotate(-90 70 70)", "stroke-dasharray": C, "stroke-dashoffset": C });
    requestAnimationFrame(function () { requestAnimationFrame(function () { arc.setAttribute("stroke-dashoffset", C * (1 - score / 100)); }); });
    var box = h("div", { class: "cab-dn" });
    box.appendChild(sv("svg", { viewBox: "0 0 140 140", role: "img", "aria-label": "Оценка " + score + " из 100, порог " + pass }, [
      sv("circle", { class: "cab-dn-t", cx: cx, cy: cy, r: R, fill: "none", "stroke-width": 10 }),
      arc,
      sv("line", { class: "cab-dn-p", x1: cx + (R - 9) * Math.cos(ang), y1: cy + (R - 9) * Math.sin(ang), x2: cx + (R + 9) * Math.cos(ang), y2: cy + (R + 9) * Math.sin(ang), "stroke-width": 2 })
    ]));
    box.appendChild(h("div", { class: "cab-dn-c" }, h("b", { text: String(score) }), h("span", { text: "из 100" })));
    return box;
  }

  function short(t) { return t.length > 22 ? t.slice(0, 21).replace(/\s+\S*$/, "") + "…" : t; }
  function radar(crits, pass) {
    var n = crits.length, cx = 160, cy = 112, R = 80;
    function pt(i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + R * v / 100 * Math.cos(a), cy + R * v / 100 * Math.sin(a), a]; }
    function poly(v) { return crits.map(function (_, i) { var p = pt(i, v); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
    var kids = [
      sv("polygon", { class: "cab-rd-g", points: poly(100), fill: "none" }),
      sv("polygon", { class: "cab-rd-g", points: poly(50), fill: "none" }),
      sv("polygon", { class: "cab-rd-p", points: poly(pass), fill: "none", "stroke-dasharray": "3 3" })
    ];
    crits.forEach(function (c, i) { var p = pt(i, 100); kids.push(sv("line", { class: "cab-rd-g", x1: cx, y1: cy, x2: p[0], y2: p[1] })); });
    kids.push(sv("polygon", { class: "cab-rd-a", points: poly(0) }));
    var area = kids[kids.length - 1];
    requestAnimationFrame(function () { requestAnimationFrame(function () { area.setAttribute("points", crits.map(function (c, i) { var p = pt(i, c.score); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ")); }); });
    crits.forEach(function (c, i) {
      var p = pt(i, c.score), q = pt(i, 100), lx = q[0] + Math.cos(q[2]) * 10, ly = q[1] + Math.sin(q[2]) * 10 + 4;
      var anchor = Math.abs(Math.cos(q[2])) < .25 ? "middle" : Math.cos(q[2]) > 0 ? "start" : "end";
      kids.push(sv("circle", { class: "cab-rd-d " + tone(c.score, pass), cx: p[0], cy: p[1], r: 3 }));
      var tx = sv("text", { class: "cab-rd-l", x: lx, y: ly, "text-anchor": anchor });
      tx.textContent = short(c.name);
      kids.push(tx);
    });
    return h("div", { class: "cab-rd" }, sv("svg", { viewBox: "0 0 320 232", role: "img", "aria-label": "Профиль оценки по критериям" }, kids));
  }

  function meter(score, pass) {
    var m = bar(score, tone(score, pass));
    m.classList.add("cab-mt2");
    var t = h("b", { class: "cab-tick", "aria-hidden": "true" });
    t.style.left = pass + "%";
    m.appendChild(t);
    return m;
  }

  function chapter(n, title, kids) {
    return h("section", { class: "cab-ch" },
      h("h3", null, h("span", { text: n }), title),
      h("div", { class: "cab-chb" }, kids));
  }
  function crow(c, pass) {
    return h("div", { class: "cab-cw" },
      h("div", { class: "cab-cn" }, h("span", { text: c.name }), h("b", { text: String(c.score) })),
      meter(c.score, pass),
      c.comment ? h("p", { text: c.comment }) : null);
  }

  function resultCard(r, opts) {
    var pass = opts.pass, ok = r.score >= pass, crits = r.criteria || [];
    var strong = crits.filter(function (c) { return c.score >= 70; });
    var weak = crits.filter(function (c) { return c.score < 70; });
    var wrap = h("section", { class: "cab-res cab-rep " + (ok ? "ok" : "bad"), "aria-label": "Отчёт агента" });

    // 1. общая картина
    var lead = ok
      ? "Я прочитал твой ответ. Засчитано: " + r.score + " из 100 при пороге " + pass + "."
      : "Я прочитал твой ответ. Пока не засчитано: " + r.score + " из 100 при пороге " + pass + ", не хватает " + (pass - r.score) + ".";
    var num = 0;
    function nx() { return String(++num); }
    var hero = h("header", { class: "cab-hero" }, donut(r.score, pass),
      h("div", { class: "cab-hero-t" },
        h("span", { class: "cab-tag " + (ok ? "ok" : "bad"), text: r.verdict }),
        h("p", { class: "cab-lede", text: lead }),
        (r.analysis || (r.summary ? [r.summary] : [])).filter(function (t, i) { return !(i === 1 && r.analysis); }).map(function (t) { return h("p", { class: "cab-an", text: t }); })));
    wrap.appendChild(hero);

    // 2. профиль по критериям
    if (crits.length >= 3) {
      wrap.appendChild(chapter(nx(), "Как распределились баллы", [
        h("p", { class: "cab-an", text: "Так выглядит профиль ответа: чем дальше точка от центра, тем сильнее критерий. Пунктир показывает порог зачёта." }),
        h("div", { class: "cab-viz" }, radar(crits, pass))
      ]));
    }

    // 3. что получилось
    if (strong.length) {
      wrap.appendChild(chapter(nx(), "Что получилось", [h("p", { class: "cab-an", text: "Вот где ответ держится уверенно." }), strong.map(function (c) { return crow(c, pass); })]));
    } else if (r.strengths && r.strengths.length && !crits.length) {
      wrap.appendChild(chapter(nx(), "Что получилось", [h("ul", { class: "cab-pl" }, r.strengths.map(function (x) { return h("li", { text: x }); }))]));
    }

    // 4. где провисло
    if (weak.length) {
      wrap.appendChild(chapter(nx(), "Где провисло", [h("p", { class: "cab-an", text: "А это я бы доработал в первую очередь." }), weak.map(function (c) { return crow(c, pass); })]));
    } else if (r.fixes && r.fixes.length && !crits.length) {
      wrap.appendChild(chapter(nx(), "Где провисло", [h("ul", { class: "cab-pl fix" }, r.fixes.map(function (x) { return h("li", { text: x }); }))]));
    }

    // 4. дальше
    var todo = (r.todo && r.todo.length) ? r.todo : [];
    if (todo.length) {
      var kids = [];
      kids.push(h("ol", { class: "cab-pl todo" }, todo.map(function (x) { return h("li", { text: x }); })));
      wrap.appendChild(chapter("→", "Что делать дальше", kids));
    }

    // параметры
    if (crits.length) {
      var tbl = h("div", { class: "cab-par" }, crits.map(function (c) {
        return h("div", { class: "cab-pr" }, h("span", { text: c.name }), meter(c.score, pass), h("b", { text: String(c.score) }));
      }));
      var facts = h("dl", { class: "cab-fx" },
        h("div", null, h("dt", { text: "Итог" }), h("dd", { text: r.score + " / 100" })),
        h("div", null, h("dt", { text: "Порог" }), h("dd", { text: String(pass) })),
        r.words != null ? h("div", null, h("dt", { text: "Объём" }), h("dd", { text: r.words + " " + plural(r.words, "слово", "слова", "слов") })) : null,
        r.words != null ? h("div", null, h("dt", { text: "Ссылка" }), h("dd", { text: r.hasLink ? "есть" : "нет" })) : null);
      wrap.appendChild(h("section", { class: "cab-ch cab-pm" }, h("h3", null, "Параметры"), h("p", { class: "cab-legend", text: "Засечка на шкале показывает порог зачёта." }), tbl, facts));
    }
    wrap.appendChild(h("p", { class: "cab-note", text: r.note || (r.source === "agent"
      ? "Оценка агента."
      : "Демо-режим: оценка считается правилами в браузере. Настоящий агент подключается через agentUrl в data.js.") }));
    if (opts.actions) wrap.appendChild(opts.actions);
    return wrap;
  }

  /* ---------- views ---------- */
  function modFirst(m) {
    return m.lessons.map(function (_, i) { return m.n + "." + (i + 1); }).filter(function (id) { return !isDone(id); })[0] || (m.n + ".1");
  }
  function backBar(crumb) {
    var btn = h("button", { type: "button", class: "cab-back", onclick: function () {
      if (history.state && history.state.d > 0) history.back();
      else location.hash = "#/";
    } },
      sv("svg", { viewBox: "0 0 16 16", width: 14, height: 14, "aria-hidden": "true" }, [
        sv("path", { d: "M9.5 3.5L5 8l4.5 4.5", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round" })
      ]),
      "Назад");
    return h("nav", { class: "cab-bk", "aria-label": "Навигация" }, btn,
      h("span", { class: "cab-crumb" }, h("a", { href: "#/", text: "Кабинет" }), crumb ? h("span", { "aria-hidden": "true", text: "/" }) : null, crumb ? h("span", { text: crumb }) : null));
  }
  function arrowUp() {
    return sv("svg", { viewBox: "0 0 16 16", width: 14, height: 14, "aria-hidden": "true" }, [sv("path", { d: "M5 11l6-6M6 5h5v5", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" })]);
  }
  function tile(label, value, sub, o) {
    o = o || {};
    var el = h(o.href ? "a" : "div", { class: "cab-tile", href: o.href },
      h("span", { class: "cab-tl" }, label, o.href ? h("i", { class: "cab-ta" }, arrowUp()) : null),
      h("b", { class: o.valCls || false, text: value }),
      h("span", { class: "cab-tf" },
        o.bar != null ? bar(o.bar, o.bar >= 100 ? "g" : "v") : null,
        h("small", { text: sub })));
    return el;
  }

  var GRP_ACC = ["var(--c-violet)", "var(--c-green)", "var(--c-amber)", "var(--c-blue)"];
  var MOD_ICON = {
    "01": ["rect|x:6.5,y:6.5,width:11,height:11,rx:3", "rect|x:10,y:10,width:4,height:4,rx:1", "path|d:M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"],
    "02": ["path|d:M12 3l9 5-9 5-9-5 9-5z", "path|d:M3 12.5l9 5 9-5", "path|d:M3 17l9 5 9-5"],
    "03": ["rect|x:3,y:4,width:18,height:16,rx:3.5", "path|d:M7.5 9.5l3 2.5-3 2.5", "path|d:M13 15h3.5"],
    "04": ["path|d:M9 3v5M15 3v5", "path|d:M6 8h12v3a6 6 0 0 1-12 0V8z", "path|d:M12 17v4"],
    "05": ["rect|x:8,y:3,width:8,height:8,rx:2", "rect|x:3,y:13,width:8,height:8,rx:2", "rect|x:13,y:13,width:8,height:8,rx:2"],
    "06": ["rect|x:3.5,y:3.5,width:7.5,height:7.5,rx:2", "circle|cx:17,cy:7.2,r:3.8", "path|d:M7.2 14l3.7 6.5H3.5z", "rect|x:13.5,y:14,width:7,height:6.5,rx:2"],
    "07": ["path|d:M2.8 19L8 5.5 13.2 19M4.7 14.5h6.6", "circle|cx:17.6,cy:15.7,r:2.6", "path|d:M20.2 13.1V19"],
    "08": ["path|d:M3 18c4.2 0 4.8-12 9-12s4.8 12 9 12", "circle|cx:12,cy:6,r:1.6"],
    "09": ["path|d:M4 17a8 8 0 1 1 16 0", "path|d:M12 17l4.2-5", "circle|cx:12,cy:17,r:1.3"],
    "10": ["path|d:M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.8V16h0A2.5 2.5 0 0 1 4 13.5v-7z", "path|d:M9 10h.01M12 10h.01M15 10h.01"],
    "11": ["circle|cx:10.5,cy:10.5,r:6.5", "path|d:M15.4 15.4L21 21", "path|d:M7.8 10.6l2 2 3.6-3.8"],
    "12": ["path|d:M12 3c3 2 4.5 5 4.5 9l-2 3h-5l-2-3c0-4 1.5-7 4.5-9z", "circle|cx:12,cy:9.5,r:1.7", "path|d:M9.5 15L7 18.5l3.2-.6M14.5 15l2.5 3.5-3.2-.6M12 17.5V21"]
  };
  function modIcon(n) {
    var parts = MOD_ICON[n] || [];
    return sv("svg", { viewBox: "0 0 24 24", width: 20, height: 20, fill: "none", stroke: "currentColor", "stroke-width": 1.75, "stroke-linecap": "round", "stroke-linejoin": "round" },
      parts.map(function (p) {
        var bits = p.split("|"), at = {};
        bits[1].split(/,(?=[a-z]+:)/).forEach(function (kv) { var i = kv.indexOf(":"); at[kv.slice(0, i)] = kv.slice(i + 1); });
        return sv(bits[0], at);
      }));
  }

  /* ---------- activity heatmap ---------- */
  var MON_S = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  var MON_G = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function dayKey(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function level(n) { return n <= 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4; }
  function fmtDate(ts) {
    var d = new Date(ts || Date.now());
    return d.getDate() + " " + MON_G[d.getMonth()] + " " + d.getFullYear();
  }
  function streakDays() {
    var counts = {};
    S.log.forEach(function (t) { counts[dayKey(new Date(t))] = 1; });
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var streak = 0, cur = new Date(today);
    if (!counts[dayKey(cur)]) cur.setDate(cur.getDate() - 1);
    while (counts[dayKey(cur)]) { streak++; cur.setDate(cur.getDate() - 1); }
    return streak;
  }
  function finalSummary() {
    var fr = S.final && S.final.result;
    var st2 = stats();
    if (!fr) return { fr: null, total: 0, all: st2.left === 0, passed: false, lessonPart: st2.sum / TOTAL };
    var lessonPart = st2.sum / TOTAL;
    var total = Math.round(0.6 * lessonPart + 0.4 * fr.score);
    var all = st2.left === 0;
    var passed = all && total >= FINAL_PASS && validUrl(S.final.link);
    return { fr: fr, total: total, all: all, passed: passed, lessonPart: lessonPart };
  }
  function heatCard() {
    var WEEKS = 52;
    var counts = {};
    S.log.forEach(function (t) { var k = dayKey(new Date(t)); counts[k] = (counts[k] || 0) + 1; });
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dow = (today.getDay() + 6) % 7;
    var start = new Date(today); start.setDate(start.getDate() - dow - (WEEKS - 1) * 7);
    var total = 0, best = 0, active = 0;
    var cells = [], months = [];
    var prevMonth = -1;
    for (var w = 0; w < WEEKS; w++) {
      var mon = new Date(start); mon.setDate(start.getDate() + w * 7);
      if (mon.getMonth() !== prevMonth && (w === 0 ? mon.getDate() <= 21 : true)) {
        if (!(w === 0 && mon.getDate() > 14)) months.push({ w: w, m: mon.getMonth() });
        prevMonth = mon.getMonth();
      }
      for (var d = 0; d < 7; d++) {
        var dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d);
        if (dt > today) continue;
        var n = counts[dayKey(dt)] || 0;
        total += n; if (n > best) best = n; if (n) active++;
        cells.push({ w: w, d: d, n: n, dt: dt, today: dt.getTime() === today.getTime() });
      }
    }
    var streak = streakDays();

    var card = h("section", { class: "cab-heat", "aria-label": "Активность" });
    card.appendChild(h("div", { class: "cab-chh" },
      h("h3", { text: "Активность" }),
      h("span", { text: total + " " + plural(total, "отправка", "отправки", "отправок") + " за год" })));
    var grid = h("div", { class: "cab-hm", role: "img", "aria-label": "Календарь активности за " + WEEKS + " недель: " + total + " " + plural(total, "отправка", "отправки", "отправок") + ", активных дней " + active });
    months.forEach(function (m) { grid.appendChild(h("span", { class: "cab-hmo", style: "grid-column:" + (m.w + 2) + ";grid-row:1", text: MON_S[m.m] })); });
    [[0, "Пн"], [2, "Ср"], [4, "Пт"]].forEach(function (x) { grid.appendChild(h("span", { class: "cab-hwd", style: "grid-column:1;grid-row:" + (x[0] + 2), text: x[1] })); });
    cells.forEach(function (c) {
      var tip = c.n ? c.n + " " + plural(c.n, "отправка", "отправки", "отправок") + ", " : "нет отправок, ";
      tip += c.dt.getDate() + " " + MON_G[c.dt.getMonth()];
      grid.appendChild(h("span", { class: "cab-day l" + level(c.n) + (c.today ? " is-today" : ""), style: "grid-column:" + (c.w + 2) + ";grid-row:" + (c.d + 2), "data-tip": tip }));
    });
    var wrap = h("div", { class: "cab-hmw" }, grid);
    var tipEl = h("div", { class: "cab-tip", role: "presentation" });
    card.appendChild(wrap);
    card.appendChild(tipEl);
    grid.addEventListener("mouseover", function (e) {
      var t = e.target;
      if (!t.getAttribute || !t.getAttribute("data-tip")) { tipEl.classList.remove("on"); return; }
      var r = t.getBoundingClientRect(), cr = card.getBoundingClientRect();
      tipEl.textContent = t.getAttribute("data-tip");
      tipEl.style.left = Math.round(r.left - cr.left + r.width / 2) + "px";
      tipEl.style.top = Math.round(r.top - cr.top - 8) + "px";
      tipEl.classList.add("on");
    });
    grid.addEventListener("mouseleave", function () { tipEl.classList.remove("on"); });
    wrap.addEventListener("scroll", function () { tipEl.classList.remove("on"); });

    var foot = h("div", { class: "cab-hf" },
      h("div", { class: "cab-hs" },
        h("span", null, h("b", { text: String(streak) }), " " + plural(streak, "день", "дня", "дней") + " подряд"),
        h("span", null, h("b", { text: String(active) }), " " + plural(active, "активный день", "активных дня", "активных дней")),
        h("span", null, h("b", { text: String(best) }), " максимум за день")),
      h("div", { class: "cab-hl", "aria-hidden": "true" }, h("span", { text: "меньше" }),
        h("i", { class: "cab-day l0" }), h("i", { class: "cab-day l1" }), h("i", { class: "cab-day l2" }), h("i", { class: "cab-day l3" }), h("i", { class: "cab-day l4" }),
        h("span", { text: "больше" })));
    card.appendChild(foot);
    return card;
  }

  var homeFilter = "all";
  function homeView() {
    var st = stats(), nx = nextLesson();
    var pct = Math.round(st.done / TOTAL * 100);
    var mods = [];
    C.groups.forEach(function (g) { g.modules.forEach(function (m) { mods.push(m); }); });
    var modsDone = mods.filter(function (m) { var s2 = modStats(m); return s2.done === s2.total; }).length;
    var root = h("div", { class: "cab-in cab-dash" });
    root.appendChild(h("header", { class: "cab-dh" },
      h("h1", { text: "Личный кабинет" }),
      h("p", { class: "cab-lead", text: "Продолжай с текущего урока — после каждого задания агент даёт оценку и разбор." })));

    /* primary hero: where to continue */
    var hero;
    if (nx) {
      var nms = modStats(nx.mod);
      hero = h("a", { class: "cab-hero2", href: "#/lesson/" + nx.id },
        h("span", { class: "cab-hero2-b" },
          h("span", { class: "cab-hero2-k", text: st.done ? "Продолжить обучение" : "Начать с первого урока" }),
          h("b", { class: "cab-hero2-t", text: nx.title }),
          h("span", { class: "cab-hero2-m", text: "Модуль " + nx.mod.n + " · " + nx.mod.title + " · урок " + nx.n + " из " + nx.mod.lessons.length }),
          h("span", { class: "cab-hero2-act" },
            h("span", { class: "cab-go" }, st.done ? "Продолжить урок" : "Начать урок", arrowUp()),
            h("span", { class: "cab-hero2-sub", text: st.done ? ("В модуле пройдено " + nms.done + " из " + nms.total) : "Теория, практика и оценка агента" }))),
        h("span", { class: "cab-hero2-img" },
          h("img", { src: coverSrc(nx.id), alt: "", width: "480", height: "270", decoding: "async" })));
    } else {
      hero = h("a", { class: "cab-hero2", href: "#/final" },
        h("span", { class: "cab-hero2-b" },
          h("span", { class: "cab-hero2-k", text: "Все уроки пройдены" }),
          h("b", { class: "cab-hero2-t", text: "Итоговый проект" }),
          h("span", { class: "cab-hero2-m", text: "Остался последний шаг — сдать опубликованный продукт на финальную оценку." }),
          h("span", { class: "cab-hero2-act" },
            h("span", { class: "cab-go" }, "Перейти к финалу", arrowUp()))),
        h("span", { class: "cab-hero2-img" },
          h("img", { src: coverSrc("12.4"), alt: "", width: "480", height: "270", decoding: "async" })));
    }
    root.appendChild(hero);

    /* statistics section */
    root.appendChild(h("div", { class: "cab-sh" },
      h("h2", { text: "Статистика прохождения" }),
      h("span", { class: "cab-sh-m", text: pct + "% курса" })));

    var fin0 = S.final && S.final.result;
    var finVal = fin0 ? String(fin0.score) : (st.left === 0 || S.finalOpen ? "Открыт" : "Закрыт");
    var finSub = fin0 ? fin0.verdict : (st.left === 0 ? "можно сдавать проект" : "откроется после всех уроков");
    root.appendChild(h("div", { class: "cab-tiles" },
      tile("Пройдено уроков", st.done + " / " + TOTAL, st.left ? ("осталось " + st.left + " " + plural(st.left, "урок", "урока", "уроков")) : "все уроки пройдены", { bar: pct }),
      tile("Модули", modsDone + " / " + mods.length, "по 4 урока в каждом"),
      tile("Средняя оценка", st.done ? String(st.avg) : "–", st.done ? ("проходной балл " + PASS) : "появится после первого урока"),
      tile("Итоговый проект", finVal, finSub, { href: "#/final", valCls: fin0 ? (fin0.score >= FINAL_PASS ? "ok" : "warn") : (st.left === 0 || S.finalOpen ? "ok" : "is-sm") })));

    /* module bars + section tracks */
    var chart = h("section", { class: "cab-chartc", "aria-label": "Прогресс по модулям" });
    chart.appendChild(h("div", { class: "cab-chh" },
      h("h3", { text: "По модулям" }),
      h("span", { text: "доля пройденных уроков" })));
    var plot = h("div", { class: "cab-plot" });
    var grid = h("div", { class: "cab-pgrid", "aria-hidden": "true" });
    ["100", "50", "0"].forEach(function (v) { grid.appendChild(h("span", null, h("i", { text: v }))); });
    plot.appendChild(grid);
    var cols = h("div", { class: "cab-cols" });
    mods.forEach(function (m) {
      var ms = modStats(m), p = ms.done / ms.total * 100;
      var col = h("a", { class: "cab-col" + (ms.done === ms.total ? " is-full" : ""), href: "#/lesson/" + modFirst(m), title: m.n + " " + m.title + ": " + ms.done + " из " + ms.total + (ms.done ? ", оценка " + ms.avg : "") },
        h("span", { class: "cab-colbar" }, h("i", { style: "height:" + p + "%" })),
        h("span", { class: "cab-colv", text: m.n }));
      cols.appendChild(col);
    });
    plot.appendChild(cols);
    chart.appendChild(plot);

    var tracks = h("section", { class: "cab-tracks", "aria-label": "По разделам" });
    tracks.appendChild(h("div", { class: "cab-chh" },
      h("h3", { text: "По разделам" }),
      h("span", { text: "4 блока программы" })));
    var tlist = h("div", { class: "cab-tlist" });
    C.groups.forEach(function (g, gi) {
      var gs = groupStats(g);
      var gp = Math.round(gs.done / gs.total * 100);
      var firstMod = g.modules.filter(function (m) { var ms2 = modStats(m); return ms2.done < ms2.total; })[0] || g.modules[0];
      tlist.appendChild(h("a", { class: "cab-tr", style: "--ac:" + (GRP_ACC[gi] || "var(--c-violet)"), href: "#/lesson/" + modFirst(firstMod) },
        h("span", { class: "cab-tr-h" },
          h("span", { class: "cab-tr-n", text: g.name }),
          h("span", { class: "cab-tr-v", text: gs.done + " / " + gs.total })),
        h("span", { class: "cab-tr-b" }, h("i", { style: "width:" + gp + "%" }))));
    });
    tracks.appendChild(tlist);

    root.appendChild(h("div", { class: "cab-row2" }, chart, tracks));
    root.appendChild(heatCard());

    /* modules */
    var head = h("div", { class: "cab-mh" }, h("h2", { text: "Модули" }));
    var chips = h("div", { class: "cab-chips", role: "group", "aria-label": "Раздел" });
    var wrap = h("div", { class: "cab-mgrid" });
    function paint() {
      Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute("aria-pressed", c.dataset.k === homeFilter ? "true" : "false"); });
      wrap.replaceChildren();
      C.groups.forEach(function (g, gi) {
        if (homeFilter !== "all" && homeFilter !== String(gi)) return;
        g.modules.forEach(function (m) {
          var ms = modStats(m);
          var nxt = modFirst(m);
          var full = ms.done === ms.total;
          var hasRetry = false;
          var segs = h("span", { class: "cab-seg", "aria-hidden": "true" });
          m.lessons.forEach(function (_, i) {
            var lid = m.n + "." + (i + 1);
            var done = isDone(lid), r = !done && res(lid);
            if (r) hasRetry = true;
            segs.appendChild(h("i", { class: done ? "on" : r ? "re" : "" }));
          });
          var rightMeta = ms.done
            ? h("span", { class: "cab-mc3-sc " + (ms.avg >= 70 ? "ok" : "warn"), text: "оценка " + ms.avg })
            : hasRetry
              ? h("span", { class: "cab-mc3-sc warn", text: "доработать" })
              : h("span", { class: "cab-mc3-st", text: "практика" });
          wrap.appendChild(h("a", { class: "cab-mc3" + (full ? " is-done" : ""), style: "--ac:" + (GRP_ACC[gi] || "var(--c-violet)"), href: "#/lesson/" + nxt, "aria-label": "Модуль " + m.n + ". " + m.title + ": " + ms.done + " из " + ms.total },
            h("span", { class: "cab-mc3-hd" },
              h("span", { class: "cab-mc3-id" },
                h("span", { class: "cab-logo", "aria-hidden": "true" }, modIcon(m.n)),
                h("span", { class: "cab-mc3-k" },
                  h("span", { class: "cab-mc3-n", text: m.n }),
                  h("span", { class: "cab-mc3-g", text: g.name }))),
              h("i", { class: "cab-ta" }, arrowUp())),
            h("b", { class: "cab-mc3-t", text: m.title }),
            h("span", { class: "cab-mc3-d", text: m.lead }),
            h("span", { class: "cab-mc3-ft" },
              segs,
              h("span", { class: "cab-mc3-bot" },
                h("span", { class: "cab-mc3-cnt" }, h("b", { text: String(ms.done) }), " из " + ms.total + " уроков"),
                rightMeta))));
        });
      });
    }
    [["all", "Все"]].concat(C.groups.map(function (g, gi) { return [String(gi), g.name]; })).forEach(function (p) {
      var b = h("button", { type: "button", "data-k": p[0], text: p[1], onclick: function () { homeFilter = p[0]; paint(); } });
      chips.appendChild(b);
    });
    head.appendChild(chips);
    root.appendChild(head);
    paint();
    root.appendChild(wrap);

    /* agent answers */
    var graded = LESSONS.filter(function (l) { return res(l.id); });
    if (graded.length) {
      root.appendChild(h("h2", { class: "cab-h2", text: "Ответы агента" }));
      root.appendChild(h("p", { class: "cab-sub", text: "Оценка и разбор по каждому сданному уроку. Нажми на урок, чтобы развернуть." }));
      var feed = h("div", { class: "cab-feed" });
      graded.forEach(function (l) {
        var r = res(l.id), ok = r.score >= PASS;
        var d = h("details", { class: "cab-fd " + (ok ? "ok" : "bad") });
        d.appendChild(h("summary", null,
          h("span", { class: "cab-fid", text: l.id }),
          h("span", { class: "cab-ftt" }, h("b", { text: l.title }), h("small", { text: r.summary || "" })),
          h("span", { class: "cab-fsc" }, h("b", { text: String(r.score) }), bar(r.score, r.score >= 70 ? "g" : ok ? "a" : "r"))));
        var body = h("div", { class: "cab-fb" });
        var saved = S.lessons[l.id];
        if (saved && saved.text) body.appendChild(h("blockquote", { class: "cab-q", text: saved.text }));
        body.appendChild(resultCard(r, { pass: PASS, actions: h("div", { class: "cab-act" }, h("a", { class: "btn btn-s btn-sm", href: "#/lesson/" + l.id }, "Открыть урок")) }));
        d.appendChild(body);
        feed.appendChild(d);
      });
      root.appendChild(feed);
    }

    var fin = S.final && S.final.result;
    root.appendChild(h("h2", { class: "cab-h2", text: "Финал" }));
    root.appendChild(h("a", { class: "cab-fcard", href: "#/final" },
      h("span", null, h("b", { text: "Итоговый проект" }),
        h("small", { text: fin ? ("Оценка " + fin.score + " · " + fin.verdict) : (st.left === 0 ? "Открыт: сдай проект на оценку агента" : "Откроется после всех уроков, осталось " + st.left) })),
      h("i", { class: "cab-ta" }, arrowUp())));
    root.appendChild(h("p", { class: "cab-foot" }, "Прогресс хранится локально в этом браузере. Резервная копия и сброс — в ", h("a", { class: "cab-reset", href: "#/profile", text: "профиле" }), "."));
    return root;
  }

  function field(label, node, hint) {
    return h("label", { class: "cab-f" }, h("span", { class: "cab-fl", text: label }), node, hint ? h("span", { class: "cab-fh", text: hint }) : null);
  }

  function coverSrc(id) { return "/courses/cabinet/img/covers/" + id.replace(/^(\d+)\.(\d+)$/, "$1-$2") + ".jpg"; }

  function lessonBody(id, l) {
    var blocks = (window.DE_LESSONS || {})[id];
    var box = h("article", { class: "cab-lesson" });
    if (!blocks) {
      box.classList.add("is-draft");
      box.appendChild(h("h2", { text: "Материал урока" }));
      box.appendChild(h("p", { text: "Текст и схемы к этому уроку ещё готовятся. Пока можно сразу перейти к заданию: оно сформулировано ниже." }));
      return box;
    }
    blocks.forEach(function (b) {
      if (b.h) box.appendChild(h("h2", { text: b.h }));
      else if (b.p) box.appendChild(h("p", { text: b.p }));
      else if (b.ul) box.appendChild(h("ul", null, b.ul.map(function (t) { return h("li", { text: t }); })));
      else if (b.steps) box.appendChild(h("ol", { class: "cab-steps" }, b.steps.map(function (t) { return h("li", { text: t }); })));
      else if (b.note) box.appendChild(h("p", { class: "cab-note", text: b.note }));
      else if (b.code) box.appendChild(h("pre", { class: "cab-code" }, h("code", { text: b.code })));
      else if (b.img) box.appendChild(h("figure", null,
        h("img", { src: b.img, alt: b.alt || "", loading: "lazy" }),
        b.cap ? h("figcaption", { text: b.cap }) : null));
    });
    return box;
  }

  function lessonView(id) {
    var l = BY_ID[id], m = l.mod, saved = S.lessons[id] || {};
    var idx = LESSONS.indexOf(l), nextL = LESSONS[idx + 1], prevL = LESSONS[idx - 1];
    var root = h("div", { class: "cab-in" });
    var r0 = res(id);
    root.appendChild(backBar("Модуль " + m.n + " · " + m.title));
    root.appendChild(h("h1", { text: l.title }));
    root.appendChild(h("div", { class: "cab-meta" },
      h("span", { class: "cab-chip", text: "Урок " + l.n + " из " + m.lessons.length }),
      h("span", { class: "cab-chip", text: m.title }),
      r0 ? h("span", { class: "cab-chip " + (r0.score >= PASS ? "ok" : "bad"), text: (r0.score >= PASS ? "Принят · " : "Доработать · ") + r0.score }) : h("span", { class: "cab-chip", text: "Не сдан" })));
    root.appendChild(h("figure", { class: "cab-cover" }, h("img", { src: coverSrc(id), alt: "", width: "960", height: "540", decoding: "async" })));
    root.appendChild(h("p", { class: "cab-lead", text: m.lead }));
    root.appendChild(lessonBody(id, l));

    var task = h("section", { class: "cab-task" });
    task.appendChild(h("h2", { text: "Задание" }));
    task.appendChild(h("p", null, h("b", { text: "Практика модуля. " }), m.practice));
    task.appendChild(h("p", { text: "Опиши, что ты сделал в этом уроке: что получилось, какие решения принял и что осталось неясным. Можно приложить ссылку на коммит, превью или файл." }));
    var crit = ["Тема урока"].concat(m.criteria.map(function (c) { return c.name; }));
    task.appendChild(h("p", { class: "cab-crit" }, "Агент смотрит на: " + crit.join(", ").toLowerCase() + "."));

    var ta = h("textarea", { rows: "7", name: "answer", placeholder: "Что получилось, какие решения принял, что осталось неясным", required: true });
    ta.value = (saved.text != null ? saved.text : S.drafts[id]) || "";
    var lk = h("input", { type: "url", name: "link", placeholder: "https://…", autocomplete: "off" });
    var profLink = !saved.link ? ((S.profile && (S.profile.repo || S.profile.deploy)) || "") : "";
    lk.value = saved.link || profLink;
    var lkHint = profLink ? "Подставлена из профиля — можно заменить на конкретный коммит или превью" : "";
    var counter = h("span", { class: "cab-fh", "aria-live": "off" });
    var btn = h("button", { class: "btn btn-p", type: "submit" }, "Отправить агенту");
    function upd() { var n = words(ta.value).length; counter.textContent = n + " " + plural(n, "слово", "слова", "слов") + ", для оценки нужно от 15"; }
    upd();
    var t;
    ta.addEventListener("input", function () {
      upd(); clearTimeout(t);
      t = setTimeout(function () { S.drafts[id] = ta.value; save(); }, 400);
    });
    var out = h("div", { class: "cab-out" });
    var form = h("form", { class: "cab-form", novalidate: true },
      field("Твой результат", ta), counter, field("Ссылка (необязательно)", lk, lkHint), h("div", { class: "cab-act" }, btn));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      btn.disabled = true; btn.textContent = "Агент проверяет…";
      out.replaceChildren(h("div", { class: "cab-wait", role: "status" }, h("i"), h("i"), h("i"), h("span", { text: "Агент читает ответ и сверяет с критериями" })));
      grade("lesson", l, text, lk.value.trim()).then(function (r) {
        var prev = S.lessons[id];
        S.lessons[id] = { text: text, link: lk.value.trim(), result: r, attempts: ((prev && prev.attempts) || 0) + 1, at: Date.now() };
        S.log.push(Date.now());
        delete S.drafts[id];
        save();
        btn.disabled = false; btn.textContent = "Отправить ещё раз";
        var card = showResult();
        renderNav(curRoute());
        if (card) { card.focus({ preventScroll: true }); card.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      });
    });
    function showResult() {
      var r = res(id);
      if (!r) { out.replaceChildren(); return; }
      var ok = r.score >= PASS;
      var acts = h("div", { class: "cab-act" });
      if (ok && nextL) acts.appendChild(h("a", { class: "btn btn-p", href: "#/lesson/" + nextL.id }, "Следующий урок: " + nextL.id));
      else if (ok) acts.appendChild(h("a", { class: "btn btn-p", href: "#/final" }, "К финалу"));
      else acts.appendChild(h("button", { class: "btn btn-s", type: "button", onclick: function () { ta.focus(); } }, "Доработать ответ"));
      var next = ok ? (nextL ? "Дальше: " + nextL.id + " " + nextL.title : "Это последний урок. Переходи к финалу.") : "Допиши ответ с учётом замечаний и отправь снова.";
      var card = resultCard(r, { pass: PASS, next: next, actions: acts });
      out.replaceChildren(card);
      card.setAttribute("tabindex", "-1");
      return card;
    }
    task.appendChild(form);
    task.appendChild(out);
    root.appendChild(task);
    showResult();
    if (saved.result) btn.textContent = "Отправить ещё раз";

    var pn = h("nav", { class: "cab-pn", "aria-label": "Соседние уроки" },
      prevL ? h("a", { href: "#/lesson/" + prevL.id }, h("small", { text: "Назад" }), prevL.id + " " + prevL.title) : h("span"),
      nextL ? h("a", { class: "fwd", href: "#/lesson/" + nextL.id }, h("small", { text: "Дальше" }), nextL.id + " " + nextL.title) : h("a", { class: "fwd", href: "#/final" }, h("small", { text: "Дальше" }), "Финал"));
    root.appendChild(pn);
    return root;
  }

  function finalView() {
    var st = stats();
    var open = st.left === 0 || S.finalOpen;
    var root = h("div", { class: "cab-in" });
    root.appendChild(backBar("Финал"));
    root.appendChild(h("h1", { text: "Финал: итоговый проект" }));
    root.appendChild(h("p", { class: "cab-lead", text: "Сдай опубликованный продукт и расскажи, как он устроен. Итоговая оценка складывается из оценок за уроки (60%) и оценки проекта (40%)." }));

    if (!open) {
      root.appendChild(h("section", { class: "cab-task" },
        h("h2", { text: "Финал пока закрыт" }),
        h("p", { text: "Откроется, когда пройдены все уроки. Осталось: " + st.left + " " + plural(st.left, "урок", "урока", "уроков") + "." }),
        bar(st.done / TOTAL * 100, "g"),
        h("div", { class: "cab-act" },
          h("a", { class: "btn btn-p", href: "#/lesson/" + nextLesson().id }, "К следующему уроку"),
          h("button", { class: "btn btn-s", type: "button", onclick: function () { S.finalOpen = true; save(); render(); } }, "Открыть досрочно (демо)"))));
      return root;
    }

    var f = S.final || {};
    var task = h("section", { class: "cab-task" });
    task.appendChild(h("h2", { text: "Проект на оценку" }));
    task.appendChild(h("p", { text: "Опиши, что за продукт ты собрал: как выглядит, как двигается, как быстро работает, что в нём делает AI и как всё устроено внутри." }));
    task.appendChild(h("p", { class: "cab-crit", text: "Агент смотрит на: " + C.final.criteria.map(function (c) { return c.name.toLowerCase(); }).join(", ") + "." }));
    var lk = h("input", { type: "url", name: "link", placeholder: "https://твой-продукт.vercel.app", autocomplete: "off", required: true });
    var profDeploy = !f.link ? ((S.profile && (S.profile.deploy || S.profile.repo)) || "") : "";
    lk.value = f.link || profDeploy;
    var lkHint = profDeploy ? "Подставлена из профиля — проверь, что ссылка открывается" : "";
    var ta = h("textarea", { rows: "9", name: "text", placeholder: "Продукт, визуальные решения, анимации, скорость и доступность, AI-сценарий, как устроено" });
    ta.value = f.text || S.drafts.final || "";
    var counter = h("span", { class: "cab-fh" });
    function upd() { var n = words(ta.value).length; counter.textContent = n + " " + plural(n, "слово", "слова", "слов") + ", для оценки нужно от 30"; }
    upd();
    var t;
    ta.addEventListener("input", function () { upd(); clearTimeout(t); t = setTimeout(function () { S.drafts.final = ta.value; save(); }, 400); });
    var btn = h("button", { class: "btn btn-p", type: "submit" }, f.result ? "Отправить ещё раз" : "Отправить на финальную оценку");
    var out = h("div", { class: "cab-out" });
    var form = h("form", { class: "cab-form", novalidate: true },
      field("Ссылка на опубликованный продукт", lk, lkHint), field("Описание проекта", ta), counter, h("div", { class: "cab-act" }, btn));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!ta.value.trim()) { ta.focus(); return; }
      btn.disabled = true; btn.textContent = "Агент проверяет…";
      out.replaceChildren(h("div", { class: "cab-wait", role: "status" }, h("i"), h("i"), h("i"), h("span", { text: "Агент оценивает проект и собирает итог по курсу" })));
      grade("final", null, ta.value.trim(), lk.value.trim()).then(function (r) {
        S.final = { text: ta.value.trim(), link: lk.value.trim(), result: r, at: Date.now() };
        S.log.push(Date.now());
        delete S.drafts.final; save();
        btn.disabled = false; btn.textContent = "Отправить ещё раз";
        showFinal(); renderNav(curRoute());
      });
    });
    function showFinal() {
      var fr = S.final && S.final.result;
      if (!fr) { out.replaceChildren(); return; }
      var st2 = stats();
      var lessonPart = st2.sum / TOTAL; // missing lessons count as 0
      var total = Math.round(0.6 * lessonPart + 0.4 * fr.score);
      var all = st2.left === 0;
      var passed = all && total >= FINAL_PASS && validUrl(S.final.link);
      var box = h("section", { class: "cab-final " + (passed ? "ok" : "bad"), "aria-label": "Итог по курсу" });
      box.appendChild(h("div", { class: "cab-rh" },
        h("div", { class: "cab-score" }, h("b", { text: String(total) }), h("span", { text: "/ 100" })),
        h("div", null,
          h("span", { class: "cab-tag " + (passed ? "ok" : "bad"), text: passed ? "Курс пройден" : "Пока не засчитан" }),
          h("p", { class: "cab-sum2", text: passed
            ? "Все уроки приняты, проект оценён. Итог: " + total + " из 100."
            : (!all ? "Не все уроки пройдены: осталось " + st2.left + ". Незавершённые уроки считаются как 0." : "Итог ниже " + FINAL_PASS + " или нет рабочей ссылки. Поправь проект и отправь снова.") }))));
      box.appendChild(h("ul", { class: "cab-cr" },
        h("li", null, h("div", { class: "cab-cn" }, h("span", { text: "Уроки (60%)" }), h("b", { text: String(Math.round(lessonPart)) })), bar(lessonPart, "g")),
        h("li", null, h("div", { class: "cab-cn" }, h("span", { text: "Проект (40%)" }), h("b", { text: String(fr.score) })), bar(fr.score, fr.score >= 70 ? "g" : "a"))));
      box.appendChild(h("h3", { text: "По разделам курса" }));
      var gl = h("ul", { class: "cab-cr" });
      C.groups.forEach(function (g) {
        var gs = groupStats(g);
        gl.appendChild(h("li", null, h("div", { class: "cab-cn" }, h("span", { text: g.name + " · " + gs.done + "/" + gs.total }), h("b", { text: gs.done ? String(gs.avg) : "–" })), bar(gs.avg, gs.avg >= 70 ? "g" : "a")));
      });
      box.appendChild(gl);
      out.replaceChildren(box, resultCard(fr, { pass: FINAL_PASS, next: passed ? "" : "" }));
    }
    task.appendChild(form); task.appendChild(out);
    root.appendChild(task);
    showFinal();
    return root;
  }

  /* ---------- profile ---------- */
  var ROLES = ["Дизайнер", "Продакт", "Фронтендер", "Фаундер", "Другое"];
  var AGENTS = ["Cursor", "Claude Code", "Codex"];

  function xmlEsc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function downloadBlob(name, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 100);
  }
  function certSerial() {
    var p = S.profile || {};
    var seed = String(p.startedAt || 2026) + "|" + (p.name || "de");
    var hash = 2166136261;
    for (var i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    var yr = String(new Date(p.startedAt || Date.now()).getFullYear()).slice(-2);
    return "DE-" + yr + "-" + ((hash >>> 0) % 65536).toString(16).toUpperCase().padStart(4, "0");
  }
  /* certificate art: a pinched band of light with a glowing spark in the middle */
  function certArt(W, H, cy, uid, locked, bg) {
    var k = W / 340;
    function blur(n, sd) {
      return '<filter id="' + uid + n + '" filterUnits="userSpaceOnUse" x="' + (-W) + '" y="' + (-H) + '" width="' + (W * 3) + '" height="' + (H * 3) + '"><feGaussianBlur stdDeviation="' + (sd * k).toFixed(1) + '"/></filter>';
    }
    var cx = W / 2, r = Math.min(H * 0.21, 50 * k), rx = r * 0.68;
    var star = "M" + cx + " " + (cy - r) +
      " Q" + (cx + rx * 0.16) + " " + (cy - r * 0.16) + " " + (cx + rx) + " " + cy +
      " Q" + (cx + rx * 0.16) + " " + (cy + r * 0.16) + " " + cx + " " + (cy + r) +
      " Q" + (cx - rx * 0.16) + " " + (cy + r * 0.16) + " " + (cx - rx) + " " + cy +
      " Q" + (cx - rx * 0.16) + " " + (cy - r * 0.16) + " " + cx + " " + (cy - r) + "Z";
    var dim = locked ? 0.78 : 1;
    function el(cxv, cyv, erx, ery, fill, op, f) {
      return '<ellipse cx="' + cxv.toFixed(1) + '" cy="' + cyv.toFixed(1) + '" rx="' + erx.toFixed(1) + '" ry="' + ery.toFixed(1) + '" fill="' + fill + '" opacity="' + (op * dim).toFixed(2) + '"' + (f ? ' filter="url(#' + uid + f + ')"' : "") + '/>';
    }
    var ary = H * 0.95, arx = W * 0.62;
    function arc(sy, col, sw, op, f) {
      return '<ellipse cx="' + cx.toFixed(1) + '" cy="' + (cy + sy * ary).toFixed(1) + '" rx="' + arx.toFixed(1) + '" ry="' + ary.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="' + (sw * k).toFixed(1) + '" opacity="' + (op * dim).toFixed(2) + '" filter="url(#' + uid + f + ')"/>';
    }
    return [
      '<defs>', blur("a", 34), blur("b", 11), blur("c", 5), blur("d", 1.6),
      '<radialGradient id="' + uid + 'g" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fffaf2"/><stop offset=".7" stop-color="#ffe6cc"/><stop offset="1" stop-color="#ffc79a"/></radialGradient>',
      '</defs>',
      bg === false ? '' : '<rect width="' + W + '" height="' + H + '" fill="#0a0713"/>',
      el(cx, cy - H * 0.6, W * 0.95, H * 0.55, "#3a1597", 0.75, "a"),
      el(cx, cy + H * 0.62, W * 0.95, H * 0.5, "#2a0f73", 0.7, "a"),
      arc(-1, "#9b3cf0", 26, 0.7, "a"),
      arc(1, "#9b3cf0", 26, 0.7, "a"),
      arc(-1, "#ff4f9a", 12, 0.95, "b"),
      arc(1, "#ff4f9a", 12, 0.95, "b"),
      arc(-1, "#ffb07a", 3.2, 0.95, "c"),
      arc(1, "#ffb07a", 3.2, 0.95, "c"),
      arc(-1, "#fff1e4", 1, 0.85, "d"),
      arc(1, "#fff1e4", 1, 0.85, "d"),
      el(cx, cy, W * 0.36, H * 0.07, "#ff8a6a", 0.85, "b"),
      el(cx, cy, r * 1.5, r * 1.5, "#ff9a6b", 0.55, "a"),
      '<path d="' + star + '" fill="#ffb36b" opacity="' + (0.95 * dim).toFixed(2) + '" filter="url(#' + uid + 'c)"/>',
      '<path d="' + star + '" fill="url(#' + uid + 'g)"' + (locked ? ' opacity=".92"' : '') + '/>'
    ].join("");
  }
  function clip(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function buildCertSvg(fs) {
    var p = S.profile || {};
    var passed = fs.passed;
    var student = (p.name || "").trim() || "Имя студента";
    var W = 1200, H = 630, AH = 440, BG = "#0a0713";
    var F = 'font-family="Inter,system-ui,sans-serif"', M = 'font-family="ui-monospace,Menlo,monospace"';
    var chip = passed ? "СЕРТИФИКАТ ВЫПУСКНИКА" : "ПРЕВЬЮ СЕРТИФИКАТА";
    var chipW = Math.round(chip.length * 9.4 + 40);
    var nameSize = student.length > 22 ? 56 : 68;
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">',
      '<defs>',
      '<clipPath id="fcc"><rect width="' + W + '" height="' + H + '" rx="32"/></clipPath>',
      '<linearGradient id="ffd" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>',
      '<mask id="ffm"><rect width="' + W + '" height="' + AH + '" fill="url(#ffd)"/></mask>',
      '</defs>',
      '<g clip-path="url(#fcc)">',
      '<rect width="' + W + '" height="' + H + '" fill="' + BG + '"/>',
      '<g mask="url(#ffm)"><svg width="' + W + '" height="' + AH + '" viewBox="0 0 ' + W + ' ' + AH + '">' + certArt(W, AH, 196, "f", !passed, false) + '</svg></g>',
      '</g>',
      '<rect x=".5" y=".5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="31.5" fill="none" stroke="rgba(255,255,255,.1)"/>',
      '<rect x="56" y="52" width="' + chipW + '" height="36" rx="18" fill="rgba(10,7,19,.45)" stroke="rgba(255,255,255,.2)"/>',
      '<text x="' + (56 + chipW / 2) + '" y="75" text-anchor="middle" fill="#f4eefe" ' + M + ' font-size="13" font-weight="600" letter-spacing="1.6">' + chip + '</text>',
      '<text x="1144" y="75" text-anchor="end" fill="rgba(255,255,255,.6)" ' + M + ' font-size="14" letter-spacing="1.6">№ ' + certSerial() + '</text>',
      '<text x="600" y="492" text-anchor="middle" fill="#ffffff" ' + F + ' font-size="' + nameSize + '" font-weight="600" letter-spacing="-2">' + xmlEsc(clip(student, 30)) + '</text>',
      '<text x="600" y="546" text-anchor="middle" fill="rgba(255,255,255,.6)" ' + F + ' font-size="22">' + (passed ? 'окончил курс' : 'проходит курс') + ' <tspan fill="#ffffff">«Design Engineering с AI»</tspan></text>',
      '</svg>'
    ].join("");
  }
  function downloadCertSvg(fs, mods) {
    downloadBlob("design-engineering-certificate.svg", buildCertSvg(fs, mods), "image/svg+xml;charset=utf-8");
  }
  function downloadCertPng(fs, mods) {
    var svg = buildCertSvg(fs, mods);
    var blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var cv = document.createElement("canvas");
      cv.width = 2400; cv.height = 1260;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, 2400, 1260);
      URL.revokeObjectURL(url);
      cv.toBlob(function (b) {
        if (!b) return;
        var u2 = URL.createObjectURL(b);
        var a = document.createElement("a");
        a.href = u2; a.download = "design-engineering-certificate.png";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(u2); a.remove(); }, 100);
      }, "image/png");
    };
    img.src = url;
  }
  function openCertModal(fs, mods) {
    var prev = document.querySelector(".cab-modal");
    if (prev) prev.remove();
    var st = stats();
    function close() {
      document.removeEventListener("keydown", onKey);
      modal.remove();
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);

    var svgWrap = h("div", { class: "cab-mcert" });
    svgWrap.innerHTML = buildCertSvg(fs, mods);

    var foot;
    if (fs.passed) {
      foot = h("div", { class: "cab-mft" },
        h("span", { class: "cab-mfn", text: "Сертификат готов — можно скачать для портфолио и соцсетей." }),
        h("div", { class: "cab-pact" },
          h("button", { type: "button", class: "btn btn-p btn-sm", text: "Скачать PNG", onclick: function () { downloadCertPng(fs, mods); } }),
          h("button", { type: "button", class: "btn btn-s btn-sm", text: "Скачать SVG", onclick: function () { downloadCertSvg(fs, mods); } })));
    } else {
      foot = h("div", { class: "cab-mft" },
        h("span", { class: "cab-mfn", text: "Пройдено " + st.done + " из " + TOTAL + " уроков. Скачивание откроется после сдачи всех уроков и финала от " + FINAL_PASS + " баллов." }),
        h("a", { class: "btn btn-s btn-sm", href: "#/final", onclick: close }, "Перейти к финалу"));
    }

    var closeBtn = h("button", { type: "button", class: "cab-mx", "aria-label": "Закрыть", onclick: close }, "✕");
    var dialog = h("div", { class: "cab-mdlg", role: "dialog", "aria-modal": "true", "aria-label": "Сертификат", tabindex: "-1" },
      h("div", { class: "cab-mhd" },
        h("span", { class: "cab-mht", text: fs.passed ? "Сертификат выпускника" : "Превью сертификата" }),
        closeBtn),
      svgWrap,
      foot);
    var modal = h("div", { class: "cab-modal", onclick: function (e) { if (e.target === modal) close(); } }, dialog);
    document.body.appendChild(modal);
    dialog.focus();
  }

  function resizeAvatar(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 192;
        var cv = document.createElement("canvas");
        cv.width = size; cv.height = size;
        var ctx = cv.getContext("2d");
        var min = Math.min(img.width, img.height);
        var sx = (img.width - min) / 2, sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
        try { cb(cv.toDataURL("image/jpeg", 0.84)); } catch (e) { cb(""); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function profileView() {
    var p = S.profile;
    if (!Array.isArray(p.contacts)) p.contacts = [];
    while (p.contacts.length < 3) p.contacts.push({ ch: CHANNELS[p.contacts.length].k, v: "" });
    var st = stats(), fs = finalSummary(), streak = streakDays();
    var pct = Math.round(st.done / TOTAL * 100);
    var mods = [];
    C.groups.forEach(function (g) { g.modules.forEach(function (m) { mods.push(m); }); });
    var modsDone = mods.filter(function (m) { var s2 = modStats(m); return s2.done === s2.total; }).length;

    var root = h("div", { class: "cab-in cab-prof" });
    root.appendChild(backBar("Профиль"));

    /* identity strip */
    var avWrap = h("div", { class: "cab-pav-w" });
    var titleEl = h("h1", { class: "cab-pname" });
    var metaEl = h("p", { class: "cab-pmeta" });
    var fileIn = h("input", { type: "file", accept: "image/*", class: "cab-sr", "aria-label": "Загрузить фото профиля" });
    var upBtn = h("button", { type: "button", class: "cab-plink", text: "Изменить фото", onclick: function () { fileIn.click(); } });
    var rmBtn = h("button", { type: "button", class: "cab-plink is-muted", text: "Удалить", onclick: function () {
      delete p.avatar; save(); syncIdentity();
    } });
    fileIn.addEventListener("change", function () {
      if (!fileIn.files || !fileIn.files[0]) return;
      resizeAvatar(fileIn.files[0], function (dataUrl) {
        if (!dataUrl) return;
        p.avatar = dataUrl; save(); syncIdentity();
      });
      fileIn.value = "";
    });

    var statusPill = h("span", { class: "cab-chip" + (fs.passed ? " ok" : ""), text: fs.passed ? ("Выпускник · " + fs.total + " / 100") : ("В процессе · " + pct + "%") });

    function syncIdentity() {
      avWrap.replaceChildren(avatarNode("is-lg"));
      var cleanName = (p.name || "").trim();
      titleEl.textContent = cleanName || "Профиль студента";
      var bits = [];
      if (p.role) bits.push(p.role);
      if (p.agent) bits.push(p.agent);
      bits.push("в курсе с " + fmtDate(p.startedAt));
      metaEl.textContent = bits.join(" · ");
      rmBtn.hidden = !p.avatar;
      renderUser({ name: "profile" });
    }

    root.appendChild(h("header", { class: "cab-phd" },
      h("div", { class: "cab-phd-l" },
        avWrap,
        h("div", { class: "cab-phd-t" },
          titleEl,
          metaEl,
          h("div", { class: "cab-phd-a" }, fileIn, upBtn, rmBtn))),
      statusPill));

    /* save indicators */
    var saveSt1 = h("span", { class: "cab-saved", "aria-live": "polite" });
    var saveSt2 = h("span", { class: "cab-saved", "aria-live": "polite" });
    var stTimers = {};
    function markSaved(el, key) {
      el.textContent = "Сохранено";
      el.classList.add("on");
      clearTimeout(stTimers[key]);
      stTimers[key] = setTimeout(function () { el.classList.remove("on"); }, 1800);
    }

    /* card 1: student */
    var nameIn = h("input", { type: "text", name: "name", placeholder: "Как указать в сертификате", autocomplete: "name" });
    nameIn.value = p.name || "";
    var t1;
    var contactRows = h("div", { class: "cab-cts" });
    p.contacts.forEach(function (ct, i) {
      var sel = h("select", { class: "cab-csel", "aria-label": "Канал связи " + (i + 1) });
      CHANNELS.forEach(function (c) {
        var o = h("option", { value: c.k, text: c.label });
        if (c.k === ct.ch) o.selected = true;
        sel.appendChild(o);
      });
      var inp = h("input", { type: "text", "aria-label": "Контакт " + (i + 1), autocomplete: "off", spellcheck: "false" });
      inp.value = ct.v || "";
      function paint() {
        var c = CHANNELS.filter(function (x) { return x.k === ct.ch; })[0] || CHANNELS[0];
        inp.placeholder = c.ph;
        inp.type = c.k === "email" ? "email" : "text";
      }
      paint();
      sel.addEventListener("change", function () { ct.ch = sel.value; paint(); save(); markSaved(saveSt1, "s1"); });
      inp.addEventListener("input", function () {
        ct.v = inp.value.trim();
        clearTimeout(t1);
        t1 = setTimeout(function () { save(); markSaved(saveSt1, "s1"); }, 350);
      });
      contactRows.appendChild(h("div", { class: "cab-ct" }, h("span", { class: "cab-cselw" }, sel), inp));
    });

    var roleChips = h("div", { class: "cab-chips", role: "group", "aria-label": "Роль" });
    function paintRoles() {
      Array.prototype.forEach.call(roleChips.children, function (b) {
        b.setAttribute("aria-pressed", b.dataset.v === (p.role || "") ? "true" : "false");
      });
    }
    ROLES.forEach(function (r) {
      roleChips.appendChild(h("button", { type: "button", "data-v": r, text: r, onclick: function () {
        p.role = p.role === r ? "" : r;
        save(); paintRoles(); syncIdentity(); markSaved(saveSt1, "s1");
      } }));
    });
    paintRoles();

    function onStudentInput() {
      p.name = nameIn.value.trim();
      syncIdentity();
      clearTimeout(t1);
      t1 = setTimeout(function () { save(); markSaved(saveSt1, "s1"); }, 350);
    }
    nameIn.addEventListener("input", onStudentInput);

    var cardStudent = h("section", { class: "cab-pcard" },
      h("div", { class: "cab-chh" }, h("h2", { text: "Студент" }), saveSt1),
      field("Имя и фамилия", nameIn),
      h("div", { class: "cab-pf" },
        h("span", { class: "cab-fl", text: "Контакты" }),
        contactRows),
      h("div", { class: "cab-pf" },
        h("span", { class: "cab-fl", text: "Роль" }),
        roleChips),
      h("p", { class: "cab-pnote", text: "Имя пойдёт в сертификат, а роль поможет агенту подбирать точные объяснения и примеры." }));

    /* card 2: workspace & project */
    var agentChips = h("div", { class: "cab-chips", role: "group", "aria-label": "Основной инструмент" });
    function paintAgents() {
      Array.prototype.forEach.call(agentChips.children, function (b) {
        b.setAttribute("aria-pressed", b.dataset.v === (p.agent || "") ? "true" : "false");
      });
    }
    AGENTS.forEach(function (a) {
      agentChips.appendChild(h("button", { type: "button", "data-v": a, text: a, onclick: function () {
        p.agent = p.agent === a ? "" : a;
        save(); paintAgents(); syncIdentity(); markSaved(saveSt2, "s2");
      } }));
    });
    paintAgents();

    var projIn = h("input", { type: "text", name: "project", placeholder: "Например, AI-редактор или трекер привычек" });
    projIn.value = p.project || "";
    var pitchIn = h("textarea", { rows: "2", name: "pitch", placeholder: "Для кого продукт и какую задачу решает — 1–2 предложения" });
    pitchIn.value = p.pitch || "";
    var repoIn = h("input", { type: "url", name: "repo", placeholder: "https://github.com/username/project", autocomplete: "off" });
    repoIn.value = p.repo || "";
    var deployIn = h("input", { type: "url", name: "deploy", placeholder: "https://my-product.vercel.app", autocomplete: "off" });
    deployIn.value = p.deploy || "";

    var t2;
    function onWorkInput() {
      p.project = projIn.value.trim();
      p.pitch = pitchIn.value.trim();
      p.repo = repoIn.value.trim();
      p.deploy = deployIn.value.trim();
      syncIdentity();
      clearTimeout(t2);
      t2 = setTimeout(function () { save(); markSaved(saveSt2, "s2"); }, 350);
    }
    [projIn, pitchIn, repoIn, deployIn].forEach(function (el) { el.addEventListener("input", onWorkInput); });

    var cardWork = h("section", { class: "cab-pcard" },
      h("div", { class: "cab-chh" }, h("h2", { text: "Рабочая среда и проект" }), saveSt2),
      h("div", { class: "cab-pf" },
        h("span", { class: "cab-fl", text: "Основной инструмент" }),
        agentChips),
      field("Название учебного проекта", projIn),
      field("Коротко о продукте", pitchIn),
      h("div", { class: "cab-p2" },
        field("GitHub-репозиторий", repoIn),
        field("Ссылка на деплой", deployIn)),
      h("p", { class: "cab-pnote", text: "Репозиторий автоматически подставится в задания уроков, а деплой — в итоговый проект. Контекст проекта передаётся агенту при проверке." }));

    /* right col: summary card */
    var cardSummary = h("section", { class: "cab-pcard" },
      h("div", { class: "cab-chh" },
        h("h2", { text: "Итоги прохождения" }),
        h("span", { text: pct + "%" })),
      h("div", { class: "cab-pstats" },
        h("div", { class: "cab-pst" }, h("span", { text: "Уроки" }), h("b", { text: st.done + " / " + TOTAL })),
        h("div", { class: "cab-pst" }, h("span", { text: "Средняя" }), h("b", { text: st.done ? String(st.avg) : "–" })),
        h("div", { class: "cab-pst" }, h("span", { text: "Модули" }), h("b", { text: modsDone + " / " + mods.length })),
        h("div", { class: "cab-pst" }, h("span", { text: "Серия" }), h("b", { text: streak + " " + plural(streak, "день", "дня", "дней") }))),
      h("a", { class: "cab-pgo", href: "#/" }, "К статистике и модулям", arrowUp()));

    /* right col: certificate card */
    var art = h("span", { class: "cab-cert3-art", "aria-hidden": "true" });
    art.innerHTML = '<svg viewBox="0 0 340 214" preserveAspectRatio="xMidYMid slice">' + certArt(340, 214, 84, "m", !fs.passed) + "</svg>";
    var stIcon = fs.passed
      ? sv("svg", { viewBox: "0 0 16 16", width: 14, height: 14 }, [sv("path", { d: "M4 8.4l2.6 2.6L12 5.4", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" })])
      : sv("svg", { viewBox: "0 0 16 16", width: 13, height: 13 }, [
          sv("rect", { x: 3.5, y: 7, width: 9, height: 6.5, rx: 1.6, fill: "none", stroke: "currentColor", "stroke-width": 1.5 }),
          sv("path", { d: "M5.6 7V5.4a2.4 2.4 0 0 1 4.8 0V7", fill: "none", stroke: "currentColor", "stroke-width": 1.5 })
        ]);
    var certBox = h("button", { type: "button", class: "cab-cert3" + (fs.passed ? " is-open" : ""), onclick: function () { openCertModal(fs, mods); }, "aria-label": "Сертификат курса Design Engineering с AI — открыть во весь экран" },
      art,
      h("span", { class: "cab-cert3-st", title: fs.passed ? "Выдан" : "Откроется после финала" }, stIcon),
      h("span", { class: "cab-cert3-t", text: "Design Engineering с AI" }));
    var certKids = [
      h("div", { class: "cab-chh" },
        h("h2", { text: "Сертификат" }),
        h("button", { type: "button", class: "cab-plink", text: "Во весь экран", onclick: function () { openCertModal(fs, mods); } })),
      certBox
    ];
    if (fs.passed) {
      certKids.push(h("div", { class: "cab-pact" },
        h("button", { type: "button", class: "btn btn-p btn-sm", text: "Скачать PNG", onclick: function () { downloadCertPng(fs, mods); } }),
        h("button", { type: "button", class: "btn btn-s btn-sm", text: "SVG", onclick: function () { downloadCertSvg(fs, mods); } }),
        (S.final && S.final.link) ? h("a", { class: "btn btn-s btn-sm", href: S.final.link, target: "_blank", rel: "noopener" }, "Проект ↗") : null));
    } else {
      certKids.push(h("p", { class: "cab-pnote", text: "Нажми на сертификат, чтобы открыть во весь экран. Выдача — после всех уроков и финала от " + FINAL_PASS + " баллов." }));
      certKids.push(h("a", { class: "cab-pgo", href: "#/final" }, "Перейти к финалу", arrowUp()));
    }
    var cardCert = h("section", { class: "cab-pcard" }, certKids);

    /* right col: account & data */
    var dataMsg = h("p", { class: "cab-pnote", "aria-live": "polite" });
    var impIn = h("input", { type: "file", accept: "application/json,.json", class: "cab-sr", "aria-label": "Импортировать резервную копию JSON" });
    impIn.addEventListener("change", function () {
      if (!impIn.files || !impIn.files[0]) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var parsed = JSON.parse(rd.result);
          if (!parsed || typeof parsed !== "object" || typeof parsed.lessons !== "object") throw new Error("format");
          S = {
            lessons: parsed.lessons || {},
            drafts: parsed.drafts || {},
            final: parsed.final || null,
            finalOpen: !!parsed.finalOpen,
            log: Array.isArray(parsed.log) ? parsed.log : [],
            profile: (parsed.profile && typeof parsed.profile === "object") ? parsed.profile : S.profile
          };
          save(); render();
        } catch (err) {
          dataMsg.textContent = "Не удалось прочитать файл — нужен JSON, выгруженный из этого кабинета.";
        }
      };
      rd.readAsText(impIn.files[0]);
      impIn.value = "";
    });

    var exportBtn = h("button", { type: "button", class: "btn btn-s btn-sm", text: "Экспорт JSON", onclick: function () {
      var dt = new Date();
      var stamp = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
      downloadBlob("de-cabinet-backup-" + stamp + ".json", JSON.stringify(S, null, 2), "application/json;charset=utf-8");
      dataMsg.textContent = "Резервная копия сохранена.";
    } });
    var importBtn = h("button", { type: "button", class: "btn btn-s btn-sm", text: "Импорт JSON", onclick: function () { impIn.click(); } });
    var resetBtn = h("button", { type: "button", class: "cab-reset cab-danger", text: "Сбросить прогресс и оценки", onclick: function () {
      if (confirm("Сбросить весь прогресс и оценки в этом браузере? Данные профиля сохранятся.")) {
        S = { lessons: {}, drafts: {}, final: null, finalOpen: false, log: [], profile: S.profile };
        save(); render();
      }
    } });

    var cardData = h("section", { class: "cab-pcard" },
      h("div", { class: "cab-chh" }, h("h2", { text: "Аккаунт и данные" })),
      h("div", { class: "cab-sync" },
        h("i", { "aria-hidden": "true" }),
        h("span", null, h("b", { text: "Локально в этом браузере" }), h("small", { text: "Вход через GitHub и облачная синхронизация появятся вместе с сервером." }))),
      h("div", { class: "cab-pact" }, impIn, exportBtn, importBtn),
      dataMsg,
      h("div", { class: "cab-pdiv" }, resetBtn));

    syncIdentity();

    root.appendChild(h("div", { class: "cab-pbody" },
      h("div", { class: "cab-pcol" }, cardStudent, cardWork),
      h("div", { class: "cab-pcol" }, cardSummary, cardCert, cardData)));
    return root;
  }

  /* ---------- router ---------- */
  var lastKey = "";
  function render() {
    var r = curRoute();
    renderNav(r);
    var node = r.name === "lesson" ? lessonView(r.id) : r.name === "final" ? finalView() : r.name === "profile" ? profileView() : homeView();
    view.replaceChildren(node);
    var hmw = view.querySelector(".cab-hmw");
    if (hmw) hmw.scrollLeft = hmw.scrollWidth;
    var key = r.name + (r.id || "");
    if (key !== lastKey) {
      lastKey = key;
      window.scrollTo(0, 0);
      document.title = (r.name === "lesson" ? r.id + " " + BY_ID[r.id].title : r.name === "final" ? "Финал" : r.name === "profile" ? "Профиль" : "Личный кабинет") + " — Design Engineering с AI";
    }
  }
  var navDepth = (history.state && history.state.d) || 0;
  if (!history.state) history.replaceState({ d: 0 }, "", location.href);
  window.addEventListener("hashchange", function () {
    if (history.state && typeof history.state.d === "number") navDepth = history.state.d;
    else { navDepth++; history.replaceState({ d: navDepth }, "", location.href); }
    render();
  });
  window.addEventListener("storage", function (e) { if (e.key === KEY) { try { S = JSON.parse(e.newValue) || S; } catch (x) { /* ignore */ } render(); } });
  render();
})();
