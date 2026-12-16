/* =====================================================================
   Garry tooltips — one delegated implementation, no per-element listeners.
   Source of text, in order: data-tip → title (moved to data-tip, so the native tooltip never shows)
   → aria-label of an icon-only control → the full text of a truncated element (ellipsis / line clamp).
   Keycaps: data-tip-kbd="⌘ K" (one keycap per space-separated token).
   Side: data-tip-pos="top|bottom|left|right" (default: above, below in the top bar, right for the rail).
   Overflow-only: a tip that repeats the element's own visible text shows only when that text is cut off.
   ===================================================================== */
(function () {
'use strict';
if (window.GARRY_TIP) return;
const doc = document;
const SHOW_MS = 350, GRACE_MS = 450, GAP = 8, PAD = 8;
const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

const tipEl = doc.createElement('div');
tipEl.id = 'garry-tip'; tipEl.className = 'gtip'; tipEl.setAttribute('role', 'tooltip');
const txtEl = doc.createElement('span'); txtEl.className = 'gtip-t';
const kbdEl = doc.createElement('span'); kbdEl.className = 'gtip-k';
tipEl.append(txtEl, kbdEl);
let mounted = false;
const mount = () => { if (!mounted && doc.body) { doc.body.appendChild(tipEl); mounted = true; } };

let cur = null, showT = 0, lastHide = 0, prevDesc = null, touchUntil = 0, kbdMode = false;
const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

/* ---- text resolution ---- */
function isIconOnly(el) { /* innerText skips labels hidden by container queries (display:none) */ return !norm(el.innerText != null ? el.innerText : el.textContent).replace(/[\d+·•]/g, '') && !el.querySelector('input,textarea,select'); }
function truncated(el) {
  if (!el || el.nodeType !== 1) return false;
  const cs = getComputedStyle(el);
  if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) return true;
  const lc = cs.webkitLineClamp || cs.getPropertyValue('-webkit-line-clamp');
  if (lc && lc !== 'none' && el.scrollHeight > el.clientHeight + 1) return true;
  return false;
}
/* a title that only repeats the visible text of its element: show it only when that text is cut off */
function cutOff(el) {
  if (truncated(el)) return true;
  const kids = el.querySelectorAll('span,b,small,i,p,div'); const n = Math.min(kids.length, 12);
  for (let i = 0; i < n; i++) if (truncated(kids[i])) return true;
  return false;
}
function adopt(el) { /* move a native title to data-tip */
  if (el.hasAttribute('title')) {
    const v = el.getAttribute('title');
    if (v && !el.hasAttribute('data-tip')) el.setAttribute('data-tip', v);
    el.removeAttribute('title');
  }
}
function parseKbd(text) {
  const m = /^(.*?)\s*\(((?:[⌘⌃⌥⇧]|Esc|Ctrl|Alt|Shift)[^()]{0,10})\)$/.exec(text);
  return m ? { text: m[1], kbd: m[2] } : { text, kbd: '' };
}
function resolve(start) {
  let el = start && start.nodeType === 1 ? start : start && start.parentElement, depth = 0;
  while (el && el !== doc.body && depth < 9) {
    adopt(el);
    let tx = el.getAttribute('data-tip'), kbd = el.getAttribute('data-tip-kbd') || '', ov = el.hasAttribute('data-tip-ov');
    if (tx != null && tx !== '') {
      if (!kbd) { const p = parseKbd(tx); tx = p.text; kbd = p.kbd; }
      if (el.matches('img.av')) { const hb = el.closest('button,[role=button]'); if (hb && hb !== el && (hb.hasAttribute('data-tip') || hb.hasAttribute('title') || hb.hasAttribute('aria-label'))) { el = hb; depth++; continue; } }
      const own = norm(el.textContent);
      if (own && (ov || own.indexOf(norm(tx)) >= 0) && !el.matches('img,svg')) { if (!cutOff(el)) { el = el.parentElement; depth++; continue; } tx = tx || own; }
      /* an avatar next to its own name needs no tip */
      if (el.matches && el.matches('img.av') && el.parentElement && !el.parentElement.matches('.stack,.st')) {
        const host = el.parentElement;
        if (norm(host.textContent).indexOf(norm(tx)) >= 0) return null;
      }
      return { el, text: norm(tx), kbd };
    }
    const al = el.getAttribute('aria-label');
    if (al && el.matches('button,[role=button],a,[role=tab],[role=menuitem],summary,[role=separator]') && isIconOnly(el)) return { el, text: norm(al), kbd };
    if (truncated(el)) { const full = norm(el.textContent); if (full) return { el, text: full, kbd: '' }; }
    el = el.parentElement; depth++;
  }
  return null;
}

/* ---- positioning ---- */
function place(t) {
  const r = t.el.getBoundingClientRect();
  const vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
  tipEl.style.left = '0px'; tipEl.style.top = '0px'; tipEl.style.maxWidth = Math.min(280, vw - PAD * 2) + 'px';
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  let pref = t.el.getAttribute('data-tip-pos') || (t.el.closest('#rail') ? 'right' : (r.top < 64 && !t.el.closest('#view,#drawer,#gp') ? 'bottom' : 'top'));
  const opp = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  const order = [pref, opp[pref], pref === 'top' || pref === 'bottom' ? 'right' : 'bottom', pref === 'top' || pref === 'bottom' ? 'left' : 'top'];
  const fit = {
    top: r.top - GAP - h >= PAD, bottom: r.bottom + GAP + h <= vh - PAD,
    left: r.left - GAP - w >= PAD, right: r.right + GAP + w <= vw - PAD,
  };
  const side = order.find(s => fit[s]) || pref;
  let x, y;
  if (side === 'top' || side === 'bottom') { x = r.left + r.width / 2 - w / 2; y = side === 'top' ? r.top - GAP - h : r.bottom + GAP; }
  else { y = r.top + r.height / 2 - h / 2; x = side === 'left' ? r.left - GAP - w : r.right + GAP; }
  x = Math.max(PAD, Math.min(x, vw - w - PAD)); y = Math.max(PAD, Math.min(y, vh - h - PAD));
  tipEl.style.left = Math.round(x) + 'px'; tipEl.style.top = Math.round(y) + 'px';
  tipEl.dataset.side = side;
}

/* ---- show / hide ---- */
function suppressed(el) {
  if (!el.isConnected) return true;
  if (el.getAttribute('aria-expanded') === 'true' && el.hasAttribute('aria-haspopup')) return true; /* its menu is open */
  const lay = doc.getElementById('poplayer');
  if (lay && lay.classList.contains('open') && !lay.contains(el)) return true;   /* a menu / modal is open */
  const sp = doc.getElementById('spot');
  if (sp && sp.classList.contains('open') && !sp.contains(el)) return true;
  if (doc.documentElement.classList.contains('tour-on') && !el.closest('.tour-card')) return true;
  return false;
}
function hide(instant) {
  clearTimeout(showT); showT = 0;
  if (cur) {
    if (prevDesc === null) cur.removeAttribute('aria-describedby'); else cur.setAttribute('aria-describedby', prevDesc);
    cur = null; lastHide = Date.now();
  }
  if (tipEl.classList.contains('on')) { tipEl.classList.remove('on', 'fast'); if (instant) tipEl.style.transition = 'none'; else tipEl.style.transition = ''; }
}
function show(t, fast) {
  if (!t || suppressed(t.el)) return;
  mount();
  if (cur && cur !== t.el) { if (prevDesc === null) cur.removeAttribute('aria-describedby'); else cur.setAttribute('aria-describedby', prevDesc); }
  cur = t.el; prevDesc = t.el.getAttribute('aria-describedby');
  txtEl.textContent = t.text;
  kbdEl.textContent = '';
  (t.kbd ? t.kbd.split(/\s+/) : []).forEach(k => { const kb = doc.createElement('kbd'); kb.textContent = k; kbdEl.appendChild(kb); });
  kbdEl.hidden = !t.kbd;
  tipEl.classList.add('measure'); place(t); tipEl.classList.remove('measure');
  tipEl.classList.toggle('fast', !!fast || reduce.matches);
  tipEl.style.transition = '';
  void tipEl.offsetWidth;
  tipEl.classList.add('on');
  t.el.setAttribute('aria-describedby', tipEl.id);
}
function schedule(t, delay) {
  clearTimeout(showT);
  if (!t) { hide(); return; }
  if (cur === t.el && tipEl.classList.contains('on')) return;
  const fast = Date.now() - lastHide < GRACE_MS || tipEl.classList.contains('on');
  const go = () => { showT = 0; show(t, fast); };
  if (delay === 0 || fast) { hide(true); go(); } else { hide(); showT = setTimeout(go, delay == null ? SHOW_MS : delay); }
}

/* ---- events (all delegated on document) ---- */
const canHover = () => !(window.matchMedia && window.matchMedia('(hover: none)').matches);
doc.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') touchUntil = Date.now() + 900; kbdMode = false; hide(true); }, true);
doc.addEventListener('touchstart', () => { touchUntil = Date.now() + 900; hide(true); }, { capture: true, passive: true });
doc.addEventListener('pointermove', () => { kbdMode = false; }, { passive: true });
doc.addEventListener('mouseover', e => {
  if (Date.now() < touchUntil || !canHover() || !(e.target instanceof Element)) return;
  if (tipEl.contains(e.target)) return;
  const t = resolve(e.target);
  if (!t) { if (cur || showT) hide(); return; }
  if (t.el === cur) return;
  schedule(t);
}, true);
doc.addEventListener('mouseout', e => {
  if (!cur && !showT) return;
  const to = e.relatedTarget;
  if (cur && to && cur.contains(to)) return;
  if (!to || !(to instanceof Element)) { hide(); return; }
  const t = resolve(to);
  if (!t || t.el !== cur) { if (!t) hide(); }
}, true);
doc.addEventListener('focusin', e => {
  if (!(e.target instanceof Element)) return;
  let vis = false; try { vis = e.target.matches(':focus-visible'); } catch (_) { vis = true; }
  if (!vis) return;
  kbdMode = true;
  const t = resolve(e.target);
  if (t) schedule(t, 0);
}, true);
doc.addEventListener('focusout', () => hide(true), true);
doc.addEventListener('click', () => hide(true), true);
doc.addEventListener('wheel', () => hide(true), { capture: true, passive: true });
doc.addEventListener('scroll', e => { if ((cur || showT) && e.target !== tipEl) hide(true); }, true);
doc.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (cur || showT) hide(true); return; }
  if (cur && !kbdMode && e.key !== 'Shift' && e.key !== 'Meta' && e.key !== 'Control' && e.key !== 'Alt') hide(true);
}, true);
window.addEventListener('resize', () => hide(true));
window.addEventListener('blur', () => hide(true));
doc.addEventListener('visibilitychange', () => { if (doc.hidden) hide(true); });

/* ---- keep the markup honest: titles become data-tip, icon-only controls get an aria-label ---- */
function sweep(root) {
  if (!root || root.nodeType !== 1) return;
  const list = root.matches('[title]') ? [root] : [];
  root.querySelectorAll('[title]').forEach(n => list.push(n));
  list.forEach(adopt);
  const btns = root.matches('button,[role=button]') ? [root] : [];
  root.querySelectorAll('button,[role=button]').forEach(n => btns.push(n));
  btns.forEach(b => {
    if (b.hasAttribute('aria-label') || b.hasAttribute('aria-labelledby')) return;
    if (isIconOnly(b)) { const tx = b.getAttribute('data-tip'); if (tx) b.setAttribute('aria-label', parseKbd(tx).text); }
  });
}
let pend = [], raf = 0;
const flush = () => {
  raf = 0; const l = pend; pend = [];
  l.forEach(n => { if (n.isConnected) sweep(n); });
  if (cur && !cur.isConnected) hide(true);
};
function boot() {
  mount(); sweep(doc.body);
  new MutationObserver(ms => {
    ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n !== tipEl) pend.push(n); }));
    if (cur && !cur.isConnected) hide(true);
    if (pend.length && !raf) raf = requestAnimationFrame(flush);
  }).observe(doc.body, { childList: true, subtree: true });
}
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();

window.GARRY_TIP = { hide: () => hide(true), sweep, resolve };
})();
