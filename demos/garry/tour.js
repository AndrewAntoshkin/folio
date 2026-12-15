/* =====================================================================
   Garry product tour — a dimmed overlay with a spotlight cut-out and a small card that walks through
   the sections one by one. Closable at any moment (X, Esc, «Пропустить тур», click on the dimmed area).
   Self-contained: talks to the app only through window.GARRY_APP (see app.js) and styles live in the
   «product tour» block of app.css.

   Entry points
     · first visit, default start only: localStorage garry.tour is empty, no ?view= / ?now= / ?tour=0
     · ?tour=1 forces it
     · Settings → «Тур по Garry», ⌘K → «Показать тур»  (GARRY_TOUR.start())
   Storage: garry.tour = done | skipped (never auto-starts again).

   Edit the tour by editing STEPS below: plain data, bilingual [ru, en] pairs.
     nav     section to show behind the spotlight (omit to stay)
     target  CSS selector of the element to highlight (omit for a centered card)
     side    preferred card side: right | bottom | left | top
     hint    optional keycap line: [{ kbd:['⌘','K'], t:[ru, en] }]
   ===================================================================== */
(function () {
'use strict';
if (window.GARRY_TOUR) return;

const KEY = 'garry.tour';
const STEPS = [
  { id: 'welcome', hero: true,
    title: ['Добро пожаловать в Garry', 'Welcome to Garry'],
    body: ['Рабочее пространство, где в каждом разделе есть Agent. Короткий тур покажет, что где находится.', 'A workspace with Agent in every section. A short tour shows what lives where.'] },
  { id: 'home', nav: 'home', target: '#rail [data-a="sec"][data-d="home"]', side: 'right',
    title: ['Главная', 'Home'],
    body: ['Сводка дня от Agent: что срочно и кто ждёт ответа. В боковой панели — «На контроле» и «Избранное».', 'Agent\'s brief for the day: what is urgent and who is waiting for you. The sidebar holds Focus and Favorites.'] },
  { id: 'files', nav: 'files', target: '#rail [data-a="sec"][data-d="files"]', side: 'right',
    title: ['Файлы', 'Files'],
    body: ['Документы и папки с поиском. В документе клавиша / открывает меню блоков.', 'Documents and folders with search. In a document, the / key opens the block menu.'],
    hint: [{ kbd: ['/'], t: ['искать файлы', 'search files'] }] },
  { id: 'mail', nav: 'mail', target: '#rail [data-a="sec"][data-d="mail"]', side: 'right',
    title: ['Почта', 'Mail'],
    body: ['Входящие, черновики и отправленные. Agent коротко пересказывает письмо, создаёт задачу и подставляет быстрый ответ.', 'Inbox, drafts and sent. Agent summarizes an email, creates a task and drops in a quick reply.'] },
  { id: 'chat', nav: 'chat', target: '#rail [data-a="sec"][data-d="chat"]', side: 'right',
    title: ['Чаты', 'Chats'],
    body: ['Каналы и личные сообщения. «Все треды» собирает обсуждения в один список, «Непрочитанные» — новое по чатам.', 'Channels and direct messages. All threads collects discussions in one list, Unread shows what is new.'] },
  { id: 'tasks', nav: 'tasks', target: '#rail [data-a="sec"][data-d="tasks"]', side: 'right',
    title: ['Задачи', 'Tasks'],
    body: ['Список или карточки. Откройте задачу — справа появится карточка со сроком, подзадачами и комментариями.', 'A list or cards. Open a task and its card slides in with the due date, subtasks and comments.'] },
  { id: 'cal', nav: 'cal', target: '#rail [data-a="sec"][data-d="cal"]', side: 'right',
    title: ['Календарь', 'Calendar'],
    body: ['Неделя со встречами. В карточке встречи — ссылка для подключения и участники, после встречи — итоги и задачи.', 'Your week of meetings. A meeting card holds the join link and attendees, and after the call, the summary and action items.'] },
  { id: 'calls', nav: 'calls', target: '#rail [data-a="sec"][data-d="calls"]', side: 'right',
    title: ['Звонки', 'Calls'],
    body: ['Записи с транскриптом и саммари. Agent находит задачи в разговоре — создайте их одним кликом.', 'Recordings with a transcript and summary. Agent finds tasks in the conversation, and you create them in one click.'] },
  { id: 'agent', nav: 'home', target: '#view .agent', side: 'bottom',
    title: ['Agent в шапке', 'Agent in the top bar'],
    body: ['Спросите про раздел, в котором вы находитесь. Ответ приходит связным текстом, а предложенные шаги выполняются кликом.', 'Ask about the section you are in. The answer comes as a short narrative, and suggested steps run with one click.'] },
  { id: 'search', target: '#rail [data-a="spot"]', side: 'right',
    title: ['Поиск и быстрые действия', 'Search and quick actions'],
    body: ['Поиск ищет по задачам, файлам, почте, чатам и звонкам и запускает быстрые действия. Клавиша B добавляет открытый объект в избранное.', 'Search covers tasks, files, mail, chats and calls, and runs quick actions. The B key adds the open item to favorites.'],
    hint: [{ kbd: ['⌘', 'K'], t: ['поиск', 'search'] }, { kbd: ['B'], t: ['в избранное', 'favorite'] }] },
  { id: 'settings', target: '#rail [data-a="ov"][data-d="settings"]', side: 'right',
    title: ['Настройки', 'Settings'],
    body: ['Язык (RU и EN), плотность списков и автосводки Agent. Отсюда тур запускается снова.', 'Language (RU and EN), list density and Agent auto-briefs. You can start the tour again from here.'] },
];

const UI = {
  of: [(i, n) => `${i} из ${n}`, (i, n) => `${i} of ${n}`],
  back: ['Назад', 'Back'], start: ['Начать тур', 'Start tour'], next: ['Далее', 'Next'], done: ['Готово', 'Done'],
  skip: ['Пропустить тур', 'Skip tour'], close: ['Закрыть тур', 'Close tour'],
  step: ['Шаг', 'Step'], hint: ['Тур всегда доступен в настройках', 'The tour is always in Settings'],
  label: ['Тур по Garry', 'Garry tour'],
};

const doc = document;
/* assets next to this script share its ?v= cache-bust */
const VQ = (() => { try { const s = doc.currentScript && doc.currentScript.src; return s && s.includes('?') ? '?' + s.split('?')[1] : ''; } catch (_) { return ''; } })();
const isEn = () => doc.documentElement.lang === 'en';
const L = a => (typeof a === 'function' ? a[isEn() ? 1 : 0] : Array.isArray(a) ? a[isEn() ? 1 : 0] : a);
const ui = k => { const v = UI[k]; return Array.isArray(v) ? v[isEn() ? 1 : 0] : v; };
const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let mem = null;
const store = {
  get() { try { return localStorage.getItem(KEY) || mem; } catch (_) { return mem; } },
  set(v) { mem = v; try { localStorage.setItem(KEY, v); } catch (_) {} },
};
const app = () => window.GARRY_APP;

let root, spot, card, els, open = false, idx = 0, saved = null, opener = null, poll = 0, lastRect = '', closing = false, firstLayout = true;
const PAD = 6, GAP = 14, EDGE = 12;

function build() {
  root = doc.createElement('div');
  root.className = 'tour-root'; root.id = 'tour';
  root.innerHTML = `
    <div class="tour-veil"></div>
    <div class="tour-spot"></div>
    <div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-ti" aria-describedby="tour-bd" tabindex="-1">
      <div class="tour-hero" aria-hidden="true">
        <picture><source srcset="tour-welcome.webp${VQ}" type="image/webp"><img class="tour-art" src="tour-welcome.jpg${VQ}" alt="" width="600" height="280" decoding="async"></picture>
        <img class="tour-logo" src="logo.png${VQ}" alt="" width="140" height="46" decoding="async">
      </div>
      <div class="tour-top"><span class="tour-n"></span><span class="tour-sp"></span><button type="button" class="ib sm tour-x"></button></div>
      <div class="tour-live" aria-live="polite">
        <h3 id="tour-ti" class="tour-ti"></h3>
        <p id="tour-bd" class="tour-bd"></p>
        <div class="tour-hint"></div>
      </div>
      <div class="tour-dots" aria-hidden="true"></div>
      <div class="tour-foot">
        <button type="button" class="tour-skip"></button><span class="tour-sp"></span>
        <button type="button" class="btn tour-back"></button><button type="button" class="btn pri tour-next"></button>
      </div>
    </div>`;
  spot = root.querySelector('.tour-spot'); card = root.querySelector('.tour-card');
  els = {
    veil: root.querySelector('.tour-veil'), n: root.querySelector('.tour-n'), x: root.querySelector('.tour-x'),
    ti: root.querySelector('.tour-ti'), bd: root.querySelector('.tour-bd'), hint: root.querySelector('.tour-hint'),
    dots: root.querySelector('.tour-dots'), skip: root.querySelector('.tour-skip'), back: root.querySelector('.tour-back'), next: root.querySelector('.tour-next'),
  };
  els.x.innerHTML = app().ic('x', 14);
  els.dots.innerHTML = STEPS.map(() => '<i></i>').join('');
  els.veil.addEventListener('click', e => {
    const r = lastTarget && lastTarget.r;
    if (r && e.clientX >= r.left && e.clientX <= r.left + r.width && e.clientY >= r.top && e.clientY <= r.top + r.height) return;   /* a click on the spotlight itself does nothing */
    close('skipped');
  });
  els.x.addEventListener('click', () => close('skipped'));
  els.skip.addEventListener('click', () => close('skipped'));
  els.back.addEventListener('click', () => go(idx - 1));
  els.next.addEventListener('click', () => (idx >= STEPS.length - 1 ? close('done') : go(idx + 1)));
  const art = root.querySelector('.tour-art');
  const shown = () => art.classList.add('on');
  if (art.complete && art.naturalWidth) shown(); else { art.addEventListener('load', shown); art.addEventListener('error', shown); }
  doc.body.appendChild(root);
}

/* ---- target + layout ---- */
let lastTarget = null;
function findTarget(step) {
  if (!step.target) return null;
  const list = doc.querySelectorAll(step.target);
  for (const el of list) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none') return el;
  }
  return null;
}
function layout(animate) {
  if (!open) return;
  const step = STEPS[idx], vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
  const el = findTarget(step);
  let r = null, rad = 12;
  if (el) {
    const b = el.getBoundingClientRect();
    if (b.right > 0 && b.bottom > 0 && b.left < vw && b.top < vh) {
      const l = Math.max(0, b.left - PAD), t = Math.max(0, b.top - PAD), rr = Math.min(vw, b.right + PAD), bb = Math.min(vh, b.bottom + PAD);
      r = { left: l, top: t, width: rr - l, height: bb - t };
      const br = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      rad = Math.min(r.height / 2, r.width / 2, br + PAD);
    }
  }
  lastTarget = r ? { el, r } : null;
  const noAnim = !animate || firstLayout || reduced();
  spot.style.transition = noAnim ? 'none' : '';
  card.style.transition = noAnim ? 'none' : '';
  if (r) {
    spot.style.left = r.left + 'px'; spot.style.top = r.top + 'px'; spot.style.width = r.width + 'px'; spot.style.height = r.height + 'px';
    spot.style.borderRadius = rad + 'px';
  } else {
    /* no target: the dim collapses to a point in the middle, the card is centered */
    spot.style.left = vw / 2 + 'px'; spot.style.top = vh / 2 + 'px'; spot.style.width = '0px'; spot.style.height = '0px'; spot.style.borderRadius = '0px';
  }
  spot.classList.toggle('none', !r);
  placeCard(r, step.side);
  lastRect = r ? [r.left, r.top, r.width, r.height].map(Math.round).join(',') : 'none';
  firstLayout = false;
}
function placeCard(r, pref) {
  const vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
  const m = card.classList.contains('hero') ? 16 : EDGE;
  card.style.maxWidth = Math.max(240, vw - m * 2) + 'px';
  const w = card.offsetWidth, h = card.offsetHeight;
  let x, y, side = 'center';
  if (!r) { x = (vw - w) / 2; y = Math.max(EDGE, (vh - h) / 2 - 12); }
  else {
    const opp = { right: 'left', left: 'right', top: 'bottom', bottom: 'top' };
    const fit = {
      right: r.left + r.width + GAP + w <= vw - EDGE, left: r.left - GAP - w >= EDGE,
      bottom: r.top + r.height + GAP + h <= vh - EDGE, top: r.top - GAP - h >= EDGE,
    };
    const order = [pref || 'right', opp[pref || 'right'], 'bottom', 'top', 'right', 'left'];
    side = order.find(s => fit[s]);
    if (!side) { x = (vw - w) / 2; y = vh - h - 16; side = 'center'; }
    else if (side === 'right' || side === 'left') {
      x = side === 'right' ? r.left + r.width + GAP : r.left - GAP - w;
      y = r.top + r.height / 2 - h / 2;
    } else {
      y = side === 'bottom' ? r.top + r.height + GAP : r.top - GAP - h;
      x = r.left + r.width / 2 - w / 2;
    }
  }
  x = Math.max(EDGE, Math.min(x, vw - w - EDGE)); y = Math.max(EDGE, Math.min(y, vh - h - EDGE));
  card.style.left = Math.round(x) + 'px'; card.style.top = Math.round(y) + 'px';
  card.dataset.side = side;
}

/* ---- content ---- */
function paint() {
  const step = STEPS[idx], n = STEPS.length;
  els.n.textContent = L(UI.of)(idx + 1, n);
  els.ti.textContent = L(step.title);
  els.bd.textContent = L(step.body);
  els.hint.innerHTML = '';
  (step.hint || []).forEach(h => {
    const s = doc.createElement('span'); s.className = 'tour-h';
    h.kbd.forEach(k => { const kb = doc.createElement('kbd'); kb.textContent = k; s.appendChild(kb); });
    s.appendChild(doc.createTextNode(' ' + L(h.t)));
    els.hint.appendChild(s);
  });
  els.hint.hidden = !(step.hint && step.hint.length);
  [...els.dots.children].forEach((d, i) => { d.className = i === idx ? 'on' : i < idx ? 'past' : ''; });
  card.classList.toggle('hero', !!step.hero);
  els.back.textContent = ui('back'); els.next.textContent = idx === n - 1 ? ui('done') : step.hero ? ui('start') : ui('next'); els.skip.textContent = ui('skip');
  els.back.style.visibility = idx === 0 ? 'hidden' : '';
  els.back.tabIndex = idx === 0 ? -1 : 0;
  els.skip.style.visibility = idx === n - 1 ? 'hidden' : '';
  els.skip.tabIndex = idx === n - 1 ? -1 : 0;
  const cl = ui('close');
  els.x.setAttribute('data-tip', cl); els.x.setAttribute('data-tip-kbd', 'Esc'); els.x.setAttribute('aria-label', cl);
  card.setAttribute('aria-label', ui('label'));
}
function go(i) {
  if (!open || i < 0 || i >= STEPS.length) return;
  idx = i;
  const step = STEPS[idx], a = app();
  if (step.nav && a.section() !== step.nav) a.go(step.nav);
  paint();
  layout(true);
  requestAnimationFrame(() => layout(true));
  setTimeout(() => layout(true), 300);   /* the sidebar and panels finish their own transitions */
}

/* ---- lifecycle ---- */
function onKey(e) {
  if (!open) return;
  const k = e.key;
  if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close('skipped'); return; }
  if (k === 'Tab') {
    e.stopImmediatePropagation();
    const f = [...card.querySelectorAll('button')].filter(b => !b.disabled && b.tabIndex >= 0 && b.style.visibility !== 'hidden');
    if (!f.length) { e.preventDefault(); return; }
    const i = f.indexOf(doc.activeElement);
    if (e.shiftKey) { if (i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } }
    else if (i === f.length - 1 || i < 0) { e.preventDefault(); f[0].focus(); }
    return;
  }
  if (k === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); if (idx < STEPS.length - 1) go(idx + 1); return; }
  if (k === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); if (idx > 0) go(idx - 1); return; }
  if (k === 'Enter' || k === ' ') {
    e.stopImmediatePropagation();
    if (e.target && e.target.closest && e.target.closest('.tour-card button')) return;   /* the focused button handles it */
    e.preventDefault();
    if (k === 'Enter') (idx >= STEPS.length - 1 ? close('done') : go(idx + 1));
    return;
  }
  e.stopImmediatePropagation();   /* nothing else (⌘K, B, E …) reaches the page while the tour is open */
}
const onResize = () => layout(false);
const onScroll = () => { if (open) layout(false); };

function start(opts) {
  const a = app();
  if (open || !a) return false;
  closing = false;
  opener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null;
  if (window.GARRY_TIP) window.GARRY_TIP.hide();
  a.settle();                                   /* closes menus, search, profile */
  saved = a.snapshot();
  if (!root) build();
  open = true; idx = 0; firstLayout = true; lastTarget = null;
  doc.documentElement.classList.add('tour-on');
  root.hidden = false; root.classList.remove('on');
  paint();
  layout(false);
  void root.offsetWidth;
  root.classList.add('on');
  (STEPS[0].hero ? els.next : card).focus({ preventScroll: true });   /* the welcome modal puts focus on its primary button */
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, true);
  poll = setInterval(() => {
    if (!open) return;
    const el = findTarget(STEPS[idx]);
    const b = el ? el.getBoundingClientRect() : null;
    const sig = b ? [b.left - PAD, b.top - PAD, b.width + PAD * 2, b.height + PAD * 2].map(Math.round).join(',') : 'none';
    if (sig !== lastRect) layout(true);
  }, 250);
  return true;
}
function close(how) {
  if (!open || closing) return;
  closing = true;
  const a = app();
  const first = !store.get();
  store.set(how === 'done' ? 'done' : 'skipped');
  window.removeEventListener('keydown', onKey, true);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('scroll', onScroll, true);
  clearInterval(poll);
  const fin = () => {
    root.hidden = true; open = false; closing = false;
    doc.documentElement.classList.remove('tour-on');
    if (saved) a.restore(saved);
    saved = null;
    let back = opener && opener.isConnected ? opener : null;
    if (!back) back = doc.querySelector('#rail .ri.on') || doc.body;
    try { back.focus({ preventScroll: true }); } catch (_) {}
    opener = null;
    if (first) a.toast(ui('hint'));
  };
  root.classList.remove('on');
  if (reduced()) fin(); else setTimeout(fin, 180);
}

/* ---- auto-start on the very first visit ---- */
/* the welcome hero is fetched ahead of the card, so it is ready when the tour opens instead of fading in late */
function warmHero() { try { const im = new Image(); im.decoding = 'async'; im.src = 'tour-welcome.webp' + VQ; } catch (_) {} }
function autoStart() {
  const Q = new URLSearchParams(location.search), q = Q.get('tour');
  if (q === '1') { warmHero(); setTimeout(() => start(), 600); return; }
  if (q === '0' || Q.has('view') || Q.has('now')) return;
  if (store.get()) return;
  warmHero();
  setTimeout(() => { const a = app(); if (a && !a.busy()) start(); }, 1200);
}

window.GARRY_TOUR = { start, close: () => close('skipped'), isOpen: () => open, STEPS, KEY };
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', autoStart); else autoStart();
})();
