/* Garry prototype — Files: the shared «⋯» node menu (rename, duplicate, favorite, link, move, delete with undo)
   and the Notion-like page editor (contenteditable blocks, no libraries).
   Loaded after modules.js and before app.js. Exposes window.GARRY_ED and adds GARRY_MODS.ED_init(factory).
   State lives on S: fdel (deleted ids) · fren (renamed seeds) · fmv (moved seeds) · fov (per-doc overrides: ts, upd, size, kb)
   · fbody (doc id -> blocks[]) · fbase (size baseline) · fedited · frec (recently edited ids). */
(() => {
'use strict';

/* =====================================================================
   0. HELPERS
   ===================================================================== */
const M = () => window.GARRY_MODS || {};
let getCtx = null;
const cx = () => (getCtx ? getCtx() : null);
const SS = () => { const c = cx(); return c && c.S; };
const lng = () => (document.documentElement.lang === 'en' ? 'en' : 'ru');
const t = (ru, en) => (lng() === 'en' ? en : ru);
const T = x => (Array.isArray(x) ? x[lng() === 'en' ? 1 : 0] : x);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const bi = (ru, en) => [ru, en];
const ic = (n, s, x) => { const c = cx(); return c && c.ic ? c.ic(n, s, x) : ''; };
const svg = (path, s) => `<svg width="${s || 14}" height="${s || 14}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const EI = {
  pencil: svg('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/>', 15),
  move: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 13h6M13 10.5l2.5 2.5-2.5 2.5"/>', 15),
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const DEF_NAME = bi('Без названия', 'Untitled');
const BASE_TS = new Date(2026, 10, 3, 14, 25).getTime();
const LIST = ['ul', 'ol', 'todo'];

function init(S) {
  ['fdel', 'fren', 'fmv', 'fov', 'fbody', 'fbase', 'fedited', 'fundoMv', 'fundoDel'].forEach(k => { if (!S[k]) S[k] = {}; });
  if (!S.frec) S.frec = [];
  return S;
}
const userNode = (S, id) => (S.userDocs || []).find(x => x.id === id) || (S.userFolders || []).find(x => x.id === id) || null;
const nextTs = S => BASE_TS + 60000 * (200 + (S.fts = (S.fts || 0) + 1));
function setName(S, id, v) {
  init(S);
  const u = userNode(S, id), nm = bi(v, v);
  if (u) { u.name = nm; u.untitled = false; delete S.fren[id]; } else S.fren[id] = nm;
}
function setParent(S, id, p) {
  init(S);
  const u = userNode(S, id);
  if (u) { u.folder = p; delete S.fmv[id]; } else S.fmv[id] = p;
}
function touch(S, id) { init(S); S.frec = [id].concat(S.frec.filter(x => x !== id)).slice(0, 6); }
/* ids shown under «Недавние» in the sidebar: recently edited first, then the default three */
function recents(S) {
  init(S);
  const seen = {}, out = [];
  S.frec.concat(['d-plan', 'd-budget', 'd-sandbox']).forEach(id => {
    if (seen[id]) return; seen[id] = 1;
    const f = M().findNode && M().findNode(S, id);
    if (f && f.node.type === 'doc') out.push(id);
  });
  return out.slice(0, 3);
}
const szFmt = kb => (kb < 1000 ? bi(kb + ' КБ', kb + ' KB') : bi((kb / 1024).toFixed(1).replace('.', ',') + ' МБ', (kb / 1024).toFixed(1) + ' MB'));
function expandTo(S, id) {
  const m = M(); if (!m.pathTo) return;
  m.pathTo(S, id).forEach(n => { if (n.type === 'folder') S.openFolders[n.id] = true; });
}

/* =====================================================================
   1. SHARED NODE MENU
   ===================================================================== */
let POP = null, lastClose = null;
const popItems = () => (POP ? [...POP.el.querySelectorAll('.gm-pi:not([disabled])')] : []);

function nodeItems(c, n) {
  const S = c.S, isF = n.type === 'folder', fav = !!S.fstar[n.id];
  const it = (k, icon, label, x) => Object.assign({ k, icon, label }, x || {});
  const out = [it('rename', EI.pencil, t('Переименовать', 'Rename'))];
  if (isF) out.push(it('newfile', ic('doc', 15), t('Новый файл здесь', 'New file here')), it('newfolder', ic('folder', 15), t('Новая папка здесь', 'New folder here')));
  else out.push(it('dup', ic('copy', 15), t('Дублировать', 'Duplicate')), it('fav', ic('star', 15), fav ? t('Убрать из избранного', 'Remove from favorites') : t('В избранное', 'Add to favorites')));
  out.push(it('link', ic('link', 15), t('Скопировать ссылку', 'Copy link')), it('move', EI.move, t('Переместить в…', 'Move to…'), { more:true }),
    { sep:true }, it('del', ic('trash', 15), t('Удалить', 'Delete'), { danger:true }));
  return out;
}
function moveItems(c, n) {
  const S = c.S, m = M(), cur = parentOf(S, n.id), rows = [];
  rows.push({ k:'mv:', icon:ic('folder', 15), label:t('Файлы', 'Files'), depth:0, cur:cur === null });
  const walkF = (list, d) => list.filter(x => x.type === 'folder').forEach(f => {
    if (f.id === n.id) return;   /* itself and its subtree are not targets */
    rows.push({ k:'mv:' + f.id, icon:ic('folder', 15), label:T(f.name), depth:d + 1, cur:cur === f.id });
    walkF(f.children || [], d + 1);
  });
  walkF(m.fullTree(S), 0);
  return rows;
}
function itemHtml(o) {
  if (o.sep) return '<div class="gm-sep"></div>';
  const pad = o.depth ? ` style="padding-left:${10 + o.depth * 14}px"` : '';
  return `<button class="gm-pi${o.danger ? ' danger' : ''}${o.back ? ' fm-back' : ''}" role="menuitem" tabindex="-1" data-k="${esc(o.k)}"${o.cur ? ' disabled aria-disabled="true"' : ''}${pad}><span class="ic">${o.icon || ''}</span><span class="tx">${esc(o.label)}</span>${o.more ? `<span class="mo">${ic('chr', 12)}</span>` : ''}${o.cur ? `<span class="mo">${ic('check', 13)}</span>` : ''}</button>`;
}
function paintPop() {
  const c = cx(), f = c && M().findNode(c.S, POP.id); if (!f) return closePop(false);
  const n = f.node;
  let items;
  if (POP.view === 'move') {
    items = [{ k:'back', back:true, icon:ic('chl', 15), label:t('Переместить в…', 'Move to…') }, { sep:true }].concat(moveItems(c, n));
  } else items = nodeItems(c, n);
  POP.el.setAttribute('aria-label', T(n.name));
  POP.el.innerHTML = items.map(itemHtml).join('');
  POP.el.classList.toggle('fm-move', POP.view === 'move');
}
function placePop(anchor) {
  const el = POP.el, vw = document.documentElement.clientWidth, vh = window.innerHeight, w = el.offsetWidth, h = el.offsetHeight;
  let left, top;
  if (anchor && 'x' in anchor) { left = anchor.x; top = anchor.y; if (left + w > vw - 8) left = vw - w - 8; if (top + h > vh - 8) top = Math.max(8, anchor.y - h); }
  else { const r = anchor; left = r.left; top = r.bottom + 4; if (left + w > vw - 8) left = r.right - w; if (top + h > vh - 8) top = Math.max(8, r.top - h - 4); }
  el.style.left = Math.max(8, Math.round(left)) + 'px';
  el.style.top = Math.max(8, Math.round(top)) + 'px';
}
function openNodeMenu(id, anchor, opener) {
  const c = cx(); if (!c) return;
  const f = M().findNode(c.S, id); if (!f) return;
  closePop(false); closeSlash(); hideFtb();
  const el = document.createElement('div');
  el.className = 'gm-pop fm-pop'; el.setAttribute('role', 'menu');
  document.body.appendChild(el);
  POP = { el, id, view:'menu', anchor, opener:opener || document.activeElement };
  paintPop(); placePop(anchor);
  if (opener && opener.setAttribute) { opener.setAttribute('aria-expanded', 'true'); opener.setAttribute('aria-haspopup', 'menu'); opener.classList.add('open'); }
  const first = popItems()[0]; if (first) first.focus();
}
function closePop(restore) {
  if (!POP) return;
  const p = POP; POP = null;
  p.el.remove();
  const op = p.opener;
  if (op && op.removeAttribute) { op.removeAttribute('aria-expanded'); op.classList.remove('open'); }
  if (restore) {
    let f = op && op.isConnected ? op : null;
    if (!f) f = document.querySelector(`[data-nid="${p.id}"] .si`) || document.querySelector(`[data-a="fnodemenu"][data-d="${p.id}"]`);
    if (f && f.focus) f.focus();
  }
}
function parentOf(S, id) { const f = M().findNode(S, id); return f && f.parent ? f.parent.id : null; }
const isInside = (S, id, anc) => !!id && M().pathTo(S, id).some(n => n.id === anc);

function runMenu(k) {
  const c = cx(); if (!c || !POP) return;
  const S = c.S, id = POP.id, f = M().findNode(S, id); if (!f) return closePop(false);
  if (k === 'move') { POP.view = 'move'; paintPop(); const its = popItems(); (its[1] || its[0]).focus(); return; }
  if (k === 'back') { POP.view = 'menu'; paintPop(); const m = POP.el.querySelector('[data-k="move"]'); if (m) m.focus(); return; }
  closePop(false);
  if (k.indexOf('mv:') === 0) return moveNode(c, id, k.slice(3) || null);
  switch (k) {
    case 'rename': return renameNode(c, id);
    case 'dup': return dupNode(c, id);
    case 'fav': return M().filesAction(c, 'fstar', id, null);
    case 'link': return M().filesAction(c, 'fcopy', id, null);
    case 'del': return delNode(c, id);
    case 'newfile': return newFileIn(c, id);
    case 'newfolder': return M().filesAction(c, 'fnewfolder', id, null);
  }
}

/* ---- operations ---- */
function renameNode(c, id) {
  const S = c.S, f = M().findNode(S, id); if (!f) return;
  if (S.fileId === id) { const el = document.getElementById('edt'); if (el) { focusTitle(true); return; } }
  M().filesAction(c, 'frename', id, null);
}
function delNode(c, id) {
  const S = init(c.S), f = M().findNode(S, id); if (!f) return;
  const nm = T(f.node.name), pid = f.parent ? f.parent.id : null;
  const cur = S.fileId || S.folderId;
  const hit = S.section === 'files' && cur && (cur === id || isInside(S, cur, id));
  const was = hit ? { fileId:S.fileId, folderId:S.folderId } : null;
  S.fdel[id] = true; S.fundoDel[id] = was;
  if (S.frename === id) S.frename = null;
  flushNow();
  if (hit) c.nav({ section:'files', fileId:null, folderId:pid, drawer:null, calEvent:null, overlay:null });
  else c.render();
  c.toast(t('Удалено: «' + nm + '»', 'Deleted: “' + nm + '”'), { a:'fundodel', d:id, label:t('Отменить', 'Undo'), ms:7000 });
}
function undoDel(id) {
  const c = cx(); if (!c) return;
  const S = init(c.S); if (!S.fdel[id]) return;
  delete S.fdel[id];
  const was = S.fundoDel[id]; delete S.fundoDel[id];
  hideToast();
  if (was) c.nav({ section:'files', fileId:was.fileId, folderId:was.folderId, drawer:null, calEvent:null, overlay:null });
  else c.render();
}
function moveNode(c, id, target) {
  const S = init(c.S), f = M().findNode(S, id); if (!f) return;
  const prev = f.parent ? f.parent.id : null;
  if (target === prev) return;
  if (target && (target === id || isInside(S, target, id))) return;
  setParent(S, id, target);
  S.fundoMv[id] = prev;
  if (target) expandTo(S, target);
  if (S.fileId === id) S.folderId = target;
  const tf = target ? M().findNode(S, target) : null, where = tf ? T(tf.node.name) : t('Файлы', 'Files');
  c.render();
  c.toast(t('Перемещено в «' + where + '»', 'Moved to “' + where + '”'), { a:'fundomove', d:id, label:t('Отменить', 'Undo'), ms:7000 });
}
function undoMove(id) {
  const c = cx(); if (!c) return;
  const S = init(c.S); if (!own(S.fundoMv, id)) return;
  const prev = S.fundoMv[id]; delete S.fundoMv[id];
  setParent(S, id, prev);
  if (S.fileId === id) S.folderId = prev;
  hideToast(); c.render();
}
function dupNode(c, id) {
  const S = init(c.S), f = M().findNode(S, id); if (!f || f.node.type !== 'doc') return;
  const n = f.node, bl = ensureBody(c, id);
  flushNow();
  const nid = 'd-new' + (S.userDocs.length + 1);
  const doc = { id:nid, type:'doc', kind:n.kind, user:true, folder:f.parent ? f.parent.id : null,
    name:bi(T0(n.name, 0) + ' (копия)', T0(n.name, 1) + ' (copy)'), owner:'yakov', ts:nextTs(S), upd:bi('Только что', 'Just now'),
    size:n.size, kb:n.kb || 0, tags:(n.tags || []).slice(), hint:n.hint, link:n.link };
  S.userDocs.push(doc);
  S.fbody[nid] = JSON.parse(JSON.stringify(bl));
  S.fbase[nid] = { chars:chars(bl), kb:n.kb || 0 };
  S.fedited[nid] = true; touch(S, nid);
  if (doc.folder) expandTo(S, doc.folder);
  c.render();
  c.toast(t('Создан дубликат: «' + T(doc.name) + '»', 'Duplicate created: “' + T(doc.name) + '”'), { a:'fdoc', d:nid, label:t('Открыть', 'Open') });
}
const T0 = (x, i) => (Array.isArray(x) ? x[i] : x);
function newFileIn(c, folderId) {
  const S = c.S, id = M().createDoc(S, folderId);
  expandTo(S, folderId);
  c.nav({ section:'files', fileId:id, folderId, drawer:null, calEvent:null, overlay:null });
  c.toast(t('Файл создан', 'File created'));
}
function hideToast() { const el = document.getElementById('toast'); if (el) el.classList.remove('show'); }

/* ---- menu wiring: «⋯» buttons, right click, keyboard ---- */
document.addEventListener('click', e => {
  const tg = e.target.closest ? e.target.closest('[data-a="fnodemenu"],[data-a="fundodel"],[data-a="fundomove"]') : null;
  if (!tg) return;
  const a = tg.dataset.a, id = tg.dataset.d;
  if (a === 'fundodel') { undoDel(id); return; }
  if (a === 'fundomove') { undoMove(id); return; }
  e.preventDefault();
  if (lastClose && lastClose.el === tg && performance.now() - lastClose.at < 350) { lastClose = null; return; }
  if (POP && POP.id === id && POP.opener === tg) { closePop(true); return; }
  openNodeMenu(id, tg.getBoundingClientRect(), tg);
});
document.addEventListener('contextmenu', e => {
  const S = SS(); if (!S || S.section !== 'files') return;
  const row = e.target.closest ? e.target.closest('[data-nid],.fx-row[data-d],.fx-gcard[data-d],.fx-fcard[data-d],.fx-rcard[data-d],.fx-fav[data-d]') : null;
  if (!row) return;
  if (e.target.closest('input,textarea,[contenteditable="true"]')) return;
  const id = row.dataset.nid || row.dataset.d;
  if (!M().findNode(S, id)) return;
  e.preventDefault();
  const kb = e.clientX === 0 && e.clientY === 0, r = row.getBoundingClientRect();
  openNodeMenu(id, kb ? { left:r.left + 24, top:r.top, bottom:r.bottom, right:r.right } : { x:e.clientX, y:e.clientY }, row.querySelector('.si') || row);
});
document.addEventListener('mousedown', e => {
  if (POP && !POP.el.contains(e.target)) {
    const b = e.target.closest ? e.target.closest('[data-a="fnodemenu"]') : null;
    lastClose = b ? { el:b, at:performance.now() } : null;
    closePop(false);
  }
  if (FT.el && !FT.el.contains(e.target) && FT.link) { FT.link = false; hideFtb(); }
}, true);
window.addEventListener('resize', () => { closePop(false); closeSlash(); hideFtb(); });
document.addEventListener('scroll', e => { if (POP && !POP.el.contains(e.target)) closePop(false); }, true);
document.addEventListener('click', e => {
  if (!POP) return;
  const b = e.target.closest ? e.target.closest('.fm-pop .gm-pi') : null;
  if (b && !b.disabled) runMenu(b.dataset.k);
});
document.addEventListener('keydown', e => {
  if (!POP) return;
  const its = popItems(), i = its.indexOf(document.activeElement), n = its.length;
  const stop = () => { e.preventDefault(); e.stopPropagation(); };
  if (e.key === 'ArrowDown') { stop(); its[(i + 1) % n].focus(); }
  else if (e.key === 'ArrowUp') { stop(); its[(i - 1 + n) % n].focus(); }
  else if (e.key === 'Home') { stop(); its[0].focus(); }
  else if (e.key === 'End') { stop(); its[n - 1].focus(); }
  else if (e.key === 'ArrowRight' && document.activeElement && document.activeElement.dataset.k === 'move') { stop(); runMenu('move'); }
  else if (e.key === 'ArrowLeft' && POP.view === 'move') { stop(); runMenu('back'); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closePop(true); }
  else if (e.key === 'Tab') { e.preventDefault(); closePop(true); }
  else if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); }
}, true);

/* =====================================================================
   2. DOCUMENT MODEL: seed bodies -> blocks
   ===================================================================== */
const TEXTUAL = ['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'todo', 'quote', 'code'];
const textOf = el => (el.textContent || '').replace(/\s+/g, ' ').trim();
const cleanText = el => { const c = el.cloneNode(true); c.querySelectorAll('img,svg,.av').forEach(x => x.remove()); return textOf(c); };
function parseSeed(html) {
  const box = document.createElement('div'); box.innerHTML = html;
  const out = [];
  [...box.children].forEach(el => {
    if (el.matches('.gm-sec')) out.push({ t:'h2', h:esc(cleanText(el)) });
    else if (el.matches('p.gm-p[style]')) return;
    else if (el.matches('p')) out.push({ t:'p', h:esc(cleanText(el)) });
    else if (el.matches('.gm-check')) {
      const tx = el.querySelector('.tx'), dt = el.querySelector('.dt');
      out.push({ t:'todo', h:esc(cleanText(tx) + (dt && textOf(dt) ? ' · ' + textOf(dt) : '')), c:el.classList.contains('done'), l:0 });
    } else if (el.matches('.gm-q')) {
      const sm = el.querySelector('small'), who = sm ? cleanText(sm) : ''; if (sm) sm.remove();
      out.push({ t:'quote', h:esc(cleanText(el)) + (who ? ' — ' + esc(who) : '') });
    } else if (el.matches('table')) {
      el.querySelectorAll('tr').forEach(tr => {
        const cells = [...tr.children].map(cleanText).filter(Boolean); if (!cells.length) return;
        const line = esc(cells.join(' · ')), head = !!tr.closest('thead') || tr.classList.contains('tot');
        out.push(head ? { t:'p', h:'<b>' + line + '</b>' } : { t:'ul', h:line, l:0 });
      });
    } else if (el.matches('.gm-links')) {
      const items = [...el.querySelectorAll('button[data-a]')].map(b => { const s = b.querySelector('svg'); return { a:b.dataset.a, d:b.dataset.d, ih:s ? s.outerHTML : '', l:cleanText(b) }; });
      if (items.length) out.push({ t:'refs', items });
    } else if (el.matches('.gm-meta')) out.push({ t:'p', h:esc(cleanText(el)) });
  });
  return out;
}
function seedBlocks(c, id, node) {
  const S = c.S, m = M();
  let ru = [], en = [];
  if (m.docHtml) { ru = parseSeed(m.docHtml(c, id, 'ru')); en = parseSeed(m.docHtml(c, id, 'en')); }
  let out;
  const same = ru.length === en.length && ru.every((b, i) => b.t === en[i].t);
  if (same) {
    out = ru.map((b, i) => {
      const e = en[i], o = Object.assign({}, b);
      if (b.t === 'refs') o.items = b.items.map((it, k) => Object.assign({}, it, { l:bi(it.l, e.items[k] ? e.items[k].l : it.l) }));
      else if (b.h !== e.h) o.h = bi(b.h, e.h);
      return o;
    });
  } else out = lng() === 'en' ? en : ru;
  const note = S.docNotes && S.docNotes[id] != null ? S.docNotes[id] : (id === 'd-plan' ? bi('Дописать выступающих после ответа Валентины.', 'Add presenters once Valentina replies.') : '');
  const nt = Array.isArray(note) ? note : [note, note];
  if (nt[0] && String(nt[0]).trim()) out.push({ t:'h2', h:bi('Моя заметка', 'My note') }, { t:'p', h:bi(esc(nt[0]), esc(nt[1])) });
  return out;
}
function ensureBody(c, id) {
  const S = init(c.S);
  if (!S.fbody[id]) {
    const f = M().findNode(S, id), node = f && f.node;
    const bl = node && !node.user ? seedBlocks(c, id, node) : [];
    if (!bl.length) bl.push({ t:'p', h:'' });
    S.fbody[id] = bl;
    S.fbase[id] = { chars:chars(bl), kb:node ? (node.kb || 0) : 0 };
  }
  const bl = S.fbody[id];
  if (!bl.length) bl.push({ t:'p', h:'' });
  return bl;
}
const htmlText = h => { const d = document.createElement('div'); d.innerHTML = h; return nodeText(d); };
const plain = b => (b.t === 'code' ? String(T(b.h) || '') : htmlText(String(T(b.h) || '')));
const chars = bl => bl.reduce((s, b) => s + (b.t === 'hr' || b.t === 'refs' ? 0 : plain(b).length), 0);
const wordsOf = bl => bl.reduce((s, b) => s + (b.t === 'hr' || b.t === 'refs' ? 0 : (plain(b).match(/\S+/g) || []).length), 0);
const emptyB = b => (b.t === 'hr' || b.t === 'refs' ? false : plain(b).trim() === '');

/* text of a node tree: text nodes and <br> (a trailing placeholder <br> is dropped) */
function nodeText(root) {
  let s = '';
  const w = n => { n.childNodes.forEach(c => { if (c.nodeType === 3) s += c.nodeValue; else if (c.nodeName === 'BR') s += '\n'; else if (c.nodeType === 1) w(c); }); };
  w(root);
  const last = root.lastChild;
  if (last && last.nodeName === 'BR' && s.endsWith('\n')) s = s.slice(0, -1);
  return s;
}
/* sanitize editable content down to b, i, u, s, code, a, br */
function cleanHtml(root) {
  let out = '';
  const SAFE = /^(https?:|mailto:|#|\/)/i;
  const walk = n => n.childNodes.forEach(c => {
    if (c.nodeType === 3) { out += esc(c.nodeValue); return; }
    if (c.nodeType !== 1) return;
    const tag = c.nodeName.toLowerCase();
    const map = { b:'b', strong:'b', i:'i', em:'i', u:'u', s:'s', strike:'s', del:'s', code:'code' };
    if (tag === 'br') out += '<br>';
    else if (map[tag]) { out += '<' + map[tag] + '>'; walk(c); out += '</' + map[tag] + '>'; }
    else if (tag === 'a') {
      const href = c.getAttribute('href') || '';
      if (SAFE.test(href)) { out += '<a href="' + esc(href) + '" target="_blank" rel="noopener">'; walk(c); out += '</a>'; } else walk(c);
    } else walk(c);
  });
  walk(root);
  out = out.replace(/<(b|i|u|s|code)><\/\1>/g, '').replace(/<a [^>]*><\/a>/g, '');
  if (out.endsWith('<br>')) out = out.slice(0, -4);
  return /^(<br>)*$/.test(out) ? '' : out;
}

/* =====================================================================
   3. EDITOR: rendering
   ===================================================================== */
const PH = {
  p:bi('Нажми «/» для команд', 'Press "/" for commands'), h1:bi('Заголовок 1', 'Heading 1'), h2:bi('Заголовок 2', 'Heading 2'), h3:bi('Заголовок 3', 'Heading 3'),
  ul:bi('Элемент списка', 'List item'), ol:bi('Элемент списка', 'List item'), todo:bi('Задача', 'To-do'), quote:bi('Цитата', 'Quote'), code:bi('Код', 'Code'),
};
function bodyInner(bl) {
  const cnt = [];
  return bl.map((b, i) => {
    if (b.t === 'ol') { const l = b.l || 0; cnt[l] = (cnt[l] || 0) + 1; cnt.length = l + 1; } else cnt.length = 0;
    return blockHtml(b, i, b.t === 'ol' ? cnt[b.l || 0] : 0);
  }).join('');
}
function blockHtml(b, i, num) {
  if (b.t === 'hr') return `<div class="ed-b" data-i="${i}" data-t="hr" tabindex="-1" role="separator"><hr></div>`;
  if (b.t === 'refs') {
    return `<div class="ed-b ed-refs" data-i="${i}" data-t="refs" tabindex="-1">${b.items.map(it => `<button class="btn" data-a="${esc(it.a)}" data-d="${esc(it.d)}">${it.ih || ''}${esc(T(it.l))}</button>`).join('')}</div>`;
  }
  const lv = b.l || 0, code = b.t === 'code';
  let h = code ? esc(String(T(b.h) || '')).replace(/\n/g, '<br>') : String(T(b.h) || '');
  if (h.endsWith('<br>')) h += '<br>';
  let lead = '';
  if (b.t === 'ul') lead = `<span class="ed-mk" contenteditable="false" aria-hidden="true">${lv === 0 ? '•' : lv === 1 ? '◦' : '▪'}</span>`;
  else if (b.t === 'ol') lead = `<span class="ed-mk" contenteditable="false" aria-hidden="true">${num}.</span>`;
  else if (b.t === 'todo') lead = `<button class="ed-cb${b.c ? ' on' : ''}" contenteditable="false" tabindex="-1" role="checkbox" aria-checked="${b.c ? 'true' : 'false'}" aria-label="${esc(t('Выполнено', 'Done'))}">${ic('check', 11, 'stroke-width="2.6"')}</button>`;
  return `<div class="ed-b" data-i="${i}" data-t="${b.t}" data-l="${lv}"${b.c ? ' data-c="1"' : ''} style="--lv:${lv}">${lead}<div class="ed-t" contenteditable="true" role="textbox" aria-multiline="${code ? 'true' : 'false'}" data-ph="${esc(T(PH[b.t] || PH.p))}" spellcheck="${code ? 'false' : 'true'}">${h}</div></div>`;
}
function titleHtml(h, d) {
  const nm = d.untitled && T(d.name) === T(DEF_NAME) ? '' : T(d.name);
  return `<h1 class="gm-h1 ed-title" id="edt" data-d="${d.id}" contenteditable="true" role="textbox" aria-label="${esc(t('Название файла', 'File title'))}" data-ph="${esc(t('Без названия', 'Untitled'))}" spellcheck="false">${esc(nm)}</h1>`;
}
function bodyHtml(c, d) {
  const S = init(c.S), bl = ensureBody(c, d.id);
  if (S.edFocus === d.id) { S.edFocus = null; setTimeout(() => focusTitle(false), 40); }
  return `<div class="ed-body" id="edb" data-d="${d.id}">${bodyInner(bl)}</div><div class="ed-tail" id="edtail" aria-hidden="true"></div>`;
}
/* read-only body for previews (drawer): same blocks, nothing editable, no #edb so the editor handlers ignore it */
function readHtml(c, d) {
  init(c.S); const bl = ensureBody(c, d.id);
  return `<div class="ed-body ed-ro" data-d="${esc(d.id)}">${bodyInner(bl).replace(/contenteditable="true"/g, 'contenteditable="false"').replace(/<button class="ed-cb/g, '<button disabled class="ed-cb')}</div>`;
}
const statusHtml = () => `<span class="ed-st" id="edst" role="status" aria-live="polite" data-s="${E.timer ? 'saving' : 'saved'}">${E.timer ? t('Сохраняется…', 'Saving…') : t('Сохранено', 'Saved')}</span>`;

/* =====================================================================
   4. EDITOR: state, caret helpers, structure
   ===================================================================== */
const E = { timer:0 };
const body = () => document.getElementById('edb');
const curId = () => { const b = body(); return b ? b.dataset.d : null; };
const model = () => { const S = SS(), id = curId(); return S && id ? init(S).fbody[id] || null : null; };
const textEl = i => { const b = body(); return b && b.children[i] ? b.children[i].querySelector('.ed-t') : null; };
const idxOf = el => { const b = el.closest('.ed-b'); return b ? +b.dataset.i : -1; };
const mk = (type, h, l) => { const b = { t:type, h:h || '' }; if (LIST.includes(type)) b.l = l || 0; if (type === 'todo') b.c = false; return b; };

function sync(i) {
  const bl = model(), el = textEl(i); if (!bl || !bl[i] || !el) return;
  const b = bl[i];
  const cur = b.t === 'code' ? nodeText(el) : cleanHtml(el);
  if (Array.isArray(b.h) && cur === (b.t === 'code' ? T(b.h) : T(b.h))) return;
  b.h = cur;
}
function renderBody() {
  const b = body(), bl = model(); if (!b || !bl) return;
  closeSlash(); hideFtb();
  b.innerHTML = bodyInner(bl);
}
function caretOffset(el) {
  const sel = getSelection(); if (!sel.rangeCount) return 0;
  const r = sel.getRangeAt(0), pre = document.createRange();
  pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset);
  return pre.toString().length;
}
function setCaret(el, pos) {
  el.focus();
  const sel = getSelection(), r = document.createRange();
  let done = false;
  if (typeof pos === 'number' && pos > 0) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, left = pos;
    while ((n = w.nextNode())) {
      if (left <= n.nodeValue.length) { r.setStart(n, left); r.collapse(true); done = true; break; }
      left -= n.nodeValue.length;
    }
  }
  if (!done) { r.selectNodeContents(el); r.collapse(!(pos === 'end' || (typeof pos === 'number' && pos > 0))); }
  sel.removeAllRanges(); sel.addRange(r);
}
function focusBlock(i, pos) {
  const b = body(); if (!b) return;
  const bEl = b.children[i]; if (!bEl) return;
  const tEl = bEl.querySelector('.ed-t');
  if (tEl) setCaret(tEl, pos == null ? 'end' : pos); else bEl.focus();
  if (bEl.scrollIntoView) bEl.scrollIntoView({ block:'nearest' });
}
function focusTitle(select) {
  const el = document.getElementById('edt'); if (!el) return;
  el.focus();
  const r = document.createRange(), sel = getSelection();
  r.selectNodeContents(el);
  if (!select) r.collapse(false);
  sel.removeAllRanges(); sel.addRange(r);
}
const atStart = el => { const s = getSelection(); return s.rangeCount && s.isCollapsed && caretOffset(el) === 0; };
const atEnd = el => { const s = getSelection(); return s.rangeCount && s.isCollapsed && caretOffset(el) >= el.textContent.length; };
function lineEdge(el, dir) {
  const sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return false;
  const rg = sel.getRangeAt(0), rects = rg.getClientRects(), er = el.getBoundingClientRect();
  const rect = rects.length ? rects[0] : er;
  const lh = parseFloat(getComputedStyle(el).lineHeight) || 22;
  return dir < 0 ? rect.top - er.top < lh * 0.9 : er.bottom - rect.bottom < lh * 0.9;
}
function placeAtPoint(el, x, y, fallback) {
  let r = null;
  if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
  else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); r.collapse(true); } }
  if (r && el.contains(r.startContainer)) { el.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } else setCaret(el, fallback);
}
function caretX(el) {
  const s = getSelection(); if (!s.rangeCount) return 0;
  const rc = s.getRangeAt(0).getClientRects();
  return rc.length ? rc[0].left : el.getBoundingClientRect().left;
}
function moveFocus(i, dir, el) {
  const x = caretX(el), b = body(), j = i + dir;
  if (j < 0) { focusTitle(false); return; }
  const bEl = b.children[j]; if (!bEl) return;
  const tEl = bEl.querySelector('.ed-t');
  if (!tEl) { bEl.focus(); return; }
  const r = tEl.getBoundingClientRect();
  placeAtPoint(tEl, x, dir < 0 ? r.bottom - 6 : r.top + 6, dir < 0 ? 'end' : 'start');
  bEl.scrollIntoView({ block:'nearest' });
}
function splitAt(el) {
  const sel = getSelection();
  if (!sel.rangeCount || !el.contains(sel.getRangeAt(0).startContainer)) return { head:cleanHtml(el), tail:'' };
  const r = sel.getRangeAt(0).cloneRange();
  if (!r.collapsed) r.deleteContents();
  const pre = document.createRange(), post = document.createRange();
  pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset);
  post.selectNodeContents(el); post.setStart(r.startContainer, r.startOffset);
  return { head:cleanHtml(pre.cloneContents()), tail:cleanHtml(post.cloneContents()) };
}
function retype(b, type) {
  const wasCode = b.t === 'code', toCode = type === 'code';
  let h = String(T(b.h) || '');
  if (wasCode && !toCode) h = esc(h).replace(/\n/g, '<br>'); else if (!wasCode && toCode) h = htmlText(h);
  b.h = h; b.t = type;
  if (LIST.includes(type)) b.l = b.l || 0; else delete b.l;
  if (type === 'todo') b.c = !!b.c; else delete b.c;
  return b;
}
function renumber() {
  const bl = model(), b = body(); if (!bl || !b) return;
  const cnt = [];
  bl.forEach((x, i) => {
    if (x.t === 'ol') { const l = x.l || 0; cnt[l] = (cnt[l] || 0) + 1; cnt.length = l + 1; const mkr = b.children[i] && b.children[i].querySelector('.ed-mk'); if (mkr) mkr.textContent = cnt[l] + '.'; } else cnt.length = 0;
  });
}

/* ---- autosave ---- */
function setStatus(s) {
  const el = document.getElementById('edst'); if (!el) return;
  el.dataset.s = s; el.textContent = s === 'saving' ? t('Сохраняется…', 'Saving…') : t('Сохранено', 'Saved');
}
function scheduleSave() {
  const id = curId(); if (!id) return;
  E.id = id; setStatus('saving');
  clearTimeout(E.timer); E.timer = setTimeout(commit, 400);
}
function flushNow() { if (E.timer) { clearTimeout(E.timer); commit(); } }
function commit() {
  E.timer = 0;
  const c = cx(), id = E.id; if (!c || !id) return;
  const S = init(c.S), bl = S.fbody[id], f = M().findNode(S, id);
  if (!bl || !f) { setStatus('saved'); return; }
  const n = chars(bl), base = S.fbase[id] || { chars:0, kb:0 };
  let kb = Math.max(0, base.kb + Math.round((n - base.chars) / 1024));
  if (n > 0 && kb < 1) kb = 1;
  S.fedited[id] = true;
  S.fov[id] = { ts:nextTs(S), upd:bi('Только что', 'Just now'), size:szFmt(kb), kb };
  touch(S, id);
  const upd = document.getElementById('ed-upd'), size = document.getElementById('ed-size'), nm = T(f.node.name);
  if (upd && upd.lastChild) upd.lastChild.nodeValue = t('Только что', 'Just now');
  if (size && size.lastChild) size.lastChild.nodeValue = T(S.fov[id].size);
  document.querySelectorAll('.gm-crumbs b').forEach(b => { b.textContent = nm; });
  if (c.renderSb) c.renderSb();
  if (c.renderTb) c.renderTb();
  const rc = document.querySelector('.gp-brief .msg-g');
  if (rc && S.fileId === id && M().docRecap) rc.textContent = T(M().docRecap(id));
  setStatus('saved');
}
/* short Agent recap for an edited file (word count); null leaves the stock recap */
function recap(S, id, base) {
  if (!S.fedited || !S.fedited[id] || !S.fbody || !S.fbody[id]) return null;
  const w = wordsOf(S.fbody[id]);
  const ru = (n, a, b2, d) => { const x = n % 10, y = n % 100; return n + ' ' + (x === 1 && y !== 11 ? a : x >= 2 && x <= 4 && (y < 12 || y > 14) ? b2 : d); };
  const f = M().findNode ? M().findNode(S, id) : null, user = f && f.node.user;
  if (user) return w ? bi('В файле ' + ru(w, 'слово', 'слова', 'слов') + '. Agent свяжет его с задачами и письмами, когда найдёт совпадения.', 'The file has ' + w + (w === 1 ? ' word' : ' words') + '. Agent will link it to tasks and mail once it finds matches.') : null;
  if (!base) return null;
  return bi(base[0] + ' Сейчас в файле ' + ru(w, 'слово', 'слова', 'слов') + '.', base[1] + ' The file has ' + w + (w === 1 ? ' word' : ' words') + ' now.');
}

/* =====================================================================
   5. EDITOR: block operations
   ===================================================================== */
function applyType(i, type) {
  const bl = model(); if (!bl) return;
  const keep = bl[i] && LIST.includes(type) ? (bl[i].l || 0) : 0;
  if (type === 'hr') {
    bl[i] = { t:'hr' };
    if (!bl[i + 1] || bl[i + 1].t === 'hr' || bl[i + 1].t === 'refs') bl.splice(i + 1, 0, mk('p'));
    renderBody(); focusBlock(i + 1, 'start');
  } else { bl[i] = mk(type, '', keep); renderBody(); focusBlock(i, 'start'); }
  scheduleSave();
}
function enter(i, el) {
  const bl = model(); sync(i); const b = bl[i];
  if (b.t === 'code') {
    if (atEnd(el) && /\n$/.test(String(T(b.h) || ''))) {
      b.h = String(T(b.h)).slice(0, -1);
      bl.splice(i + 1, 0, mk('p')); renderBody(); focusBlock(i + 1, 'start'); scheduleSave();
    } else document.execCommand('insertLineBreak');
    return;
  }
  if (emptyB(b) && (LIST.includes(b.t) || b.t === 'quote')) {
    if ((b.l || 0) > 0) b.l--; else retype(b, 'p');
    renderBody(); focusBlock(i, 'end'); scheduleSave(); return;
  }
  const { head, tail } = splitAt(el);
  b.h = head;
  const nb = LIST.includes(b.t) ? mk(b.t, tail, b.l || 0) : mk('p', tail);
  bl.splice(i + 1, 0, nb);
  renderBody(); focusBlock(i + 1, 'start'); scheduleSave();
}
function backspace(i, el) {
  const bl = model(); sync(i); const b = bl[i];
  if (b.t !== 'p') {
    if ((b.l || 0) > 0 && LIST.includes(b.t)) b.l--; else retype(b, 'p');
    renderBody(); focusBlock(i, 'start'); scheduleSave(); return;
  }
  if (i === 0) {
    if (emptyB(b) && bl.length > 1) { bl.splice(0, 1); renderBody(); focusTitle(false); scheduleSave(); } else focusTitle(false);
    return;
  }
  const prev = bl[i - 1];
  if (prev.t === 'hr' || prev.t === 'refs') { bl.splice(i - 1, 1); renderBody(); focusBlock(i - 1, 'start'); scheduleSave(); return; }
  const pe = textEl(i - 1), len = pe ? pe.textContent.length : 0;
  if (emptyB(b)) { bl.splice(i, 1); renderBody(); focusBlock(i - 1, 'end'); scheduleSave(); return; }
  sync(i - 1);
  if (prev.t === 'code') prev.h = String(T(prev.h) || '') + plain(b);
  else prev.h = String(T(prev.h) || '') + String(T(b.h) || '');
  bl.splice(i, 1); renderBody(); focusBlock(i - 1, len); scheduleSave();
}
function tabKey(e, i, el) {
  const bl = model(), b = bl[i];
  if (b.t === 'code') { e.preventDefault(); document.execCommand('insertText', false, '  '); return; }
  if (!LIST.includes(b.t)) return;
  e.preventDefault(); sync(i);
  const l = b.l || 0;
  if (!e.shiftKey && l < 2) b.l = l + 1; else if (e.shiftKey && l > 0) b.l = l - 1; else return;
  const bEl = body().children[i];
  bEl.dataset.l = b.l; bEl.style.setProperty('--lv', b.l);
  const mkr = bEl.querySelector('.ed-mk'); if (mkr && b.t === 'ul') mkr.textContent = b.l === 0 ? '•' : b.l === 1 ? '◦' : '▪';
  renumber(); scheduleSave();
}
const MD = [
  [/^(#{1,3})\s$/, m => 'h' + m[1].length], [/^[-*]\s$/, () => 'ul'], [/^\d+\.\s$/, () => 'ol'],
  [/^\[\s?\]\s$/, () => 'todo'], [/^>\s$/, () => 'quote'],
];
function shortcut(i, el, e) {
  const bl = model(), b = bl[i]; if (!b || b.t === 'code' || !TEXTUAL.includes(b.t)) return false;
  const tx = el.textContent.replace(/\u00a0/g, ' ');
  if (e.inputType === 'insertText' && e.data === ' ') {
    for (const [re, f] of MD) { const m = tx.match(re); if (m) { const ty = f(m); if (ty === b.t && b.t !== 'p') return false; bl[i] = mk(ty, '', b.l || 0); renderBody(); focusBlock(i, 'start'); scheduleSave(); return true; } }
  }
  if (e.inputType === 'insertText' && tx === '---') { applyType(i, 'hr'); return true; }
  if (e.inputType === 'insertText' && tx === '```') { applyType(i, 'code'); return true; }
  return false;
}

/* ---- slash menu ---- */
const SLASH = [
  ['p', 'Текст', 'Text', 'text paragraph txt текст', 'T'], ['h1', 'Заголовок 1', 'Heading 1', 'h1 heading заголовок', 'H1'],
  ['h2', 'Заголовок 2', 'Heading 2', 'h2 heading заголовок', 'H2'], ['h3', 'Заголовок 3', 'Heading 3', 'h3 heading заголовок', 'H3'],
  ['ul', 'Маркированный список', 'Bulleted list', 'bullet list ul список', '•'], ['ol', 'Нумерованный список', 'Numbered list', 'numbered ol список', '1.'],
  ['todo', 'Задача', 'To-do', 'todo task checkbox задача', '☐'], ['quote', 'Цитата', 'Quote', 'quote цитата', '❝'],
  ['hr', 'Разделитель', 'Divider', 'divider hr line разделитель', '—'], ['code', 'Код', 'Code', 'code код', '</>'],
];
const SL = { open:false, i:-1, q:'', idx:0, items:[], el:null };
function slashFilter(q) {
  q = q.toLowerCase();
  return SLASH.filter(s => !q || s[1].toLowerCase().includes(q) || s[2].toLowerCase().includes(q) || s[3].includes(q));
}
function paintSlash() {
  if (!SL.el) return;
  SL.el.innerHTML = SL.items.length
    ? SL.items.map((s, k) => `<button class="gm-pi${k === SL.idx ? ' on' : ''}" role="option" aria-selected="${k === SL.idx}" tabindex="-1" data-k="${s[0]}"><span class="ed-sb">${esc(s[4])}</span><span class="tx">${esc(t(s[1], s[2]))}</span></button>`).join('')
    : `<div class="ph">${t('Ничего не найдено', 'Nothing found')}</div>`;
  const on = SL.el.querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block:'nearest' });
}
function openSlash(i, q, el) {
  const items = slashFilter(q);
  if (!SL.el) {
    SL.el = document.createElement('div'); SL.el.className = 'gm-pop fm-pop fm-slash'; SL.el.setAttribute('role', 'listbox');
    SL.el.setAttribute('aria-label', t('Типы блоков', 'Block types'));
    SL.el.addEventListener('mousedown', e => e.preventDefault());
    SL.el.addEventListener('click', e => { const b = e.target.closest('.gm-pi'); if (b) pickSlash(b.dataset.k); });
    document.body.appendChild(SL.el);
  }
  const was = SL.open;
  SL.open = true; SL.i = i; SL.q = q; SL.items = items; if (!was || SL.idx >= items.length) SL.idx = 0;
  paintSlash();
  const s = getSelection(); let r = el.getBoundingClientRect();
  if (s.rangeCount) { const rc = s.getRangeAt(0).getClientRects(); if (rc.length) r = rc[0]; }
  const h = SL.el.offsetHeight, vh = window.innerHeight, vw = document.documentElement.clientWidth;
  let top = r.bottom + 6; if (top + h > vh - 8) top = Math.max(8, r.top - h - 6);
  SL.el.style.left = Math.max(8, Math.min(Math.round(r.left), vw - SL.el.offsetWidth - 8)) + 'px'; SL.el.style.top = Math.round(top) + 'px';
}
function closeSlash() { if (SL.el) { SL.el.remove(); SL.el = null; } SL.open = false; }
function pickSlash(type) {
  const i = SL.i; closeSlash();
  if (!model() || i < 0) return;
  applyType(i, type);
}
function slashKey(e) {
  const n = SL.items.length;
  if (e.key === 'ArrowDown' && n) { e.preventDefault(); SL.idx = (SL.idx + 1) % n; paintSlash(); return true; }
  if (e.key === 'ArrowUp' && n) { e.preventDefault(); SL.idx = (SL.idx - 1 + n) % n; paintSlash(); return true; }
  if ((e.key === 'Enter' || e.key === 'Tab') && n) { e.preventDefault(); pickSlash(SL.items[SL.idx][0]); return true; }
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeSlash(); return true; }
  if (e.key === 'Enter' || e.key === 'Tab') { closeSlash(); return false; }
  return false;
}

/* ---- floating toolbar ---- */
const FT = { el:null, link:false, range:null, raf:0 };
function hideFtb() { if (FT.el) { FT.el.remove(); FT.el = null; } FT.link = false; }
const closestEl = n => (n && n.nodeType === 3 ? n.parentElement : n);
function ftbState() {
  const q = c => { try { return document.queryCommandState(c); } catch (_) { return false; } };
  const s = getSelection(), a = closestEl(s.anchorNode);
  return { b:q('bold'), i:q('italic'), u:q('underline'), s:q('strikeThrough'), code:!!(a && a.closest('code')), link:!!(a && a.closest('a')) };
}
function updateFtb() {
  if (FT.link) return;
  const s = getSelection();
  if (!s || !s.rangeCount || s.isCollapsed) return hideFtb();
  const a = closestEl(s.anchorNode), f = closestEl(s.focusNode);
  const ta = a && a.closest ? a.closest('.ed-t') : null, tf = f && f.closest ? f.closest('.ed-t') : null;
  if (!ta || ta !== tf || ta.closest('.ed-b').dataset.t === 'code') return hideFtb();
  const r = s.getRangeAt(0).getBoundingClientRect(); if (!r.width && !r.height) return hideFtb();
  const st = ftbState();
  const btn = (k, label, inner) => `<button type="button" data-f="${k}" class="${st[k] ? 'on' : ''}" aria-pressed="${st[k] ? 'true' : 'false'}" title="${esc(label)}" aria-label="${esc(label)}">${inner}</button>`;
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';
  if (!FT.el) {
    FT.el = document.createElement('div'); FT.el.className = 'fm-ftb'; FT.el.setAttribute('role', 'toolbar'); FT.el.setAttribute('aria-label', t('Форматирование', 'Formatting'));
    FT.el.addEventListener('mousedown', e => { if (!e.target.closest('input')) e.preventDefault(); });
    FT.el.addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (b) ftbRun(b.dataset.f); });
    document.body.appendChild(FT.el);
  }
  FT.el.innerHTML = btn('b', t('Жирный', 'Bold') + ' (' + mod + 'B)', '<b>B</b>') + btn('i', t('Курсив', 'Italic') + ' (' + mod + 'I)', '<i>I</i>') +
    btn('u', t('Подчёркнутый', 'Underline') + ' (' + mod + 'U)', '<u>U</u>') + btn('s', t('Зачёркнутый', 'Strikethrough'), '<s>S</s>') +
    btn('code', t('Код', 'Code'), '<span class="mono">&lt;/&gt;</span>') + '<span class="sep"></span>' + btn('link', t('Ссылка', 'Link'), ic('link', 14));
  const w = FT.el.offsetWidth, vw = document.documentElement.clientWidth;
  let top = r.top - FT.el.offsetHeight - 8; if (top < 8) top = r.bottom + 8;
  FT.el.style.left = Math.max(8, Math.min(Math.round(r.left + r.width / 2 - w / 2), vw - w - 8)) + 'px'; FT.el.style.top = Math.round(top) + 'px';
}
function activeText() { const s = getSelection(), a = s && s.anchorNode ? closestEl(s.anchorNode) : null; return a && a.closest ? a.closest('.ed-t') : null; }
function afterFmt(el) { const i = idxOf(el); if (i >= 0) { sync(i); scheduleSave(); } updateFtb(); }
function toggleCode(el) {
  const s = getSelection(), r = s.getRangeAt(0), a = closestEl(r.commonAncestorContainer), inCode = a && a.closest ? a.closest('code') : null;
  if (inCode && el.contains(inCode)) {
    const p = inCode.parentNode; while (inCode.firstChild) p.insertBefore(inCode.firstChild, inCode); inCode.remove();
  } else {
    const code = document.createElement('code'), frag = r.extractContents();
    code.appendChild(frag); code.querySelectorAll('code').forEach(x => { while (x.firstChild) x.parentNode.insertBefore(x.firstChild, x); x.remove(); });
    r.insertNode(code);
    const nr = document.createRange(); nr.selectNodeContents(code); s.removeAllRanges(); s.addRange(nr);
  }
  afterFmt(el);
}
function ftbRun(k) {
  const el = activeText(); if (!el && k !== 'link') return;
  if (k === 'code') return toggleCode(el);
  if (k === 'link') return linkMode(el);
  document.execCommand({ b:'bold', i:'italic', u:'underline', s:'strikeThrough' }[k]);
  afterFmt(el);
}
function linkMode(el) {
  const s = getSelection(); if (!s.rangeCount || !FT.el) return;
  FT.range = s.getRangeAt(0).cloneRange(); FT.link = true;
  const a = closestEl(s.anchorNode), cur = a && a.closest ? a.closest('a') : null;
  FT.el.classList.add('link');
  FT.el.innerHTML = `<input type="text" class="fm-url" placeholder="${esc(t('Вставьте ссылку и нажмите Enter', 'Paste a link and press Enter'))}" value="${esc(cur ? cur.getAttribute('href') || '' : '')}" aria-label="${esc(t('Ссылка', 'Link'))}" autocomplete="off" spellcheck="false">`;
  const inp = FT.el.querySelector('input'); inp.focus(); inp.select();
  inp.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); endLink(false); }
    else if (e.key === 'Enter') { e.preventDefault(); endLink(true, inp.value.trim()); }
  });
}
function endLink(apply, url) {
  const rg = FT.range; FT.link = false; FT.range = null;
  if (FT.el) FT.el.classList.remove('link');
  const sel = getSelection();
  if (rg) { sel.removeAllRanges(); sel.addRange(rg); }
  const el = activeText();
  if (apply && el) {
    if (url === '') document.execCommand('unlink');
    else { if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(url)) url = 'https://' + url; document.execCommand('createLink', false, url); }
    afterFmt(el);
  }
  hideFtb();
  if (el) el.focus();
}
document.addEventListener('selectionchange', () => { cancelAnimationFrame(FT.raf); FT.raf = requestAnimationFrame(updateFtb); });

/* =====================================================================
   6. EDITOR: events
   ===================================================================== */
function onTextKey(e, el) {
  if (e.isComposing || e.keyCode === 229) return;
  const bl = model(), i = idxOf(el); if (!bl || !bl[i]) return;
  const b = bl[i], mod = e.metaKey || e.ctrlKey;
  if (SL.open && slashKey(e)) return;
  if (mod && !e.altKey && !e.shiftKey && b.t !== 'code') {
    const cmd = { b:'bold', i:'italic', u:'underline' }[e.key.toLowerCase()];
    if (cmd) { e.preventDefault(); document.execCommand(cmd); afterFmt(el); return; }
  }
  if (mod || e.altKey) return;
  switch (e.key) {
    case 'Enter': e.preventDefault(); if (e.shiftKey && b.t !== 'code') document.execCommand('insertLineBreak'); else enter(i, el); break;
    case 'Backspace': if (atStart(el)) { e.preventDefault(); backspace(i, el); } break;
    case 'Tab': tabKey(e, i, el); break;
    case 'ArrowUp': if (!e.shiftKey && lineEdge(el, -1)) { e.preventDefault(); moveFocus(i, -1, el); } break;
    case 'ArrowDown': if (!e.shiftKey && lineEdge(el, 1)) { e.preventDefault(); moveFocus(i, 1, el); } break;
    case 'ArrowLeft': if (!e.shiftKey && atStart(el)) { e.preventDefault(); if (i === 0) focusTitle(false); else focusBlock(i - 1, 'end'); } break;
    case 'ArrowRight': if (!e.shiftKey && atEnd(el) && i < bl.length - 1) { e.preventDefault(); focusBlock(i + 1, 'start'); } break;
  }
}
function onBlockKey(e, bEl) {
  const bl = model(), i = +bEl.dataset.i; if (!bl) return;
  if (e.key === 'Backspace' || e.key === 'Delete') {
    e.preventDefault(); bl.splice(i, 1);
    if (!bl.length) bl.push(mk('p'));
    renderBody(); focusBlock(Math.max(0, Math.min(i - (e.key === 'Backspace' ? 1 : 0), bl.length - 1)), e.key === 'Backspace' ? 'end' : 'start'); scheduleSave();
  } else if (e.key === 'Enter') {
    e.preventDefault(); bl.splice(i + 1, 0, mk('p')); renderBody(); focusBlock(i + 1, 'start'); scheduleSave();
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); if (i === 0) focusTitle(false); else focusBlock(i - 1, 'end'); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); if (i < bl.length - 1) focusBlock(i + 1, 'start'); }
}
function onTitleKey(e, el) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Enter') { e.preventDefault(); const bl = model(); if (bl) focusBlock(0, 'start'); }
  else if (e.key === 'ArrowDown' && atEnd(el)) { e.preventDefault(); focusBlock(0, 'start'); }
}
document.addEventListener('keydown', e => {
  const tg = e.target; if (!tg || !tg.closest) return;
  const el = tg.closest('.ed-t');
  if (el) return onTextKey(e, el);
  if (tg.classList && tg.classList.contains('ed-title')) return onTitleKey(e, tg);
  if (tg.classList && tg.classList.contains('ed-b')) return onBlockKey(e, tg);
});
document.addEventListener('input', e => {
  const tg = e.target; if (!tg || !tg.closest) return;
  if (tg.id === 'frn') { tg.classList.remove('bad'); return; }
  if (tg.classList && tg.classList.contains('ed-title')) {
    const c = cx(), S = c && c.S, id = tg.dataset.d; if (!S) return;
    let v = tg.textContent.replace(/\s+/g, ' ');
    if (!v.trim() && tg.innerHTML !== '') tg.innerHTML = '';
    v = v.trim();
    if (v) setName(S, id, v); else { const u = userNode(S, id); if (u) { u.name = DEF_NAME.slice(); u.untitled = true; } else S.fren[id] = DEF_NAME.slice(); }
    scheduleSave(); return;
  }
  const el = tg.closest('.ed-t'); if (!el) return;
  const i = idxOf(el), bl = model(); if (!bl || !bl[i]) return;
  if (el.textContent === '' && el.innerHTML !== '') el.innerHTML = '';
  if (shortcut(i, el, e)) return;
  sync(i);
  const b = bl[i], tx = el.textContent.replace(/\u00a0/g, ' ');
  if (b.t !== 'code' && /^\/\S*$/.test(tx) && atEnd(el)) openSlash(i, tx.slice(1), el); else closeSlash();
  scheduleSave();
});
document.addEventListener('paste', e => {
  const tg = e.target; if (!tg || !tg.closest) return;
  const el = tg.closest('.ed-t'), ti = tg.classList && tg.classList.contains('ed-title') ? tg : null;
  if (!el && !ti) return;
  e.preventDefault();
  const txt = ((e.clipboardData || window.clipboardData).getData('text/plain') || '').replace(/\r\n?/g, '\n');
  if (ti) { document.execCommand('insertText', false, txt.replace(/\s*\n\s*/g, ' ')); return; }
  const i = idxOf(el), bl = model(); if (!bl || !bl[i]) return;
  const b = bl[i], lines = txt.split('\n');
  if (b.t === 'code') { lines.forEach((ln, k) => { if (k) document.execCommand('insertLineBreak'); if (ln) document.execCommand('insertText', false, ln); }); return; }
  const parts = lines.filter(l => l.trim() !== '');
  if (parts.length <= 1) { document.execCommand('insertText', false, parts[0] || ''); return; }
  sync(i);
  const { head, tail } = splitAt(el);
  const defT = LIST.includes(b.t) ? b.t : 'p', defL = b.l || 0;
  const blocks = parts.map(pl => mdLine(pl, defT, defL));
  let first = blocks.shift();
  const curEmpty = htmlText(head).trim() === '' && htmlText(tail).trim() === '';
  if (curEmpty && b.t === 'p') bl[i] = first;
  else { b.h = head + (first.h || ''); if (first.t === 'hr' || first.t === 'refs') { /* a divider mid-line becomes its own block */ blocks.unshift(first); b.h = head; } }
  const last = blocks.length ? blocks[blocks.length - 1] : bl[i];
  const lastLen = last.h != null ? htmlText(String(last.h)).length : 0;
  if (tail && last.h != null) last.h = String(last.h) + tail;
  bl.splice(i + 1, 0, ...blocks);
  renderBody(); focusBlock(i + blocks.length, lastLen); scheduleSave();
});
function mdLine(line, defT, defL) {
  let m;
  if ((m = line.match(/^(#{1,3})\s+(.*)$/))) return mk('h' + m[1].length, esc(m[2].trim()));
  if ((m = line.match(/^(\s*)[-*•]\s+\[( |x|X)?\]\s+(.*)$/))) { const b = mk('todo', esc(m[3].trim())); b.c = !!(m[2] && m[2].toLowerCase() === 'x'); b.l = Math.min(2, Math.floor(m[1].length / 2)); return b; }
  if ((m = line.match(/^(\s*)[-*•]\s+(.*)$/))) return mk('ul', esc(m[2].trim()), Math.min(2, Math.floor(m[1].length / 2)));
  if ((m = line.match(/^(\s*)\d+[.)]\s+(.*)$/))) return mk('ol', esc(m[2].trim()), Math.min(2, Math.floor(m[1].length / 2)));
  if ((m = line.match(/^>\s?(.*)$/))) return mk('quote', esc(m[1].trim()));
  if (/^(-{3,}|_{3,}|\*{3,})$/.test(line.trim())) return { t:'hr' };
  return mk(defT, esc(line.trim()), defL);
}
document.addEventListener('mousedown', e => {
  if (e.target.closest && e.target.closest('.ed-cb')) e.preventDefault();
});
document.addEventListener('click', e => {
  const tg = e.target; if (!tg || !tg.closest) return;
  const cb = tg.closest('.ed-cb');
  if (cb && cb.closest('.ed-ro')) return;   /* read-only preview in a drawer */
  if (cb) {
    const bEl = cb.closest('.ed-b'), bl = model(), b = bl && bl[+bEl.dataset.i]; if (!b) return;
    b.c = !b.c; cb.classList.toggle('on', b.c); cb.setAttribute('aria-checked', b.c ? 'true' : 'false');
    if (b.c) bEl.dataset.c = '1'; else delete bEl.dataset.c;
    scheduleSave(); return;
  }
  if (tg.id === 'edtail' || tg.id === 'edb') {
    const bl = model(); if (!bl) return;
    const last = bl[bl.length - 1];
    if (!(last.t === 'p' && emptyB(last))) { bl.push(mk('p')); renderBody(); scheduleSave(); }
    focusBlock(bl.length - 1, 'start'); return;
  }
  const a = tg.closest('.ed-t a');
  if (a && (e.metaKey || e.ctrlKey)) { e.preventDefault(); window.open(a.href, '_blank', 'noopener'); }
});
document.addEventListener('focusout', e => {
  if (e.target && e.target.classList && e.target.classList.contains('ed-t') && SL.open) setTimeout(() => { if (!document.activeElement || !document.activeElement.classList.contains('ed-t')) closeSlash(); }, 0);
});

/* =====================================================================
   7. EXPORTS
   ===================================================================== */
window.GARRY_ED = { init, setName, recents, titleHtml, bodyHtml, readHtml, statusHtml, recap, openNodeMenu, closePop, flush:flushNow, del:delNode };
if (window.GARRY_MODS) window.GARRY_MODS.ED_init = f => { getCtx = f; };

/* =====================================================================
   8. STYLES
   ===================================================================== */
const CSS = `
.gm-tree .gm-node{position:relative}
.gm-tree .gm-mo{position:absolute;right:3px;top:4px;width:24px;height:24px;padding:0;border-radius:6px;display:grid;place-items:center;color:var(--t3);background:var(--s3);opacity:0;pointer-events:none;transition:opacity .1s;z-index:1}
.gm-tree .gm-node:hover .gm-mo,.gm-tree .gm-node:focus-within .gm-mo,.gm-tree .gm-node.on .gm-mo,.gm-tree .gm-mo.open{opacity:1;pointer-events:auto}
.gm-tree .gm-mo:hover,.gm-tree .gm-mo.open{background:var(--s5);color:var(--t1)}
.gm-tree .gm-mo:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}
.gm-tree .gm-node:hover .cnt,.gm-tree .gm-node:focus-within .cnt,.gm-tree .gm-node.on .cnt{visibility:hidden}
@media (hover:none),(max-width:700px){.gm-tree .gm-mo{opacity:1;pointer-events:auto}.gm-tree .cnt{visibility:hidden}}
.gm-rn.bad{box-shadow:inset 0 0 0 1.5px rgba(239,68,68,.85)}
.fm-pop{z-index:300;width:248px;max-height:min(420px,calc(100vh - 16px));overflow:auto}
.fm-pop .gm-pi{white-space:nowrap}
.fm-pop .gm-pi .ic{width:20px;justify-content:center}
.fm-pop .gm-pi:focus-visible,.fm-pop .gm-pi.on{background:var(--s5,#262626);outline:none}
.fm-pop .gm-pi:focus-visible{box-shadow:inset 0 0 0 1.5px var(--focus)}
.fm-pop .gm-pi[disabled]{color:var(--t3);cursor:default}
.fm-pop .gm-pi.danger,.fm-pop .gm-pi.danger .ic{color:#f87171}
.fm-pop .gm-pi .mo{margin-left:auto;display:grid;color:var(--t3)}
.fm-pop .gm-pi .tx{overflow:hidden;text-overflow:ellipsis}
.fm-pop .gm-sep{height:1px;background:var(--hair);margin:4px 6px}
.fm-pop .fm-back{font-weight:500}
.fm-slash{width:264px}
.fm-slash .ed-sb{width:26px;height:26px;border-radius:7px;background:var(--s5,#262626);display:grid;place-items:center;font-size:11px;font-weight:600;color:var(--t2,#d4d4d4);flex:none}
.fm-slash .gm-pi:hover .ed-sb,.fm-slash .gm-pi.on .ed-sb{background:var(--s6,#2e2e2e);color:var(--t1,#f2f2f2)}
.fm-ftb{position:fixed;z-index:300;display:flex;align-items:center;gap:1px;padding:3px;border-radius:10px}
.fm-ftb button{width:28px;height:28px;border-radius:7px;display:grid;place-items:center;color:var(--t2,#d4d4d4);font-size:13px}
.fm-ftb button:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.fm-ftb button.on{background:var(--s6,#2e2e2e);color:var(--t1,#f2f2f2)}
.fm-ftb .mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}
.fm-ftb .sep{width:1px;height:16px;background:var(--hair);margin:0 3px}
.fm-ftb.link{padding:4px}
.fm-ftb .fm-url{width:260px;max-width:calc(100vw - 40px);height:28px;padding:0 10px;border-radius:7px;background:var(--s5,#262626);color:var(--t1,#f2f2f2);font:inherit;font-size:13px;outline:none;transition:box-shadow .15s}
.fm-ftb .fm-url:focus{box-shadow:var(--ring-in)}
.ed-title{outline:none;word-break:break-word;min-height:1.25em;margin-bottom:8px}
.ed-title:empty::before{content:attr(data-ph);color:var(--t3);pointer-events:none}
.ed-st{margin-left:auto;font-size:12px;color:var(--t3)}
.ed-st[data-s="saving"]{color:var(--t3)}
.ed-body{margin-top:4px}
.ed-b{display:flex;align-items:flex-start;gap:4px;padding-left:calc(var(--lv,0) * 26px);margin:1px 0;position:relative}
.ed-t{flex:1;min-width:0;outline:none;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:1.65;color:var(--t1,#f2f2f2);padding:2px 0;min-height:1.65em;caret-color:var(--t1,#f2f2f2)}
.ed-t:focus:empty::before{content:attr(data-ph);color:var(--t3);pointer-events:none}
.ed-t a{color:var(--t1,#f2f2f2);text-decoration:underline;text-decoration-color:rgba(255,255,255,.4);text-underline-offset:3px}.ed-t a:hover{text-decoration-color:var(--t1,#f2f2f2)}
.ed-t ::selection,.ed-t::selection,.ed-title::selection{background:rgba(255,255,255,.2);color:var(--t1,#f2f2f2)}
.ed-t code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.88em;background:var(--s5,#262626);border-radius:5px;padding:1px 5px}
.ed-b[data-t="h1"] .ed-t{font-size:26px;font-weight:600;line-height:1.3;letter-spacing:-.015em;margin-top:18px}
.ed-b[data-t="h2"] .ed-t{font-size:20px;font-weight:600;line-height:1.35;margin-top:14px}
.ed-b[data-t="h3"] .ed-t{font-size:16.5px;font-weight:600;line-height:1.4;margin-top:10px}
.ed-mk{flex:none;width:22px;text-align:center;font-size:15px;line-height:1.65;padding:2px 0;color:var(--t2,#d4d4d4);user-select:none;font-variant-numeric:tabular-nums}
.ed-b[data-t="ol"] .ed-mk{text-align:right;width:24px;padding-right:2px;color:var(--t2,#d4d4d4)}
.ed-cb{flex:none;width:18px;height:18px;margin:6px 6px 0 2px;padding:0;border-radius:5px;border:1.5px solid var(--t3);display:grid;place-items:center;color:transparent;cursor:pointer}
.ed-cb:hover{border-color:var(--t2,#d4d4d4)}
.ed-cb.on{background:var(--green,#22c55e);border-color:var(--green,#22c55e);color:#fff}
.ed-b[data-c="1"] .ed-t{color:var(--t3);text-decoration:line-through}
.ed-b[data-t="quote"] .ed-t{border-left:3px solid var(--s6,#2e2e2e);padding-left:14px;color:var(--t2,#d4d4d4)}
.ed-b[data-t="code"] .ed-t{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;line-height:1.6;background:var(--s3,#1c1c1c);border-radius:var(--r2,12px);padding:12px 14px;margin:4px 0;white-space:pre-wrap}
.ed-b[data-t="hr"]{padding:10px 0;border-radius:6px;outline:none}
.ed-b[data-t="hr"] hr{flex:1;border:0;border-top:1px solid var(--s6,#2e2e2e);margin:0}
.ed-b[data-t="hr"]:focus-visible,.ed-b.ed-refs:focus-visible{box-shadow:0 0 0 2px var(--focus)}
.ed-refs{flex-wrap:wrap;gap:8px;padding:8px 0;margin:6px 0 2px;outline:none;border-radius:8px}
.ed-tail{min-height:140px;cursor:text}
.ed-wrap .gm-meta{margin-bottom:12px}
@media (max-width:700px){
  .gm-wrap{padding:20px 16px 80px}
  .ed-b[data-t="h1"] .ed-t{font-size:22px}.ed-b[data-t="h2"] .ed-t{font-size:18px}
  .ed-b{padding-left:calc(var(--lv,0) * 20px)}
}
`;
(function injectCss() {
  if (document.getElementById('ed-css')) return;
  const s = document.createElement('style'); s.id = 'ed-css'; s.textContent = CSS;
  (document.head || document.documentElement).appendChild(s);
})();
})();
