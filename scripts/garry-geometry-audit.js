/* Garry prototype — geometry audit.
   Load on http://127.0.0.1:8090/demos/garry/?lang=ru&tour=0 (e.g. via Runtime.evaluate or a <script>),
   then:  await GA.run({ tag:'before', post:'http://127.0.0.1:8091/' })
   For every section / sub-view / drawer / overlay it records getBoundingClientRect of the chrome
   (top bar, Agent button, sidebar header, page header, content column, drawer shell, Agent panel)
   and returns / POSTs a flat JSON. GA.shift() measures layout-shift for interactions. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const f = n => Math.round(n * 10) / 10;
  const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [f(r.x), f(r.y), f(r.width), f(r.height)]; };
  const CS = (e, ...p) => { if (!e) return null; const c = getComputedStyle(e); return p.map(k => c[k]); };
  const num = v => parseFloat(v) || 0;
  const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const click = async (sel, root) => { const e = typeof sel === 'string' ? $(sel, root) : sel; if (!e) throw new Error('no ' + sel); e.click(); await sleep(420); return e; };
  const sec = async s => { await click('#rail [data-a="sec"][data-d="' + s + '"]'); };

  const HDR = '#view .topbar, #view .th-bar, #view .mtop, #view .chat-head';

  async function closeAll() {
    for (let i = 0; i < 3; i++) {
      if ($('#win.prof-open')) await click('[data-a="profile-close"]');
      if (window.GARRY_TOUR && window.GARRY_TOUR.isOpen()) { window.GARRY_TOUR.close(); await sleep(300); }
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(120);
      if ($('#poplayer.open') || $('#spot.open, .spot-wrap.open')) { const x = $('[data-a="ovclose"]') || $('[data-a="spot"]'); if (x) { x.click(); await sleep(250); } }
      if ($('#stage.dr')) { const x = $('#drawer [data-a="drawer-close"]'); if (x) { x.click(); await sleep(420); } }
    }
  }
  async function setGp(open) {
    const on = $('#win').classList.contains('gp-open');
    if (on !== open) { await click('.agent'); await sleep(open ? 1100 : 500); }
  }

  /* ---------- measurement ---------- */
  function measure(opts) {
    const o = {};
    const win = $('#win');
    o.vp = [innerWidth, innerHeight];
    o.gp = win.classList.contains('gp-open');
    /* top bar */
    const tb = $('#tb');
    const ag = $$('.agent').filter(vis);
    o.tb = { rect: R(tb), brand: R($('.brand', tb)), back: R($('[data-a="back"]', tb)), fwd: R($('[data-a="fwd"]', tb)), tab: R($('.tab', tb)), tabFs: CS($('.tab', tb), 'fontSize', 'fontWeight'), plus: R($('[data-a="spot"]', tb)), me: R($('.me', tb)) };
    o.agent = { n: ag.length, rects: ag.map(R), rect: R(ag[0]), fs: CS(ag[0], 'fontSize', 'fontWeight', 'borderRadius'), home: ag[0] ? (ag[0].closest('#tb') ? 'tb' : (ag[0].parentElement.className || ag[0].parentElement.tagName)) : null };
    /* sidebar */
    const sb = $('#sb');
    o.sb = { rect: R(sb), open: win.classList.contains('sb-open'), head: R($('.sb-h', sb)), title: $('.sb-h b', sb) && [R($('.sb-h b', sb)), ...CS($('.sb-h b', sb), 'fontSize', 'fontWeight')], hIb: R($('.sb-h .ib', sb)), find: R($('.sb-find', sb)),
      create: R($('.sb-create', sb)), si: R($('.si', sb)), siFs: CS($('.si', sb), 'fontSize'), sl: R($('.sl', sb)), slM: CS($('.sl', sb), 'marginTop', 'marginBottom', 'fontSize'), pad: CS(sb, 'paddingTop', 'paddingLeft', 'paddingRight') };
    /* main column */
    o.stage = R($('#stage')); o.view = R($('#view'));
    const hdr = $(HDR);
    if (hdr) {
      const kids = $$('button, .seg, .ch-meta, .crumb, .gm-crumbs, b, h1', hdr).filter(e => vis(e) && (e.tagName === 'BUTTON' || !e.closest('button') ) && !(e.tagName !== 'BUTTON' && e.parentElement.closest('button')));
      o.hdr = { cls: hdr.className.split(' ')[0], rect: R(hdr), pad: CS(hdr, 'paddingLeft', 'paddingRight'),
        title: (() => { const t = $('b, h1', hdr); return t ? [R(t), ...CS(t, 'fontSize', 'fontWeight')] : null; })(),
        btns: $$('button', hdr).filter(vis).map(b => [(b.dataset.a || b.className.split(' ')[0]) + '', ...R(b)]),
      };
      const sibs = []; let s = hdr.nextElementSibling; for (let i = 0; s && i < 3; i++, s = s.nextElementSibling) sibs.push([s.className.split(' ').slice(0, 2).join('.'), ...R(s)]);
      o.hdrNext = sibs;
    } else o.hdr = null;
    /* content column: the first big scroller in the view */
    const sc = $$('#view *').find(e => { if (e.scrollHeight <= 0) return false; const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowY) && e.clientHeight > 120 && e.clientWidth > 300; });
    if (sc) {
      const c = getComputedStyle(sc);
      const kid = sc.firstElementChild;
      o.scroll = { cls: sc.className.split(' ')[0] || sc.tagName, rect: R(sc), sbw: sc.offsetWidth - sc.clientWidth, gutter: c.scrollbarGutter, pad: [c.paddingTop, c.paddingLeft, c.paddingRight], kid: kid ? [kid.className.split(' ')[0] || kid.tagName, ...R(kid), ...CS(kid, 'maxWidth', 'paddingLeft', 'paddingRight', 'marginLeft')] : null };
      const first = kid && ($('[data-a], h1, h2, .hrow, .trow', kid) || kid);
      o.scroll.first = first ? R(first) : null;
    } else o.scroll = null;
    /* Agent panel */
    const gp = $('#gp');
    if (o.gp) {
      const h = $('.gp-h', gp), inn = $('.gp-in', gp), body = $('.gp-body', gp), gin = $('#gin');
      o.gpan = { rect: R(gp), h: R(h), hPad: CS(h, 'paddingLeft', 'paddingRight'), hIbs: $$('.ib', h).map(R), title: $('b', h) && [R($('b', h)), ...CS($('b', h), 'fontSize', 'fontWeight')], inPad: CS(inn, 'paddingTop', 'paddingBottom'), ctx: R($('.gp-ctx', gp)), body: R(body), bodyPad: CS(body, 'paddingLeft', 'paddingRight'),
        composer: gin ? R(gin.closest('.gp-f, .cin, .gp-comp, form, div')) : null, gin: R(gin), res: R($('#gpres')) };
    } else o.gpan = null;
    /* drawer */
    const dr = $('#drawer');
    const drOpen = $('#stage').classList.contains('dr') && $('.dr-h', dr);
    if (drOpen) {
      const h = $('.dr-h', dr), body = $('.dr-body', dr), tt = $('.dr-title, .dr-title-in', dr), mr = $('.mr', dr), mk = $('.mr .k', dr), st = $('.sec-t', dr), ft = $('.dr-f, .pk-f', dr);
      o.dr = { rect: R(dr), h: R(h), hPad: CS(h, 'paddingLeft', 'paddingRight'), hIbs: $$('.ib, .bmk', h).filter(vis).map(b => [(b.dataset.a || b.className.split(' ')[0]) + '', ...R(b)]),
        crumb: R($('.crumb', h)), crumbFs: CS($('.crumb', h), 'fontSize'),
        body: R(body), bodyPad: CS(body, 'paddingTop', 'paddingLeft', 'paddingRight', 'paddingBottom'),
        title: tt ? [R(tt), ...CS(tt, 'fontSize', 'fontWeight', 'marginBottom', 'lineHeight')] : null,
        mr: R(mr), mk: R(mk), mrRows: $$('.mr', dr).slice(0, 4).map(e => f(e.getBoundingClientRect().height)), sec: st ? [R(st), ...CS(st, 'marginTop', 'marginBottom', 'fontSize', 'fontWeight')] : null,
        foot: ft ? [ft.className, ...R(ft), ...CS(ft, 'paddingLeft', 'paddingRight', 'paddingBottom')] : null, ctl: $$('.btn', dr).filter(vis).slice(-1).map(b => [b.className, ...R(b)])[0] || null };
      o.dr.scW = body.offsetWidth - body.clientWidth;
    } else o.dr = null;
    /* overlays */
    const pl = $('#poplayer');
    if (pl.classList.contains('open')) { const m = $('[role=dialog], .modal, .set-m, .bmp, .pop', pl) || pl.firstElementChild; o.ov = { rect: R(m), cls: m && m.className }; }
    return o;
  }

  /* ---------- scenarios ---------- */
  const firstIn = (root, sel) => { const e = $(sel, $(root)); if (!e) throw new Error('missing ' + sel + ' in ' + root); return e; };
  const SC = [
    ['home-today', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); }],
    ['home-focus', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="focus"]'); }],
    ['home-saved', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="saved"]'); }],
    ['files-root', async () => { await sec('files'); }],
    ['files-folder', async () => { await sec('files'); await click(firstIn('#sb', '[data-a="fopen"]')); }],
    ['files-doc', async () => { await sec('files'); await click(firstIn('#view', '[data-a="fdoc"]')); }],
    ['mail-list', async () => { await sec('mail'); }],
    ['mail-thread', async () => { await sec('mail'); await click(firstIn('#view', '[data-a="mopen"]')); }],
    ['chat-channel', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="launch"]'); }],
    ['chat-dm', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="dm-dana"]'); }],
    ['chat-threads', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="threads"]'); }],
    ['chat-unread', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="unread"]'); }],
    ['chat-thread-panel', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="launch"]'); const b = $('#view [data-a="thopen"]'); if (b) await click(b); }],
    ['tasks-list', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="list"]'); }],
    ['tasks-board', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="cards"]'); }],
    ['calendar', async () => { await sec('cal'); }],
    ['calls', async () => { await sec('calls'); }],
    ['search', async () => { await sec('home'); await click('#rail [data-a="spot"]'); await sleep(300); }],
    ['settings', async () => { await sec('home'); await click('#rail [data-a="ov"][data-d="settings"]'); }],
    ['tour', async () => { await sec('home'); window.GARRY_TOUR.start(); await sleep(900); }],
    /* drawers */
    ['dr-task', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="list"]'); await click(firstIn('#view', '[data-a="open"]')); await sleep(300); }],
    ['dr-event', async () => { await sec('cal'); await click(firstIn('#view', '[data-a="calev"]')); await sleep(300); }],
    ['dr-mail', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); await click(firstIn('#view', '[data-a="mopen"]')); await sleep(300); }],
    ['dr-file', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); await click(firstIn('#view', '[data-a="fdoc"]')); await sleep(300); }],
    ['dr-call', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); await click(firstIn('#view', '[data-a="srccall"], [data-a="callsum"]')); await sleep(300); }],
    ['dr-chat', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); await click(firstIn('#view', '[data-a="chatopen"]')); await sleep(300); }],
    ['dr-favpicker', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="saved"]'); await click(firstIn('#view', '[data-a="bmpick"]')); await sleep(300); }],
  ];

  async function run(opts) {
    opts = opts || {};
    const only = opts.only ? new RegExp(opts.only) : null;
    const res = { tag: opts.tag || '', lang: document.documentElement.lang, vp: [innerWidth, innerHeight], gp: !!opts.gp, items: {} };
    for (const [name, fn] of SC) {
      if (only && !only.test(name)) continue;
      try {
        await closeAll();
        await setGp(false);
        await fn();
        if (opts.gp) { const was = !!$('#stage.dr'); await setGp(true); await sleep(200); }
        await sleep(350);
        res.items[name] = measure();
        if (opts.shots && window.__shot) await window.__shot(name + (opts.gp ? '-gp' : ''));
      } catch (e) { res.items[name] = { err: String(e.message || e) }; }
    }
    await closeAll(); await setGp(false); await sec('home');
    if (opts.post) await fetch(opts.post + (opts.tag || 'out'), { method: 'POST', body: JSON.stringify(res) });
    return opts.post ? 'posted ' + (opts.tag || 'out') + ' ' + Object.keys(res.items).length : res;
  }

  /* ---------- layout shift ---------- */
  /* sums the shifts of one interaction; also records the page header / Agent button rects before/after */
  async function shift(label, fn, settle) {
    const list = [];
    const po = new PerformanceObserver(l => l.getEntries().forEach(e => list.push(e)));
    try { po.observe({ type: 'layout-shift', buffered: false }); } catch (e) { return { label, err: 'no LS' }; }
    const keys = () => ({ ag: R($$('.agent').filter(vis)[0]), hdr: R($(HDR)), tb: R($('#tb')), me: R($('.me')) });
    const a = keys();
    await fn(); await sleep(settle || 900);
    const b = keys();
    await sleep(100);
    po.disconnect();
    const total = list.filter(e => !e.hadRecentInput).reduce((s, e) => s + e.value, 0);
    const desc = n => !n || !n.tagName ? '?' : (n.id ? '#' + n.id : n.tagName.toLowerCase()) + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (n.closest && n.closest('#sb') ? '@sb' : n.closest && n.closest('#view') ? '@view' : n.closest && n.closest('#tb') ? '@tb' : n.closest && n.closest('#gp') ? '@gp' : n.closest && n.closest('#drawer') ? '@dr' : '');
    const src = [];
    list.forEach(e => (e.sources || []).forEach(s => { const p = s.previousRect, c = s.currentRect; src.push([desc(s.node), e.value, [Math.round(p.x), Math.round(p.y), Math.round(p.width), Math.round(p.height)], [Math.round(c.x), Math.round(c.y), Math.round(c.width), Math.round(c.height)]]); }));
    src.sort((a, b) => b[1] - a[1]);
    const mv = k => (a[k] && b[k]) ? [f(b[k][0] - a[k][0]), f(b[k][1] - a[k][1]), f(b[k][2] - a[k][2]), f(b[k][3] - a[k][3])] : null;
    return { label, ls: Math.round(total * 10000) / 10000, top: src.slice(0, 4), d: { ag: mv('ag'), hdr: mv('hdr'), tb: mv('tb'), me: mv('me') } };
  }
  async function shifts(opts) {
    opts = opts || {};
    const out = [];
    await closeAll(); await setGp(false); await sec('home');
    const secs = ['files', 'mail', 'chat', 'tasks', 'cal', 'home'];
    out.push(await shift('sections (no panel)', async () => { for (const s of secs) { await sec(s); await sleep(250); } }, 600));
    out.push(await shift('enter Calls (panel auto-opens)', async () => { await sec('calls'); await sleep(700); }, 300));
    out.push(await shift('leave Calls (panel closes)', async () => { await sec('home'); await sleep(700); }, 300));
    out.push(await shift('panel open (home)', async () => { await click('.agent'); await sleep(1000); }));
    out.push(await shift('sections with panel open', async () => { for (const s of secs.slice(0, 2)) { await sec(s); await sleep(250); } }, 600));
    for (const s of ['files', 'mail', 'chat', 'tasks', 'cal', 'calls']) {
      await sec(s); await sleep(300);
      out.push(await shift('panel close/open @' + s, async () => { await click('.agent'); await sleep(700); await click('.agent'); await sleep(700); }));
    }
    await setGp(false);
    out.push(await shift('mail tab imp/oth', async () => { await sec('mail'); await click('[data-a="mtab"][data-d="oth"]'); await click('[data-a="mtab"][data-d="imp"]'); }));
    out.push(await shift('chat tabs', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="threads"]'); await click('#sb [data-a="chf"][data-d="unread"]'); await click('#sb [data-a="chatopen"][data-d="launch"]'); }));
    out.push(await shift('home filters', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="focus"]'); await click('#sb [data-a="hf"][data-d="saved"]'); await click('#sb [data-a="hf"][data-d="today"]'); }));
    out.push(await shift('tasks list/board', async () => { await sec('tasks'); await click('#view [data-a="tview"][data-d="cards"]'); await click('#view [data-a="tview"][data-d="list"]'); }));
    for (const [n, go] of [
      ['task', async () => { await sec('tasks'); return firstIn('#view', '[data-a="open"]'); }],
      ['event', async () => { await sec('cal'); return firstIn('#view', '[data-a="calev"]'); }],
      ['mail', async () => { await sec('home'); return firstIn('#view', '[data-a="mopen"]'); }],
      ['file', async () => { await sec('home'); return firstIn('#view', '[data-a="fdoc"]'); }],
      ['call', async () => { await sec('home'); return firstIn('#view', '[data-a="srccall"], [data-a="callsum"]'); }],
    ]) {
      await closeAll(); const b = await go();
      out.push(await shift('drawer ' + n + ' open/close', async () => { b.click(); await sleep(600); const c = $('#drawer [data-a="drawer-close"]'); if (c) c.click(); await sleep(600); }));
    }
    await setGp(true);
    await sec('tasks'); await sleep(300);
    out.push(await shift('drawer task open/close w/ panel', async () => { firstIn('#view', '[data-a="open"]').click(); await sleep(700); const c = $('#drawer [data-a="drawer-close"]'); if (c) c.click(); await sleep(700); }));
    await setGp(false);
    return out;
  }

  window.GA = { run, shifts, shift, measure, closeAll, setGp, sec, click, sleep, SC };
})();
