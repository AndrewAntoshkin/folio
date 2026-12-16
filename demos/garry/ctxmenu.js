/* Garry prototype — one context menu for every entity: right click, Shift+F10 / the ContextMenu key, and «⋯» buttons.
   1. ENGINE  window.GARRY_MENU.open(items, at, opts) · close(restore) · isOpen() · justClosed(el)
      items: array (or a function returning one, re-read on every repaint) of
        { label, icon (html), kbd, run(), sub: () => items, check: bool (menuitemcheckbox), radio: bool (menuitemradio),
          keep: bool (run without closing, then repaint), danger, disabled, depth } · { sep:true } · { rx:[{ e, label, on, run() }] (reaction row, stays open) }
      at: { x, y } (cursor) · a DOMRect / { left, top, right, bottom } (below the anchor) · an Element
      opts: { head (muted title row), label (aria-label), target (gets .ctx-on while open), opener (focus returns here),
              keyboard (focus the first item), reselect () => Element (target after a re-render), onClose }
   2. WIRING  resolves the entity under the pointer / focus and builds its actions through window.GARRY_CTXAPI (app.js).
      Chat messages ([data-cx]) open through GARRY_CTXAPI.openMsgMenu — the same item list as «Ещё».
   Loaded after app.js; Files (editor.js) opens its node menu through the same engine. */
(() => {
'use strict';

const A = () => window.GARRY_CTXAPI;
const en = () => !!A() && A().lang === 'en';
const t = (ru, enS) => (en() ? enS : ru);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const ic = (n, s) => (A() ? A().ic(n, s || 15) : '');
const noTip = h => String(h).replace(/ data-tip="[^"]*"/g, '');

/* =====================================================================
   1. ENGINE
   ===================================================================== */
let MENU = null, hoverT = 0, typed = '', typedAt = 0, lastClose = null;

const clean = list => {
  const out = [];
  (list || []).forEach(o => { if (!o) return; if (o.sep && (!out.length || out[out.length - 1].sep)) return; out.push(o); });
  while (out.length && out[out.length - 1].sep) out.pop();
  return out;
};
function itemHtml(o, i) {
  if (o.rx) {
    return `<div class="cm-rx" role="group" aria-label="${esc(t('Реакции', 'Reactions'))}">` + o.rx.map((e, j) =>
      `<button type="button" class="cm-e${e.on ? ' on' : ''}" role="menuitemcheckbox" aria-checked="${e.on ? 'true' : 'false'}" aria-label="${esc(e.label || e.e)}" tabindex="-1" data-i="${i}" data-e="${j}">${e.e}</button>`
    ).join('') + '</div>';
  }
  const role = o.check != null ? (o.radio ? 'menuitemradio' : 'menuitemcheckbox') : 'menuitem';
  const right = (o.kbd ? `<kbd class="kb">${esc(o.kbd)}</kbd>` : '') + (o.sub ? `<span class="mo">${ic('chr', 12)}</span>` : o.check ? `<span class="ck">${ic('check', 13)}</span>` : '');
  return `<button type="button" class="cm-i${o.danger ? ' danger' : ''}" role="${role}" tabindex="-1" data-i="${i}"`
    + (o.check != null ? ` aria-checked="${!!o.check}"` : '') + (o.sub ? ' aria-haspopup="menu" aria-expanded="false"' : '')
    + (o.disabled ? ' aria-disabled="true"' : '') + (o.depth ? ` style="padding-left:${10 + o.depth * 14}px"` : '')
    + `><span class="ic">${o.icon || ''}</span><span class="tx">${esc(o.label)}</span>${right}</button>`;
}
function paint(L) {
  L.items = clean(typeof L.src === 'function' ? L.src() : L.src);
  L.el.innerHTML = (L.head ? `<div class="cm-h" aria-hidden="true">${esc(L.head)}</div>` : '')
    + L.items.map((o, i) => (o.sep ? '<div class="cm-sep" role="separator"></div>' : itemHtml(o, i))).join('');
}
function mkLevel(src, label, head) {
  const el = document.createElement('div');
  el.className = 'cm-pop'; el.setAttribute('role', 'menu'); el.tabIndex = -1;
  if (label) el.setAttribute('aria-label', label);
  document.body.appendChild(el);
  const L = { el, src, head, items:[], pIdx:-1 };
  MENU.levels.push(L);
  paint(L);
  return L;
}
const vp = () => ({ w:document.documentElement.clientWidth, h:window.innerHeight });
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
function place(el, at) {
  const { w:vw, h:vh } = vp(), w = el.offsetWidth, h = el.offsetHeight;
  if (at && at.nodeType === 1) at = at.getBoundingClientRect();
  let x, y;
  if (at && 'x' in at && !('width' in at)) {
    x = at.x; y = at.y;
    if (x + w > vw - 8) x = at.x - w;
    if (y + h > vh - 8) y = at.y - h;
  } else {
    const r = at || { left:vw / 2, right:vw / 2, top:vh / 2, bottom:vh / 2 };
    x = r.left; y = r.bottom + 4;
    if (x + w > vw - 8) x = r.right - w;
    if (y + h > vh - 8) y = r.top - h - 4;
  }
  el.style.left = Math.round(clamp(x, 8, vw - w - 8)) + 'px';
  el.style.top = Math.round(clamp(y, 8, vh - h - 8)) + 'px';
}
function placeSub(el, btn, parent) {
  const { w:vw, h:vh } = vp(), w = el.offsetWidth, h = el.offsetHeight, b = btn.getBoundingClientRect(), p = parent.getBoundingClientRect();
  let x = p.right - 2;
  if (x + w > vw - 8) x = p.left - w + 2;
  el.style.left = Math.round(clamp(x, 8, vw - w - 8)) + 'px';
  el.style.top = Math.round(clamp(b.top - 5, 8, vh - h - 8)) + 'px';
}
const btnsOf = L => [...L.el.querySelectorAll('.cm-e, .cm-i:not([aria-disabled="true"])')];
const levelOf = n => (MENU && n ? MENU.levels.find(L => L.el.contains(n)) : null) || null;
function focusBtn(b) { if (b) b.focus({ preventScroll:false }); }
function closeFrom(k) {
  while (MENU && MENU.levels.length > k) {
    MENU.levels.pop().el.remove();
    const P = MENU.levels[MENU.levels.length - 1], b = P && P.el.querySelector('.cm-i.sub-open');
    if (b) { b.classList.remove('sub-open'); b.setAttribute('aria-expanded', 'false'); }
  }
}
function openSub(L, i, focus) {
  const k = MENU.levels.indexOf(L), o = L.items[i], btn = L.el.querySelector(`.cm-i[data-i="${i}"]`);
  if (!o || !o.sub || !btn) return;
  if (MENU.levels[k + 1] && MENU.levels[k + 1].pIdx === i) { if (focus) focusBtn(btnsOf(MENU.levels[k + 1])[0]); return; }
  closeFrom(k + 1);
  const S2 = mkLevel(o.sub, o.label); S2.pIdx = i;
  btn.classList.add('sub-open'); btn.setAttribute('aria-expanded', 'true');
  placeSub(S2.el, btn, L.el);
  if (focus) focusBtn(btnsOf(S2)[0]);
}
function remark() {
  if (!MENU || !MENU.target || MENU.target.isConnected || !MENU.reselect) return;
  const n = MENU.reselect(); if (n) { n.classList.add('ctx-on'); MENU.target = n; }
}
function repaint(L, i, ex) {
  remark();
  MENU.levels.forEach(paint);
  MENU.levels.forEach((X, k) => { if (k) { const b = MENU.levels[k - 1].el.querySelector(`.cm-i[data-i="${X.pIdx}"]`); if (b) { b.classList.add('sub-open'); b.setAttribute('aria-expanded', 'true'); } } });
  const q = ex >= 0 ? `.cm-e[data-i="${i}"][data-e="${ex}"]` : `.cm-i[data-i="${i}"]`;
  focusBtn(L.el.querySelector(q));
}
function activate(L, i, ex) {
  const o = L && L.items[i]; if (!o || o.sep || o.disabled) return;
  if (o.rx) {
    const e = o.rx[ex]; if (!e || e.disabled || !e.run) return;
    e.run();
    if (MENU) repaint(L, i, ex);
    return;
  }
  if (o.sub) { openSub(L, i, true); return; }
  if (o.keep) { if (o.run) o.run(); if (MENU) repaint(L, i); return; }
  close(true);
  if (o.run) o.run();
}
function open(items, at, opts) {
  opts = opts || {};
  close(false);
  MENU = { levels:[], target:opts.target || null, opener:opts.opener || opts.target || null, prev:document.activeElement, reselect:opts.reselect || null, onClose:opts.onClose || null, exp:null };
  if (MENU.target) MENU.target.classList.add('ctx-on');
  const op = MENU.opener;
  if (op && op.getAttribute && op.getAttribute('aria-haspopup')) { op.setAttribute('aria-expanded', 'true'); op.classList.add('open'); MENU.exp = op; }
  const L = mkLevel(items, opts.label || opts.head, opts.head);
  if (!L.items.length) { close(false); return; }
  place(L.el, at);
  if (opts.keyboard) focusBtn(btnsOf(L)[0]); else L.el.focus({ preventScroll:true });
}
const focusable = n => !!(n && n.isConnected && n.focus && n.tabIndex >= 0 && !n.disabled);
function close(restore) {
  if (!MENU) return;
  const m = MENU; MENU = null; clearTimeout(hoverT);
  m.levels.forEach(L => L.el.remove());
  document.querySelectorAll('.ctx-on').forEach(n => n.classList.remove('ctx-on'));
  if (m.exp) { m.exp.setAttribute('aria-expanded', 'false'); m.exp.classList.remove('open'); }
  if (restore) {
    let f = m.opener && m.opener.isConnected ? m.opener : (m.reselect ? m.reselect() : null);
    if (!focusable(f)) f = focusable(m.prev) ? m.prev : null;
    if (f) f.focus({ preventScroll:true });
  }
  if (m.onClose) m.onClose();
}

/* pointer: hover focuses the item and opens its submenu; a click runs it */
document.addEventListener('pointermove', e => {
  if (!MENU || e.pointerType === 'touch') return;
  const b = e.target.closest && e.target.closest('.cm-i, .cm-e'), L = b && levelOf(b);
  if (!L) return;
  if (document.activeElement !== b) b.focus({ preventScroll:true });
  const i = +b.dataset.i, k = MENU.levels.indexOf(L), next = MENU.levels[k + 1];
  clearTimeout(hoverT);
  if (L.items[i] && L.items[i].sub && !L.items[i].disabled) hoverT = setTimeout(() => { if (MENU && MENU.levels.includes(L)) openSub(L, i, false); }, 140);
  else if (next) hoverT = setTimeout(() => { if (MENU && MENU.levels.includes(L)) closeFrom(k + 1); }, 220);
}, { passive:true });
document.addEventListener('click', e => {
  if (!MENU) return;
  const b = e.target.closest && e.target.closest('.cm-i, .cm-e'), L = b && levelOf(b);
  if (!L) return;
  e.preventDefault(); e.stopPropagation();
  activate(L, +b.dataset.i, b.classList.contains('cm-e') ? +b.dataset.e : -1);
}, true);
document.addEventListener('pointerdown', e => {
  if (!MENU || levelOf(e.target)) return;
  const b = e.target.closest ? e.target.closest('[aria-haspopup]') : null;
  lastClose = b ? { el:b, at:performance.now() } : null;
  close(false);
}, true);
document.addEventListener('scroll', e => { if (MENU && !levelOf(e.target)) close(false); }, true);
window.addEventListener('resize', () => close(false));
window.addEventListener('blur', () => close(false));

/* keyboard: ↑/↓ Home End move, → opens a submenu, ← / Esc close it, Enter / Space run, Tab closes, letters jump */
window.addEventListener('keydown', e => {
  if (!MENU) return;
  if (e.metaKey || e.ctrlKey) { close(false); return; }
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  const a = document.activeElement, L = levelOf(a) || MENU.levels[MENU.levels.length - 1];
  const bs = btnsOf(L), i = bs.indexOf(a), k = MENU.levels.indexOf(L), n = bs.length;
  const up = () => { const p = MENU.levels[k - 1], b = p && p.el.querySelector(`.cm-i[data-i="${L.pIdx}"]`); closeFrom(k); focusBtn(b); };
  switch (e.key) {
    case 'ArrowDown': stop(); if (n) focusBtn(bs[i < 0 ? 0 : (i + 1) % n]); return;
    case 'ArrowUp': stop(); if (n) focusBtn(bs[i < 0 ? n - 1 : (i - 1 + n) % n]); return;
    case 'Home': case 'PageUp': stop(); focusBtn(bs[0]); return;
    case 'End': case 'PageDown': stop(); focusBtn(bs[n - 1]); return;
    case 'ArrowRight': {
      stop();
      if (a && a.classList.contains('cm-e') && a.nextElementSibling && a.nextElementSibling.classList.contains('cm-e')) { focusBtn(a.nextElementSibling); return; }
      if (i >= 0 && L.items[+bs[i].dataset.i] && L.items[+bs[i].dataset.i].sub) openSub(L, +bs[i].dataset.i, true);
      return;
    }
    case 'ArrowLeft': {
      stop();
      if (a && a.classList.contains('cm-e') && a.previousElementSibling && a.previousElementSibling.classList.contains('cm-e')) { focusBtn(a.previousElementSibling); return; }
      if (k > 0) up();
      return;
    }
    case 'Escape': stop(); if (k > 0) up(); else close(true); return;
    case 'Tab': stop(); close(true); return;
    case 'Enter': case ' ': stop(); if (i >= 0) activate(L, +bs[i].dataset.i, a && a.classList.contains('cm-e') ? +a.dataset.e : -1); return;
    case 'ContextMenu': case 'F10': stop(); close(true); return;
  }
  if (e.key.length === 1 && !e.altKey) {
    stop();
    const now = performance.now(); typed = (now - typedAt < 600 ? typed : '') + e.key.toLowerCase(); typedAt = now;
    const lab = b => b.classList.contains('cm-e') ? (b.getAttribute('aria-label') || '').toLowerCase() : ((L.items[+b.dataset.i] && L.items[+b.dataset.i].label) || '').toLowerCase();
    const order = bs.slice(i + (typed.length > 1 ? 0 : 1)).concat(bs.slice(0, i + (typed.length > 1 ? 0 : 1)));
    focusBtn(order.find(b => lab(b).startsWith(typed)));
    return;
  }
  e.stopImmediatePropagation();
}, true);
document.addEventListener('contextmenu', e => { if (MENU && levelOf(e.target)) e.preventDefault(); });

window.GARRY_MENU = {
  open, close,
  isOpen: () => !!MENU,
  /* the outside press that closed the menu landed on this «⋯» button (so its click must not reopen it) */
  justClosed: el => !!(lastClose && lastClose.el === el && performance.now() - lastClose.at < 400),
};

/* =====================================================================
   2. WIRING: which entity is under the pointer, and its actions
   ===================================================================== */
const SEP = { sep:true };
const it = (label, icon, run, o) => Object.assign({ label, icon:icon ? ic(icon, 15) : '', run }, o || {});
const T2 = (x, i) => (Array.isArray(x) ? x[i] : x);
const appUrl = h => location.href.split('#')[0] + '#' + h;
const hideToast = () => { const el = document.getElementById('toast'); if (el) el.classList.remove('show'); };
const UNDO = {}; let undoSeq = 0;
function undoToast(msg, fn) {
  const k = 'u' + (++undoSeq); UNDO[k] = fn;
  A().toast(msg, { a:'ctxundo', d:k, label:t('Отменить', 'Undo'), ms:7000 });
}
document.addEventListener('click', e => {
  const b = e.target.closest ? e.target.closest('[data-a="ctxundo"]') : null; if (!b) return;
  const fn = UNDO[b.dataset.d]; delete UNDO[b.dataset.d];
  hideToast(); if (fn) fn();
});
/* the app's own action, as if its button was clicked (the delegated switch in app.js) */
function act(a, d) {
  const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.a = a; if (d != null) b.dataset.d = d;
  document.body.appendChild(b); b.click(); b.remove();
}

/* data-a values whose click opens the object; «Открыть» repeats that click so every place keeps its own way of opening */
const OPENERS = { open:1, opentask:1, mopen:1, calev:1, fdoc:1, fopen:1, chatopen:1, callpick:1, callsum:1, srccall:1, bmopen:1, spotpick:1 };
const VIEW_TYPE = { task:'task', mail:'mail', ev:'ev', call:'call', chan:'chan', msg:'msg', thr:'thr', doc:'doc' };
function openEntity(r) {
  const X = A();
  if (r.el && r.el.isConnected && r.el.dataset && OPENERS[r.el.dataset.a]) { r.el.click(); return; }
  if (r.type === 'link') { window.open(/^https?:/i.test(r.id) ? r.id : 'https://' + r.id, '_blank', 'noopener,noreferrer'); return; }
  if (VIEW_TYPE[r.type]) X.viewObj(VIEW_TYPE[r.type], r.id, { scope:r.el && r.el.isConnected ? X.pkScopeOf(r.el) : null });
}
const openIt = r => it(t('Открыть', 'Open'), 'arrow', () => openEntity(r));
const favIt = (type, id) => { const on = A().bmHas(type, id); return it(on ? t('Убрать из избранного', 'Remove from favorites') : t('В избранное', 'Add to favorites'), 'star', () => A().bmToggle(type, id), { kbd:'B' }); };
const linkIt = h => it(t('Скопировать ссылку', 'Copy link'), 'link', () => { A().copyText(appUrl(h)); A().toast(t('Ссылка скопирована', 'Link copied')); });

/* ---- task ---- */
function taskMenu(r) {
  const X = A(), S = X.S, x0 = X.taskById(r.id); if (!x0) return null;
  const set = (fn, msg) => () => { const y = X.taskById(r.id); if (!y) return; fn(y); S.fresh.delete(y.id); X.render(); if (msg) X.toast(msg(y)); };
  const items = () => {
    const x = X.taskById(r.id); if (!x) return [];
    const done = x.st === 'done';
    return [
      openIt(r),
      S.section !== 'tasks' ? it(t('Открыть в разделе', 'Open in Tasks'), 'arrowur', () => X.pkGo('task', x.id)) : null,
      SEP,
      it(t('Статус', 'Status'), 'timer', null, { sub:() => ['todo', 'prog', 'rev', 'done'].map(k => ({ label:X.stName(k), icon:X.stIc(k), radio:true, check:(X.taskById(r.id) || {}).st === k,
        run:set(y => { y.st = k; }, y => (k === 'done' ? t('Готово: ', 'Done: ') + X.T(y.n) : y.key + ' · ' + X.stName(k))) })) }),
      it(t('Приоритет', 'Priority'), 'flag', null, { sub:() => ['urgent', 'high', 'med', 'low'].map(k => ({ label:X.prioName(k), icon:X.prioIc(k), radio:true, check:(X.taskById(r.id) || {}).prio === k,
        run:set(y => { y.prio = k; }, y => y.key + ' · ' + X.prioName(k)) })) }),
      it(t('Исполнитель', 'Assignee'), 'user', null, { sub:() => X.DR_TEAM.map(p => { const y = X.taskById(r.id) || { as:[] }, on = y.as.includes(p);
        return { label:X.pn(p), icon:noTip(X.av(p, 18)), check:on, keep:true, disabled:on && y.as.length === 1,
          run:set(z => { z.as = z.as.includes(p) ? (z.as.length > 1 ? z.as.filter(q => q !== p) : z.as) : z.as.concat(p); }) }; }) }),
      it(t('Срок', 'Due'), 'cal', null, { sub:() => X.DR_DAYS.map(d => ({ label:X.dueLabel(d, false), radio:true, check:(X.taskById(r.id) || {}).day === d,
        run:set(y => { y.day = d; }, y => y.key + ' · ' + t('срок ', 'due ') + X.dueLabel(d, false).toLowerCase()) })) }),
      SEP,
      it(t('На контроле', 'In focus'), 'eye', set(y => { y.watch = !y.watch; }, y => (y.watch ? t('Задача на контроле: ', 'In focus: ') : t('Снято с контроля: ', 'Removed from focus: ')) + y.key), { check:!!x.watch }),
      favIt('task', x.id),
      linkIt('task=' + x.key),
      it(done ? t('Вернуть в работу', 'Reopen') : t('Завершить', 'Complete'), done ? 'reply' : 'check', set(y => { y.st = y.st === 'done' ? 'todo' : 'done'; }, y => (y.st === 'done' ? t('Готово: ', 'Done: ') + X.T(y.n) : t('Снова в работе: ', 'Reopened: ') + y.key))),
      SEP,
      it(t('Удалить', 'Delete'), 'trash', () => delTask(x.id), { danger:true }),
    ];
  };
  return { head:x0.key + ' · ' + X.T(x0.n), items };
}
function delTask(id) {
  const X = A(), S = X.S, i = S.tasks.findIndex(x => x.id === id); if (i < 0) return;
  const x = S.tasks.splice(i, 1)[0]; S.fresh.delete(id);
  if (S.drawer === id) X.pkClose(); else X.render();
  undoToast(t('Задача удалена: ', 'Task deleted: ') + x.key, () => { if (!X.taskById(id)) S.tasks.splice(Math.min(i, S.tasks.length), 0, x); X.render(); });
}

/* ---- mail ---- */
function mailMenu(r) {
  const X = A(), S = X.S;
  if (!X.MAILS.some(m => m.id === r.id)) return null;
  const items = () => {
    const m = X.MAILS.find(z => z.id === r.id); if (!m) return [];
    const arch = !!S.archived[m.id], trash = !!S.trashed[m.id];
    return [
      openIt(r),
      it(t('Ответить', 'Reply'), 'reply', () => { X.openMail(m.id); setTimeout(() => { const i = document.getElementById('rep'); if (i) i.focus(); }, 0); }),
      it(t('Переслать', 'Forward'), 'fwd', () => forward(m)),
      SEP,
      it(m.un ? t('Отметить прочитанным', 'Mark as read') : t('Отметить непрочитанным', 'Mark as unread'), 'mail', () => { m.un = !m.un; X.render(); X.toast(m.un ? t('Отмечено непрочитанным', 'Marked as unread') : t('Отмечено прочитанным', 'Marked as read')); }),
      favIt('mail', m.id),
      it(t('Сделать задачей', 'Make a task'), 'tasks', () => mailTask(m)),
      trash ? null : it(arch ? t('Вернуть во входящие', 'Move to inbox') : t('В архив', 'Archive'), arch ? 'inbox' : 'archive', () => archive(m.id)),
      SEP,
      trash ? it(t('Восстановить', 'Restore'), 'inbox', () => { S.trashed[m.id] = false; X.render(); X.toast(t('Восстановлено', 'Restored')); })
        : it(t('В корзину', 'Move to trash'), 'trash', () => trashMail(m.id), { danger:true }),
    ];
  };
  const m0 = X.MAILS.find(z => z.id === r.id);
  return { head:X.T(m0.subj), items };
}
function forward(m) {
  const X = A(), S = X.S;
  S.compose = { to:'', subj:'Fwd: ' + X.T(m.subj), files:[],
    body:'\n\n' + t('—— Пересланное письмо ——', '—— Forwarded message ——') + '\n' + t('От: ', 'From: ') + X.mfrom(m) + '\n' + t('Тема: ', 'Subject: ') + X.T(m.subj) + '\n\n' + X.mailBodyText(m) };
  S.overlay = 'compose'; X.renderOverlay(); X.renderRail();
  setTimeout(() => { const i = document.querySelector('[data-in="cmpto"]'); if (i) i.focus(); }, 0);
}
function mailTask(m) {
  const X = A(), S = X.S;
  const ex = S.tasks.find(x => x.src && x.src.type === 'mail' && x.src.id === m.id);
  if (ex) { X.toast(t('Задача уже есть: ', 'Task already exists: ') + ex.key, { a:'opentask', d:ex.id, label:t('Открыть', 'Open') }); return; }
  const x = X.mk(['Ответить: ' + T2(m.subj, 0), 'Follow up: ' + T2(m.subj, 1)], { prio:'high', day:4, proj:'q4', as:['yakov'], tags:m.tags.slice(0, 2), upd:['сейчас', 'now'], by:'yakov', src:{ type:'mail', id:m.id },
    desc:['Agent создал задачу из письма. ' + T2(m.prev, 0), 'Task created by Agent from an email. ' + T2(m.prev, 1)] });
  S.tasks.push(x); S.fresh.add(x.id); S.badge++; X.render();
  X.toast(t('Задача создана: ', 'Task created: ') + x.key, { a:'opentask', d:x.id, label:t('Открыть', 'Open') });
}
function archive(id) {
  const X = A(), S = X.S, was = !!S.archived[id];
  S.archived[id] = !was; if (!was && S.mailOpen === id) S.mailOpen = null;
  X.render();
  undoToast(was ? t('Возвращено во входящие', 'Moved to inbox') : t('Перенесено в архив', 'Archived'), () => { S.archived[id] = was; X.render(); });
}
function trashMail(id) {
  const X = A(), S = X.S;
  S.trashed[id] = true; if (S.mailOpen === id) S.mailOpen = null;
  if (S.peek && S.peek.type === 'mail' && S.peek.id === id) X.pkClose(); else X.render();
  undoToast(t('Перенесено в корзину', 'Moved to trash'), () => { S.trashed[id] = false; X.render(); });
}

/* ---- meeting ---- */
function evMenu(r) {
  const X = A(), S = X.S, M = X.MOD, e0 = X.pkEvent(r.id); if (!e0) return null;
  const items = () => {
    const e = X.pkEvent(r.id); if (!e) return [];
    const ji = M.joinInfo ? M.joinInfo(e, S) : null, past = M.evPhase ? M.evPhase(e) === 'past' : false;
    const solo = (e.who || []).every(p => p === 'yakov'), canRs = !e.all && !solo && !past;
    const mine = (S.rsvp && S.rsvp[e.id]) || (e.rs && e.rs.yakov) || (e.org === 'yakov' || !e.org ? 'yes' : 'wait');
    const rs = (k, ru, enS, msgRu, msgEn) => ({ label:t(ru, enS), icon:'', radio:true, check:mine === k, run:() => { S.rsvp[e.id] = k; X.render(); X.toast(t(msgRu, msgEn)); } });
    return [
      openIt(r),
      ji && ji.canJoin && ji.url ? it(t('Подключиться', 'Join'), 'phone', () => window.open(ji.url, '_blank', 'noopener,noreferrer')) : null,
      SEP,
      canRs ? rs('yes', 'Пойду', 'Going', 'Ответ: иду', 'RSVP: Going') : null,
      canRs ? rs('maybe', 'Возможно', 'Maybe', 'Ответ: под вопросом', 'RSVP: Maybe') : null,
      canRs ? rs('no', 'Не смогу', 'Can’t go', 'Ответ: не смогу', 'RSVP: Declined') : null,
      SEP,
      favIt('ev', e.id),
      linkIt('event=' + e.id),
      it(t('Дублировать', 'Duplicate'), 'copy', () => dupEvent(e.id)),
      SEP,
      it(t('Удалить', 'Delete'), 'trash', () => delEvent(e.id), { danger:true }),
    ];
  };
  return { head:X.T(e0.title), items };
}
let dupSeq = 0;
function dupEvent(id) {
  const X = A(), S = X.S, e = X.pkEvent(id); if (!e) return;
  const n = JSON.parse(JSON.stringify(e));
  n.id = 'ev-cp' + (++dupSeq) + '-' + String(Date.now()).slice(-5);
  n.title = [T2(e.title, 0) + ' (копия)', T2(e.title, 1) + ' (copy)'];
  n.org = 'yakov'; n.rs = { yakov:'yes' }; delete n.rec;
  S.userEvents.push(n);
  if (X.MOD.calInvalidate) X.MOD.calInvalidate();
  X.render();
  X.toast(t('Встреча продублирована', 'Meeting duplicated'), { a:'calev', d:n.id, label:t('Открыть', 'Open') });
}
function delEvent(id) {
  const X = A(), S = X.S, M = X.MOD, e = X.pkEvent(id); if (!e) return;
  const list = (S.userEvents || []).includes(e) ? S.userEvents : M.EVENTS0, i = list.indexOf(e); if (i < 0) return;
  list.splice(i, 1); if (M.calInvalidate) M.calInvalidate();
  if (S.calEvent === id) X.pkClose(); else X.render();
  undoToast(t('Встреча удалена', 'Meeting deleted'), () => { if (!list.includes(e)) list.splice(Math.min(i, list.length), 0, e); if (M.calInvalidate) M.calInvalidate(); X.render(); });
}

/* ---- call ---- */
function callMenu(r) {
  const X = A(), S = X.S, c = (X.MOD.CALLS_LIST || []).find(z => z.id === r.id); if (!c) return null;
  return { head:X.T(c.title), items:() => [
    openIt(r),
    it(t('Итоги', 'Summary'), 'spark', () => X.viewObj('call', c.id, { sum:true })),
    it(t('Транскрипт', 'Transcript'), 'list', () => { S.callTab = 'transcript'; X.pkGo('call', c.id); }),
    SEP,
    favIt('call', c.id),
    linkIt('call=' + c.id),
  ] };
}

/* ---- person ---- */
function personMenu(r) {
  const X = A(), S = X.S, p = r.id; if (!X.PEOPLE[p]) return null;
  if (p === 'yakov') return { head:X.pn(p), items:() => [
    it(t('Профиль', 'Profile'), 'user', () => { S.profileOpen = true; X.render(); }),
    it(t('Мои задачи', 'My tasks'), 'tasks', () => X.nav({ section:'tasks', taskFilter:'mine', projFilter:null, drawer:null, calEvent:null })),
  ] };
  return { head:X.pn(p), items:() => [
    it(t('Написать в чат', 'Message'), 'chat', () => {
      let dm = S.chats.find(c => c.type === 'dm' && c.p === p);
      if (!dm) { dm = { id:'dm-' + p, type:'dm', p, status:'on', un:0, msgs:[] }; S.chats.push(dm); }
      X.openChat(dm.id);
    }),
    it(t('Написать письмо', 'Email'), 'mail', () => {
      S.compose = { to:p + '@northpeak.com', subj:'', body:'', files:[] };
      S.overlay = 'compose'; X.renderOverlay(); X.renderRail();
      setTimeout(() => { const i = document.querySelector('[data-in="cmpsubj"]'); if (i) i.focus(); }, 0);
    }),
  ] };
}

/* ---- channel / direct chat ---- */
function chanMenu(r) {
  const X = A(), S = X.S, c0 = S.chats.find(c => c.id === r.id); if (!c0) return null;
  return { head:X.chLabel(c0), items:() => { const c = S.chats.find(z => z.id === r.id); if (!c) return []; return [
    openIt(r),
    it(t('Отметить прочитанным', 'Mark as read'), 'check', () => X.markGroupRead(c.id), { disabled:!c.un }),
    linkIt('chat=' + c.id),
  ]; } };
}

/* ---- top-bar tab ---- */
function tabMenu(r) {
  const X = A(), S = X.S, s = r.id;
  const closeTabs = drop => {
    S.tabs = S.tabs.filter(x => !drop.includes(x)); if (!S.tabs.length) S.tabs = [s];
    if (!S.tabs.includes(S.section)) X.sec(S.tabs.includes(s) ? s : S.tabs[S.tabs.length - 1]); else X.renderTb();
  };
  return { head:null, items:() => { const tabs = S.tabs, i = tabs.indexOf(s); return [
    it(t('Закрыть', 'Close'), 'x', () => closeTabs([s]), { disabled:tabs.length <= 1 }),
    it(t('Закрыть другие', 'Close others'), '', () => closeTabs(tabs.filter(x => x !== s)), { disabled:tabs.length <= 1 }),
    it(t('Закрыть справа', 'Close to the right'), '', () => closeTabs(tabs.slice(i + 1)), { disabled:i < 0 || i >= tabs.length - 1 }),
  ]; } };
}

/* ---- calendar day (mini month, month cell, week header, empty time grid) ---- */
function dayMenu(r) {
  const X = A(), S = X.S, M = X.MOD, k = r.id; if (!M.calPatch || !/^\d{4}-\d\d-\d\d$/.test(k)) return null;
  return { head:M.dTxt ? M.dTxt(k, 'full') : k, items:() => [
    it(t('Открыть день', 'Open day'), 'cal', () => X.nav(Object.assign({ section:'cal', calView:'day' }, M.calPatch(S, k)))),
    it(t('Создать встречу в этот день', 'New meeting on this day'), 'plus', () => { Object.assign(S, M.calPatch(S, k)); act('calnew'); }),
  ] };
}

/* ---- saved message / thread / link (Избранное, ⌘K) ---- */
function savedMenu(r) {
  return { head:null, items:() => [
    openIt(r),
    r.type === 'link' ? it(t('Скопировать ссылку', 'Copy link'), 'link', () => { A().copyText(r.id); A().toast(t('Ссылка скопирована', 'Link copied')); }) : null,
    SEP,
    favIt(r.type, r.id),
  ] };
}

const BUILD = { task:taskMenu, mail:mailMenu, ev:evMenu, call:callMenu, person:personMenu, chan:chanMenu, tab:tabMenu, day:dayMenu, msg:savedMenu, thr:savedMenu, link:savedMenu };

/* ---- resolving the entity ---- */
let PIX = null;
function personOf(img) {
  const X = A(), m = /assets\/([\w-]+)\.jpg/.exec(img.getAttribute('src') || ''); if (!m) return null;
  if (!PIX) { PIX = {}; Object.keys(X.PEOPLE).forEach(k => { PIX[X.PEOPLE[k][2]] = k; }); }
  return PIX[m[1]] || null;
}
const nodeOk = id => { const M = A().MOD; return !!(M.findNode && M.findNode(A().S, id)); };
function byAction(el) {
  const X = A(), S = X.S, a = el.dataset.a, d = el.dataset.d;
  switch (a) {
    case 'open': case 'opentask': return X.taskById(d) ? { type:'task', id:d, el } : null;
    case 'mopen': return X.MAILS.some(m => m.id === d) ? { type:'mail', id:d, el } : null;
    case 'calev': case 'evjoin': return X.pkEvent(d) ? { type:'ev', id:d, el } : null;
    case 'fdoc': case 'fopen': return nodeOk(d) ? { type:'node', id:d, el } : null;
    case 'chatopen': return S.chats.some(c => c.id === d) ? { type:'chan', id:d, el } : null;
    case 'callpick': case 'callsum': case 'srccall': {
      const id = a === 'srccall' ? 'standup' : (d || 'standup');
      return (X.MOD.CALLS_LIST || []).some(c => c.id === id) ? { type:'call', id, el } : null;
    }
    case 'bmopen': {
      const i = (d || '').indexOf('|'), ty = d.slice(0, i), id = d.slice(i + 1);
      if (ty === 'doc') return nodeOk(id) ? { type:'node', id, el } : null;
      return BUILD[ty] ? { type:ty, id, el } : null;
    }
    case 'calday': return { type:'day', id:d, el };
  }
  return null;
}
const SPOT_TYPES = { task:1, mail:1, ev:1, call:1, chan:1, msg:1, thr:1, doc:1 };
function resolve(n) {
  const X = A(); if (!X || !n || !n.closest || n.closest('.cm-pop')) return null;
  const msg = n.closest('[data-cx]');
  if (msg) {
    const nested = n.closest('[data-a]');
    if (nested && msg.contains(nested)) { const r = byAction(nested); if (r) return r; }
    if (X.msgMenu && X.msgMenu(msg.dataset.cx)) return { type:'cmsg', id:msg.dataset.cx, el:msg };
  }
  const mn = n.closest('.mn'), img = n.closest('img.av') || (mn && mn.querySelector('img.av'));
  if (img) { const p = personOf(img); if (p) return { type:'person', id:p, el:mn || img }; }
  const tab = n.closest('#tb .tab[data-d]'); if (tab) return { type:'tab', id:tab.dataset.d, el:tab };
  const sp = n.closest('.spot-item');
  if (sp) {
    const o = X.spot()[+sp.dataset.d], pk = o && o.pk; if (!pk || !SPOT_TYPES[pk[0]]) return null;
    return pk[0] === 'doc' ? (nodeOk(pk[1]) ? { type:'node', id:pk[1], el:sp } : null) : { type:pk[0], id:pk[1], el:sp };
  }
  const nd = n.closest('[data-nid]'); if (nd && nodeOk(nd.dataset.nid)) return { type:'node', id:nd.dataset.nid, el:nd, opener:nd.querySelector('.si') };
  for (let el = n.closest('[data-a]'); el; el = el.parentElement && el.parentElement.closest('[data-a]')) {
    const r = byAction(el); if (r) return r;
  }
  const col = n.closest('.gm-col[data-date]'); if (col) return { type:'day', id:col.dataset.date, el:col };
  return null;
}
/* the same element after render() replaced it */
function reselectOf(el) {
  if (!el || !el.dataset || !el.dataset.a) return null;
  const host = el.closest('#view,#sb,#drawer,#tb,#gp,#spot,#prof');
  const q = (host ? '#' + host.id + ' ' : '') + el.tagName.toLowerCase() + `[data-a="${el.dataset.a}"]` + (el.dataset.d != null ? `[data-d="${CSS.escape(el.dataset.d)}"]` : '');
  return () => { try { return document.querySelector(q); } catch (_) { return null; } };
}
function show(r, at, keyboard, opener) {
  if (r.type === 'cmsg') return !!(A().openMsgMenu && A().openMsgMenu(r.id, at, { target:r.el, opener:opener || r.el, keyboard }));
  if (r.type === 'node') {
    if (window.GARRY_ED && window.GARRY_ED.openNodeMenu) window.GARRY_ED.openNodeMenu(r.id, at, opener || r.opener || r.el, { target:r.el, keyboard });
    return true;
  }
  const b = BUILD[r.type], m = b && b(r); if (!m) return false;
  open(m.items, at, { head:m.head, label:m.head || t('Действия', 'Actions'), target:r.el, opener:opener || r.el, keyboard, reselect:reselectOf(r.el) });
  return true;
}

/* right click: our menu on entities; the browser's own in text fields, over a text selection, and with Shift / Alt / ⌘ held */
const typing = n => !!(n && n.closest && (n.closest('input,textarea,select') || n.isContentEditable));
function selectionUnder(n) {
  const s = window.getSelection && window.getSelection();
  return !!(s && !s.isCollapsed && s.rangeCount && s.toString().trim() && s.getRangeAt(0).intersectsNode(n));
}
let kbAt = 0;
document.addEventListener('contextmenu', e => {
  const n = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
  if (!n || (n.closest && n.closest('.cm-pop'))) return;
  if (performance.now() - kbAt < 500) { e.preventDefault(); return; }
  if (e.shiftKey || e.altKey || e.metaKey || typing(n) || selectionUnder(n)) return;
  const msgSel = n.closest('[data-cx]'); if (msgSel && msgSel !== n && selectionUnder(msgSel)) return;
  const r = resolve(n); if (!r) return;
  const kb = e.button !== 2 && !e.clientX && !e.clientY;
  e.preventDefault();
  show(r, kb ? r.el.getBoundingClientRect() : { x:e.clientX + 1, y:e.clientY + 1 }, kb);
});
/* keyboard: Shift+F10 or the ContextMenu key on the focused entity (in ⌘K: the highlighted result) */
document.addEventListener('keydown', e => {
  if (MENU || !(e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) return;
  const a = document.activeElement; let r = null, opener = null;
  if (a && a.id === 'spotin') { const sel = document.querySelector('#spot .spot-item.sel'); r = sel && resolve(sel); opener = a; }
  else if (a && a !== document.body && !typing(a)) r = resolve(a);
  if (!r && !typing(a)) { const sel = document.querySelector('#view .sel[data-a][data-d]'); r = sel && resolve(sel); }
  if (!r) return;
  e.preventDefault(); e.stopPropagation(); kbAt = performance.now();
  show(r, (r.el && r.el.isConnected ? r.el : a).getBoundingClientRect(), true, opener || (focusable(a) ? a : null));
}, true);

/* =====================================================================
   3. STYLES — the Files menu / .dr-pop popover: --pop-bg, --pop-ring, --pop-sh, no borders
   ===================================================================== */
const STYLE = `
.cm-pop{position:fixed;z-index:400;min-width:208px;max-width:300px;max-height:calc(100vh - 16px);overflow:auto;padding:5px;border-radius:var(--r2,12px);background:var(--pop-bg,#1d1d1d);box-shadow:var(--pop-sh),var(--pop-ring);display:flex;flex-direction:column;gap:1px;outline:none;font-variant-numeric:proportional-nums;-webkit-user-select:none;user-select:none}
.cm-h{padding:6px 10px 5px;font-size:11.5px;font-weight:500;color:var(--t3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:290px}
.cm-i{display:flex;align-items:center;gap:10px;width:100%;min-height:32px;padding:0 10px;border-radius:var(--r1,8px);text-align:left;font:inherit;font-size:13px;color:var(--t2,#d4d4d4);background:transparent;white-space:nowrap;cursor:default;outline:none}
.cm-i .ic{flex:none;width:18px;display:grid;place-items:center;color:var(--t3)}
.cm-i .ic .av{width:18px;height:18px}
.cm-i .tx{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.cm-i .kb{margin-left:12px;font:inherit;font-size:11px;color:var(--t3);background:var(--s4,#202020);border-radius:4px;padding:1px 5px}
.cm-i .mo,.cm-i .ck{flex:none;margin-left:12px;display:grid;color:var(--t3)}
.cm-i .ck{color:var(--t1,#f2f2f2)}
.cm-i:hover,.cm-i:focus,.cm-i.sub-open{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.cm-i:hover .ic,.cm-i:focus .ic,.cm-i.sub-open .ic{color:var(--t1,#f2f2f2)}
.cm-i:focus-visible{box-shadow:inset 0 0 0 1.5px var(--focus)}
.cm-i[aria-disabled="true"]{color:var(--t4,#5c5c5c);background:transparent}
.cm-i[aria-disabled="true"] .ic{color:var(--t4,#5c5c5c)}
.cm-i.danger,.cm-i.danger .ic,.cm-i.danger:hover,.cm-i.danger:focus{color:#f87171}
.cm-sep{height:1px;flex:none;background:var(--hair,rgba(255,255,255,.06));margin:4px 6px}
#win .ctx-on{background:var(--s4)}
#win .row.ctx-on,#win .mrow.ctx-on,#win .si.ctx-on,#win .fx-row.ctx-on,#win .gm-mc.ctx-on,#win .tab.ctx-on{background:var(--s3)}
#win .spot-item.ctx-on,#win .mch.ctx-on{background:var(--s5)}
#win .mn.ctx-on{background:var(--s6)}
#win .thr.ctx-on{--bg:var(--s4)}
#win .gm-ev.ctx-on{background:color-mix(in srgb,var(--c) 24%,var(--s2,#171717))}
#win .gm-col.ctx-on{background:rgba(255,255,255,.025)}
#win .gm-mini-g .c.ctx-on{background:transparent}#win .gm-mini-g .c.ctx-on>span{background:var(--s5)}
#win .gm-node.ctx-on{background:transparent}#win .gm-node.ctx-on .si{background:var(--s3)}#win .gm-tree .gm-node.ctx-on .gm-mo{opacity:1;pointer-events:auto}
#win img.av.ctx-on{background:transparent;box-shadow:0 0 0 2px var(--s1,#0f0f0f),0 0 0 3.5px rgba(255,255,255,.55)}
#win .row.ctx-on .bmk.in,#win .tcard.ctx-on .bmk.in{opacity:1}
.cm-rx{display:flex;gap:2px;padding:2px 2px 4px}
.cm-e{flex:1;min-width:0;height:32px;border-radius:8px;display:grid;place-items:center;font-size:16px;line-height:1;background:transparent;color:inherit;cursor:default}
.cm-e:hover,.cm-e:focus{background:var(--s5,#262626)}
.cm-e.on{background:var(--s4,#202020)}
.cm-e.on:hover,.cm-e.on:focus{background:var(--s5,#262626)}
.cm-e:focus-visible{box-shadow:inset 0 0 0 1.5px var(--focus);outline:none}
.cm-i .ic .cm-em{font-size:15px;line-height:1}
#win .cmsg.ctx-on{background:rgba(255,255,255,.04)}
#win .thr-rep.ctx-on,#win .thr-root.ctx-on{background:var(--s4);border-radius:8px}
`;
(function injectCss() {
  if (document.getElementById('cm-css')) return;
  const s = document.createElement('style'); s.id = 'cm-css'; s.textContent = STYLE;
  (document.head || document.documentElement).appendChild(s);
})();
})();
