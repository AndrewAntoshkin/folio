/* Garry prototype — "crooked spots" audit.
   Load on http://127.0.0.1:8090/demos/garry/?lang=ru&tour=0 (Runtime.evaluate or a <script>), then:
     AA.scan()                      — issues on the current screen
     await AA.run({ gp:false })     — every section / sub-view, returns { name: issues[] }
   Checks (all from getBoundingClientRect):
     badge   numeric counter floating mid-row: > 16px from the previous item and not pinned to the row end
     vc      child of a one-line align-items:center row whose vertical center is off by > 1px
     icon    icon vs label center inside a button / chip off by > 1px
     edge    page header content edges vs the content column edges (left / right), > 2px
     dup     two or more visible buttons with the same label on one screen
     trunc   button label clipped or wrapped onto two lines
     dot     unread dot center vs the first (name) line center, > 1.5px */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const f = n => Math.round(n * 10) / 10;
  const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0;
  const px = v => parseFloat(v) || 0;
  const name = e => { if (!e) return '?'; const c = (e.className && typeof e.className === 'string') ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; return e.tagName.toLowerCase() + c + (e.dataset && e.dataset.a ? `[${e.dataset.a}${e.dataset.d ? '=' + e.dataset.d : ''}]` : ''); };
  const path = e => { const p = []; for (let x = e; x && x.id !== 'win' && p.length < 3; x = x.parentElement) p.unshift(name(x)); return p.join(' > '); };
  const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
  const inScope = e => !e.closest('#tour, .tour-root, .gtip, [hidden], [aria-hidden="true"] .sr');
  const textRect = n => { const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()].filter(x => x.width > 0); return rs; };
  const kids = el => { const out = []; el.childNodes.forEach(n => {
    if (n.nodeType === 3) { if (n.textContent.trim()) { const rs = textRect(n); if (rs.length) out.push({ n, r: rs[0], lines: new Set(rs.map(x => Math.round(x.top))).size, text: true }); } return; }
    if (n.nodeType !== 1 || !vis(n)) return; const cs = getComputedStyle(n); if (cs.position === 'absolute' || cs.position === 'fixed') return;
    out.push({ n, r: n.getBoundingClientRect(), cs }); }); return out; };

  /* visible extent of a flex item: its box if it paints a background, otherwise the union of its contents (a flex:1 label box is wider than its text) */
  const ink = k => { if (k.text || !k.cs || k.cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || k.n.tagName === 'svg' || k.n.tagName === 'IMG') return k.r; const r = document.createRange(); r.selectNodeContents(k.n); const b = r.getBoundingClientRect(); return b.width ? b : k.r; };
  function scan(root) {
    root = root || $('#win');
    const out = [];
    const add = (k, e, msg) => out.push([k, path(e), msg]);
    const all = $$('*', root).filter(e => inScope(e) && vis(e));
    /* badge: numeric counters */
    all.filter(e => /^\d+\+?$/.test(txt(e)) && e.children.length === 0 && e.getBoundingClientRect().width <= 44 && e.getBoundingClientRect().height <= 24).forEach(b => {
      const p = b.parentElement; const pc = getComputedStyle(p);
      if (!/flex/.test(pc.display) || /column/.test(pc.flexDirection)) return;
      const ks = kids(p); const i = ks.findIndex(k => k.n === b); if (i < 1) return;
      const r = ks[i].r, prev = ink(ks[i - 1]), next = ks[i + 1] && ks[i + 1].r;
      const pr = p.getBoundingClientRect(); const endR = pr.right - px(pc.paddingRight);
      const gapL = r.left - prev.right, gapR = next ? next.left - r.right : endR - r.right;
      if (gapL > 16 && gapR > 4) add('badge', b, `gap to label ${f(gapL)}px, to next ${f(gapR)}px`);
    });
    /* vc: one-line rows with align-items:center */
    all.filter(e => { const c = getComputedStyle(e); if (!/flex/.test(c.display) || /column/.test(c.flexDirection) || c.alignItems !== 'center') return false; const h = e.getBoundingClientRect().height; return h >= 16 && h <= 64; }).forEach(row => {
      const c = getComputedStyle(row); const rr = row.getBoundingClientRect();
      const cy = rr.top + px(c.borderTopWidth) + px(c.paddingTop) + (rr.height - px(c.paddingTop) - px(c.paddingBottom) - px(c.borderTopWidth) - px(c.borderBottomWidth)) / 2;
      const ks = kids(row); if (ks.length < 2) return;
      const tops = new Set(ks.map(k => Math.round(k.r.top + k.r.height / 2))); /* wrapped rows have several lines of items */
      if (c.flexWrap !== 'nowrap' && Math.max(...ks.map(k => k.r.bottom)) - Math.min(...ks.map(k => k.r.top)) > rr.height) return;
      ks.forEach(k => {
        if (k.text && k.lines > 1) return;
        const mt = k.cs ? px(k.cs.marginTop) - px(k.cs.marginBottom) : 0;
        const d = k.r.top + k.r.height / 2 - cy - mt / 2;
        if (Math.abs(d) > 1.01) add(row.tagName === 'BUTTON' || row.classList.contains('btn') ? 'icon' : 'vc', k.text ? row : k.n, `center off ${f(d)}px in ${name(row)}`);
      });
      void tops;
    });
    /* dup: identical visible button labels */
    const labels = {};
    all.filter(e => (e.tagName === 'BUTTON' || e.getAttribute('role') === 'button') && e.closest('#view, #drawer, #gp, #poplayer')).forEach(b => { const l = txt(b) && txt(b) + (b.getAttribute('aria-label') ? ' · ' + b.getAttribute('aria-label') : ''); if (l.length > 2 && l.length < 40 && !/^\d+$/.test(l)) (labels[l] = labels[l] || []).push(b); });
    Object.entries(labels).forEach(([l, bs]) => { if (bs.length > 1) add('dup', bs[0], `«${l}» ×${bs.length}`); });
    /* trunc: clipped or wrapped button labels */
    all.filter(e => e.tagName === 'BUTTON' || e.classList.contains('btn')).forEach(b => {
      if (b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).overflow !== 'visible') add('trunc', b, `clipped ${b.scrollWidth}>${b.clientWidth}`);
      b.childNodes.forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const rs = textRect(n); if (new Set(rs.map(x => Math.round(x.top))).size > 1) add('trunc', b, `wraps: «${txt(b)}»`); } });
      $$('span', b).forEach(s => { const cs = getComputedStyle(s); if (cs.textOverflow === 'ellipsis' && s.scrollWidth > s.clientWidth + 1) add('trunc', s, `ellipsis «${txt(s)}»`); });
    });
    /* dot: unread dot vs the item right next to it (avatar in unread, the channel line in threads) */
    $$('.thr-ud', root).filter(vis).forEach(d => {
      if (getComputedStyle(d, '::before').content === 'none') return;
      const nb = d.nextElementSibling; if (!nb) return;
      const tgt = nb.classList.contains('thr-main') ? ($('.thr-top', nb) || nb) : nb;
      const dc = d.getBoundingClientRect().top + px(getComputedStyle(d).paddingTop) + px(getComputedStyle(d, '::before').height) / 2;
      const tr = tgt.getBoundingClientRect(), delta = dc - (tr.top + tr.height / 2);
      if (Math.abs(delta) > 1.01) add('dot', d, `dot center vs ${name(tgt)} ${f(delta)}px`);
    });
    /* edge: header vs content column */
    const hdr = $('#view .topbar, #view .th-bar, #view .mtop, #view .chat-head');
    if (hdr && vis(hdr)) {
      const hc = getComputedStyle(hdr), hr = hdr.getBoundingClientRect();
      const hk = kids(hdr).filter(k => !k.n.classList || !k.n.classList.contains('sp'));
      const hL = hk.length ? Math.min(...hk.map(k => k.r.left)) : hr.left + px(hc.paddingLeft);
      const hR = hk.length ? Math.max(...hk.map(k => k.r.right)) : hr.right - px(hc.paddingRight);
      const sc = $$('#view *').find(e => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowY) && e.clientHeight > 120 && e.clientWidth > 300 && vis(e); });
      const col = sc && sc.firstElementChild;
      if (col) {
        const cc = getComputedStyle(col), cr = col.getBoundingClientRect();
        const cL = cr.left + px(cc.paddingLeft), cR = cr.right - px(cc.paddingRight);
        const dL = f(hL - cL), dR = f(cR - hR);
        out.edge = { hdr: name(hdr), col: name(col), hL: f(hL), hR: f(hR), cL: f(cL), cR: f(cR), dL, dR };
        if (Math.abs(dL) > 2 || Math.abs(dR) > 2) add('edge', hdr, `header ${f(hL)}…${f(hR)} vs column ${f(cL)}…${f(cR)} (${name(col)}): dL ${dL}, dR ${dR}`);
      }
    }
    return out;
  }

  const click = async (sel, root) => { const e = typeof sel === 'string' ? $(sel, root) : sel; if (!e) throw new Error('no ' + sel); e.click(); await sleep(380); return e; };
  const sec = async s => click('#rail [data-a="sec"][data-d="' + s + '"]');
  const firstIn = (root, sel) => { const e = $(sel, $(root)); if (!e) throw new Error('missing ' + sel); return e; };
  async function closeAll() {
    for (let i = 0; i < 2; i++) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(100);
      if ($('#poplayer.open')) { const x = $('[data-a="ovclose"]'); if (x) { x.click(); await sleep(200); } }
      if ($('#stage.dr')) { const x = $('#drawer [data-a="drawer-close"]'); if (x) { x.click(); await sleep(380); } }
    }
  }
  async function setGp(open) { const on = $('#win').classList.contains('gp-open'); if (on !== open) { await click('.agent'); await sleep(open ? 900 : 450); } }
  const SC = [
    ['home-today', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="today"]'); }],
    ['home-focus', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="focus"]'); }],
    ['home-saved', async () => { await sec('home'); await click('#sb [data-a="hf"][data-d="saved"]'); }],
    ['files', async () => { await sec('files'); }],
    ['mail', async () => { await sec('mail'); }],
    ['mail-open', async () => { await sec('mail'); await click(firstIn('#view', '[data-a="mopen"]')); }],
    ['chat-unread', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="unread"]'); }],
    ['chat-threads', async () => { await sec('chat'); await click('#sb [data-a="chf"][data-d="threads"]'); }],
    ['chat-channel', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="launch"]'); }],
    ['chat-dm', async () => { await sec('chat'); await click('#sb [data-a="chatopen"][data-d="dm-dana"]'); }],
    ['tasks', async () => { await sec('tasks'); }],
    ['calendar', async () => { await sec('cal'); }],
    ['calls', async () => { await sec('calls'); }],
    ['settings', async () => { await click('#rail [data-a="ov"][data-d="settings"]'); }],
  ];
  async function run(opts) {
    opts = opts || {};
    const only = opts.only ? new RegExp(opts.only) : null, res = {};
    for (const [n, fn] of SC) {
      if (only && !only.test(n)) continue;
      try { await closeAll(); await setGp(!!opts.gp); await fn();
        if (opts.sb != null && $('#win').classList.contains('sb-open') !== opts.sb) { const t = $('[data-a="sidebar"]'); if (t) await click(t); } await sleep(150); const s = scan(); res[n] = { edge: s.edge || null, issues: s }; }
      catch (e) { res[n] = { err: String(e) }; }
    }
    await closeAll();
    return res;
  }
  window.AA = { scan, run };
})();
