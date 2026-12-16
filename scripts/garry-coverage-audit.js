/* Garry prototype — coverage audit (extends garry-geometry-audit.js, load it first).
   GA2.run({ gp:false, shots:false, only:'regex', ls:true })  → { items:{ name: {m: measure(), s: sane(), x: extras, ls?} } }
   Every sub-view / drawer / popover / modal of the prototype is entered, measured and checked for
   • overlapping interactive siblings   • clipped (no ellipsis) / cropped text and controls   • horizontal scrollers
   • toolbar children running past the toolbar edge   • floating layers (tip, toast, popover, tour card) leaving the viewport. */
(function () {
  const GA = window.GA; if (!GA) throw new Error('load garry-geometry-audit.js first');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const { sleep, click, sec, closeAll, setGp } = GA;
  const f1 = n => Math.round(n * 10) / 10;

  /* ---------- geometry helpers ---------- */
  const styleCache = new Map();
  const cs = e => { let c = styleCache.get(e); if (!c) { c = getComputedStyle(e); styleCache.set(e, c); } return c; };
  function visRect(el) {
    const r = el.getBoundingClientRect();
    let x1 = r.left, y1 = r.top, x2 = r.right, y2 = r.bottom;
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const c = cs(p);
      if (c.overflowX !== 'visible' || c.overflowY !== 'visible') {
        const pr = p.getBoundingClientRect();
        if (c.overflowX !== 'visible') { x1 = Math.max(x1, pr.left); x2 = Math.min(x2, pr.right); }
        if (c.overflowY !== 'visible') { y1 = Math.max(y1, pr.top); y2 = Math.min(y2, pr.bottom); }
      }
    }
    x1 = Math.max(x1, 0); y1 = Math.max(y1, 0); x2 = Math.min(x2, innerWidth); y2 = Math.min(y2, innerHeight);
    return { full: r, x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 };
  }
  const shown = e => {
    if (!e.getClientRects().length) return false;
    for (let p = e, i = 0; p && i < 40; p = p.parentElement, i++) { const c = cs(p); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.05) return false; }
    return true;
  };
  const layerOf = e => e.closest('.fx-menu, .fm-pop, .gm-pop, .dr-pop, .hpop, .gtip, [role=menu], [role=listbox]') ? 'menu' : e.closest('.chat-thread, .thv-det, .chat-det') ? 'sheet' : e.closest('#poplayer') ? 'pop' : e.closest('#drawer') ? 'drawer' : e.closest('#gp') ? 'gp' : e.closest('.tour-root') ? 'tour' : e.closest('#toast') ? 'toast' : e.closest('#garry-tip') ? 'tip' : e.closest('#prof') ? 'prof' : e.closest('#tb') ? 'tb' : e.closest('#rail') ? 'rail' : e.closest('#sb') ? 'sb' : 'page';
  const nameOf = e => (e.tagName.toLowerCase() + (e.dataset && e.dataset.a ? '[' + e.dataset.a + (e.dataset.d !== undefined ? ':' + String(e.dataset.d).slice(0, 14) : '') + ']' : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')).slice(0, 60);
  const txt = e => (e.textContent || e.getAttribute('aria-label') || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  const INTER = 'button, a[href], input, textarea, select, [data-a], [role=button], [role=tab], [contenteditable=true]';

  /* ---------- sanity checks ---------- */
  function sane() {
    styleCache.clear();
    const out = { ov: [], clip: [], cropped: [], hscroll: [], tbOver: [], trunc: [] };
    const roots = ['#tb', '#rail', '#sb', '#view', '#drawer', '#gp', '#poplayer', '.tour-root'].map(s => $(s)).filter(Boolean);
    const all = [];
    roots.forEach(r => $$('*', r).forEach(e => { if (!all.includes(e)) all.push(e); }));
    const inter = all.filter(e => e.matches(INTER) && !e.closest('svg') && shown(e));
    const items = [];
    for (const e of inter) {
      const v = visRect(e); if (v.w < 3 || v.h < 3) continue;
      /* ignore controls that sit under a floating layer on purpose (overlay panel / popover / drawer scrim) — only same-layer pairs matter */
      items.push({ e, v, layer: layerOf(e) });
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const A = items[i], B = items[j]; if (A.layer !== B.layer) continue;
      if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
      /* a control laid over its own row (hover actions, row stars) is intentional */
      const ab = e => cs(e).position === 'absolute';
      if ((ab(A.e) && A.e.parentElement.contains(B.e)) || (ab(B.e) && B.e.parentElement.contains(A.e))) continue;
      const ix = Math.min(A.v.x2, B.v.x2) - Math.max(A.v.x1, B.v.x1), iy = Math.min(A.v.y2, B.v.y2) - Math.max(A.v.y1, B.v.y1);
      if (ix <= 2 || iy <= 2) continue;
      const frac = ix * iy / Math.min(A.v.w * A.v.h, B.v.w * B.v.h);
      if (frac < 0.2) continue;
      out.ov.push([A.layer, nameOf(A.e), txt(A.e), nameOf(B.e), txt(B.e), f1(frac), [f1(A.v.x1), f1(A.v.y1), f1(A.v.w), f1(A.v.h)], [f1(B.v.x1), f1(B.v.y1), f1(B.v.w), f1(B.v.h)]]);
    }
    /* cropped controls: horizontally visible < 97% of their own width */
    for (const { e, v, layer } of items) {
      const fw = v.full.width; if (fw < 6) continue;
      const frac = v.w / fw;
      if (frac < 0.97 && frac > 0) { let hs = false; for (let p = e.parentElement; p; p = p.parentElement) { const c = cs(p); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && p.scrollWidth > p.clientWidth + 2) { hs = true; break; } } if (hs) continue; const sc = e.closest('.scroll, [data-sc], .cal-wrap, .gm-week-sc, .fx-wrap, [style*=overflow]'); out.cropped.push([layer, nameOf(e), txt(e), f1(frac), [f1(v.full.left), f1(v.full.width)], sc ? nameOf(sc) : '']); }
    }
    /* clipped text without ellipsis (horizontal) and truncated texts in toolbars */
    const TB = '.topbar, .th-bar, .mtop, .chat-head, .fx-tools, .gm-cal-tb, .dr-h, .gp-h, .gm-mh, .tabs, .sb-h, .callbar, .cl-h';
    for (const e of all) {
      if (!shown(e)) continue;
      const c = cs(e);
      const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!hasText) continue;
      const clipX = c.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1;
      const lc = c.webkitLineClamp && c.webkitLineClamp !== 'none';
      if (clipX && c.textOverflow !== 'ellipsis' && !lc) out.clip.push([layerOf(e), nameOf(e), txt(e), e.scrollWidth, e.clientWidth]);
      if (clipX && c.textOverflow === 'ellipsis' && e.closest(TB)) out.trunc.push([layerOf(e), nameOf(e), txt(e), e.scrollWidth, e.clientWidth]);
      /* nowrap text overflowing its clipping ancestor */
      if (c.whiteSpace === 'nowrap' && c.overflowX === 'visible' && c.display !== 'inline') {
        const v = visRect(e); if (v.w > 0 && v.w < v.full.width - 2 && v.full.width > 12) out.cropped.push([layerOf(e), nameOf(e), txt(e), f1(v.w / v.full.width), [f1(v.full.left), f1(v.full.width)], 'text']);
      }
    }
    /* horizontal scrollers (content wider than its box) */
    for (const e of $$('#view *, #drawer *, #gp *, #sb *')) {
      const c = cs(e);
      if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 80 && shown(e)) out.hscroll.push([layerOf(e), nameOf(e), e.scrollWidth, e.clientWidth]);
    }
    /* toolbar children running past the toolbar edge */
    for (const tb of $$('#view .topbar, #view .th-bar, #view .mtop, #view .chat-head, #drawer .dr-h, #gp .gp-h, #tb')) {
      const r = tb.getBoundingClientRect();
      for (const k of tb.children) {
        if (!shown(k)) continue; const kr = k.getBoundingClientRect(); if (kr.width < 2) continue;
        if (kr.right > r.right + 1 || kr.left < r.left - 1) out.tbOver.push([nameOf(tb), nameOf(k), f1(kr.left), f1(kr.right), f1(r.left), f1(r.right)]);
      }
    }
    return out;
  }

  /* floating layers: where are they and are they inside the viewport */
  function floaters() {
    const o = {};
    const W = innerWidth, H = innerHeight;
    const chk = (k, e) => { if (e && shown(e)) { const r = e.getBoundingClientRect(); o[k] = [f1(r.x), f1(r.y), f1(r.width), f1(r.height), r.left >= -0.5 && r.top >= -0.5 && r.right <= W + 0.5 && r.bottom <= H + 0.5]; } };
    chk('tip', $('#garry-tip.on, .gtip.on')); chk('toast', $('#toast.show'));
    chk('pop', $('#poplayer .gm-pop, #poplayer .gm-modal, #poplayer .fx-menu'));
    chk('menu', $('.fx-menu, .fm-pop'));
    chk('tourCard', $('.tour-card'));
    chk('profile', $('#prof.open, .prof-pop.open, #prof .prof-menu'));
    return o;
  }

  /* ---------- scenarios ---------- */
  const q = (sel, root) => { const e = $(sel, root ? $(root) : document); if (!e) throw new Error('missing ' + sel); return e; };
  const any = async (...sels) => { for (const s of sels) { const e = $(s); if (e) { await click(e); return e; } } throw new Error('missing ' + sels.join(' | ')); };
  const typeIn = async (sel, v) => { const e = q(sel); e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); await sleep(350); };
  const home = f => async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="' + f + '"]'); };
  const files = async (tab) => { await sec('files'); await click('#view [data-a="ftab"][data-d="' + tab + '"]'); };
  const mail = (folder, tab) => async () => { await sec('mail'); await click('#sb [data-a="mf"][data-d="' + folder + '"]'); if (tab) await click('#view [data-a="mtab"][data-d="' + tab + '"]'); };
  const calv = v => async () => { await sec('cal'); await click('#view [data-a="calview"][data-d="' + v + '"]'); };
  const calEv = id => async () => { await sec('cal'); await click('#view [data-a="calview"][data-d="week"]'); await click(q('#view [data-a="calev"][data-d="' + id + '"]')); await sleep(300); };
  const callsTab = t => async () => { await sec('calls'); await click('#view [data-a="ctab"][data-d="' + t + '"]'); };
  const homeDr = (sel) => async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); await click(q(sel, '#view')); await sleep(300); };

  const SC = [
    /* --- Home --- */
    ['home-today', home('today')], ['home-focus', home('focus')], ['home-saved', home('saved')],
    ['home-saved-empty', async () => { await home('saved')(); for (let i = 0; i < 60; i++) { const b = $('#view [data-a="bm"]'); if (!b) break; b.click(); await sleep(60); } await sleep(300); if ($('#view [data-a="bm"]')) throw new Error('saved not emptied'); }],
    ['home-focus-empty', async () => { await home('focus')(); for (let i = 0; i < 40; i++) { const b = $('#view [data-a="tstat"]'); if (!b) break; b.click(); await sleep(60); } await sleep(400); }],
    ['home-picker', async () => { await home('saved')(); await click(q('#view [data-a="bmpick"]')); await sleep(300); }],
    /* --- Files --- */
    ['files-root', async () => files('files')], ['files-root-folders', async () => files('folders')], ['files-root-favs', async () => files('favs')],
    ['files-root-grid', async () => { await files('files'); await click('#view [data-a="fview"][data-d="grid"]'); }],
    ['files-sort-menu', async () => { await files('files'); await click('#view [data-a="fview"][data-d="list"]'); await click('#view [data-a="fsortmenu"]'); }],
    ['files-create-menu', async () => { await files('files'); await click('#sb [data-a="fcreate"]'); }],
    ['files-search-empty', async () => { await files('files'); await typeIn('.fx-tools input, #fxq, #view input', 'zzzzzz'); }],
    ['files-folder', async () => { await sec('files'); await click(q('#sb [data-a="fopen"]')); }],
    ['files-subfolder', async () => { await sec('files'); await click(q('#sb [data-a="fopen"][data-d="f-q4"]')); await click(q('#view [data-a="fopen"]')); }],
    ['files-empty-folder', async () => { await sec('files'); await click('#sb [data-a="fcreate"]'); await click(q('.gm-cm [data-a="fnewfolder"]')); await sleep(500); }],
    ['files-doc', async () => { await sec('files'); await click(q('#view [data-a="fdoc"]')); }],
    ['files-doc-edit', async () => { await sec('files'); await click(q('#view [data-a="fdoc"]')); const e = $('#view [contenteditable=true]'); if (e) { e.focus(); await sleep(300); } }],
    ['files-doc-slash', async () => { await sec('files'); await click(q('#view [data-a="fdoc"]')); const e = q('#view [contenteditable=true]'); e.focus(); document.execCommand('insertText', false, '/'); e.dispatchEvent(new InputEvent('input', { bubbles: true, data: '/' })); await sleep(500); }],
    /* --- Mail --- */
    ...[['inbox', ''], ['star', ''], ['drafts', ''], ['sent', ''], ['sched', ''], ['all', ''], ['arch', ''], ['shared', ''], ['spam', ''], ['trash', '']].map(([k]) => ['mail-' + k, mail(k)]),
    ['mail-inbox-oth', mail('inbox', 'oth')],
    ['mail-search-empty', async () => { await mail('inbox', 'imp')(); await click('#view [data-a="mailfind"]'); await typeIn('#mailq', 'zzzzzz'); }],
    ['mail-thread', async () => { await mail('inbox', 'imp')(); await click(q('#view [data-a="mopen"]')); }],
    ['mail-compose', async () => { await mail('inbox', 'imp')(); await click('#sb [data-a="qm-mail"]'); }],
    /* --- Chat --- */
    ['chat-channel', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="launch"]'); }],
    ['chat-dm', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="dm-dana"]'); }],
    ['chat-threads', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="threads"]'); }],
    ['chat-threads-detail', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="threads"]'); await click(q('#view [data-a="thvopen"]')); await sleep(300); }],
    ['chat-unread', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="unread"]'); }],
    ['chat-unread-empty', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="unread"]'); for (let i = 0; i < 8; i++) { const b = $('#view [data-a="ugread"]'); if (!b) break; b.click(); await sleep(250); } await sleep(300); }],
    ['chat-thread-panel', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="launch"]'); await click(q('#view [data-a="thopen"]')); await sleep(300); }],
    ['chat-new', async () => { await sec('chat'); await click('#sb [data-a="newchat"]'); }],
    /* --- Tasks --- */
    ['tasks-list', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="list"]'); }],
    ['tasks-board', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="cards"]'); }],
    ['tasks-search-empty', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="list"]'); await click('#view [data-a="taskfind"]'); await typeIn('#view input', 'zzzzzz'); }],
    ['tasks-add', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="list"]'); await click('#sb [data-a="addtask"], #view [data-a="addtask"]'); }],
    /* --- Calendar --- */
    ['cal-day', calv('day')], ['cal-week', calv('week')], ['cal-month', calv('month')],
    ['cal-new', async () => { await sec('cal'); await click('#sb [data-a="calnew"], #view [data-a="calnew"]'); await sleep(300); }],
    /* --- Calls --- */
    ['calls-list', async () => { await sec('calls'); await click('#view [data-a="ctab"][data-d="transcript"]'); }],
    ['calls-transcript', callsTab('transcript')], ['calls-summary', callsTab('summary')],
    ['calls-new', async () => { await sec('calls'); await click('#sb [data-a="newcall"]'); }],
    ['calls-ext', async () => { await sec('calls'); await click('#sb [data-a="cf"][data-d="ext"]'); }],
    /* --- overlays --- */
    ['settings', async () => { await sec('home'); await click('#rail [data-a="ov"][data-d="settings"]'); }],
    ['downloads', async () => { await sec('home'); await click('#rail [data-a="ov"][data-d="downloads"]'); }],
    ['quick-menu', async () => { await sec('home'); await click('#rail [data-a="ov"][data-d="quick"]'); }],
    ['sb-create-home', async () => { await sec('home'); await click('#sb .sb-create'); }],
    ['profile', async () => { await sec('home'); await click('#tb [data-a="profile"]'); await sleep(300); }],
    ...['all', 'files', 'tasks', 'mail', 'chat', 'cal', 'calls'].map(tab => ['search-' + tab, async () => { await sec('home'); await click('#rail [data-a="spot"]'); await sleep(300); const b = $('[data-a="spottab"][data-d="' + tab + '"]'); if (!b) throw new Error('no spot tab ' + tab); await click(b); }]),
    ['tour-0', async () => { await sec('home'); window.GARRY_TOUR.start(); await sleep(900); }],
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ['tour-' + i, async () => { await sec('home'); window.GARRY_TOUR.start(); await sleep(700); for (let k = 0; k < i; k++) { const n = $('.tour-next'); if (!n) throw new Error('tour ended at ' + k); n.click(); await sleep(650); } }]),
    ['toast', async () => { await sec('calls'); await click(q('#view [data-a="copylink"]')); await sleep(300); }],
    /* --- drawers --- */
    ['dr-task', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="list"]'); await click(q('#view [data-a="open"]')); await sleep(300); }],
    ['dr-event-past', calEv('ev-mon-plan')], ['dr-event-online', calEv('ev-sync')], ['dr-event-inperson', calEv('ev-dana')], ['dr-event-allday', calEv('ev-holiday-nov4')], ['dr-event-personal', calEv('gym-2026-11-02')],
    ['dr-mail', homeDr('[data-a="mopen"]')], ['dr-file', homeDr('[data-a="fdoc"]')], ['dr-call', homeDr('[data-a="srccall"], [data-a="callsum"]')], ['dr-chat', homeDr('[data-a="chatopen"]')],
    ['dr-favpicker', async () => { await home('saved')(); await click(q('#view [data-a="bmpick"]')); await sleep(300); }],
  ];

  function chrome() {
    const o = {};
    const ag = $$('.agent').filter(shown);
    o.agent = ag.map(e => { const r = e.getBoundingClientRect(); return [f1(r.x), f1(r.y), f1(r.width), f1(r.height)]; });
    const r = e => { const x = e && e.getBoundingClientRect(); return x ? [f1(x.x), f1(x.y), f1(x.width), f1(x.height)] : null; };
    o.tb = r($('#tb')); o.me = r($('.me'));
    o.res = { sb: r($('#sbres')), gp: r($('#gpres')) };
    o.win = $('#win').className;
    return o;
  }

  async function run(opts) {
    opts = opts || {};
    const only = opts.only ? new RegExp(opts.only) : null;
    const res = { vp: [innerWidth, innerHeight], lang: document.documentElement.lang, gp: !!opts.gp, items: {} };
    for (const [name, fn] of SC) {
      if (only && !only.test(name)) continue;
      try {
        await closeAll(); await setGp(false); await sec('home'); await sleep(150);
        let ls = null;
        if (opts.ls && GA.shift) ls = await GA.shift(name + ' enter', async () => { await fn(); if (opts.gp) await setGp(true); }, 700);
        else { await fn(); if (opts.gp) { await setGp(true); await sleep(200); } }
        await sleep(450);
        const it = { m: GA.measure(), s: sane(), fl: floaters(), c: chrome() };
        if (ls) it.ls = { v: ls.ls, d: ls.d, top: ls.top && ls.top.slice(0, 2) };
        res.items[name] = it;
        if (opts.shots && window.__shot) await window.__shot(name + (opts.gp ? '-gp' : ''));
        if (opts.tipFor) { /* tooltips are exercised from node (real hover) */ }
        if (opts.ls && GA.shift) { const lv = await GA.shift(name + ' leave', async () => { await closeAll(); }, 600); it.lsLeave = { v: lv.ls, d: lv.d }; }
      } catch (e) { res.items[name] = { err: String(e.message || e) }; }
    }
    await closeAll(); await setGp(false); await sec('home');
    return res;
  }

  window.GA2 = { run, sane, floaters, SC, chrome };
})();
