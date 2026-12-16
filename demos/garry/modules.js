/* Garry prototype — extension modules: nested files, week calendar, multi-call data, overlays.
   Exposes window.GARRY_MODS. All render* functions are pure: (ctx) => HTML string.
   ctx = { S, t, T, esc, ic, av, pn, tag, PROJ, el? }  (helpers from app.js; S = app state)
   Delegated actions (data-a / data-d) are documented in README block at the bottom of this file. */
(() => {
'use strict';

/* ---------- ctx helpers (fall back to sane defaults when app.js omits them) ---------- */
const H = ctx => {
  const lang = ctx.lang || (document.documentElement.lang === 'en' ? 'en' : 'ru');
  const t = ctx.t || ((ru, en) => lang === 'en' ? en : ru);
  const T = ctx.T || (x => Array.isArray(x) ? (lang === 'en' ? x[1] : x[0]) : x);
  const esc = ctx.esc || (s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
  return { S: ctx.S, t, T, esc, ic: ctx.ic, av: ctx.av, pn: ctx.pn, tag: ctx.tag, lang };
};
const bi = (ru, en) => [ru, en];

/* ---------- scoped styles (dark tokens from app.css, with fallbacks) ---------- */
const CSS = `
.gm-crumbs{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--t3);min-width:0;flex:1}
.gm-crumbs button{color:var(--t3);font:inherit;padding:2px 4px;border-radius:6px}.gm-crumbs button:hover{background:var(--s4,#202020);color:var(--t1,#f2f2f2)}
.gm-crumbs{white-space:nowrap;overflow:hidden}.gm-crumbs>*{flex:none}.gm-crumbs b{color:var(--t1,#f2f2f2);font-weight:500;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.gm-wrap{max-width:860px;margin:0 auto;padding:28px 32px 90px}
.gm-h1{font-size:26px;font-weight:600;letter-spacing:-.02em;margin:0 0 6px;color:var(--t1,#f2f2f2)}
.gm-meta{display:flex;flex-wrap:wrap;align-items:center;gap:14px;font-size:12.5px;color:var(--t3);margin-bottom:18px}
.gm-meta span{display:inline-flex;align-items:center;gap:6px}
.gm-badge{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 9px;border-radius:11px;font-size:12px;background:var(--s4,#202020);color:var(--t2,#d4d4d4)}
.gm-badge i{width:7px;height:7px;border-radius:50%;background:var(--c,#4c8df6)}
.gm-sec{font-size:12.5px;font-weight:500;color:var(--t3);margin:24px 0 10px;display:flex;align-items:center;gap:8px}
.gm-sec .sp{flex:1}
.gm-p{font-size:14px;line-height:1.6;color:var(--t2,#d4d4d4);margin:0 0 10px}
.gm-note{width:100%;min-height:96px;resize:vertical;border-radius:12px;background:var(--s3,#1c1c1c);color:var(--t1,#f2f2f2);font:inherit;font-size:14px;line-height:1.6;padding:12px 14px;outline:none;transition:background .15s,box-shadow .15s}
.gm-note:focus{background:var(--s4,#202020);box-shadow:var(--ring-in)}
.gm-check{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;font-size:14px;color:var(--t1,#f2f2f2);cursor:pointer;width:100%;text-align:left}
.gm-check:hover{background:var(--s3,#1c1c1c)}
.gm-check .cb{width:16px;height:16px;border-radius:5px;border:1.5px solid var(--t3);display:grid;place-items:center;flex:none;color:transparent}
.gm-check.done .cb{background:var(--green,#22c55e);border-color:var(--green,#22c55e);color:#fff}
.gm-check.done .tx{color:var(--t3);text-decoration:line-through}.gm-check .tx{flex:1}.gm-check .dt{font-size:12px;color:var(--t3)}
.gm-links{display:flex;flex-wrap:wrap;gap:8px}
.gm-table{width:100%;border-collapse:collapse;font-size:14px}
.gm-table th{font-size:12px;font-weight:400;color:var(--t3);text-align:left;padding:6px 12px}
.gm-table td{padding:10px 12px;color:var(--t1,#f2f2f2)}
.gm-table .r{text-align:right;font-variant-numeric:tabular-nums}.gm-table tr.tot td{font-weight:600;background:var(--s3,#1c1c1c)}.gm-table tbody tr:hover td{background:var(--s3,#1c1c1c)}
.gm-table td .who{display:inline-flex;align-items:center;gap:8px;color:var(--t2,#d4d4d4)}
.gm-q{border-left:2px solid var(--s6,#2e2e2e);padding:2px 0 2px 14px;margin:0 0 12px;color:var(--t2,#d4d4d4);font-size:14px;line-height:1.55}
.gm-q small{display:block;color:var(--t3);margin-top:2px;font-size:12px}
.gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.gm-card{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:var(--r2,12px);background:var(--s3,#1c1c1c);text-align:left;color:var(--t1,#f2f2f2);width:100%}
.gm-card:hover{background:var(--s4,#202020)}.gm-card .ic{color:var(--t3)}.gm-card b{display:block;font-weight:500;font-size:14px}.gm-card span.s{font-size:12px;color:var(--t3)}
.gm-frow{display:grid;grid-template-columns:22px 1fr auto auto;gap:12px;align-items:center;padding:10px 12px;border-radius:10px;width:100%;text-align:left;color:var(--t1,#f2f2f2);font-size:14px}
.gm-frow:hover{background:var(--s3,#1c1c1c)}.gm-frow .s{font-size:12px;color:var(--t3)}.gm-frow .ic{color:var(--t3)}
.gm-tree .gm-node{display:flex;align-items:center;width:100%;height:32px;min-width:0;box-sizing:border-box;border-radius:var(--r1,8px);transition:background .12s}
.gm-tree .gm-node:hover,.gm-tree .gm-node.on{background:var(--s3,#1c1c1c)}
.gm-tree .gm-chev{width:24px;height:24px;padding:0;display:grid;place-items:center;color:var(--t3);border-radius:6px;flex:none}
.gm-tree .gm-chev:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}.gm-tree .gm-chev.sp{pointer-events:none}
.gm-tree .gm-chev svg{transition:transform .15s}.gm-tree .gm-chev.open svg{transform:rotate(90deg)}
.gm-tree .si,.gm-tree .si:hover,.gm-tree .si.on{flex:1;min-width:0;width:auto;height:32px;padding:0 10px 0 2px;gap:8px;background:transparent}
.gm-tree .si svg{flex:none}.gm-tree .si>span:not(.cnt){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-tree .si.ren{cursor:text}
.gm-rn{flex:1;min-width:0;height:24px;padding:0 6px;border-radius:6px;background:var(--s5,#262626);box-shadow:var(--ring-in);color:var(--t1,#f2f2f2);font:inherit;font-size:13px;outline:none}
h1.gm-h1 .gm-rn,.gm-h1.gm-rn{height:auto;padding:0 8px;font-size:inherit;font-weight:inherit;letter-spacing:inherit;line-height:inherit;width:100%;max-width:100%}
.gm-cm .ph{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gm-cm .gm-pi:focus-visible{background:var(--s5,#262626);outline:none;box-shadow:inset 0 0 0 1.5px var(--focus)}
.gm-cm .gm-pi .ic{width:20px;justify-content:center}
.gm-cm .gm-sep{height:1px;background:var(--hair);margin:4px 6px}
.gm-mini{width:100%;box-sizing:border-box;padding:2px 2px 12px}
.gm-mini-h{display:flex;align-items:center;gap:2px;min-width:0;font-size:14px;font-weight:600;color:var(--t1,#f2f2f2);padding:2px 0 8px 6px}
.gm-mini-h>.ttl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.gm-mini-h .tdy{flex:none;height:24px;padding:0 8px;margin-right:2px;border-radius:7px;font-size:12px;font-weight:500;color:var(--t2,#d4d4d4);background:transparent}
.gm-mini-h .tdy:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.gm-mini-g{display:block;width:100%;height:calc(25px + 6 * 35px)}
.gm-mini-g .r{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));width:100%;margin-bottom:1px}
.gm-mini-g .w{height:24px;display:grid;place-items:center;font-size:11px;font-weight:500;color:var(--t3);letter-spacing:.01em}
.gm-mini-g .c{height:34px;width:100%;min-width:0;padding:1px 0 0;margin:0;display:grid;place-items:start center;font-size:12.5px;font-variant-numeric:tabular-nums;color:var(--t2,#d4d4d4);border-radius:0;background:transparent;text-align:center;position:relative;outline:none}
.gm-mini-g .c>span{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;position:relative;z-index:1}
.gm-mini-g .c.out{color:var(--t3);opacity:.7}
.gm-mini-g .c.td:not(.sel){color:var(--blue,#4c8df6);font-weight:600;opacity:1}
.gm-mini-g .c.sel>span{background:var(--blue,#4c8df6);color:#fff;font-weight:600}
.gm-mini-g .c.sel{opacity:1}
.gm-mini-g .c:hover>span{background:var(--s5,#262626)}
.gm-mini-g .c.sel:hover>span{background:var(--blue,#4c8df6)}
.gm-mini-g .c:focus-visible>span{box-shadow:0 0 0 2px var(--s1,#0f0f0f),0 0 0 3.5px var(--blue,#4c8df6)}
.gm-mini-g .c .dts{position:absolute;left:0;right:0;bottom:2px;height:4px;display:flex;justify-content:center;align-items:center;gap:3px;pointer-events:none;z-index:2}
.gm-mini-g .c .dts u{display:block;flex:none;width:4px;height:4px;border-radius:50%;background:var(--c);text-decoration:none}
.gm-mini-g .c .dts u.m{opacity:.6}
.gm-mini-g .c.pa .dts{opacity:.62}
.gm-lay{display:flex;align-items:center;gap:10px;width:100%;min-width:0;padding:6px 10px;border-radius:8px;font-size:13px;color:var(--t2,#d4d4d4);text-align:left}
.gm-lay>span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-lay:hover{background:var(--s4,#202020)}
.gm-lay .bx{width:15px;height:15px;border-radius:5px;border:1.5px solid var(--c);display:grid;place-items:center;color:#fff;flex:none}
.gm-lay.on .bx{background:var(--c)}.gm-lay:not(.on) .bx svg{display:none}.gm-lay:not(.on){color:var(--t3)}
.gm-cal-shell{flex:1;min-height:0;display:flex;flex-direction:column;overflow-x:auto;overflow-y:hidden}
.gm-cal-shell>.gm-wk-h,.gm-cal-shell>.gm-allday,.gm-cal-shell>.gm-week-sc{min-width:calc(58px + var(--n,7) * 84px)}
.gm-wk-h{display:grid;grid-template-columns:58px repeat(var(--n,7),minmax(0,1fr));padding:0 16px 0 0;border-bottom:1px solid var(--s5,#262626);background:var(--s2,#171717);flex:none}
.gm-wk-h>div{padding:10px 10px;font-size:12.5px;color:var(--t3);display:flex;align-items:center;gap:6px;cursor:pointer}
.gm-wk-h>div:first-child{cursor:default}
.gm-wk-h>div b{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:12px;font-weight:500;color:var(--t1,#f2f2f2)}
.gm-wk-h>div.td b{background:var(--blue,#4c8df6);color:#fff}.gm-wk-h>div.td{color:var(--blue,#4c8df6)}.gm-wk-h>div.sel{color:var(--t1,#f2f2f2);background:rgba(255,255,255,.035)}.gm-wk-h>div.sel.td{color:var(--blue,#4c8df6)}
.gm-wk-h>div em{font-style:normal;font-size:11.5px;color:var(--t3)}
.gm-week-sc{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable}
.gm-week{display:grid;grid-template-columns:58px repeat(var(--n,7),minmax(0,1fr));padding:14px 16px 48px 0;min-height:100%;position:relative}
.gm-hours{position:relative}.gm-hours span{position:absolute;right:10px;font-size:11px;color:var(--t3);transform:translateY(-50%);font-variant-numeric:tabular-nums}
.gm-col{position:relative;border-left:1px solid var(--s4,#202020);background-image:linear-gradient(var(--s4,#202020) 1px,transparent 1px);background-size:100% var(--hh)}
.gm-col.sel{background-color:rgba(255,255,255,.025)}
.gm-ev{position:absolute;left:5px;right:7px;border-radius:8px;padding:6px 9px;font-size:12px;line-height:1.3;overflow:hidden;text-align:left;color:var(--t1,#f2f2f2);background:color-mix(in srgb,var(--c) 14%,var(--s2,#171717));border-left:3px solid var(--c);z-index:2;display:flex;flex-direction:column;gap:2px;transition:background .12s}
.gm-ev:hover,.gm-ev.sel{background:color-mix(in srgb,var(--c) 22%,var(--s2,#171717))}
.gm-ev b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gm-ev span{color:var(--t2,#d4d4d4);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
.gm-ev.short{flex-direction:row;align-items:center;gap:8px;padding:0 9px}
.gm-ev.short b{flex:1;min-width:0}
.gm-ev.short span{flex:none;opacity:.85}
.gm-now{position:absolute;left:0;right:0;height:0;border-top:1.5px solid var(--red,#ef4444);z-index:4;pointer-events:none}
.gm-now::before{content:'';position:absolute;left:-4px;top:-5px;width:8px;height:8px;border-radius:50%;background:var(--red,#ef4444)}
.topbar:has([data-a=calview]) .crumb b{min-width:0;overflow:hidden;text-overflow:ellipsis}
@media (max-width:900px){.topbar:has([data-a=calview]) .crumb>span,.topbar:has([data-a=calview]) .crumb>svg{display:none}.topbar:has([data-a=calview]) .seg button{padding:0 8px}}
.gm-ev.ln{left:calc(5px + (100% - 12px) * var(--l,0) / var(--k,1));right:auto;width:calc((100% - 12px) / var(--k,1) - 2px)}
.gm-allday{display:grid;grid-template-columns:58px repeat(var(--n,7),minmax(0,1fr));padding:4px 16px 4px 0;background:var(--s2,#171717);flex:none}
.gm-allday>div{min-width:0;padding:0 5px;display:flex;flex-direction:column;gap:2px}.gm-allday .lb{padding:4px 10px 0 0;text-align:right;font-size:11px;color:var(--t3)}
.gm-month{flex:1;min-height:0;min-width:560px;display:flex;flex-direction:column}
.gm-mo-h{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;padding:10px 16px 6px;flex:none;font-size:12px;color:var(--t3)}
.gm-mo-h span{padding:0 10px}
.gm-mo-g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:repeat(var(--rows,6),minmax(88px,1fr));gap:2px;padding:0 16px 16px;overflow:auto;scrollbar-gutter:stable}
.gm-mc{min-width:0;min-height:0;overflow:hidden;padding:6px 6px 4px;border-radius:10px;background:rgba(255,255,255,.02);display:flex;flex-direction:column;gap:2px;cursor:pointer}
.gm-mc:hover{background:var(--s3,#1c1c1c)}.gm-mc.out{background:transparent;opacity:.62}.gm-mc.out:hover{opacity:1}
.gm-mc.sel{background:var(--s4,#202020);opacity:1}
.gm-mc .n{align-self:flex-start;display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:11px;font-size:12px;font-weight:500;color:var(--t2,#d4d4d4);font-variant-numeric:tabular-nums;white-space:nowrap}
.gm-mc.td .n{background:var(--blue,#4c8df6);color:#fff;font-weight:600}.gm-mc.sel:not(.td) .n{color:var(--t1,#f2f2f2)}
.mch{display:flex;align-items:center;gap:5px;width:100%;min-width:0;height:20px;padding:0 6px;border-radius:6px;font-size:11.5px;color:var(--t1,#f2f2f2);text-align:left;background:transparent}
.mch:hover{background:var(--s5,#262626)}.mch i{flex:none;width:6px;height:6px;border-radius:50%;background:var(--c)}
.mch em{flex:none;font-style:normal;color:var(--t3);font-variant-numeric:tabular-nums}.mch span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mch.past{opacity:.6}
@media (max-width:700px){.gm-mc .mch em{display:none}.gm-mc{padding:6px 3px 4px}.mch{padding:0 4px;gap:4px}}
.mmore{align-self:flex-start;height:18px;padding:0 6px;border-radius:6px;font-size:11px;color:var(--t3)}.mmore:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.gm-rsvp{display:flex;align-items:center;gap:8px;min-height:calc(var(--dr-foot-h,62px) - var(--dr-foot-pb,18px))}.gm-rsvp .btn.ok{background:var(--s6,#2e2e2e);color:var(--t1,#f2f2f2)}
.gm-ppl-inline{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--t1,#f2f2f2);line-height:1.45}
.gm-ppl-inline .stack{display:inline-flex;align-items:center;flex:none}
.gm-ppl-inline .stack .av{box-shadow:0 0 0 2px var(--s2,#171717)}
.gm-ppl-inline .names{color:var(--t2,#d4d4d4)}
.gm-ov{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}
.gm-ov.clear{background:transparent;align-items:flex-start;justify-content:flex-start}
.gm-modal{width:min(480px,92vw);border-radius:16px;background:var(--s2,#171717);box-shadow:0 28px 80px rgba(0,0,0,.65),inset 0 0 0 1px rgba(255,255,255,.08);overflow:hidden}
.gm-mh{display:flex;align-items:center;gap:10px;height:var(--ph-h,48px);flex:none;padding:0 var(--ph-pr,16px) 0 var(--dr-px,24px);border-bottom:1px solid var(--hair);font-weight:500;color:var(--t1,#f2f2f2)}.gm-mh .sp{flex:1}.gm-mh .ib,.gm-mh .ib.sm{width:var(--ctl,28px);height:var(--ctl,28px)}
.gm-mb{padding:6px 16px 14px}.gm-mf{display:flex;gap:8px;justify-content:flex-end;padding:12px 16px;border-top:1px solid var(--hair)}
.gm-set{display:flex;align-items:center;gap:12px;padding:12px 0;font-size:14px;color:var(--t1,#f2f2f2)}.gm-set:last-child{border:0}
.gm-set .sp{flex:1}.gm-set small{display:block;color:var(--t3);font-size:12px;margin-top:2px}
.gm-seg{display:inline-flex;padding:2px;border-radius:9px;background:var(--s2,#171717)}
.gm-seg button{height:var(--ctl,28px);padding:0 12px;border-radius:7px;font-size:12.5px;color:var(--t3)}.gm-seg button.on{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.gm-f{display:flex;align-items:center;gap:10px;padding:10px 0}
.gm-f label{width:48px;font-size:12.5px;color:var(--t3)}.gm-f input{flex:1;font-size:14px;color:var(--t1,#f2f2f2)}
.gm-ta{width:100%;min-height:150px;margin-top:10px;resize:vertical;font:inherit;font-size:14px;line-height:1.55;color:var(--t1,#f2f2f2);outline:none}
.cmp-pick{margin-top:8px;padding:4px;border-radius:12px;background:var(--s2,#171717)}
.cmp-atts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.cmp-chip{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 4px 0 8px;border-radius:8px;background:var(--s4,#202020);color:var(--t1,#f2f2f2);font-size:12px}
.cmp-chip b{font-weight:500}
.cmp-chip button{width:18px;height:18px;border-radius:5px;display:grid;place-items:center;color:var(--t3)}
.cmp-chip button:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.gm-pop{position:fixed;width:300px;padding:6px}
.gm-pop .ph{font-size:12px;color:var(--t3);padding:8px 10px 6px}
.gm-pi{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:var(--r1,8px);text-align:left;font-size:13px;color:var(--t2,#d4d4d4);transition:background .1s,color .1s}
.gm-pi:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}.gm-pi:hover .ic{color:var(--t1,#f2f2f2)}.gm-pi .ic{color:var(--t3);display:grid;place-items:center}.gm-pi .tx{flex:1;min-width:0}.gm-pi .tx span{display:block;font-size:11.5px;color:var(--t3)}
.gm-pi kbd{font:inherit;font-size:10.5px;color:var(--t3);background:var(--s4,#202020);border-radius:4px;padding:1px 5px}
.gm-call-pick{display:flex;flex-direction:column;gap:2px}
.fx-tb{height:var(--ctl,28px)}
.topbar .fx-tb{margin-left:4px}
.fx-tools{display:flex;align-items:center;gap:8px;padding:2px var(--pg-x,24px) 12px;flex:none}
.fx-tools .sp{flex:1}
.fx-search{flex:1 1 auto;max-width:440px;min-width:0;display:flex;align-items:center;gap:8px;height:34px;padding:0 6px 0 11px;border-radius:10px;background:var(--s3);color:var(--t3);cursor:text;transition:background .15s,box-shadow .15s}
.fx-search:hover{background:var(--s4)}.fx-search:focus-within{background:var(--s4);box-shadow:var(--ring-in);color:var(--t2)}
.fx-search input{flex:1;min-width:0;font-size:13px;color:var(--t1)}
.fx-search kbd{font:inherit;font-size:11px;color:var(--t3);padding:0 6px;margin-right:2px}
.fx-search [hidden]{display:none}
.fx-btn{height:34px;padding:0 11px;border-radius:10px;background:var(--s3);color:var(--t2);display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:500;white-space:nowrap;transition:background .12s,color .12s}
.fx-btn:hover{background:var(--s4);color:var(--t1)}.fx-btn.on{background:var(--s5);color:var(--t1)}
.fx-btn .dr{color:var(--t3);font-size:12px}
.fx-seg{display:inline-flex;padding:3px;border-radius:10px;background:var(--s3);gap:2px}
.fx-seg button{width:28px;height:28px;border-radius:7px;display:grid;place-items:center;color:var(--t3)}
.fx-seg button:hover{color:var(--t1)}.fx-seg button.on{background:var(--s5);color:var(--t1)}
.fx-mw{position:relative;display:inline-flex}
.fx-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:40;min-width:208px;padding:5px;text-align:left;cursor:default}
.fx-mi{display:flex;align-items:center;gap:10px;width:100%;height:32px;padding:0 10px;border-radius:var(--r1,8px);font-size:12.5px;color:var(--t2);white-space:nowrap;transition:background .1s,color .1s}
.fx-mi:hover{background:var(--s5);color:var(--t1)}.fx-mi.on{color:var(--t1)}.fx-mi svg{color:var(--t3)}.fx-mi:hover svg{color:var(--t1)}.fx-mi .ck{margin-left:auto;color:var(--t1);display:grid}
.fx-mi.danger,.fx-mi.danger svg{color:#f87171}
.fx-sep{height:1px;background:var(--hair);margin:5px 4px}
.fx-mh{font-size:11.5px;color:var(--t3);padding:6px 10px 4px}
.fx-wrap{max-width:calc(var(--cw-files,1040px) + 2 * var(--pg-x,24px));margin:0 auto;padding:var(--pg-top,24px) var(--pg-x,24px) 96px;width:100%}
.fx-wrap .gm-h1{margin-top:0}
.fx-sec{display:flex;align-items:center;gap:8px;margin:24px 0 10px;font-size:12.5px;color:var(--t3);font-weight:500}
.fx-wrap>#fres>.fx-sec:first-child{margin-top:0}
.fx-sec b{font-weight:500;color:var(--t2)}
.fx-sec em{font-style:normal;font-size:11.5px;font-weight:400;color:var(--t3);font-variant-numeric:tabular-nums}
.fx-sec .sp{flex:1}
.fx-link-btn{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--t3);padding:3px 7px;border-radius:6px}
.fx-link-btn:hover{background:var(--s4);color:var(--t1)}
.fx-hint{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:var(--r2,12px);background:var(--s3);color:var(--t3);font-size:13px}
.fx-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.fx-chip{height:28px;padding:0 11px;border-radius:999px;background:var(--s3);color:var(--t2);font-size:12.5px;display:inline-flex;align-items:center;gap:7px;transition:background .12s,color .12s}
.fx-chip em{font-style:normal;font-size:11.5px;color:var(--t3)}
.fx-chip:hover{background:var(--s4);color:var(--t1)}.fx-chip.on{background:var(--s5);color:var(--t1)}.fx-chip.on em{color:var(--t2)}
.fx-ic{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:none;background:var(--s3);color:var(--t2);transition:background .14s}
.fx-row:hover .fx-ic,.fx-row.mo .fx-ic{background:var(--s4)}
.fx-rcard .fx-ic,.fx-fcard .fx-ic,.fx-fav .fx-ic{background:var(--s4)}
.fx-rcard:hover .fx-ic,.fx-fcard:hover .fx-ic,.fx-fav:hover .fx-ic{background:var(--s5)}
.fx-ic.big{width:38px;height:38px;border-radius:10px}
.fx-hl{background:rgba(255,255,255,.16);color:var(--t1);border-radius:3px;padding:0 1px}
.fx-ab{width:26px;height:26px;border-radius:7px;display:grid;place-items:center;color:var(--t3);flex:none}
.fx-ab:hover,.fx-ab.on{background:var(--s5);color:var(--t1)}
.fx-st.on{color:var(--amber)}.fx-st.on svg{fill:currentColor}   /* mail-star precedent: outline when off, amber fill when on */
.fx-pin.fx-st.on,.fx-fav .fx-st.on{color:var(--t2)}.fx-pin.fx-st.on:hover,.fx-fav .fx-st.on:hover{color:var(--t1)}   /* a list that is all favorites needs no color */
.fx-pin{display:inline-grid;color:var(--t3);flex:none}.fx-pin svg{fill:currentColor}
.fx-stack{display:inline-flex;align-items:center;flex:none}
.fx-stack .av{box-shadow:0 0 0 2px var(--s3);margin-left:-6px}.fx-stack .av:first-child{margin-left:0}
.fx-stack em{font-style:normal;font-size:11px;color:var(--t3);margin-left:5px}
.fx-row:hover .fx-stack .av{box-shadow:0 0 0 2px var(--s3)}
.fx-link{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px 0 7px;border-radius:999px;background:var(--s4);color:var(--t2);font-size:11.5px;flex:none;max-width:160px;transition:background .12s,color .12s}
.fx-link span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-link:hover{background:var(--s5);color:var(--t1)}.fx-link svg{color:var(--t3)}.fx-link:hover svg{color:var(--t1)}
.fx-tag{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--t3);flex:none;white-space:nowrap}
.fx-tag::before{content:'#';opacity:.55}
.fx-rec{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.fx-rcard{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:var(--r2,12px);background:var(--s3);cursor:pointer;min-width:0;transition:background .15s}
.fx-rcard:hover{background:var(--s4)}
.fx-rcard .top{display:flex;align-items:center;justify-content:space-between}
.fx-rcard b{display:block;font-weight:500;font-size:13.5px;color:var(--t1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:5px}
.fx-rcard .m{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);min-width:0}
.fx-rcard .m span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-rcard .ag{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);min-width:0}
.fx-rcard .ag svg{color:var(--t3)}.fx-rcard .ag span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-favs{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.fx-fav{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 10px;border-radius:var(--r2,12px);background:var(--s3);cursor:pointer;min-width:0;transition:background .15s}
.fx-fav:hover{background:var(--s4)}
.fx-fav .nm{flex:1;min-width:0}
.fx-fav .nm b,.fx-fav .nm span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-fav .nm b{font-weight:500;color:var(--t1);font-size:13px}.fx-fav .nm span{font-size:11.5px;color:var(--t3);margin-top:1px}
.fx-folders{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.fx-fcard{display:flex;align-items:center;gap:12px;padding:12px;border-radius:var(--r2,12px);background:var(--s3);cursor:pointer;min-width:0;transition:background .15s}
.fx-fcard:hover{background:var(--s4)}
.fx-fcard .in{flex:1;min-width:0}
.fx-fcard b{display:block;font-weight:500;font-size:13.5px;color:var(--t1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-fcard .m{display:block;font-size:12px;color:var(--t3);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-fcard .fx-stack .av{box-shadow:0 0 0 2px var(--s3)}.fx-fcard:hover .fx-stack .av{box-shadow:0 0 0 2px var(--s4)}
.fx-table{display:flex;flex-direction:column}
.fx-head,.fx-row{display:grid;grid-template-columns:minmax(0,1fr) 150px 150px 118px 64px;align-items:center;column-gap:12px;padding:0 8px}
.fx-head{height:32px;margin-bottom:2px}
.fx-col{font-size:11.5px;color:var(--t3);font-weight:400;display:inline-flex;gap:4px;align-items:center;height:26px;padding:0 6px;margin-left:-6px;border-radius:6px;transition:color .12s}
.fx-col:hover{color:var(--t2)}.fx-col.on{color:var(--t1)}.fx-col i{font-style:normal;color:inherit}
.fx-row{min-height:52px;border-radius:var(--r1,8px);cursor:pointer;font-size:13px;color:var(--t2)}
.fx-row:hover,.fx-row.mo{background:var(--s3)}
.fx-row .c-n{display:flex;align-items:center;gap:11px;min-width:0}
.fx-row .nm{min-width:0;display:flex;flex-direction:column;gap:3px;padding:7px 0}
.fx-row .l1{display:flex;align-items:center;gap:6px;min-width:0}
.fx-row .nm b{font-weight:500;color:var(--t1);font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-row .fx-sub,.fx-gcard .fx-sub{display:flex;flex-wrap:wrap;max-height:18px;align-items:center;gap:8px;row-gap:24px;min-width:0;overflow:hidden;font-size:12px;color:var(--t3);white-space:nowrap}
.fx-fsub{display:none;min-width:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis}.fx-fsub.on{display:inline}
.fx-row .c-o{display:flex;align-items:center;gap:8px;min-width:0}
.fx-row .c-o span:not(.fx-stack){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-row .c-f,.fx-row .c-u,.fx-row .c-s{color:var(--t3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.fx-head .c-s,.fx-row .c-s{text-align:right}
.fx-acts{display:flex;justify-content:flex-end;gap:1px}
.fx-row{position:relative}
.fx-row .fx-acts{position:absolute;right:6px;top:50%;transform:translateY(-50%);padding-left:4px;background:var(--s3);border-radius:var(--r1,8px);opacity:0;pointer-events:none;transition:opacity .12s}
.fx-row:hover .fx-acts,.fx-row.mo .fx-acts,.fx-row:focus-within .fx-acts{opacity:1;pointer-events:auto}
.fx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.fx-gcard{border-radius:var(--r2,12px);background:var(--s3);cursor:pointer;display:flex;flex-direction:column;min-width:0;transition:background .15s}
.fx-gcard:hover,.fx-gcard.mo{background:var(--s4)}
.fx-gcard .pv{height:88px;border-radius:var(--r2,12px) var(--r2,12px) 0 0;display:grid;place-items:center;position:relative;background:var(--s4);color:var(--t2);transition:background .15s}
.fx-gcard:hover .pv,.fx-gcard.mo .pv{background:var(--s5)}
.fx-gcard .pv .fx-pin{position:absolute;top:10px;left:10px}
.fx-gcard .pv .tl{position:absolute;top:6px;right:6px;display:flex;gap:1px;opacity:0;transition:opacity .12s}
.fx-gcard:hover .pv .tl,.fx-gcard.mo .pv .tl,.fx-gcard:focus-within .pv .tl{opacity:1}
.fx-gcard .pv .fx-ab{background:var(--s5)}.fx-gcard .pv .fx-ab:hover,.fx-gcard .pv .fx-ab.on{background:var(--s6)}
.fx-gcard .in{padding:10px 12px 12px;display:flex;flex-direction:column;gap:5px;min-width:0}
.fx-gcard .in b{font-weight:500;font-size:13.5px;color:var(--t1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fx-gcard .m{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);min-width:0;white-space:nowrap}
.fx-gcard .m span{overflow:hidden;text-overflow:ellipsis}
.fx-gcard .fx-sub{margin-top:3px}
.fx-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:44px 16px;text-align:center;color:var(--t3);font-size:13px;line-height:1.5}
.fx-empty .ico{width:42px;height:42px;border-radius:var(--r2,12px);background:var(--s3);color:var(--t2);display:grid;place-items:center;margin-bottom:4px}
.fx-empty b{color:var(--t1);font-weight:500;font-size:14px}
.fx-empty .bt{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;justify-content:center}
.fx-wrap>.fx-sec:first-child{margin-top:0}
.fx-tabsbar{margin:26px 0 14px;overflow-x:auto;scrollbar-width:none}.fx-tabsbar::-webkit-scrollbar{display:none}
.fx-tabs{background:var(--s3)}
.fx-tabs .ctab{white-space:nowrap}
.fx-tabs .ctab svg,.fx-tabs .ctab.on svg{color:currentColor}
.fx-tabs .ctab em,.fx-tabs .ctab.on em{background:none;height:auto;padding:0;border-radius:0;color:var(--t3);font-weight:400}
.fx-tabs .ctab:focus-visible,.fx-chip:focus-visible,.fx-btn:focus-visible,.fx-seg button:focus-visible,.fx-col:focus-visible,.fx-ab:focus-visible,.fx-mi:focus-visible,.fx-link-btn:focus-visible,.fx-link:focus-visible{outline:2px solid var(--focus);outline-offset:1px}
.fx-panel:focus{outline:none}
.fx-panel .fx-tools{padding:0 0 12px}
.fx-chipset{display:flex;flex-wrap:wrap;gap:6px}
.fx-cnt{margin-left:auto;font-size:12px;color:var(--t3);font-variant-numeric:tabular-nums;white-space:nowrap}
.fx-chips{align-items:center;margin-bottom:10px}
.fx-col.static{pointer-events:none}
.fx-row .l1 .fx-ab.fx-pin{width:22px;height:22px;margin:-2px 0}
.fx-out{opacity:0;transform:scale(.985);transition:opacity .17s ease,transform .17s ease;pointer-events:none}
@media (prefers-reduced-motion:reduce){.fx-out{transition:none}}
.fx-row:focus-visible,.fx-gcard:focus-visible,.fx-fcard:focus-visible,.fx-rcard:focus-visible,.fx-fav:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}
@container (max-width:900px){
  .fx-head,.fx-row{grid-template-columns:minmax(0,1fr) 112px 112px 122px}
  .fx-row .c-s,.fx-head .c-s{display:none}
  .fx-row .fx-tag~.fx-tag{display:none}
  .fx-rec{grid-template-columns:repeat(3,minmax(0,1fr))}.fx-rec>:nth-child(4){display:none}
}
@container (max-width:620px){
  .fx-wrap{padding:0 16px 96px}.fx-tools{padding:2px 16px 12px}
  .fx-head,.fx-row{grid-template-columns:minmax(0,1fr) 112px}
  .fx-row .c-o,.fx-head .c-o,.fx-row .c-f,.fx-head .c-f{display:none}
  .fx-fsub{display:inline}
  .fx-row .fx-tag{display:none}
  .fx-row .fx-open,.fx-row .fx-cp{display:none}
  .fx-rec{grid-template-columns:repeat(2,minmax(0,1fr))}.fx-rec>:nth-child(3){display:none}
  .fx-btn .lb,.fx-btn .dr{display:none}.fx-btn{padding:0 9px}
  .fx-tb span{display:none}.fx-tb{padding:0 8px}
  .fx-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
}
/* meeting drawer + week-grid join affordance */
.gm-ev span{overflow:hidden;text-overflow:ellipsis}
.gm-ev.past{opacity:.72}.gm-ev.past:hover,.gm-ev.past.sel{opacity:1}
.gm-ev.hasj{padding:5px 9px}.gm-ev.hasj b{padding-right:16px}
.gm-ev .ev-gj{position:absolute;top:6px;right:7px;display:inline-flex;align-items:center;gap:5px;color:var(--t2);opacity:.85}
.gm-ev.short .ev-gj{position:static;flex:none}.gm-ev.short.hasj b{padding-right:0}
.gm-ev .ev-gj.on{position:static;align-self:flex-start;height:18px;margin-top:2px;padding:0 7px;border-radius:9px;background:var(--blue,#4c8df6);color:#fff;font-size:11px;font-weight:500;opacity:1}
.gm-ev .ev-gj.on:hover{filter:brightness(1.12)}.gm-ev.hasj:has(.ev-gj.on) b{padding-right:0}
.ev-dr :focus-visible,.dr-f :focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.ev-dr .mg{gap:2px 20px}.ev-dr .mr.full{grid-column:1/-1}
.ev-dr .mr .v.ro{cursor:default;height:auto;min-height:30px;padding:4px 0;white-space:normal;flex-wrap:wrap;row-gap:0;column-gap:8px}
.ev-dr .mr .v.ro .vt{white-space:normal;overflow:visible}
.ev-dr .mr .v.ro:hover{background:none}.ev-dr .mr .v.ro .vt b{font-weight:500}
.ev-d{width:7px;height:7px;border-radius:50%;flex:none}
.ev-rel{color:var(--t1,#f2f2f2);font-weight:500}.ev-rel.past{color:var(--t3);font-weight:400}
.ev-mut{color:var(--t3)}
.ev-pt{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;flex:none;color:var(--t2,#d4d4d4);background:var(--s4,#202020)}
.ev-sp{flex:1}.ev-jr{flex-wrap:wrap;row-gap:4px}
.ev-joinbtn{text-decoration:none;cursor:pointer}
.ev-joinbtn[disabled]{background:var(--s5,#262626);color:#9a9a9a;cursor:not-allowed;pointer-events:auto;opacity:1}
.ev-fold{margin-top:4px}
.ev-fh{display:flex;align-items:center;gap:8px;width:100%;margin:18px 0 6px;padding:0;font-size:12.5px;color:var(--t1,#f2f2f2);cursor:pointer;border-radius:6px;text-align:left}
.ev-fh b{font-weight:600}.ev-fh .ch{display:grid;color:var(--t3);transition:transform .15s}.ev-fold.open>.ev-fh .ch{transform:rotate(90deg)}
.ev-fh:hover .ch{color:var(--t1,#f2f2f2)}
.ev-fh .m{margin-left:auto;font-weight:400;color:var(--t3);font-size:12px;white-space:nowrap}
.ev-fh .stack{display:inline-flex;margin-left:2px}.ev-fh .stack .av{box-shadow:0 0 0 2px var(--s2,#171717)}
.ev-fold.sm .ev-fh{margin:8px 0 2px}.ev-fold.sm .ev-fh b{font-weight:500;color:var(--t2,#d4d4d4)}
.ev-fb{display:none}.ev-fold.open>.ev-fb{display:block}
.ev-lw:not(.all) .ev-x{display:none}
.ev-more{height:26px;padding:0 8px;margin:2px 0 0 -8px;border-radius:var(--r1,8px);font-size:12px;color:var(--t3)}
.ev-more:hover{background:var(--s3,#1c1c1c);color:var(--t1,#f2f2f2)}
.ev-kvr{display:flex;align-items:center;gap:8px;min-height:32px;font-size:12.5px}
.ev-kvr small{width:110px;flex:none;font-size:12px;color:var(--t3)}
.ev-kvr span{flex:1;min-width:0;color:var(--t1,#f2f2f2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.ev-sum{font-size:12.5px;line-height:1.55;color:var(--t2,#d4d4d4);margin:0 0 6px}
.ev-notes{margin:0;padding-left:16px;font-size:12.5px;line-height:1.5;color:var(--t2,#d4d4d4)}.ev-notes li+li{margin-top:3px}
.ev-att{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:2px 10px}
.ev-p{display:flex;align-items:center;gap:10px;padding:6px 6px;border-radius:10px;min-width:0}
.ev-p .n{flex:1;min-width:0}.ev-p .n b{display:block;font-weight:500;font-size:12.5px;color:var(--t1,#f2f2f2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ev-p .n small{display:block;font-size:11.5px;color:var(--t3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ev-rs{display:inline-flex;align-items:center;gap:5px;flex:none;height:22px;padding:0 8px;border-radius:11px;font-size:11.5px;background:var(--s4,#202020);color:var(--t3)}
.ev-rs i{width:6px;height:6px;border-radius:50%;background:currentColor}
.ev-rs.yes{color:var(--t2,#d4d4d4)}.ev-rs.yes i{background:var(--green,#22c55e)}.ev-rs.maybe{color:var(--t2,#d4d4d4)}.ev-rs.maybe i{background:var(--amber,#f59e0b)}.ev-rs.no{color:var(--t2,#d4d4d4)}.ev-rs.no i{background:var(--red,#ef4444)}
.ev-plan{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.ev-plan li{display:grid;grid-template-columns:44px minmax(0,1fr) 20px 54px;gap:10px;align-items:center;padding:7px 6px;margin:0 -6px;border-radius:var(--r1,8px);font-size:12.5px;color:var(--t1,#f2f2f2)}
.ev-plan li:hover{background:var(--s3,#1c1c1c)}
.ev-plan .tm{font-size:12px;color:var(--t3);font-variant-numeric:tabular-nums}.ev-plan .mn{font-size:12px;color:var(--t3);text-align:right;font-variant-numeric:tabular-nums}
.ev-prep{display:flex;gap:12px;padding:12px 14px;border-radius:12px;background:var(--s3,#1c1c1c)}
.ev-prep>svg{flex:none;margin-top:1px;color:var(--t3)}.ev-prep .bd{flex:1;min-width:0}
.ev-pbs{display:flex;flex-direction:column;gap:10px}
.ev-pb b{display:block;font-weight:500;font-size:12px;color:var(--t3);margin-bottom:3px}
.ev-pb ul{margin:0;padding-left:16px;font-size:12.5px;line-height:1.5;color:var(--t2,#d4d4d4)}.ev-pb li+li{margin-top:3px}
.ev-prep .ev-more{margin-top:6px}
.ev-src{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 7px;margin-left:4px;border-radius:6px;background:var(--s5,#262626);color:var(--t2,#d4d4d4);font-size:11px;vertical-align:1px;flex:none}
.ev-src:hover{background:var(--s6,#2e2e2e);color:var(--t1,#f2f2f2)}
.ev-acts{display:flex;flex-direction:column}
.ev-act{display:flex;align-items:center;gap:10px;padding:7px 6px;margin:0 -6px;border-radius:var(--r1,8px)}.ev-act:hover{background:var(--s3,#1c1c1c)}
.ev-act .tx{flex:1;min-width:0}.ev-act .tx b{display:block;font-weight:500;font-size:12.5px;color:var(--t1,#f2f2f2)}.ev-act .tx small{font-size:11.5px;color:var(--t3)}
.ev-rec{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin-top:18px;padding:10px 12px;border-radius:12px;background:var(--s3,#1c1c1c)}
.ev-rec .ic{width:28px;height:28px;border-radius:var(--r1,8px);background:var(--s4,#202020);display:grid;place-items:center;color:var(--t2,#d4d4d4);flex:none}
.ev-rec .tx{flex:1;min-width:120px}.ev-rec .tx b{display:block;font-weight:600;font-size:12.5px;color:var(--t1,#f2f2f2)}.ev-rec .tx small{font-size:11.5px;color:var(--t3)}
.ev-rec .bt{display:flex;flex-wrap:wrap;gap:6px}.ev-rec .btn{height:28px;font-size:12px}.ev-rec .btn:not(.pri){background:var(--s5,#262626)}
.ev-lks{display:flex;flex-direction:column;gap:6px}
.ev-lk{padding:8px 6px;margin:0 -6px;width:calc(100% + 12px);background:transparent;border-color:transparent}.ev-lk:hover{background:var(--s3,#1c1c1c)}.ev-lk>div{min-width:0}.ev-lk b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
.gm-rsvp{flex-wrap:wrap}
@media (max-width:700px){
  .ev-plan li{grid-template-columns:40px minmax(0,1fr) 48px}.ev-plan li>.av,.ev-plan li>span:empty{display:none}
  .ev-kvr small{width:84px}
}
`;
(function injectCss() {
  if (document.getElementById('gm-css')) return;
  const s = document.createElement('style'); s.id = 'gm-css'; s.textContent = CSS;
  (document.head || document.documentElement).appendChild(s);
})();

/* =====================================================================
   1. FILES & FOLDERS
   ===================================================================== */
/* "Now" of the prototype: Tue Nov 3 2026, 14:25. Timestamps drive sorting, recents and labels. */
const FNOW = new Date(2026, 10, 3, 14, 25).getTime();
const RU_MON = ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'];
const EN_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/* W(day, h, m): day is a November day number (0 or less rolls back into October). */
const W = (day, h, m) => {
  const d = new Date(2026, 10, day, h, m), hh = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  const ago = Math.round((new Date(2026, 10, 3).getTime() - new Date(2026, 10, day).getTime()) / 864e5);
  const upd = ago === 0 ? bi('Сегодня, ' + hh, 'Today, ' + hh) : ago === 1 ? bi('Вчера, ' + hh, 'Yesterday, ' + hh)
    : bi(d.getDate() + ' ' + RU_MON[d.getMonth()], EN_MON[d.getMonth()] + ' ' + d.getDate());
  return { ts: d.getTime(), upd };
};
const sz = kb => kb < 1000 ? bi(kb + ' КБ', kb + ' KB') : bi((kb / 1024).toFixed(1).replace('.', ',') + ' МБ', (kb / 1024).toFixed(1) + ' MB');
const FD = (id, kind, name, owner, when, kb, extra) => Object.assign({ id, type:'doc', kind, name, owner, ts:when.ts, upd:when.upd, size:sz(kb), kb }, extra);
const FTAGS = {
  q4:bi('Q4', 'Q4'), launch:bi('запуск', 'launch'), finance:bi('финансы', 'finance'), press:bi('пресса', 'press'), partners:bi('партнёры', 'partners'),
  dev:bi('разработка', 'dev'), contracts:bi('договоры', 'contracts'), clients:bi('клиенты', 'clients'), design:bi('дизайн', 'design'),
  product:bi('продукт', 'product'), team:bi('команда', 'team'),
};
const FILES_TREE = [
  { id:'f-q4', type:'folder', name:bi('Запуск Q4', 'Q4 Launch'), open:false, children:[
    { id:'f-pr', type:'folder', name:bi('Презентация и PR', 'Launch & PR'), open:false, children:[
      FD('d-plan', 'doc', bi('План запуска Q4', 'Q4 Launch Plan'), 'yakov', W(3, 14, 24), 1229, { tags:['q4', 'launch'], link:{ k:'task', id:'t1', l:bi('GAR-142', 'GAR-142') }, hint:bi('Связан с GAR-142', 'Linked to GAR-142') }),
      FD('d-budget', 'xls', bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx'), 'yulia', W(3, 11, 40), 84, { tags:['finance', 'q4'], link:{ k:'mail', id:'dana', l:bi('Письмо Даны', 'Dana\'s email') }, hint:bi('Сумма в письме Даны', 'Total is in Dana\'s email') }),
      FD('d-press', 'doc', bi('Пресс-кит · v3', 'Press kit · v3'), 'yulia', W(3, 12, 5), 3482, { tags:['press', 'launch'], link:{ k:'task', id:'t5', l:bi('GAR-136', 'GAR-136') }, hint:bi('Вычитка в четверг', 'Proofread on Thursday') }),
      FD('d-deck', 'doc', bi('Презентация для партнёров', 'Partner presentation'), 'valentina', W(2, 18, 40), 12698, { tags:['partners', 'launch'], link:{ k:'event', id:'ev-dana', l:bi('Ревью в пятницу', 'Friday review') }, hint:bi('Покажем Дане на ревью в пятницу', 'Shown to Dana at Friday\'s review') }),
    ] },
    { id:'f-np', type:'folder', name:bi('Пилот Northpeak', 'Northpeak Pilot'), open:false, children:[
      FD('d-sandbox', 'doc', bi('Требования к песочнице', 'Sandbox requirements'), 'timofey', W(2, 17, 30), 220, { tags:['dev', 'clients'], link:{ k:'call', id:'21', l:bi('Стендап', 'Standup') }, hint:bi('Взят из утреннего стендапа', 'Pulled from the morning standup') }),
      FD('d-nda', 'doc', bi('NDA и согласование юристов', 'NDA & legal sign-off'), 'yakov', W(1, 11, 15), 410, { tags:['contracts', 'clients'], link:{ k:'mail', id:'sam', l:bi('Письмо Сэма', 'Sam\'s email') }, hint:bi('Открыты п. 7.2 и п. 9.1', 'Clauses 7.2 and 9.1 are open') }),
      FD('d-kpi', 'xls', bi('Метрики пилота.xlsx', 'Pilot metrics.xlsx'), 'yakov', W(2, 16, 20), 156, { tags:['clients', 'q4'], link:{ k:'event', id:'ev-mon-rev', l:bi('Синк по метрикам', 'Metrics sync') }, hint:bi('Воронка пилота за неделю', 'Pilot funnel for the week') }),
      FD('d-testdata', 'xls', bi('Тестовые данные тенанта.xlsx', 'Tenant test data.xlsx'), 'timofey', W(-1, 9, 50), 1843, { tags:['dev'], hint:bi('Нужны для песочницы к четвергу', 'Needed for Thursday\'s sandbox') }),
    ] },
  ] },
  { id:'f-ds', type:'folder', name:bi('Дизайн-система', 'Design System'), open:false, children:[
    FD('d-onb', 'doc', bi('Экраны онбординга', 'Onboarding screens'), 'valentina', W(2, 15, 5), 5940, { tags:['design', 'product'], link:{ k:'event', id:'ev-design', l:bi('Дизайн-ревью', 'Design review') }, hint:bi('Обсудим на ревью в среду', 'Up for review on Wednesday') }),
    FD('d-price', 'doc', bi('Страница тарифов · спека', 'Pricing page · spec'), 'timofey', W(-2, 18, 20), 310, { tags:['product', 'design'], link:{ k:'task', id:'t4', l:bi('GAR-133', 'GAR-133') }, hint:bi('Тексты ждут правок, GAR-133', 'Copy awaits edits, GAR-133') }),
    FD('d-comp', 'doc', bi('Компоненты · спека', 'Components · spec'), 'valentina', W(-3, 12, 0), 2355, { tags:['design'], link:{ k:'task', id:'t3', l:bi('GAR-131', 'GAR-131') }, hint:bi('Основа для GAR-131', 'Basis for GAR-131') }),
    FD('d-tokens', 'xls', bi('Токены цвета и отступов.xlsx', 'Color & spacing tokens.xlsx'), 'valentina', W(-4, 16, 45), 64, { tags:['design'], hint:bi('Цвета и отступы для всех экранов', 'Colors and spacing for every screen') }),
  ] },
  { id:'f-off', type:'folder', name:bi('Выезд команды', 'Team Offsite'), open:false, children:[
    FD('d-agenda', 'doc', bi('Повестка ноябрьского выезда', 'November offsite agenda'), 'valentina', W(2, 10, 30), 96, { tags:['team'], link:{ k:'task', id:'t8', l:bi('GAR-120', 'GAR-120') }, hint:bi('Связана с GAR-120', 'Linked to GAR-120') }),
    FD('d-offbudget', 'xls', bi('Бюджет выезда.xlsx', 'Offsite budget.xlsx'), 'yulia', W(-1, 14, 10), 72, { tags:['finance', 'team'], hint:bi('Бюджет ждёт утверждения', 'Budget awaits approval') }),
    FD('d-logistics', 'doc', bi('Логистика и трансфер', 'Logistics & transfer'), 'valentina', W(-3, 11, 0), 188, { tags:['team'], hint:bi('Отель и трансфер подтверждены', 'Hotel and transfer confirmed') }),
  ] },
];

/* Initialise module-owned slots on S (idempotent). Call once after S is created. */
function ensureState(S) {
  _S = S;
  if (S.fileId === undefined) S.fileId = null;
  if (S.folderId === undefined) S.folderId = null;
  /* Files root has three tabs (files · folders · favorites); search, filter, sort and view live per tab. «folder» is the state of an open folder. */
  if (!S.ftab) S.ftab = 'files';
  if (!S.fz) S.fz = {};
  [['files', 'upd'], ['folders', 'upd'], ['favs', 'added'], ['folder', 'upd']].forEach(([k, s]) => { if (!S.fz[k]) S.fz[k] = { q:'', f:'all', view:'list', sort:{ k:s, dir:-1 } }; });
  if (!S.fstar) S.fstar = { 'd-plan':true, 'd-budget':true, 'd-onb':true };
  if (!S.fstarAt) { S.fstarAt = { 'd-plan':1, 'd-budget':2, 'd-onb':3 }; S.fstarSeq = 3; }
  if (S.fmenu === undefined) S.fmenu = null;
  FSTATE = S;
  if (!S.openFolders) { S.openFolders = {}; walk(FILES_TREE, n => { if (n.type === 'folder') S.openFolders[n.id] = !!n.open; }); }
  if (!S.userDocs) S.userDocs = [];
  if (!S.userFolders) S.userFolders = [];
  if (window.GARRY_ED) window.GARRY_ED.init(S);   /* editor.js: fdel · fren · fmv · fov · fbody ... */
  if (S.frename === undefined) S.frename = null;
  if (!S.docNotes) S.docNotes = {};
  if (!S.docChecks) S.docChecks = { 'd-plan:0':true, 'd-plan:1':true };
  if (!S.calDate) { const q = new URLSearchParams(location.search); S.calDate = dParse(q.get('date')) !== null ? q.get('date') : dFromNum(NOW.d); if (/^(day|week|month)$/.test(q.get('calview') || '')) S.calView = q.get('calview'); }
  if (!S.calView) S.calView = 'week';
  if (!S.calMonth) S.calMonth = dMonthStart(S.calDate);
  if (!S.calFocus) S.calFocus = S.calDate;
  if (!S.calLayers) S.calLayers = { work:true, q4:true, np:true, team:true, me:true };
  if (S.calEvent === undefined) S.calEvent = null;
  if (!S.rsvp) S.rsvp = {};
  if (!S.userEvents) S.userEvents = [];
  if (S.callId === undefined) S.callId = 'standup';
  if (!S.settings) S.settings = { density:'normal', auto:true };
  if (!S.compose) S.compose = { to:'', subj:'', body:'', files:[] };
  if (!S.compose.files) S.compose.files = [];
  if (S.overlay === undefined) S.overlay = null;   // null | 'quick' | 'settings' | 'compose' | 'downloads'
  return S;
}
let FSTATE = null;   /* last S seen by the files module (for global key / click handlers) */
let FC_ANCHOR = null, FRENDER = null;   /* «Создать» button that opened the menu · full re-render callback for folder rename */
function walk(list, fn, parent) { list.forEach(n => { fn(n, parent); if (n.children) walk(n.children, fn, n); }); }
/* Tree including user-created docs (appended into their folder). */
/* Live tree: seeds + user nodes, with the per-session overrides of the «⋯» menu and the editor applied
   (S.fdel deleted ids · S.fren renamed seeds · S.fmv moved seeds · S.fov per-doc ts/upd/size). */
function fullTree(S) {
  const del = S.fdel || {}, fren = S.fren || {}, fmv = S.fmv || {}, fov = S.fov || {}, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const kids = {};
  const put = (n, p0) => { if (del[n.id]) return; const p = has(fmv, n.id) ? fmv[n.id] : p0; (kids[p || ''] = kids[p || ''] || []).push(n); };
  walk(FILES_TREE, (n, p) => put(n, p ? p.id : null));
  (S.userFolders || []).forEach(f => put(f, f.folder || null));
  (S.userDocs || []).forEach(d => put(d, d.folder || null));
  const mkn = n => {
    const o = Object.assign({}, n);
    if (has(fren, n.id)) o.name = fren[n.id];
    if (n.type === 'folder') o.children = (kids[n.id] || []).map(mkn);
    else if (has(fov, n.id)) Object.assign(o, fov[n.id]);
    return o;
  };
  return (kids[''] || []).map(mkn);
}
function findNode(S, id) { let r = null; walk(fullTree(S), (n, p) => { if (n.id === id) r = { node:n, parent:p || null }; }); return r; }
function pathTo(S, id) {
  const out = []; let cur = findNode(S, id);
  while (cur) { out.unshift(cur.node); cur = cur.parent ? findNode(S, cur.parent.id) : null; }
  return out;
}
function createDoc(S, folderId, title) {
  ensureState(S);
  const target = arguments.length > 1 ? folderId : S.folderId;
  const f = target ? findNode(S, target) : null;
  const fid = f && f.node.type === 'folder' ? f.node.id : null;
  const n = S.userDocs.length + 1;
  const doc = { id:'d-new' + n, type:'doc', kind:'doc', user:true, folder:fid, untitled:!title,
    name: title ? bi(title, title) : bi('Без названия', 'Untitled'), owner:'yakov', upd:bi('Только что', 'Just now'), ts:FNOW + 60000 * n, size:bi('0 КБ', '0 KB'), kb:0, tags:[], hint:bi('Agent свяжет файл с задачами и письмами', 'Agent will link this file to tasks and mail') };
  S.userDocs.push(doc);
  if (fid) S.openFolders[fid] = true;
  S.folderId = fid; S.fileId = doc.id; S.edFocus = doc.id;   /* the editor focuses the empty title */
  return doc.id;
}
/* New empty folder inside the current folder (or the root). Expands the parent chain, opens the folder itself. */
function createFolder(S, parentId) {
  ensureState(S);
  const target = arguments.length > 1 ? parentId : S.folderId;
  const f = target ? findNode(S, target) : null;
  const pid = f && f.node.type === 'folder' ? f.node.id : null;
  const n = S.userFolders.length + 1;
  const fol = { id:'f-new' + n, type:'folder', user:true, folder:pid, name:bi('Новая папка ' + n, 'New folder ' + n), children:[] };
  S.userFolders.push(fol);
  if (pid) pathTo(S, pid).forEach(p => { if (p.type === 'folder') S.openFolders[p.id] = true; });
  S.openFolders[fol.id] = false;
  S.folderId = fol.id; S.fileId = null;
  return fol.id;
}
const fIc = n => n.type === 'folder' ? 'folder' : (n.kind === 'xls' ? 'xls' : 'doc');

function renderFilesSb(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const row = (n, depth) => {
    const isF = n.type === 'folder', open = isF && S.openFolders[n.id];
    const on = isF ? (S.fileId === null && S.folderId === n.id) : S.fileId === n.id;
    const kids = isF ? n.children.slice().sort((a, b) => (a.type === 'folder' ? 0 : 1) - (b.type === 'folder' ? 0 : 1)) : [];
    const cnt = isF ? n.children.length : null;
    const renaming = S.frename === n.id && S.sbOpen !== false;
    /* one grid for every row: chevron slot · icon · name · count (rows without children keep an empty chevron slot); «⋯» sits over the count */
    let h = `<div class="gm-node ${on ? 'on' : ''}" data-nid="${n.id}" style="padding-left:${depth * 14}px">` +
      (isF ? `<button class="gm-chev ${open ? 'open' : ''}" data-a="ftoggle" data-d="${n.id}" aria-label="${esc(t('Развернуть или свернуть', 'Expand or collapse'))}" aria-expanded="${open ? 'true' : 'false'}">${ic('chr', 12)}</button>` : `<span class="gm-chev sp"></span>`) +
      (renaming
        ? `<div class="si ren">${ic(fIc(n), 14)}<input id="frn" class="gm-rn" data-d="${n.id}" value="${esc(T(n.name))}" maxlength="80" autocomplete="off" spellcheck="false" aria-label="${esc(isF ? t('Название папки', 'Folder name') : t('Название файла', 'File name'))}">${isF ? `<span class="cnt">${cnt}</span>` : ''}</div>`
        : `<button class="si ${on ? 'on' : ''}" data-a="${isF ? 'fopen' : 'fdoc'}" data-d="${n.id}" title="${esc(T(n.name))}">${ic(fIc(n), 14)}<span>${esc(T(n.name))}</span>${cnt != null ? `<span class="cnt" data-tip="${esc(t('Элементов: ' + cnt, 'Items: ' + cnt))}">${cnt}</span>` : ''}</button>` +
          `<button class="gm-mo" data-a="fnodemenu" data-d="${n.id}" aria-haspopup="menu" title="${esc(t('Действия', 'Actions'))}" aria-label="${esc(t('Действия: ', 'Actions: ') + T(n.name))}">${ic('dots', 14)}</button>`) +
      `</div>`;
    if (isF && open) h += kids.map(c => row(c, depth + 1)).join('');
    return h;
  };
  const recIds = window.GARRY_ED ? window.GARRY_ED.recents(S) : ['d-plan', 'd-budget', 'd-sandbox'];
  const recent = recIds.map(id => { const n = findNode(S, id).node, on = S.fileId === id;
    return `<div class="gm-node ${on ? 'on' : ''}" data-nid="${id}" style="padding-left:0px"><span class="gm-chev sp"></span><button class="si ${on ? 'on' : ''}" data-a="fdoc" data-d="${id}" title="${esc(T(n.name))}">${ic(fIc(n), 14)}<span>${esc(T(n.name))}</span></button><button class="gm-mo" data-a="fnodemenu" data-d="${id}" aria-haspopup="menu" title="${esc(t('Действия', 'Actions'))}" aria-label="${esc(t('Действия: ', 'Actions: ') + T(n.name))}">${ic('dots', 14)}</button></div>`; }).join('');
  const sbh = ctx.sbHead ? ctx.sbHead(t('Файлы', 'Files')) : `<div class="sb-h"><b>${t('Файлы', 'Files')}</b></div>`;
  return sbh +
    `<div class="sl">${t('Рабочее пространство', 'Workspace')}</div>` +
    `<div class="gm-tree">${fullTree(S).slice().sort((a, b) => (a.type === 'folder' ? 0 : 1) - (b.type === 'folder' ? 0 : 1)).map(n => row(n, 0)).join('')}</div>` +
    `<div class="sl">${t('Недавние', 'Recent')}</div>` +
    `<div class="gm-tree">${recent}</div>`;
}

/* ---- document bodies ---- */
const obj = (ic, a, d, label) => `<button class="btn" data-a="${a}" data-d="${d}">${ic}${label}</button>`;
function docBody(id, h, ctx) {
  const { S, t, T, esc, ic, av, pn } = h;
  const check = (doc, i, ru, en, dt) => { const on = !!S.docChecks[doc + ':' + i];
    return `<button class="gm-check ${on ? 'done' : ''}" data-a="fcheck" data-d="${doc}:${i}"><span class="cb">${ic('check', 11, 'stroke-width="2.6"')}</span><span class="tx">${t(ru, en)}</span><span class="dt">${t(...dt)}</span></button>`; };
  const q = (ru, en, who) => `<div class="gm-q">${t(ru, en)}<small>${pn(who)}</small></div>`;
  const sec = (a, b) => `<div class="gm-sec">${t(a, b)}</div>`;
  switch (id) {
    case 'd-plan': return `
      ${sec('Заметки', 'Notes')}
      <p class="gm-p">${t('Публичный анонс — 18 ноября, видеозаставка v2 уже собрана, презентацию партнёрам ведёт Валентина. Нужно подтвердить состав выступающих и отправить план Дане до пятницы.', 'Public announcement is November 18, video intro v2 is built, Valentina leads the partner presentation. We still need to confirm the presenters and send the plan to Dana by Friday.')}</p>
      ${sec('Этапы', 'Milestones')}
      ${check('d-plan', 0, 'Свести бюджет на видеозаставку', 'Reconcile the video intro budget', ['3 нояб.', 'Nov 3'])}
      ${check('d-plan', 1, 'Перенести анонс на 18 ноября', 'Move the announcement to November 18', ['3 нояб.', 'Nov 3'])}
      ${check('d-plan', 2, 'Утвердить выступающих и отправить Дане', 'Confirm presenters and send to Dana', ['4 нояб.', 'Nov 4'])}
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('tasks', 13), 'opentask', 't1', 'GAR-142')}${obj(ic('mail', 13), 'mopen', 'dana', t('Письмо Даны', 'Dana\'s email'))}</div>`;
    case 'd-budget': return `
      ${sec('Бюджет', 'Budget')}
      <table class="gm-table"><thead><tr><th>${t('Статья', 'Item')}</th><th>${t('Ответственный', 'Owner')}</th><th class="r">${t('Сумма', 'Amount')}</th></tr></thead><tbody>
        <tr><td>${t('Видеозаставка', 'Video intro')}</td><td><span class="who">${av('yulia', 20)}${pn('yulia')}</span></td><td class="r">280 000 ₽</td></tr>
        <tr><td>${t('Пресс-кит и PR', 'Press kit & PR')}</td><td><span class="who">${av('yulia', 20)}${pn('yulia')}</span></td><td class="r">90 000 ₽</td></tr>
        <tr><td>${t('Лендинг и стейджинг', 'Landing & staging')}</td><td><span class="who">${av('valentina', 20)}${pn('valentina')}</span></td><td class="r">140 000 ₽</td></tr>
        <tr class="tot"><td>${t('Итого', 'Total')}</td><td></td><td class="r">510 000 ₽</td></tr></tbody></table>
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('doc', 13), 'fdoc', 'd-plan', t('План запуска Q4', 'Q4 Launch Plan'))}${obj(ic('tasks', 13), 'opentask', 't1', 'GAR-142')}</div>`;
    case 'd-press': return `
      ${sec('Дата анонса', 'Announcement')}
      <p class="gm-p">${t('Анонс перенесён на 18 ноября — пресс-релиз и рассылка уходят в этот день в 10:00.', 'Announcement moved to November 18 — press release and newsletter go out that day at 10:00.')}</p>
      ${sec('Ключевые цитаты', 'Key quotes')}
      ${q('«Northpeak получает единое рабочее пространство, где почта, звонки и задачи живут рядом».', '"Northpeak gets one workspace where mail, calls and tasks live side by side."', 'dana')}
      ${q('«Garry собирает итоги звонков в задачи за секунды».', '"Garry turns call recaps into tasks in seconds."', 'yakov')}
      ${sec('Материалы', 'Assets')}
      ${check('d-press', 0, 'Логотипы и скриншоты', 'Logos and screenshots', ['готово', 'done'])}
      ${check('d-press', 1, 'Видеозаставка v2', 'Video intro v2', ['готово', 'done'])}
      ${check('d-press', 2, 'Финальная вычитка', 'Final proofread', ['чт 17:00', 'Thu 17:00'])}
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('tasks', 13), 'opentask', 't5', 'GAR-136')}${obj(ic('cal', 13), 'calev', 'ev-press', t('Вычитка пресс-кита', 'Press kit proofread'))}</div>`;
    case 'd-sandbox': return `
      ${sec('Требования', 'Requirements')}
      ${check('d-sandbox', 0, 'SSO для сотрудников Northpeak', 'SSO for Northpeak staff', ['обязательно', 'required'])}
      ${check('d-sandbox', 1, 'Изолированный тенант с тестовыми данными', 'Isolated tenant with test data', ['обязательно', 'required'])}
      ${check('d-sandbox', 2, 'Готовность к четвергу', 'Ready by Thursday', ['чт', 'Thu'])}
      <div class="gm-meta" style="margin-top:12px"><span>${av('timofey', 20)}${t('Ответственный: ', 'Owner: ')}${pn('timofey')}</span></div>
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('phone', 13), 'srccall', '21', t('Утренний стендап · 0:21', 'Morning standup · 0:21'))}${obj(ic('cal', 13), 'calev', 'ev-sandbox', t('Сдача песочницы', 'Sandbox handoff'))}</div>`;
    case 'd-nda': return `
      ${sec('Статус согласования', 'Sign-off status')}
      <p class="gm-p">${t('Осталось 2 открытых пункта: срок хранения данных (п. 7.2) и ответственность сторон (п. 9.1). Без их закрытия доступы к песочнице не выдаём.', '2 clauses remain open: data retention (7.2) and liability (9.1). We hold sandbox access until they are closed.')}</p>
      ${check('d-nda', 0, 'Срок хранения данных · п. 7.2', 'Data retention · clause 7.2', ['открыт', 'open'])}
      ${check('d-nda', 1, 'Ответственность сторон · п. 9.1', 'Liability · clause 9.1', ['открыт', 'open'])}
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('mail', 13), 'mopen', 'sam', t('Письмо Сэма Окафора', 'Sam Okafor\'s email'))}${obj(ic('cal', 13), 'calev', 'ev-legal', t('Юристы: NDA', 'Legal: NDA'))}</div>`;
    case 'd-onb': return `
      ${sec('Обзор', 'Overview')}
      <p class="gm-p">${t('Четыре экрана онбординга: приветствие, подключение почты, календарь и приглашение команды. Обновлены отступы и состояния кнопок.', 'Four onboarding screens: welcome, connect mail, calendar and invite team. Spacing and button states updated.')}</p>
      <div class="gm-links">${obj(ic('cal', 13), 'calev', 'ev-design', t('Дизайн-ревью', 'Design review'))}</div>`;
    case 'd-price': return `
      ${sec('Спецификация', 'Spec')}
      <p class="gm-p">${t('Три тарифа, переключатель месяц/год, карточка добавления мест. Тексты ждут финальной правки (GAR-133).', 'Three plans, monthly/yearly toggle and an add-seats card. Copy awaits final edits (GAR-133).')}</p>
      <div class="gm-links">${obj(ic('tasks', 13), 'opentask', 't4', 'GAR-133')}${obj(ic('tasks', 13), 'opentask', 't3', 'GAR-131')}</div>`;
    case 'd-agenda': return `
      ${sec('Повестка', 'Agenda')}
      ${check('d-agenda', 0, 'Итоги Q3 и цели Q4', 'Q3 recap and Q4 goals', ['10:00', '10:00'])}
      ${check('d-agenda', 1, 'Воркшоп по пилоту Northpeak', 'Northpeak pilot workshop', ['12:00', '12:00'])}
      ${check('d-agenda', 2, 'Ужин с клиентами', 'Dinner with clients', ['19:00', '19:00'])}
      <div class="gm-links" style="margin-top:12px">${obj(ic('tasks', 13), 'opentask', 't8', 'GAR-120')}</div>`;
    case 'd-deck': return `
      ${sec('Обзор', 'Overview')}
      <p class="gm-p">${t('Двенадцать слайдов для партнёров: что нового в Q4, пилот Northpeak и дорожная карта. Дизайн утверждён, остались даты анонса.', 'Twelve slides for partners: what is new in Q4, the Northpeak pilot and the roadmap. Design is approved, the announcement dates remain.')}</p>
      ${check('d-deck', 0, 'Добавить даты анонса', 'Add announcement dates', ['чт', 'Thu'])}
      ${check('d-deck', 1, 'Согласовать с Даной на ревью', 'Agree with Dana at the review', ['пт 11:00', 'Fri 11:00'])}
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('cal', 13), 'calev', 'ev-dana', t('Ревью плана запуска Q4', 'Q4 launch plan review'))}${obj(ic('doc', 13), 'fdoc', 'd-plan', t('План запуска Q4', 'Q4 Launch Plan'))}</div>`;
    case 'd-kpi': return `
      ${sec('Метрики недели', 'Weekly metrics')}
      <table class="gm-table"><thead><tr><th>${t('Метрика', 'Metric')}</th><th class="r">${t('Значение', 'Value')}</th></tr></thead><tbody>
        <tr><td>${t('Подключённых команд', 'Connected teams')}</td><td class="r">14</td></tr>
        <tr><td>${t('Активных пользователей', 'Active users')}</td><td class="r">128</td></tr>
        <tr><td>${t('Конверсия в пробный период', 'Trial conversion')}</td><td class="r">34%</td></tr></tbody></table>
      ${sec('Связано', 'Linked')}
      <div class="gm-links">${obj(ic('cal', 13), 'calev', 'ev-mon-rev', t('Синк по метрикам Q4', 'Q4 metrics sync'))}</div>`;
    case 'd-testdata': return `
      ${sec('Что внутри', 'What is inside')}
      <p class="gm-p">${t('Тестовые пользователи, проекты и письма для изолированного тенанта Northpeak. Загружаем в песочницу перед сдачей.', 'Test users, projects and emails for the isolated Northpeak tenant. We load them into the sandbox before handoff.')}</p>
      ${check('d-testdata', 0, 'Проверить формат импорта', 'Check the import format', ['ср', 'Wed'])}
      <div class="gm-links" style="margin-top:12px">${obj(ic('doc', 13), 'fdoc', 'd-sandbox', t('Требования к песочнице', 'Sandbox requirements'))}</div>`;
    case 'd-comp': return `
      ${sec('Спецификация', 'Spec')}
      <p class="gm-p">${t('Кнопки, поля, карточки и меню: размеры, состояния и отступы. Основа для исправлений на странице тарифов.', 'Buttons, inputs, cards and menus: sizes, states and spacing. The basis for the pricing page fixes.')}</p>
      <div class="gm-links">${obj(ic('tasks', 13), 'opentask', 't3', 'GAR-131')}${obj(ic('doc', 13), 'fdoc', 'd-tokens', t('Токены цвета и отступов', 'Color & spacing tokens'))}</div>`;
    case 'd-tokens': return `
      ${sec('Основные токены', 'Core tokens')}
      <table class="gm-table"><thead><tr><th>${t('Токен', 'Token')}</th><th class="r">${t('Значение', 'Value')}</th></tr></thead><tbody>
        <tr><td>${t('Фон интерфейса', 'Surface')}</td><td class="r">#171717</td></tr>
        <tr><td>${t('Акцент', 'Accent')}</td><td class="r">#4C8DF6</td></tr>
        <tr><td>${t('Успех', 'Success')}</td><td class="r">#22C55E</td></tr>
        <tr><td>${t('Базовый отступ', 'Base spacing')}</td><td class="r">8 px</td></tr></tbody></table>`;
    case 'd-offbudget': return `
      ${sec('Бюджет', 'Budget')}
      <table class="gm-table"><thead><tr><th>${t('Статья', 'Item')}</th><th class="r">${t('Сумма', 'Amount')}</th></tr></thead><tbody>
        <tr><td>${t('Отель', 'Hotel')}</td><td class="r">180 000 ₽</td></tr>
        <tr><td>${t('Трансфер', 'Transfer')}</td><td class="r">45 000 ₽</td></tr>
        <tr><td>${t('Ужин с клиентами', 'Client dinner')}</td><td class="r">70 000 ₽</td></tr>
        <tr class="tot"><td>${t('Итого', 'Total')}</td><td class="r">295 000 ₽</td></tr></tbody></table>
      <div class="gm-links" style="margin-top:12px">${obj(ic('doc', 13), 'fdoc', 'd-agenda', t('Повестка выезда', 'Offsite agenda'))}</div>`;
    case 'd-logistics': return `
      ${sec('Статус', 'Status')}
      ${check('d-logistics', 0, 'Отель подтверждён', 'Hotel confirmed', ['готово', 'done'])}
      ${check('d-logistics', 1, 'Трансфер из аэропорта', 'Airport transfer', ['готово', 'done'])}
      ${check('d-logistics', 2, 'Список гостей от клиентов', 'Guest list from clients', ['пт', 'Fri'])}
      <div class="gm-links" style="margin-top:12px">${obj(ic('tasks', 13), 'opentask', 't9', 'GAR-121')}</div>`;
    default: return `<p class="gm-p" style="color:var(--t3)">${t('Пустая страница.', 'Empty page.')}</p>`;
  }
}
const DOC_RECAP = {
  'd-plan': bi('План почти готов: осталось подтвердить выступающих и отправить его Дане до пятницы (GAR-142).', 'The plan is almost ready: confirm the presenters and send it to Dana by Friday (GAR-142).'),
  'd-budget': bi('Итого 510 000 ₽. Самая крупная статья — видеозаставка, 280 тыс. ₽, как и оценивала Юлия.', 'Total ₽510,000. The largest line is the video intro at ₽280k, as Yulia estimated.'),
  'd-press': bi('Анонс сдвинут на 18 ноября. Остаётся финальная вычитка в четверг в 17:00.', 'Announcement moved to November 18. Final proofread is Thursday at 17:00.'),
  'd-sandbox': bi('Песочница нужна к четвергу; доступы выдаём после согласования NDA.', 'Sandbox is due Thursday; access is sent once the NDA is signed off.'),
  'd-nda': bi('Два пункта договора ещё открыты — Сэм ждёт ответ юристов.', 'Two clauses are still open — Sam is waiting on legal.'),
  'd-onb': bi('Экраны обновлены, на среду назначено дизайн-ревью.', 'Screens updated, design review is set for Wednesday.'),
  'd-price': bi('Спека готова, тексты и оплата на странице тарифов ещё в работе.', 'Spec is ready; copy and billing on the pricing page are still in progress.'),
  'd-agenda': bi('Черновик повестки выезда: три блока, ужин с клиентами вечером.', 'Draft offsite agenda: three blocks, client dinner in the evening.'),
  'd-deck': bi('Слайды готовы. Осталось добавить даты анонса и показать Дане на ревью в пятницу.', 'Slides are ready. Add the announcement dates and show Dana at Friday\'s review.'),
  'd-kpi': bi('Конверсия в пробный период — 34%. Цифры пригодятся на синке по метрикам Q4.', 'Trial conversion is 34%. The numbers are handy for the Q4 metrics sync.'),
  'd-testdata': bi('Данные нужны для песочницы Northpeak. Импорт проверяем до среды.', 'The data is for the Northpeak sandbox. We check the import by Wednesday.'),
  'd-comp': bi('Спека компонентов — основа для исправлений в GAR-131.', 'The component spec is the basis for the fixes in GAR-131.'),
  'd-tokens': bi('Токены цвета и отступов для всех экранов дизайн-системы.', 'Color and spacing tokens for every design system screen.'),
  'd-offbudget': bi('Итого 295 000 ₽. Бюджет ждёт вашего утверждения.', 'Total ₽295,000. The budget awaits your approval.'),
  'd-logistics': bi('Отель и трансфер подтверждены. Ждём список гостей от клиентов.', 'Hotel and transfer are confirmed. We are waiting for the clients\' guest list.'),
};
/* recap of the open file, shown in the Agent panel (bilingual pair) */
const docRecap = id => (window.GARRY_ED && FSTATE && window.GARRY_ED.recap(FSTATE, id, DOC_RECAP[id])) || DOC_RECAP[id] || bi('Новая страница. Agent свяжет её с задачами и письмами, когда появится текст.', 'New page. Agent will link it to tasks and mail once there is text.');
/* seed body of a file as HTML in a fixed language (the editor turns it into blocks) */
function docHtml(ctx, id, L) {
  const h = H(ctx), hh = Object.assign({}, h, { lang:L, t:(ru, en) => (L === 'en' ? en : ru), T:x => (Array.isArray(x) ? x[L === 'en' ? 1 : 0] : x) });
  return docBody(id, hh, ctx);
}

const ruCount = (n, one, few, many) => {
  const a = n % 10, b = n % 100;
  const w = a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  return n + ' ' + w;
};
const bagLabel = (children, t) => {
  const nf = children.filter(c => c.type === 'folder').length;
  const nd = children.length - nf;
  const bits = [];
  if (nf) bits.push(t(ruCount(nf, 'папка', 'папки', 'папок'), nf === 1 ? '1 folder' : nf + ' folders'));
  if (nd) bits.push(t(ruCount(nd, 'файл', 'файла', 'файлов'), nd === 1 ? '1 file' : nd + ' files'));
  return bits.join(' · ') || t('пусто', 'empty');
};
function crumbs(S, h) {
  const { t, T, esc } = h;
  const parts = S.fileId ? pathTo(S, S.fileId) : (S.folderId ? pathTo(S, S.folderId) : []);
  if (!parts.length) return `<b>${t('Файлы', 'Files')}</b>`;
  const items = [`<button data-a="fhome">${t('Файлы', 'Files')}</button>`];
  parts.forEach((n, i) => {
    const last = i === parts.length - 1;
    items.push(last ? `<b>${esc(T(n.name))}</b>` : `<button data-a="fopen" data-d="${n.id}">${esc(T(n.name))}</button>`);
  });
  return items.join(h.ic('chr', 12));
}

/* =====================================================================
   1b. FILES BROWSER (root + folders): search, sort, view toggle, filters
   ===================================================================== */
const FX_SORT = { name:bi('По названию', 'By name'), upd:bi('По дате изменения', 'By date modified'), owner:bi('По владельцу', 'By owner'), type:bi('По типу', 'By type'), size:bi('По размеру', 'By size'), folder:bi('По папке', 'By folder'), count:bi('По числу файлов', 'By file count'), added:bi('По дате добавления', 'By date added') };
const FX_TABS = ['files', 'folders', 'favs'];
const FX_SORTS = { files:['name', 'upd', 'owner', 'type', 'size'], folder:['name', 'upd', 'owner', 'type', 'size'], folders:['name', 'upd', 'count'], favs:['name', 'upd', 'added'] };
const fxTab = S => FX_TABS.includes(S.ftab) ? S.ftab : 'files';
/* state of the page being shown: an open folder, or the active root tab */
const fzOf = S => S.fz[S.folderId ? 'folder' : fxTab(S)];
const FX_KIND = { doc:bi('Документ', 'Document'), xls:bi('Таблица', 'Spreadsheet') };
const FX_LINK = { task:['tasks', 'opentask', 'задача task'], mail:['mail', 'mopen', 'письмо email mail'], call:['phone', 'srccall', 'звонок call'], event:['cal', 'calev', 'встреча event'] };
const FX_ME = 'yakov', FX_RECENT_MS = 48 * 3600 * 1000;
const lcf = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fxTokens = q => (q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
const fxHl = (s, toks, esc) => {
  s = String(s);
  if (!toks.length) return esc(s);
  return s.split(new RegExp('(' + toks.map(reEsc).join('|') + ')', 'ig')).map((p, i) => i % 2 ? `<mark class="fx-hl">${esc(p)}</mark>` : esc(p)).join('');
};
function fxCollect(list, parent, docs, folders) {
  list.forEach(n => {
    if (n.type === 'folder') { folders.push({ n, p:parent }); fxCollect(n.children, n, docs, folders); }
    else docs.push({ n, p:parent, ts:n.ts || 0, kb:n.kb || 0 });
  });
}
function fxModel(h) {
  const { S } = h;
  const found = S.folderId ? findNode(S, S.folderId) : null;
  const folder = found && found.node.type === 'folder' ? found.node : null;
  const docs = [], folders = [], all = [];
  fxCollect(folder ? folder.children : fullTree(S), folder, docs, folders);
  fxCollect(fullTree(S), null, all, []);
  const direct = (folder ? folder.children : fullTree(S)).filter(n => n.type === 'folder');
  folders.forEach(r => { r.st = fstat(r.n); r.ts = r.st.ts; r.kb = r.st.kb; });
  return { folder, docs, folders, all, direct };
}
/* Bookmarked files, same predicate as the Favorites tab; Home «Избранное» (badge and page) reads it. */
function favDocs(S) {
  ensureState(S);
  const all = []; fxCollect(fullTree(S), null, all, []);
  return all.filter(r => S.fstar[r.n.id]);
}
/* Folder summary: recursive file count, last update, size and members (by file count). */
function fstat(f) {
  const docs = []; fxCollect(f.children || [], f, docs, []);
  const cnt = {}; docs.forEach(r => { cnt[r.n.owner] = (cnt[r.n.owner] || 0) + 1; });
  const last = docs.reduce((m, r) => (!m || r.ts > m.ts ? r : m), null);
  return { count:docs.length, ts:last ? last.ts : 0, upd:last ? last.n.upd : bi('—', '—'), kb:docs.reduce((s, r) => s + r.kb, 0), owners:Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]) };
}
function fxDocHay(r, h) {
  const n = r.n, { T, pn } = h;
  return [T(n.name), pn(n.owner), T(FX_KIND[n.kind] || ''), (n.tags || []).map(k => T(FTAGS[k] || k)).join(' '), r.p ? T(r.p.name) : '', n.link ? T(n.link.l) + ' ' + FX_LINK[n.link.k][2] : ''].join(' ').toLowerCase();
}
function fxFolderHay(r, h) { return [h.T(r.n.name), r.st.owners.map(o => h.pn(o)).join(' ')].join(' ').toLowerCase(); }
function fxCmp(h, Z) {
  const { S, T, pn, lang } = h, { k, dir } = Z.sort, loc = lang === 'en' ? 'en' : 'ru';
  const key = r => {
    const isF = r.n.type === 'folder';
    switch (k) {
      case 'count': return isF ? r.st.count : 0;
      case 'added': return S.fstarAt[r.n.id] || 0;
      case 'upd': return r.ts;
      case 'size': return r.kb;
      case 'owner': return isF ? (r.st.owners[0] ? pn(r.st.owners[0]) : '') : pn(r.n.owner);
      case 'type': return isF ? '' : T(FX_KIND[r.n.kind] || '');
      case 'folder': return r.p ? T(r.p.name) : '';
      default: return T(r.n.name);
    }
  };
  return (a, b) => {
    const x = key(a), y = key(b);
    const c = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), loc);
    return c ? c * dir : T(a.n.name).localeCompare(T(b.n.name), loc);
  };
}
const FX_PRED = {
  all:() => true, doc:r => r.n.kind !== 'xls', xls:r => r.n.kind === 'xls',
  mine:r => r.n.owner === FX_ME, recent:r => FNOW - r.ts <= FX_RECENT_MS,
};
const fxStack = (owners, h, max) => {
  const m = max || 3, extra = owners.length - m;
  return `<span class="fx-stack">${owners.slice(0, m).map(o => h.av(o, 20)).join('')}${extra > 0 ? `<em data-tip="${h.esc(owners.slice(m).map(o => h.pn(o)).join(', '))}">+${extra}</em>` : ''}</span>`;
};
const fxCount = (n, h) => h.t(ruCount(n, 'файл', 'файла', 'файлов'), n === 1 ? '1 file' : n + ' files');
const fxLink = (n, h) => {
  if (!n.link) return '';
  const m = FX_LINK[n.link.k];
  return `<button class="fx-link" data-a="${m[1]}" data-d="${n.link.id}" title="${h.esc(h.t('Связанный объект', 'Linked item') + ': ' + h.T(n.link.l))}">${h.ic(m[0], 11)}<span>${h.esc(h.T(n.link.l))}</span></button>`;
};
const fxTags = (n, X, max) => (n.tags || []).slice(0, max).map(k => `<span class="fx-tag">${fxHl(X.h.T(FTAGS[k] || k), X.toks, X.h.esc)}</span>`).join('');
function fxMenu(n, X) {
  const { h, S } = X, { t, ic } = h, on = !!S.fstar[n.id];
  return `<div class="fx-menu" data-menu="${n.id}">
    <button class="fx-mi" data-a="fdoc" data-d="${n.id}">${ic('arrow', 14)}<span>${t('Открыть', 'Open')}</span></button>
    <button class="fx-mi" data-a="fask" data-d="${n.id}">${ic('spark', 14)}<span>${t('Спросить Agent', 'Ask Agent')}</span></button>
    <button class="fx-mi" data-a="fcopy" data-d="${n.id}">${ic('link', 14)}<span>${t('Скопировать ссылку', 'Copy link')}</span></button>
    <button class="fx-mi" data-a="fstar" data-d="${n.id}">${ic('star', 14)}<span>${on ? t('Убрать из избранного', 'Remove from favorites') : t('В избранное', 'Add to favorites')}</span></button>
    ${n.user ? `<div class="fx-sep"></div><button class="fx-mi danger" data-a="fdel" data-d="${n.id}">${ic('trash', 14)}<span>${t('Удалить', 'Delete')}</span></button>` : ''}
  </div>`;
}
function fxActs(n, X, full) {
  const { h, S } = X, { t, ic, esc } = h, on = !!S.fstar[n.id];
  return `${full ? `<button class="fx-ab fx-open" data-a="fdoc" data-d="${n.id}" title="${esc(t('Открыть', 'Open'))}" aria-label="${esc(t('Открыть', 'Open'))}">${ic('arrow', 14)}</button>` : ''}
    ${X.favs ? '' : `<button class="fx-ab fx-st ${on ? 'on' : ''}" data-a="fstar" data-d="${n.id}" title="${esc(on ? t('Убрать из избранного', 'Remove from favorites') : t('В избранное', 'Add to favorites'))}" aria-label="${esc(on ? t('Убрать из избранного', 'Remove from favorites') : t('В избранное', 'Add to favorites'))}" aria-pressed="${on}">${ic('star', 14)}</button>`}
    ${full ? `<button class="fx-ab fx-cp" data-a="fcopy" data-d="${n.id}" title="${esc(t('Скопировать ссылку', 'Copy link'))}" aria-label="${esc(t('Скопировать ссылку', 'Copy link'))}">${ic('link', 14)}</button>` : ''}
    <span class="fx-mw"><button class="fx-ab" data-a="fnodemenu" data-d="${n.id}" aria-haspopup="menu" title="${esc(t('Ещё', 'More'))}" aria-label="${esc(t('Ещё', 'More'))}">${ic('dots', 14)}</button></span>`;
}
const fxPin = (n, X) => !X.S.fstar[n.id] ? '' : X.favs
  /* in the favorites tab the pin is the star toggle itself */
  ? `<button class="fx-ab fx-st on fx-pin" data-a="fstar" data-d="${n.id}" title="${X.h.esc(X.h.t('Убрать из избранного', 'Remove from favorites'))}" aria-label="${X.h.esc(X.h.t('Убрать из избранного', 'Remove from favorites'))}">${X.h.ic('star', 14)}</button>`
  : `<span class="fx-pin" title="${X.h.esc(X.h.t('В избранном', 'Favorite'))}">${X.h.ic('star', 11)}</span>`;
function fxDocRow(r, X) {
  const { h, S, toks } = X, { T, ic, av, pn, esc } = h, n = r.n, hl = s => fxHl(s, toks, esc);
  return `<div class="fx-row ${S.fmenu === 'm:' + n.id ? 'mo' : ''}" data-a="fdoc" data-d="${n.id}" tabindex="0">
    <div class="c-n"><span class="fx-ic k-${n.kind}">${ic(fIc(n), 16)}</span><span class="nm"><span class="l1"><b>${hl(T(n.name))}</b>${fxPin(n, X)}</span><span class="fx-sub">${r.p ? `<span class="fx-fsub">${hl(T(r.p.name))}</span>` : ''}${fxLink(n, h)}${fxTags(n, X, 2)}</span></span></div>
    <div class="c-o">${av(n.owner, 20)}<span>${hl(pn(n.owner))}</span></div>
    <div class="c-f">${r.p ? hl(T(r.p.name)) : '—'}</div>
    <div class="c-u">${esc(T(n.upd))}</div>
    <div class="c-s">${esc(T(n.size))}</div>
    <div class="c-a fx-acts">${fxActs(n, X, true)}</div>
  </div>`;
}
function fxFolderRow(r, X) {
  const { h, toks } = X, { T, ic, esc } = h, st = r.st, hl = s => fxHl(s, toks, esc);
  return `<div class="fx-row" data-a="fopen" data-d="${r.n.id}" tabindex="0">
    <div class="c-n"><span class="fx-ic k-folder">${ic('folder', 16)}</span><span class="nm"><span class="l1"><b>${hl(T(r.n.name))}</b></span><span class="fx-sub">${r.p && X.M.folder !== r.p ? `<span class="fx-fsub">${hl(T(r.p.name))}</span>` : ''}${fxCount(st.count, h)}</span></span></div>
    <div class="c-o">${fxStack(st.owners, h)}</div>
    <div class="c-f">${fxCount(st.count, h)}</div>
    <div class="c-u">${esc(T(st.upd))}</div>
    <div class="c-s">${esc(T(sz(st.kb)))}</div>
    <div class="c-a fx-acts"><button class="fx-ab fx-open" data-a="fopen" data-d="${r.n.id}" title="${esc(h.t('Открыть', 'Open'))}" aria-label="${esc(h.t('Открыть', 'Open'))}">${ic('arrow', 14)}</button><button class="fx-ab" data-a="fnodemenu" data-d="${r.n.id}" aria-haspopup="menu" title="${esc(h.t('Ещё', 'More'))}" aria-label="${esc(h.t('Ещё', 'More'))}">${ic('dots', 14)}</button></div>
  </div>`;
}
function fxFolderCard(r, X) {
  const { h, toks } = X, { T, ic, esc, t } = h, st = r.st, hl = s => fxHl(s, toks, esc);
  return `<div class="fx-fcard" data-a="fopen" data-d="${r.n.id}" tabindex="0">
    <span class="fx-ic big k-folder">${ic('folder', 20)}</span>
    <div class="in"><b>${hl(T(r.n.name))}</b><span class="m">${fxCount(st.count, h)} · ${esc(lcf(T(st.upd)))}</span></div>
    ${fxStack(st.owners, h)}
  </div>`;
}
function fxDocCard(r, X) {
  const { h, S, toks } = X, { T, ic, av, pn, esc } = h, n = r.n, hl = s => fxHl(s, toks, esc);
  return `<div class="fx-gcard ${S.fmenu === 'm:' + n.id ? 'mo' : ''}" data-a="fdoc" data-d="${n.id}" tabindex="0">
    <div class="pv k-${n.kind}">${ic(fIc(n), 30)}${fxPin(n, X)}<span class="tl">${fxActs(n, X, false)}</span></div>
    <div class="in"><b>${hl(T(n.name))}</b>
      <span class="m">${av(n.owner, 16)}<span>${hl(pn(n.owner))}</span></span>
      <span class="m"><span>${esc(T(n.upd))}</span><span>·</span><span>${esc(T(n.size))}</span></span>
      <span class="fx-sub">${r.p ? `<span class="fx-fsub on">${hl(T(r.p.name))}</span>` : ''}${fxLink(n, h)}</span></div>
  </div>`;
}
function fxRecentCard(r, X) {
  const { h } = X, { T, ic, av, pn, esc } = h, n = r.n;
  return `<div class="fx-rcard" data-a="fdoc" data-d="${n.id}" tabindex="0">
    <div class="top"><span class="fx-ic k-${n.kind}">${ic(fIc(n), 16)}</span><button class="fx-ab fx-st ${X.S.fstar[n.id] ? 'on' : ''}" data-a="fstar" data-d="${n.id}" aria-label="${esc(h.t('Избранное', 'Favorite'))}">${ic('star', 14)}</button></div>
    <div><b>${esc(T(n.name))}</b><span class="m">${av(n.owner, 16)}<span>${esc(pn(n.owner))} · ${esc(lcf(T(n.upd)))}</span></span></div>
    <div class="ag">${ic('spark', 12)}<span>${esc(T(n.hint || ''))}</span></div>
  </div>`;
}
function fxFavCard(r, X) {
  const { h } = X, { T, ic, esc } = h, n = r.n;
  return `<div class="fx-fav" data-a="fdoc" data-d="${n.id}" tabindex="0"><span class="fx-ic k-${n.kind}">${ic(fIc(n), 16)}</span><span class="nm"><b>${esc(T(n.name))}</b><span>${esc(r.p ? T(r.p.name) : h.t('Файлы', 'Files'))} · ${esc(lcf(T(n.upd)))}</span></span><button class="fx-ab fx-st on" data-a="fstar" data-d="${n.id}" aria-label="${esc(h.t('Убрать из избранного', 'Remove from favorites'))}">${ic('star', 14)}</button></div>`;
}
function fxEmpty(icn, title, text, btns, h) {
  return `<div class="fx-empty"><span class="ico">${h.ic(icn, 20)}</span><b>${title}</b>${text ? `<span>${text}</span>` : ''}${btns ? `<div class="bt">${btns}</div>` : ''}</div>`;
}
/* ---- Files root: «Недавние» row, then tabs Файлы · Папки · Избранное, each with its own toolbar ---- */
const FX_PREDF = { all:() => true, mine:r => r.st.owners.includes(FX_ME), shared:r => r.st.owners.length > 1, recent:r => FNOW - r.ts <= 24 * 3600 * 1000 };
const FX_CHIPS = {
  files:[['all', 'Все', 'All'], ['doc', 'Документы', 'Documents'], ['xls', 'Таблицы', 'Spreadsheets'], ['mine', 'Мои', 'Mine'], ['recent', 'Недавние', 'Recent']],
  folders:[['all', 'Все', 'All'], ['mine', 'Мои', 'Mine'], ['shared', 'Общие', 'Shared'], ['recent', 'Недавно изменены', 'Recently updated']],
  favs:[['all', 'Все', 'All'], ['doc', 'Документы', 'Documents'], ['xls', 'Таблицы', 'Spreadsheets']],
};
const FX_TABDEF = [['files', 'Файлы', 'Files', 'doc'], ['folders', 'Папки', 'Folders', 'folder'], ['favs', 'Избранное', 'Favorites', 'star']];
const fxSec = (title, n, right) => `<div class="fx-sec"><b>${title}</b>${n != null ? `<em>${n}</em>` : ''}<span class="sp"></span>${right || ''}</div>`;
const fxCol = Z => (k, label) => { const on = Z.sort.k === k; return `<button class="fx-col ${on ? 'on' : ''}" data-a="fcol" data-d="${k}">${label}${on ? `<i>${Z.sort.dir > 0 ? '↑' : '↓'}</i>` : ''}</button>`; };
/* items of a tab: all (no search), base (after its own search), preds (filters) */
function fxTabData(h, tab, M) {
  const { S } = h, Z = S.fz[tab], toks = fxTokens(Z.q), ok = hay => toks.every(tk => hay.includes(tk));
  let all, base, preds = FX_PRED;
  if (tab === 'folders') {
    preds = FX_PREDF;
    all = M.direct.map(n => M.folders.find(r => r.n.id === n.id)).filter(Boolean);
    base = toks.length ? M.folders.filter(r => ok(fxFolderHay(r, h))) : all;
  } else {
    all = tab === 'favs' ? M.docs.filter(r => S.fstar[r.n.id]) : M.docs;
    base = toks.length ? all.filter(r => ok(fxDocHay(r, h))) : all;
  }
  return { Z, toks, all, base, preds, chips:FX_CHIPS[tab] };
}
function fxTabsHtml(h) {
  const { S, t, ic } = h, cur = fxTab(S), M = fxModel(h);
  return FX_TABDEF.map(([k, ru, en, icn]) => { const on = k === cur;
    return `<button class="ctab ${on ? 'on' : ''}" role="tab" id="ftab-${k}" aria-selected="${on}" aria-controls="fpanel" tabindex="${on ? 0 : -1}" data-a="ftab" data-d="${k}">${ic(icn, 13)}<span>${t(ru, en)}</span><em>${fxTabData(h, k, M).base.length}</em></button>`;
  }).join('');
}
function fxRecentHtml(h) {
  const { S, t } = h, M = fxModel(h), X = { h, S, M, toks:[] };
  const rec = M.all.slice().sort((a, b) => b.ts - a.ts).slice(0, 4);
  return rec.length ? fxSec(t('Недавние', 'Recent'), null) + `<div class="fx-rec">${rec.map(r => fxRecentCard(r, X)).join('')}</div>` : '';
}
/* Toolbar of the page being shown (root tab or open folder): search · sort · list/grid. */
function fxToolsHtml(h) {
  const { S, t, T, esc, ic } = h, Z = fzOf(S), tab = S.folderId ? 'folder' : fxTab(S), srt = Z.sort, list = Z.view !== 'grid';
  const sortLabel = T(FX_SORT[srt.k] || FX_SORT.name);
  const menu = S.fmenu === 'sort' ? `<div class="fx-menu" role="menu">
      <div class="fx-mh">${t('Сортировка', 'Sort by')}</div>
      ${FX_SORTS[tab].map(k => `<button class="fx-mi ${srt.k === k ? 'on' : ''}" role="menuitemradio" aria-checked="${srt.k === k}" data-a="fsort" data-d="${k}"><span>${T(FX_SORT[k])}</span>${srt.k === k ? `<span class="ck">${ic('check', 13)}</span>` : ''}</button>`).join('')}
      <div class="fx-sep"></div>
      <button class="fx-mi ${srt.dir > 0 ? 'on' : ''}" role="menuitemradio" aria-checked="${srt.dir > 0}" data-a="fsortdir" data-d="1">${ic('chu', 14)}<span>${t('По возрастанию', 'Ascending')}</span>${srt.dir > 0 ? `<span class="ck">${ic('check', 13)}</span>` : ''}</button>
      <button class="fx-mi ${srt.dir < 0 ? 'on' : ''}" role="menuitemradio" aria-checked="${srt.dir < 0}" data-a="fsortdir" data-d="-1">${ic('chd', 14)}<span>${t('По убыванию', 'Descending')}</span>${srt.dir < 0 ? `<span class="ck">${ic('check', 13)}</span>` : ''}</button>
    </div>` : '';
  const found = S.folderId ? findNode(S, S.folderId) : null, fname = found ? T(found.node.name) : '';
  const ph = tab === 'folder' ? t('Поиск в «' + fname + '»', 'Search in “' + fname + '”')
    : tab === 'folders' ? t('Искать папки', 'Search folders') : tab === 'favs' ? t('Искать в избранном', 'Search favorites') : t('Искать файлы', 'Search files');
  return `<div class="fx-tools">
    <label class="fx-search">${ic('search', 14)}<input id="fq" data-in="fq" value="${esc(Z.q)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false" aria-label="${esc(ph)}"><kbd ${Z.q ? 'hidden' : ''}>/</kbd><button class="ib sm fx-x" data-a="fclear" ${Z.q ? '' : 'hidden'} aria-label="${esc(t('Очистить поиск', 'Clear search'))}">${ic('x', 12)}</button></label>
    <span class="sp"></span>
    <span class="fx-mw"><button class="fx-btn ${S.fmenu === 'sort' ? 'on' : ''}" data-a="fsortmenu" aria-haspopup="menu" aria-expanded="${S.fmenu === 'sort'}" title="${esc(t('Сортировка', 'Sort'))}">${ic('sort', 14)}<span class="lb">${esc(sortLabel)}</span><span class="dr">${srt.dir > 0 ? '↑' : '↓'}</span></button>${menu}</span>
    <div class="fx-seg" role="group" aria-label="${esc(t('Вид', 'View'))}"><button class="${list ? 'on' : ''}" aria-pressed="${list}" data-a="fview" data-d="list" title="${esc(t('Список', 'List'))}" aria-label="${esc(t('Список', 'List'))}">${ic('list', 15)}</button><button class="${list ? '' : 'on'}" aria-pressed="${!list}" data-a="fview" data-d="grid" title="${esc(t('Сетка', 'Grid'))}" aria-label="${esc(t('Сетка', 'Grid'))}">${ic('stack', 15)}</button></div>
  </div>`;
}
/* Everything under the active tab's toolbar. */
function fxRootBody(h) {
  const { S, t, esc, ic } = h, tab = fxTab(S), M = fxModel(h), D = fxTabData(h, tab, M), { Z, toks, base, preds } = D;
  const searching = toks.length > 0, flt = preds[Z.f] ? Z.f : 'all', list = Z.view !== 'grid';
  const X = { h, S, M, toks, Z, favs:tab === 'favs' };
  const items = base.filter(preds[flt]).sort(fxCmp(h, Z));
  const cnt = n => tab === 'folders' ? t(ruCount(n, 'папка', 'папки', 'папок'), n === 1 ? '1 folder' : n + ' folders')
    : tab === 'favs' ? t(n + ' в избранном', n === 1 ? '1 favorite' : n + ' favorites') : fxCount(n, h);
  if (!D.all.length) {
    if (tab === 'favs') return fxEmpty('star', t('Пока ничего в избранном', 'Nothing in favorites yet'), t('Нажмите звёздочку у файла в списке или среди недавних, и он появится здесь.', 'Click the star on a file in the list or in recent files and it shows up here.'), `<button class="btn" data-a="ftab" data-d="files">${t('Перейти к файлам', 'Go to files')}</button>`, h);
    const newBtns = `<button class="btn pri" data-a="fcreate" aria-haspopup="menu">${ic('plus', 13)}${t('Создать', 'Create')}</button>`;
    return tab === 'folders'
      ? fxEmpty('folder', t('Папок пока нет', 'No folders yet'), t('Создайте папку, чтобы разложить файлы по темам.', 'Create a folder to group files by topic.'), newBtns, h)
      : fxEmpty('folder', t('Здесь пока пусто', 'Nothing here yet'), t('Создайте файл или загрузите его с компьютера.', 'Create a file or upload one from your computer.'), newBtns, h);
  }
  const counts = {}; Object.keys(preds).forEach(k => { counts[k] = base.filter(preds[k]).length; });
  let out = `<div class="fx-chips"><div class="fx-chipset" role="group" aria-label="${esc(t('Фильтры', 'Filters'))}">${D.chips.map(([k, ru, en]) => `<button class="fx-chip ${flt === k ? 'on' : ''}" aria-pressed="${flt === k}" data-a="ffilter" data-d="${k}">${t(ru, en)}<em>${counts[k]}</em></button>`).join('')}</div><span class="fx-cnt" aria-live="polite">${cnt(items.length)}</span></div>`;
  if (!base.length) {
    const where = tab === 'folders' ? t('среди папок', 'among folders') : tab === 'favs' ? t('в избранном', 'in favorites') : t('среди файлов', 'among files');
    return out + fxEmpty('search', t('Ничего не найдено', 'Nothing found'), t('По запросу «' + esc(Z.q.trim()) + '» ничего нет ' + where + '. Проверьте написание или попробуйте другое слово.', 'Nothing matches “' + esc(Z.q.trim()) + '” ' + where + '. Check the spelling or try another word.'), `<button class="btn" data-a="fclear">${t('Сбросить поиск', 'Clear search')}</button>`, h);
  }
  if (!items.length) return out + fxEmpty('doc', t('В этом фильтре пусто', 'Nothing in this filter'), '', `<button class="btn" data-a="ffilter" data-d="all">${t('Показать все', 'Show all')}</button>`, h);
  const col = fxCol(Z);
  if (tab === 'folders') {
    out += list
      ? `<div class="fx-table"><div class="fx-head"><span class="c-n">${col('name', t('Название', 'Name'))}</span><span class="c-o"><span class="fx-col static">${t('Участники', 'Members')}</span></span><span class="c-f">${col('count', t('Файлов', 'Files'))}</span><span class="c-u">${col('upd', t('Изменена', 'Modified'))}</span><span class="c-s">${col('size', t('Размер', 'Size'))}</span></div>${items.map(r => fxFolderRow(r, X)).join('')}</div>`
      : `<div class="fx-folders">${items.map(r => fxFolderCard(r, X)).join('')}</div>`;
  } else {
    out += list
      ? `<div class="fx-table"><div class="fx-head"><span class="c-n">${col('name', t('Название', 'Name'))}</span><span class="c-o">${col('owner', t('Владелец', 'Owner'))}</span><span class="c-f">${col('folder', t('Папка', 'Folder'))}</span><span class="c-u">${col('upd', t('Изменён', 'Modified'))}</span><span class="c-s">${col('size', t('Размер', 'Size'))}</span></div>${items.map(r => fxDocRow(r, X)).join('')}</div>`
      : `<div class="fx-grid">${items.map(r => fxDocCard(r, X)).join('')}</div>`;
  }
  return out;
}
/* Everything under the toolbar. Re-rendered on each keystroke without touching the search input. */
function filesBody(h) { return fxModel(h).folder ? fxFolderBody(h) : fxRootBody(h); }
/* Body of an open folder (search, filters and sort inside the folder). */
function fxFolderBody(h) {
  const { S, t, T, esc, ic } = h, Z = S.fz.folder;
  const M = fxModel(h), toks = fxTokens(Z.q), searching = toks.length > 0;
  const X = { h, S, M, toks, Z };
  const cmp = fxCmp(h, Z), list = Z.view !== 'grid';
  const qdocs = searching ? M.docs.filter(r => { const hay = fxDocHay(r, h); return toks.every(tk => hay.includes(tk)); }) : M.docs;
  const qfolders = searching ? M.folders.filter(r => { const hay = fxFolderHay(r, h); return toks.every(tk => hay.includes(tk)); }) : M.direct.map(n => M.folders.find(r => r.n.id === n.id)).filter(Boolean);
  const counts = {}; Object.keys(FX_PRED).forEach(k => { counts[k] = qdocs.filter(FX_PRED[k]).length; });
  const flt = FX_PRED[Z.f] ? Z.f : 'all';
  const fdocs = qdocs.filter(FX_PRED[flt]).sort(cmp);
  const sfolders = qfolders.slice().sort(cmp);
  const sec = (title, n, right) => `<div class="fx-sec"><b>${title}</b>${n != null ? `<em>${n}</em>` : ''}<span class="sp"></span>${right || ''}</div>`;
  const resetBtns = `<button class="btn" data-a="freset">${t('Сбросить поиск и фильтры', 'Reset search and filters')}</button>`;
  const newBtns = `<button class="btn pri" data-a="fcreate" aria-haspopup="menu">${ic('plus', 13)}${t('Создать', 'Create')}</button>`;
  let out = '';

  if (!searching && !M.docs.length && !qfolders.length) {
    return fxEmpty('folder', t('Папка пуста', 'This folder is empty'), t('Создайте файл или вложенную папку, либо загрузите файл с компьютера.', 'Create a file or a subfolder, or upload a file from your computer.'), newBtns, h);
  }
  if (searching && !qdocs.length && !qfolders.length) {
    return fxEmpty('search', t('Ничего не найдено', 'Nothing found'), t('По запросу «' + esc(Z.q.trim()) + '» нет файлов и папок. Проверьте написание или поищите по владельцу или тегу.', 'No files or folders match “' + esc(Z.q.trim()) + '”. Check the spelling or try an owner or tag.'), resetBtns, h);
  }

  if (!searching) {
    const fav = M.docs.filter(r => S.fstar[r.n.id]).sort((a, b) => T(a.n.name).localeCompare(T(b.n.name), h.lang === 'en' ? 'en' : 'ru'));
    if (fav.length) out += sec(t('Избранное', 'Favorites'), fav.length) + `<div class="fx-favs">${fav.map(r => fxFavCard(r, X)).join('')}</div>`;
  } else {
    const total = qdocs.length + qfolders.length;
    out += sec(t('Результаты', 'Results'), total, `<button class="fx-link-btn" data-a="fclear">${ic('x', 12)}${t('Очистить поиск', 'Clear search')}</button>`);
  }

  if (sfolders.length) {
    out += sec(t('Папки', 'Folders'), sfolders.length);
    out += list
      ? `<div class="fx-table">${sfolders.map(r => fxFolderRow(r, X)).join('')}</div>`
      : `<div class="fx-folders">${sfolders.map(r => fxFolderCard(r, X)).join('')}</div>`;
  }

  const col = fxCol(Z);
  const chips = [['all', 'Все', 'All'], ['doc', 'Документы', 'Documents'], ['xls', 'Таблицы', 'Spreadsheets'], ['mine', 'Мои', 'Mine'], ['recent', 'Недавние', 'Recent']];
  if (qdocs.length || M.docs.length) {
    out += sec(t('Файлы', 'Files'), fdocs.length);
    out += `<div class="fx-chips">${chips.map(([k, ru, en]) => `<button class="fx-chip ${flt === k ? 'on' : ''}" data-a="ffilter" data-d="${k}">${t(ru, en)}<em>${counts[k]}</em></button>`).join('')}</div>`;
    if (!fdocs.length) {
      out += fxEmpty('doc', t('В этом фильтре пусто', 'Nothing in this filter'), '', `<button class="btn" data-a="ffilter" data-d="all">${t('Показать все', 'Show all')}</button>`, h);
    } else if (list) {
      out += `<div class="fx-table"><div class="fx-head"><span class="c-n">${col('name', t('Название', 'Name'))}</span><span class="c-o">${col('owner', t('Владелец', 'Owner'))}</span><span class="c-f">${col('folder', t('Папка', 'Folder'))}</span><span class="c-u">${col('upd', t('Изменён', 'Modified'))}</span><span class="c-s">${col('size', t('Размер', 'Size'))}</span></div>${fdocs.map(r => fxDocRow(r, X)).join('')}</div>`;
    } else {
      out += `<div class="fx-grid">${fdocs.map(r => fxDocCard(r, X)).join('')}</div>`;
    }
  }
  return out;
}
/* Live search: swap only #fres, keep the input focused. */
function filesSearch(ctx, value) {
  const h = H(ctx); ensureState(h.S);
  fzOf(h.S).q = value;
  const el = document.getElementById('fres');
  if (el) el.innerHTML = filesBody(h);
  const tb = document.getElementById('ftabs'); if (tb && !h.S.folderId) tb.innerHTML = fxTabsHtml(h);   /* tab counts follow each tab's own search */
  const x = document.querySelector('.fx-x'); if (x) x.hidden = !value;
  const k = document.querySelector('.fx-search kbd'); if (k) k.hidden = !!value;
}
function focusFilesSearch() {
  const S = FSTATE; if (!S || S.section !== 'files' || S.fileId) return false;
  const i = document.getElementById('fq'); if (!i) return false;
  i.focus(); i.select(); return true;
}
/* Delegated actions (called from app.js click switch). */
function filesAction(c, a, d, el) {
  const h = H(c), { S, t, T } = h; ensureState(S);
  const { render, toast } = c;
  const defDir = k => (k === 'upd' || k === 'added' || k === 'count' ? -1 : 1);
  const Z = fzOf(S);   /* search · filter · sort · view of the page being shown (root tab or open folder) */
  switch (a) {
    case 'fsortmenu': S.fmenu = S.fmenu === 'sort' ? null : 'sort'; render(); break;
    case 'fsort': if (Z.sort.k !== d) Z.sort = { k:d, dir:defDir(d) }; S.fmenu = null; render(); break;
    case 'fsortdir': Z.sort = { k:Z.sort.k, dir:+d }; S.fmenu = null; render(); break;
    case 'fcol': Z.sort = Z.sort.k === d ? { k:d, dir:-Z.sort.dir } : { k:d, dir:defDir(d) }; render(); break;
    case 'fview': Z.view = d === 'grid' ? 'grid' : 'list'; S.fmenu = null; render(); break;
    case 'ffilter': Z.f = d; render(); break;
    case 'fstar': {
      const was = !!S.fstar[d], onFavs = was && !S.folderId && !S.fileId && fxTab(S) === 'favs';
      S.fstar[d] = !was; S.fmenu = null;
      if (was) { S.fundo = { id:d, at:S.fstarAt[d] }; delete S.fstarAt[d]; } else S.fstarAt[d] = ++S.fstarSeq;
      const done = () => { render(); toast(was ? t('Убрано из избранного', 'Removed from favorites') : t('Добавлено в избранное', 'Added to favorites'), was ? { a:'fundo', d, label:t('Вернуть', 'Undo') } : null); };
      /* in the favorites tab the row fades out first, then the list closes the gap */
      const row = onFavs && el && el.closest ? el.closest('.fx-row,.fx-gcard') : null;
      if (row) { row.classList.add('fx-out'); setTimeout(done, 180); } else done();
      break;
    }
    case 'fcopy': {
      const url = location.href.split('#')[0] + '#file=' + d;
      try { navigator.clipboard && navigator.clipboard.writeText(url).catch(() => {}); } catch (err) { /* clipboard may be blocked */ }
      S.fmenu = null; render(); toast(t('Ссылка скопирована', 'Link copied'));
      break;
    }
    case 'fmore': S.fmenu = S.fmenu === 'm:' + d ? null : 'm:' + d; render(); break;
    case 'fask': {
      const f = findNode(S, d), nm = f ? T(f.node.name) : '';
      S.fmenu = null;
      c.nav({ garryOpen:true });
      if (c.ask) c.ask(t('Сделай выжимку файла «' + nm + '»', 'Summarize the file “' + nm + '”'));
      break;
    }
    case 'fdel': S.fmenu = null; if (window.GARRY_ED) window.GARRY_ED.del(c, d); break;
    case 'frename': {
      /* inline rename of a sidebar row (files and folders, seeds and user items) */
      const f = findNode(S, d); if (!f) break;
      pathTo(S, d).forEach(n => { if (n.type === 'folder' && n.id !== d) S.openFolders[n.id] = true; });
      S.frename = d; S.fmenu = null; S.overlay = null; S.sbOpen = true; FRENDER = render; render();
      setTimeout(() => { const i = document.getElementById('frn'); if (i) { i.focus(); i.select(); if (i.scrollIntoView) i.scrollIntoView({ block:'nearest' }); } }, 0);
      break;
    }
    case 'fupload': {
      const names = [bi('Бриф Northpeak.pdf', 'Northpeak brief.pdf'), bi('Скриншоты лендинга.zip', 'Landing screenshots.zip'), bi('Отчёт по пилоту.pdf', 'Pilot report.pdf')];
      S.fup = S.fup || 0;
      const keepFile = S.fileId, id = createDoc(S, S.folderId), doc = S.userDocs[S.userDocs.length - 1];
      doc.name = names[S.fup++ % names.length]; doc.size = sz(2150); doc.kb = 2150; doc.hint = bi('Загружен только что', 'Just uploaded');
      doc.untitled = false; S.edFocus = null;
      S.fileId = keepFile; S.fmenu = null; S.overlay = null; render();
      toast(t('Файл загружен: ' + T(doc.name), 'File uploaded: ' + T(doc.name)), { a:'fdoc', d:id, label:t('Открыть', 'Open') });
      break;
    }
    case 'fcreate': {
      /* one «Создать» menu for the sidebar, the top bar and empty states; the target is the open folder (or the root) */
      if (S.overlay === 'fcreate') { S.overlay = null; c.renderOverlay ? c.renderOverlay() : render(); break; }
      const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = Math.min(Math.max(Math.round(r.width), 252), vw - 16);
      let left = r.left; if (left + w > vw - 8) left = r.right - w;
      S.fcpos = { left:Math.max(8, Math.round(left)), top:Math.round(r.bottom + 6), width:w };
      FC_ANCHOR = el; S.fmenu = null; S.overlay = 'fcreate';
      c.renderOverlay ? c.renderOverlay() : render();
      setTimeout(() => { const f = document.querySelector('.gm-cm [role="menuitem"]'); if (f) f.focus(); }, 0);
      break;
    }
    case 'fnewfolder': {
      const id = d ? createFolder(S, d) : createFolder(S), f = findNode(S, id);
      S.fileId = null; S.fmenu = null; S.overlay = null; S.frename = id; FRENDER = render;
      c.nav({ section:'files', folderId:id, fileId:null, drawer:null, calEvent:null, overlay:null });
      setTimeout(() => { const i = document.getElementById('frn'); if (i) { i.focus(); i.select(); } }, 0);
      toast(t('Папка создана: ' + T(f.node.name), 'Folder created: ' + T(f.node.name)));
      break;
    }
    case 'fclear': Z.q = ''; render(); { const i = document.getElementById('fq'); if (i) i.focus(); } break;
    case 'freset': Z.q = ''; Z.f = 'all'; render(); break;
    case 'ftab': if (FX_TABS.includes(d)) { S.ftab = d; S.fmenu = null; render(); } break;
    case 'fundo': {
      const u = S.fundo; if (!u || u.id !== d) break;
      S.fstar[d] = true; S.fstarAt[d] = u.at || ++S.fstarSeq; S.fundo = null; render();
      break;
    }
  }
}
(function bindFilesKeys() {
  if (window.__gmFxBound) return; window.__gmFxBound = true;
  const closeMenus = S => { S.fmenu = null; document.querySelectorAll('.fx-menu').forEach(m => m.remove()); document.querySelectorAll('.fx-row.mo,.fx-gcard.mo').forEach(r => r.classList.remove('mo')); document.querySelectorAll('.fx-btn.on,.fx-ab.on:not(.fx-st)').forEach(b => b.classList.remove('on')); };
  document.addEventListener('click', e => {
    const S = FSTATE; if (!S || !S.fmenu) return;
    if (e.target.closest('.fx-menu') || e.target.closest('[data-a="fsortmenu"],[data-a="fmore"]')) return;
    closeMenus(S);
  });
  document.addEventListener('keydown', e => {
    const S = FSTATE; if (!S || S.section !== 'files') return;
    const tg = e.target;
    if (tg && tg.id === 'fq') {
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopImmediatePropagation();
        if (tg.value) { tg.value = ''; tg.dispatchEvent(new Event('input', { bubbles:true })); } else tg.blur();
      }
      return;
    }
    if (tg && tg.matches && tg.matches('.fx-tabs [role="tab"]') && /^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) {
      /* roving tabindex: arrows move between tabs and activate them */
      e.preventDefault();
      const i = FX_TABS.indexOf(fxTab(S)), n = FX_TABS.length;
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
      const next = document.getElementById('ftab-' + FX_TABS[j]);
      if (next) { next.click(); const f = document.getElementById('ftab-' + FX_TABS[j]); if (f) f.focus(); }
      return;
    }
    const typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing && !S.fileId && !S.spotOpen && !S.overlay) {
      if (focusFilesSearch()) e.preventDefault();
      return;
    }
    if (e.key === 'Escape' && S.fmenu) { closeMenus(S); return; }
    if ((e.key === 'Enter' || e.key === ' ') && tg && tg.matches && tg.matches('.fx-row,.fx-gcard,.fx-fcard,.fx-rcard,.fx-fav')) { e.preventDefault(); tg.click(); }
  });
})();

function renderFilesView(ctx) {
  const h = H(ctx), { S, t, T, esc, ic, av, pn } = h; ensureState(S);
  if (S.fileId) {
    S.fmenu = null;
    const f = findNode(S, S.fileId);
    if (!f) { S.fileId = null; return renderFilesView(ctx); }
    const d = f.node, parent = f.parent;
    const ED = window.GARRY_ED;
    const stat = d.user ? [t('Черновик', 'Draft'), 'var(--orange,#f59e0b)'] : d.id === 'd-nda' ? [t('На согласовании', 'In review'), 'var(--orange,#f59e0b)'] : [t('Актуально', 'Current'), 'var(--green,#22c55e)'];
    return `
    <div class="topbar"><div class="gm-crumbs">${crumbs(S, h)}</div>
      <button class="ib" data-a="fback" title="${esc(t('Назад к папке', 'Back to folder'))}">${ic('chl', 15)}</button>
      <button class="ib" data-a="stub" title="${esc(t('Скачать', 'Download'))}" aria-label="${esc(t('Скачать', 'Download'))}">${ic('download', 15)}</button><button class="ib" data-a="fnodemenu" data-d="${d.id}" aria-haspopup="menu" title="${esc(t('Действия', 'Actions'))}" aria-label="${esc(t('Действия', 'Actions'))}">${ic('dots', 15)}</button></div>
    <div class="scroll" data-sc="files"><div class="gm-wrap ed-wrap">
      ${ED.titleHtml(h, d)}
      <div class="gm-meta"><span class="gm-badge" style="--c:${stat[1]}"><i></i>${stat[0]}</span><span>${av(d.owner, 18)}${pn(d.owner)}</span><span id="ed-upd">${ic('clock', 13)}${T(d.upd)}</span><span id="ed-size">${ic(fIc(d), 13)}${T(d.size)}</span><span>${ic('folder', 13)}${parent ? esc(T(parent.name)) : t('Файлы', 'Files')}</span>${ED.statusHtml()}</div>
      ${ED.bodyHtml(ctx, d)}
    </div></div>`;
  }
  /* ---- folder / root browser ---- */
  const scopeKey = S.folderId || 'root';
  /* an open folder starts with a clean search and filter; the root tabs keep their own state while you browse folders */
  if (S.fscope !== scopeKey) { S.fscope = scopeKey; S.fmenu = null; if (S.folderId) { S.fz.folder.q = ''; S.fz.folder.f = 'all'; } }
  const M = fxModel(h);
  const folder = M.folder;
  const fname = folder ? T(folder.name) : '';
  const tools = fxToolsHtml(h);
  const fst = folder ? fstat(folder) : null;
  const pageRename = folder && S.frename === folder.id && S.sbOpen === false;
  const head = folder ? `${pageRename ? `<h1 class="gm-h1"><input id="frn" class="gm-rn gm-h1" data-d="${folder.id}" value="${esc(fname)}" maxlength="80" autocomplete="off" spellcheck="false" aria-label="${esc(t('Название папки', 'Folder name'))}"></h1>` : `<h1 class="gm-h1">${esc(fname)}</h1>`}
    <div class="gm-meta"><span>${ic('doc', 13)}${t(ruCount(fst.count, 'файл', 'файла', 'файлов'), fst.count === 1 ? '1 file' : fst.count + ' files')}</span>${fst.count ? `<span>${ic('clock', 13)}${t('Обновлено ', 'Updated ')}${esc(lcf(T(fst.upd)))}</span>` : ''}${fst.owners.length ? `<span class="fx-stack">${fst.owners.slice(0, 4).map(o => av(o, 18)).join('')}</span>` : ''}</div>` : '';
  return `
  <div class="topbar"><div class="gm-crumbs">${crumbs(S, h)}</div>
    <button class="btn pri fx-tb" data-a="fcreate" aria-haspopup="menu" title="${esc(t('Создать', 'Create'))}">${ic('plus', 13)}<span>${t('Создать', 'Create')}</span></button>
    ${folder ? `<button class="ib" data-a="fnodemenu" data-d="${folder.id}" aria-haspopup="menu" title="${esc(t('Действия', 'Actions'))}" aria-label="${esc(t('Действия', 'Actions'))}">${ic('dots', 15)}</button>` : ''}
    </div>
  ${folder ? `${tools}
  <div class="scroll" data-sc="files"><div class="fx-wrap">${head}<div id="fres">${filesBody(h)}</div></div></div>` : `
  <div class="scroll" data-sc="files"><div class="fx-wrap">${fxRecentHtml(h)}
    <div class="fx-tabsbar"><div class="call-tabs fx-tabs" id="ftabs" role="tablist" aria-label="${esc(t('Разделы файлов', 'File views'))}">${fxTabsHtml(h)}</div></div>
    <div class="fx-panel" id="fpanel" role="tabpanel" aria-labelledby="ftab-${fxTab(S)}" tabindex="-1">${tools}<div id="fres">${filesBody(h)}</div></div>
  </div></div>`}`;
}

/* =====================================================================
   2. CALENDAR
   ===================================================================== */
const CAL_LAYERS = [
  { id:'work', name:bi('Рабочий', 'Work'), color:'#4c8df6' },
  { id:'q4', name:bi('Запуск Q4', 'Q4 Launch'), color:'#22c55e' },
  { id:'np', name:bi('Northpeak', 'Northpeak'), color:'#8b5cf6' },
  { id:'team', name:bi('Команда', 'Team'), color:'#f59e0b' },
  { id:'me', name:bi('Личный', 'Personal'), color:'#d9779f' },
];
const layOn = (S, id) => !S.calLayers || S.calLayers[id] !== false;   // a layer missing from the saved state counts as shown
const layer = id => CAL_LAYERS.find(l => l.id === id) || CAL_LAYERS[0];
/* d = November day (2..6), s/e = hours as decimals.
   Meeting model: org (organizer id) · who (invitees, organizer first) · rs {personId: yes|maybe|no|wait} ·
   join {prov:'app'|'zoom'|'tm', url, mid?, pass?, dial?} | room {name, floor} · desc · plan [{t, m(min), p?}] ·
   prep {talk[], open[], last[{t, a?, d?}]} · links [{k, id, l, pre?}] · rec {sum, notes[], call?, ts?, dur?, actions[{n, p, due, ts?, task?}]} ·
   rep (repeat label) · rem (reminder, minutes before). Past events (before NOW) read from rec. */
const EVENTS_BASE = [
  { id:'ev-mon-plan', d:2, s:10, e:11, cal:'team', title:bi('Планёрка недели', 'Weekly kickoff'), org:'yakov',
    who:['yakov', 'timofey', 'yulia', 'valentina'], rs:{ yakov:'yes', timofey:'yes', yulia:'yes', valentina:'yes' },
    room:{ name:bi('Переговорная «Нева»', 'Meeting room Neva'), floor:bi('3 этаж, большой стол', '3rd floor, large table') },
    rep:bi('Каждый понедельник · 10:00', 'Every Monday · 10:00'), rem:10,
    agenda:bi('Сверяем приоритеты запуска Q4, статус пилота Northpeak и ревью дизайна онбординга.', 'Align on Q4 launch priorities, Northpeak pilot status, and onboarding design review.'),
    desc:bi('Планёрка на неделю: приоритеты, блокеры и загрузка команды. Каждый приносит один главный результат недели.', 'Weekly planning: priorities, blockers, and team load. Everyone brings one headline result for the week.'),
    plan:[{ t:bi('Итоги прошлой недели', 'Last week recap'), m:10, p:'yakov' }, { t:bi('Приоритеты запуска Q4', 'Q4 launch priorities'), m:20, p:'yakov' }, { t:bi('Пилот Northpeak: песочница и NDA', 'Northpeak pilot: sandbox and NDA'), m:15, p:'timofey' }, { t:bi('Загрузка и отпуска', 'Load and time off'), m:15 }],
    links:[{ k:'doc', id:'d-plan', pre:true, l:bi('План запуска Q4', 'Q4 Launch Plan') }, { k:'doc', id:'d-agenda', l:bi('Повестка ноябрьского выезда', 'November offsite agenda') }],
    rec:{ sum:bi('Неделя идёт под запуск Q4. Анонс 18 ноября, пилот Northpeak стартует в понедельник, дизайн онбординга смотрим в среду.', 'The week runs on the Q4 launch. Announcement on November 18, Northpeak pilot starts Monday, onboarding design is reviewed on Wednesday.'),
      notes:[bi('Анонс запуска — 18 ноября, пресс-кит обновляет Юлия.', 'Launch announcement is November 18; Yulia updates the press kit.'), bi('Ревью плана Q4 с Даной — в пятницу в 11:00.', 'Q4 plan review with Dana is Friday at 11:00.'), bi('Дизайн-ревью онбординга — в среду, четыре экрана.', 'Onboarding design review is Wednesday, four screens.')],
      actions:[{ n:bi('Собрать план запуска Q4 для Даны', 'Prepare the Q4 launch plan for Dana'), p:'yakov', due:bi('ср', 'Wed'), task:'t1' }, { n:bi('Подготовить четыре экрана онбординга к ревью', 'Prepare four onboarding screens for review'), p:'valentina', due:bi('вт', 'Tue') }, { n:bi('Уточнить срок старта пилота с Northpeak', 'Confirm the pilot start date with Northpeak'), p:'timofey', due:bi('чт', 'Thu') }] } },
  { id:'ev-mon-rev', d:2, s:15, e:15.75, cal:'q4', title:bi('Синк по метрикам Q4', 'Q4 metrics sync'), org:'yulia',
    who:['yakov', 'yulia', 'timofey'], rs:{ yulia:'yes', yakov:'yes', timofey:'yes' },
    join:{ prov:'app', url:'https://meet.garry.app/mtr-q4sy-nc2' }, rem:10,
    agenda:bi('Сверили воронку пилота Northpeak и бюджет на видеозаставку в смете Q4.', 'Reviewed the Northpeak pilot funnel and intro video budget in the Q4 estimate.'),
    desc:bi('Короткая сверка цифр по запуску: воронка пилота, смета и метрики лендинга.', 'A quick numbers check for the launch: pilot funnel, estimate, and landing metrics.'),
    plan:[{ t:bi('Воронка пилота Northpeak', 'Northpeak pilot funnel'), m:15 }, { t:bi('Бюджет видеозаставки', 'Video intro budget'), m:15, p:'yulia' }, { t:bi('Метрики лендинга', 'Landing page metrics'), m:10 }, { t:bi('Итоги и владельцы', 'Wrap-up and owners'), m:5 }],
    links:[{ k:'doc', id:'d-budget', pre:true, l:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx') }, { k:'chat', id:'launch', l:bi('#запуск', '#launch') }],
    rec:{ sum:bi('Воронка пилота сходится. Видеозаставка укладывается в 280 тыс. ₽, итог по смете Q4 — 510 тыс. ₽.', 'The pilot funnel adds up. The video intro fits ₽280k; the Q4 estimate totals ₽510k.'),
      notes:[bi('Пилот Northpeak: 40 мест, SSO — условие старта.', 'Northpeak pilot: 40 seats, SSO is a launch condition.'), bi('Смета на заставку ушла Тимофею.', 'The intro estimate went to Timofey.')],
      actions:[{ n:bi('Отправить смету Тимофею', 'Send the estimate to Timofey'), p:'yulia', due:bi('пн', 'Mon') }, { n:bi('Свести даты анонса и дедлайны', 'Collect announcement dates and deadlines'), p:'timofey', due:bi('вт', 'Tue'), task:'t1' }] } },
  { id:'ev-standup', d:3, s:9.75, e:10.25, cal:'work', title:bi('Утренний стендап', 'Morning standup'), org:'yakov',
    who:['yakov', 'timofey', 'yulia', 'valentina'], rs:{ yakov:'yes', timofey:'yes', yulia:'yes', valentina:'yes' },
    join:{ prov:'app', url:'https://meet.garry.app/std-upq4-mrn' }, rep:bi('По будням · 9:45', 'Weekdays · 9:45'), rem:5,
    agenda:bi('Статус песочницы Northpeak, перенос пресс-релиза на 18-е, лендинг на стейджинг.', 'Northpeak sandbox status, moving the press release to the 18th, landing page to staging.'),
    desc:bi('Ежедневный стендап: что сделано, что дальше, что мешает.', 'Daily standup: done, next, blockers.'),
    plan:[{ t:bi('Песочница Northpeak', 'Northpeak sandbox'), m:5, p:'timofey' }, { t:bi('Пресс-релиз и пресс-кит', 'Press release and press kit'), m:5, p:'yulia' }, { t:bi('Лендинг и стейджинг', 'Landing page and staging'), m:5, p:'valentina' }, { t:bi('Блокеры', 'Blockers'), m:15 }],
    links:[{ k:'rec', id:'standup', l:bi('Запись · Утренний стендап', 'Recording · Morning standup') }, { k:'task', id:'t1', l:bi('GAR-142 · План запуска Дане', 'GAR-142 · Launch plan for Dana') }],
    rec:{ call:'standup', dur:bi('18 мин', '18 min'),
      sum:bi('Песочница для Northpeak будет готова к четвергу. Пресс-релиз уходит на 18 ноября, лендинг едет на стейджинг сегодня вечером.', 'The Northpeak sandbox will be ready by Thursday. The press release moves to November 18; the landing page goes to staging tonight.'),
      notes:[bi('Доступы к песочнице уйдут сразу после согласования юристов.', 'Sandbox access goes out right after legal signs off.'), bi('Пресс-кит обновляется сегодня.', 'The press kit is updated today.'), bi('Пилот стартует в понедельник.', 'The pilot starts Monday.')],
      actions:[{ n:bi('Выдать доступы к песочнице', 'Grant sandbox access'), p:'timofey', due:bi('чт', 'Thu'), ts:21 }, { n:bi('Обновить пресс-кит и дату релиза', 'Update press kit and release date'), p:'yulia', due:bi('сегодня', 'today'), ts:38 }, { n:bi('Выложить лендинг на стейджинг', 'Deploy the landing page to staging'), p:'valentina', due:bi('сегодня', 'today'), ts:52 }] } },
  { id:'ev-sync', d:3, s:15, e:16, cal:'work', title:bi('Разбор синка календаря', 'Calendar sync review'), org:'ravi',
    who:['ravi', 'chaitanya', 'yakov'], rs:{ ravi:'yes', chaitanya:'yes', yakov:'yes' },
    join:{ prov:'app', url:'https://meet.garry.app/abc-defg-hij' }, rem:10,
    agenda:bi('Почему остановился синк у команды Рави, что сделали с лимитами воркеров, план проверки.', 'Why sync stopped for Ravi\'s team, what changed with worker limits, verification plan.'),
    desc:bi('Рави и Чайтанья разбирают, почему у команды Рави остановился синк календаря. Нужен план проверки до конца недели.', 'Ravi and Chaitanya go through why calendar sync stopped for Ravi\'s team. We need a verification plan by the end of the week.'),
    plan:[{ t:bi('Что сломалось в синке', 'What broke in sync'), m:15, p:'ravi' }, { t:bi('Лимиты воркеров', 'Worker limits'), m:15, p:'chaitanya' }, { t:bi('Проверка на тестовых календарях', 'Verification on test calendars'), m:15 }, { t:bi('Решения и владельцы', 'Decisions and owners'), m:15, p:'yakov' }],
    prep:{ talk:[bi('Причина остановки: лимит воркеров в очереди синка.', 'Root cause: the worker limit in the sync queue.'), bi('План проверки на двух тестовых календарях.', 'Verification plan on two test calendars.'), bi('Кто следит за метриками после фикса.', 'Who watches metrics after the fix.')],
      open:[bi('Хватит ли нового лимита в пик нагрузки?', 'Is the new limit enough at peak load?'), bi('Нужен ли временный откат у команды Рави?', 'Does Ravi\'s team need a temporary rollback?')],
      last:[{ t:bi('Лимиты воркеров подняли, фикс на ревью (GAR-128).', 'Worker limits raised, the fix is in review (GAR-128).'), a:'opentask', d:'t6' }] },
    links:[{ k:'mail', id:'ravi', pre:true, l:bi('Письмо · Синк календаря остановился', 'Email · Calendar sync has stopped') }, { k:'task', id:'t2', l:bi('GAR-139 · Исправить синк', 'GAR-139 · Fix calendar sync') }, { k:'task', id:'t6', l:bi('GAR-128 · Лимиты на воркеры', 'GAR-128 · Sync worker limits') }] },
  { id:'ev-design', d:4, s:11, e:12, cal:'team', title:bi('Дизайн-ревью онбординга', 'Onboarding design review'), org:'valentina',
    who:['valentina', 'timofey', 'yakov'], rs:{ valentina:'yes', timofey:'yes', yakov:'wait' },
    room:{ name:bi('Переговорная «Охта»', 'Meeting room Okhta'), floor:bi('2 этаж, экран и доска', '2nd floor, screen and whiteboard') }, rem:15,
    agenda:bi('Пройти четыре экрана онбординга, зафиксировать правки по отступам и состояниям.', 'Walk through four onboarding screens, capture spacing and state fixes.'),
    desc:bi('Смотрим четыре экрана онбординга: приветствие, почта, календарь и приглашение команды. Фиксируем правки по отступам и состояниям.', 'We review four onboarding screens: welcome, mail, calendar, and team invite. We log spacing and state fixes.'),
    plan:[{ t:bi('Приветствие и почта', 'Welcome and mail'), m:10, p:'valentina' }, { t:bi('Календарь и приглашение команды', 'Calendar and team invite'), m:15, p:'valentina' }, { t:bi('Карточка тарифов: отступы и адаптив', 'Pricing card: spacing and mobile'), m:15, p:'timofey' }, { t:bi('Состояния и ошибки', 'States and errors'), m:15 }, { t:bi('Решения', 'Decisions'), m:5, p:'yakov' }],
    prep:{ talk:[bi('Подключение календаря — одна кнопка вместо трёх шагов.', 'Calendar connection becomes one button instead of three steps.'), bi('Отступы карточки тарифов на мобильном.', 'Pricing card spacing on mobile.')],
      open:[bi('Какой текст показать, если доступ к календарю отклонён?', 'What copy to show when calendar access is declined?')],
      last:[{ t:bi('Четыре экрана приняты на звонке 2 ноября.', 'Four screens were accepted on the November 2 call.'), a:'callsum', d:'review' }] },
    links:[{ k:'doc', id:'d-onb', pre:true, l:bi('Экраны онбординга', 'Onboarding screens') }, { k:'doc', id:'d-price', pre:true, l:bi('Страница тарифов · спека', 'Pricing page · spec') }, { k:'rec', id:'review', l:bi('Запись · Ревью дизайна, 2 нояб.', 'Recording · Design review, Nov 2') }, { k:'chat', id:'design', l:bi('#дизайн', '#design') }] },
  { id:'ev-legal', d:4, s:16, e:16.75, cal:'np', title:bi('Юристы: NDA Northpeak', 'Legal: Northpeak NDA'), org:'sam',
    who:['sam', 'timofey', 'yakov'], rs:{ sam:'yes', timofey:'maybe', yakov:'yes' },
    join:{ prov:'tm', url:'https://telemost.360.yandex.ru/j/5304187752' }, rem:30,
    agenda:bi('Закрыть два открытых пункта договора, чтобы выдать доступы к песочнице.', 'Close the two open clauses so sandbox access can be granted.'),
    desc:bi('Закрываем два открытых пункта NDA: хранение логов (7.2) и SLA (9.1). После согласования Тимофей выдаёт доступы к песочнице.', 'We close the two open NDA clauses: log retention (7.2) and SLA (9.1). After sign-off Timofey grants sandbox access.'),
    plan:[{ t:bi('Пункт 7.2 · хранение логов', 'Clause 7.2 · log retention'), m:15, p:'sam' }, { t:bi('Пункт 9.1 · SLA', 'Clause 9.1 · SLA'), m:15, p:'sam' }, { t:bi('Подписание и следующие шаги', 'Signing and next steps'), m:15, p:'yakov' }],
    prep:{ talk:[bi('Пункт 7.2: срок хранения логов.', 'Clause 7.2: log retention period.'), bi('Пункт 9.1: уровень SLA и штрафы.', 'Clause 9.1: SLA level and penalties.')],
      open:[bi('Какой срок хранения логов устроит обе стороны?', 'Which log retention period works for both sides?'), bi('Кто подписывает со стороны Northpeak?', 'Who signs on the Northpeak side?')],
      last:[{ t:bi('Сэм вернулся с ответом юристов по двум пунктам.', 'Sam came back with legal\'s answer on both clauses.'), a:'mopen', d:'sam' }] },
    links:[{ k:'doc', id:'d-nda', pre:true, l:bi('NDA и согласование юристов', 'NDA & legal sign-off') }, { k:'mail', id:'sam', pre:true, l:bi('Письмо Сэма Окафора', 'Sam Okafor\'s email') }, { k:'chat', id:'northpeak', l:bi('#northpeak-пилот', '#northpeak-pilot') }] },
  { id:'ev-sandbox', d:5, s:14, e:15, cal:'np', title:bi('Сдача песочницы Northpeak', 'Northpeak sandbox handoff'), org:'timofey',
    who:['timofey', 'yakov', 'dana'], rs:{ timofey:'yes', yakov:'yes', dana:'wait' },
    join:{ prov:'zoom', url:'https://zoom.us/j/84129560317?pwd=pilot', mid:'841 2956 0317', pass:'np4821', dial:'+1 646 555 0142' }, rem:15,
    agenda:bi('Показать тенант, проверить SSO, передать доступы перед стартом пилота в понедельник.', 'Show the tenant, verify SSO, hand over access before Monday\'s pilot kickoff.'),
    desc:bi('Передаём Northpeak песочницу для пилота на 40 человек: тенант, SSO и доступы. Старт пилота — в понедельник.', 'We hand Northpeak the sandbox for the 40-seat pilot: tenant, SSO, and access. The pilot starts Monday.'),
    plan:[{ t:bi('Показ тенанта', 'Tenant walkthrough'), m:15, p:'timofey' }, { t:bi('Проверка SSO', 'SSO check'), m:20, p:'timofey' }, { t:bi('Передача доступов', 'Access handover'), m:15, p:'timofey' }, { t:bi('Старт пилота в понедельник', 'Pilot kickoff on Monday'), m:10, p:'yakov' }],
    prep:{ talk:[bi('Тенант и SSO для 40 участников пилота.', 'Tenant and SSO for the 40 pilot seats.'), bi('Порядок выдачи доступов и контакт поддержки.', 'Access handover order and support contact.')],
      open:[bi('Закрыт ли NDA до выдачи доступов?', 'Is the NDA closed before access goes out?')],
      last:[{ t:bi('Песочница будет готова к четвергу (стендап, 3 нояб.).', 'The sandbox will be ready by Thursday (standup, Nov 3).'), a:'srccall', d:'21' }] },
    links:[{ k:'doc', id:'d-sandbox', pre:true, l:bi('Требования к песочнице', 'Sandbox requirements') }, { k:'doc', id:'d-nda', l:bi('NDA и согласование юристов', 'NDA & legal sign-off') }, { k:'chat', id:'northpeak', l:bi('#northpeak-пилот', '#northpeak-pilot') }] },
  { id:'ev-press', d:5, s:17, e:17.75, cal:'q4', title:bi('Финальная вычитка пресс-кита', 'Final press kit proofread'), org:'yulia',
    who:['yulia', 'yakov'], rs:{ yulia:'yes', yakov:'maybe' },
    join:{ prov:'app', url:'https://meet.garry.app/prs-kitv-3fn' }, rem:10,
    agenda:bi('Вычитать цитаты и даты (анонс 18-го), согласовать v3.', 'Proofread quotes and dates (announcement on the 18th), approve v3.'),
    desc:bi('Последняя вычитка пресс-кита перед рассылкой: цитаты, даты и подписи. После правок согласуем v3.', 'The last proofread of the press kit before sending: quotes, dates, and captions. After the edits we approve v3.'),
    plan:[{ t:bi('Цитаты и подписи', 'Quotes and captions'), m:15, p:'yulia' }, { t:bi('Даты · анонс 18 ноября', 'Dates · announcement on November 18'), m:10 }, { t:bi('Согласование v3', 'Approve v3'), m:10, p:'yakov' }, { t:bi('Рассылка', 'Distribution'), m:10 }],
    prep:{ talk:[bi('Даты в пресс-ките совпадают с анонсом 18 ноября.', 'Dates in the press kit match the November 18 announcement.'), bi('Цитата Даны: нужен ответ до рассылки.', 'Dana\'s quote needs a reply before sending.')],
      open:[bi('Кто рассылает пресс-кит и когда?', 'Who sends the press kit, and when?')],
      last:[{ t:bi('Юлия обновляет пресс-кит и дату релиза (стендап, 3 нояб.).', 'Yulia updates the press kit and release date (standup, Nov 3).'), a:'srccall', d:'38' }] },
    links:[{ k:'doc', id:'d-press', pre:true, l:bi('Пресс-кит · v3', 'Press kit · v3') }, { k:'task', id:'t5', l:bi('GAR-136 · Вычитка пресс-кита', 'GAR-136 · Press kit proofread') }] },
  { id:'ev-dana', d:6, s:11, e:12, cal:'q4', title:bi('Ревью плана запуска Q4', 'Q4 launch plan review'), org:'dana',
    who:['dana', 'yakov', 'timofey'], rs:{ dana:'yes', yakov:'yes', timofey:'wait' },
    join:{ prov:'zoom', url:'https://zoom.us/j/93857126408?pwd=q4plan', mid:'938 5712 6408', pass:'Q4plan26', dial:'+1 646 555 0188' }, rem:30,
    agenda:bi('Решить три вопроса Даны: дата анонса, бюджет видеозаставки (280 тыс. ₽), выступающие.', 'Settle Dana\'s three questions: announcement date, video intro budget (₽280k), presenters.'),
    desc:bi('Дана просит до встречи подтвердить три вещи: дату анонса (18 ноября), смету видеозаставки (280 тыс. ₽) и состав выступающих. Остальное время — план и риски.', 'Dana asks for three confirmations before the meeting: the announcement date (November 18), the video intro budget (₽280k), and the presenters. The rest of the time goes to the plan and risks.'),
    plan:[{ t:bi('Дата анонса · 18 ноября', 'Announcement date · November 18'), m:15, p:'yakov' }, { t:bi('Смета видеозаставки · 280 тыс. ₽', 'Video intro budget · ₽280k'), m:15, p:'yakov' }, { t:bi('Состав выступающих', 'Presenters'), m:15, p:'dana' }, { t:bi('План запуска: этапы и риски', 'Launch plan: milestones and risks'), m:10 }, { t:bi('Следующие шаги', 'Next steps'), m:5 }],
    prep:{ talk:[bi('Анонс 18 ноября: подтвердить дату.', 'Announcement on November 18: confirm the date.'), bi('Видеозаставка: 280 тыс. ₽ в рамках сметы 510 тыс. ₽.', 'Video intro: ₽280k within the ₽510k estimate.'), bi('Два этапа плана из трёх готовы.', 'Two of three plan milestones are done.')],
      open:[bi('Состав выступающих: Валентина закрывает сегодня.', 'Presenters: Valentina closes the list today.'), bi('Ответ Дане по GAR-142 до встречи.', 'Reply to Dana on GAR-142 before the meeting.')],
      last:[{ t:bi('Пилот на 40 человек подтверждён на звонке 30 октября.', 'The 40-seat pilot was confirmed on the October 30 call.'), a:'callsum', d:'client' }] },
    links:[{ k:'doc', id:'d-plan', pre:true, l:bi('План запуска Q4', 'Q4 Launch Plan') }, { k:'doc', id:'d-budget', pre:true, l:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx') }, { k:'task', id:'t1', l:bi('GAR-142 · Отправить Дане план', 'GAR-142 · Send Dana the plan') }, { k:'mail', id:'dana', l:bi('Письмо Даны', 'Dana\'s email') }, { k:'chat', id:'launch', l:bi('#запуск', '#launch') }] },
];
/* Oct 2026 … Jan 2027 around the demo day: key events + expanded series (calseed.js). The base events above keep their ids, times and details. */
const EVENTS0 = EVENTS_BASE.concat(window.GARRY_CALSEED ? window.GARRY_CALSEED.build(EVENTS_BASE) : []);
/* ---------- calendar dates ----------
   One selected date: S.calDate ('YYYY-MM-DD'). S.calView = day | week | month. S.calMonth = first day of the month shown in the mini month,
   S.calFocus = the mini grid's roving-tabindex date. Event.d is a day number counted from Oct 31 (Nov 3 = 3), so it works across months. */
const DAY_MS = 86400000, P2 = n => String(n).padStart(2, '0');
const dKey = ms => { const x = new Date(ms); return x.getUTCFullYear() + '-' + P2(x.getUTCMonth() + 1) + '-' + P2(x.getUTCDate()); };
const dParse = k => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k || ''); if (!m) return null; const ms = Date.UTC(+m[1], +m[2] - 1, +m[3]); return dKey(ms) === k ? ms : null; };
const D_EPOCH = Date.UTC(2026, 9, 31);
const dNum = k => Math.round((dParse(k) - D_EPOCH) / DAY_MS);
const dFromNum = n => dKey(D_EPOCH + n * DAY_MS);
const dAdd = (k, n) => dKey(dParse(k) + n * DAY_MS);
const dDow = k => (new Date(dParse(k)).getUTCDay() + 6) % 7;   // Monday = 0, in RU and EN
const dWeekStart = k => dAdd(k, -dDow(k));
const dMonthStart = k => k.slice(0, 8) + '01';
const dMonthAdd = (k, n) => { const x = new Date(dParse(k)), y = x.getUTCFullYear(), m = x.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return dKey(Date.UTC(y, m, Math.min(x.getUTCDate(), last))); };
const dDays = k => new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7), 0)).getUTCDate();
const dParts = k => ({ y:+k.slice(0, 4), m:+k.slice(5, 7) - 1, d:+k.slice(8, 10) });
const MON_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MON_RU_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MON_RU_S = ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'];
const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WD_RU_S = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], WD_EN_S = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WD_RU = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
const WD_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/* f: short «3 нояб.» · long «3 ноября 2026» · full «вторник, 3 ноября 2026» · wd «Вт, 3 нояб.» · mon «Ноябрь 2026» */
function dTxt(k, f) {
  const p = dParts(k), w = dDow(k), en = LG() === 'en';
  if (f === 'short') return en ? MON_EN[p.m].slice(0, 3) + ' ' + p.d : p.d + ' ' + MON_RU_S[p.m];
  if (f === 'long') return en ? MON_EN[p.m] + ' ' + p.d + ', ' + p.y : p.d + ' ' + MON_RU_G[p.m] + ' ' + p.y;
  if (f === 'full') return (en ? WD_EN[w] : WD_RU[w]) + ', ' + dTxt(k, 'long');
  if (f === 'wd') return (en ? WD_EN_S[w] : WD_RU_S[w]) + ', ' + dTxt(k, 'short');
  return (en ? MON_EN[p.m] : MON_RU[p.m]) + ' ' + p.y;
}
function dRange(a, b) {
  const pa = dParts(a), pb = dParts(b), en = LG() === 'en';
  if (pa.y !== pb.y) return dTxt(a, 'long') + ' – ' + dTxt(b, 'long');
  if (pa.m !== pb.m) return dTxt(a, 'short') + ' – ' + dTxt(b, 'short') + (en ? ', ' : ' ') + pa.y;
  return en ? MON_EN[pa.m] + ' ' + pa.d + '–' + pb.d + ', ' + pa.y : pa.d + '–' + pb.d + ' ' + MON_RU_G[pa.m] + ' ' + pa.y;
}
const calKeys = S => S.calView === 'day' ? [S.calDate] : Array.from({ length:7 }, (_, i) => dAdd(dWeekStart(S.calDate), i));
const calTitle = S => S.calView === 'day' ? dTxt(S.calDate, 'long') : S.calView === 'month' ? dTxt(S.calDate, 'mon') : dRange(dWeekStart(S.calDate), dAdd(dWeekStart(S.calDate), 6));
/* every date change goes through this patch: the mini month, the main view and the roving focus follow the one date */
const calPatch = (S, k) => dParse(k) === null ? {} : { calDate:k, calMonth:dMonthStart(k), calFocus:k };
const calStep = (S, n) => calPatch(S, S.calView === 'month' ? dMonthAdd(S.calDate, n) : dAdd(S.calDate, n * (S.calView === 'day' ? 1 : 7)));
const calToday = S => calPatch(S, dFromNum(NOW.d));
const evKey = e => dFromNum(e.d);
const HOUR0 = 9, HOUR1 = 20, HH = 68, NOW = { d:3, h:14 + 25 / 60 };
const hm = x => { const h = Math.floor(x), m = Math.round((x - h) * 60); return h + ':' + String(m).padStart(2, '0'); };
/* Per-day index: one pass over every event, rebuilt only when the set of events changes (new or edited user events, or calInvalidate()).
   days: Map(dayNumber -> { list: events sorted all-day first then by start, lay: {layerId: count} }). Mini month, month view and week view read it. */
let _ix = null, _ixSig = '';
const userSig = S => (S.userEvents || []).map(e => e.id + ':' + e.d + ':' + e.s + ':' + e.e + ':' + e.cal + ':' + (e.all ? 1 : 0)).join('|');
function dayIndex(S) {
  const sig = userSig(S || {});
  if (_ix && sig === _ixSig) return _ix;
  const days = new Map(), push = e => { let r = days.get(e.d); if (!r) days.set(e.d, r = { list:[], lay:{} }); r.list.push(e); r.lay[e.cal] = (r.lay[e.cal] || 0) + 1; };
  EVENTS0.forEach(push); (S.userEvents || []).forEach(push);
  days.forEach(r => r.list.sort((a, b) => (b.all ? 1 : 0) - (a.all ? 1 : 0) || a.s - b.s));
  _ix = { days, all:EVENTS0.concat(S.userEvents || []) }; _ixSig = sig;
  return _ix;
}
const calInvalidate = () => { _ix = null; };
const allEvents = S => dayIndex(S).all;
/* events of one day (number) on the layers that are switched on */
const dayEvents = (S, n) => { const r = dayIndex(S).days.get(n); return r ? r.list.filter(e => layOn(S, e.cal)) : []; };
/* dots under a date: one per shown layer present that day, at most three (more layers: the busiest three, the third one dimmed) */
function dayDots(S, n) {
  const r = dayIndex(S).days.get(n); if (!r) return null;
  const vis = CAL_LAYERS.filter(l => r.lay[l.id] && layOn(S, l.id)); if (!vis.length) return null;
  const count = vis.reduce((a, l) => a + r.lay[l.id], 0), ix = l => CAL_LAYERS.indexOf(l);
  const top = vis.length > 3 ? vis.slice().sort((a, b) => r.lay[b.id] - r.lay[a.id] || ix(a) - ix(b)).slice(0, 3).sort((a, b) => ix(a) - ix(b)) : vis;
  return { vis, top, count, more:vis.length > 3 };
}

/* ---------- meeting helpers: demo clock, phase, join info (also used by Home popovers) ---------- */
{ const m = /^(\d{1,2}):(\d{2})$/.exec(new URLSearchParams(location.search).get('now') || ''); if (m) NOW.h = +m[1] + m[2] / 60; }   // ?now=14:52 shifts the demo clock (testing)
const JOIN_BEFORE = 10;   // minutes before start when «Подключиться» becomes active
let _S = null;            // last app state seen by ensureState / renderers (lets eventById work without S)
const LG = () => document.documentElement.lang === 'en' ? 'en' : 'ru';   // app.js owns the language and mirrors it on <html lang>
const Lx = x => Array.isArray(x) ? x[LG() === 'en' ? 1 : 0] : x;
const Lt = (ru, en) => LG() === 'en' ? en : ru;
const nowMin = () => NOW.d * 1440 + Math.round(NOW.h * 60);
const startMin = e => e.d * 1440 + Math.round(e.s * 60);
const endMin = e => e.d * 1440 + Math.round(e.e * 60);
const ruN = (n, a, b, c) => { const m = n % 100, k = n % 10; return (m > 10 && m < 15) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
const dayShort = d => { const w = dDow(dFromNum(d)); return LG() === 'en' ? WD_EN_S[w] : WD_RU_S[w].toLowerCase(); };
const JOIN_PROV = {
  app:{ name:bi('Видеозвонок', 'Video call'), c:'#4c8df6' },
  zoom:{ name:bi('Zoom', 'Zoom'), c:'#2d8cff' },
  tm:{ name:bi('Телемост', 'Telemost'), c:'#7c5cff' },
};
const TASK_KEYS = { t1:'GAR-142', t2:'GAR-139', t3:'GAR-131', t5:'GAR-136', t6:'GAR-128' };
const eventById = (id, S) => allEvents(S || _S || {}).find(e => e.id === id) || null;
const evPhase = e => { const n = nowMin(), s = startMin(e), f = endMin(e); return n >= f ? 'past' : n >= s ? 'live' : (s - n <= JOIN_BEFORE ? 'soon' : 'future'); };
const myRs = (e, S) => (S && S.rsvp && S.rsvp[e.id]) || (e.rs && e.rs.yakov) || (e.org === 'yakov' || !e.org ? 'yes' : 'wait');
const durText = e => { const m = Math.round((e.e - e.s) * 60), h = Math.floor(m / 60), r = m % 60; return h ? (r ? Lt(h + ' ч ' + r + ' мин', h + ' h ' + r + ' min') : Lt(h + ' ч', h + ' h')) : Lt(m + ' мин', m + ' min'); };
const minsText = n => LG() === 'en' ? n + ' min' : n + ' мин';
/* «через 35 минут» · «завтра» · «вчера» · «идёт, ещё 20 мин» */
function relLabel(e) {
  const ph = evPhase(e), n = nowMin(), en = LG() === 'en';
  if (ph === 'live') return en ? 'in progress, ' + (endMin(e) - n) + ' min left' : 'идёт, ещё ' + (endMin(e) - n) + ' мин';
  if (ph === 'past') {
    const df = n - endMin(e), dd = NOW.d - e.d;
    if (dd >= 1) return dd === 1 ? Lt('вчера', 'yesterday') : (en ? dd + ' days ago' : dd + ' ' + ruN(dd, 'день', 'дня', 'дней') + ' назад');
    if (df < 60) return en ? df + ' min ago' : df + ' ' + ruN(df, 'минуту', 'минуты', 'минут') + ' назад';
    const h = Math.floor(df / 60);
    return en ? h + ' h ago' : h + ' ч назад';
  }
  const df = startMin(e) - n, dd = e.d - NOW.d;
  if (df < 60) return en ? 'in ' + df + ' minutes' : 'через ' + df + ' ' + ruN(df, 'минуту', 'минуты', 'минут');
  if (dd >= 1) return dd === 1 ? Lt('завтра', 'tomorrow') : dd === 2 ? Lt('послезавтра', 'the day after tomorrow') : (en ? 'in ' + dd + ' days' : 'через ' + dd + ' ' + ruN(dd, 'день', 'дня', 'дней'));
  const h = Math.floor(df / 60), m = df % 60;
  return en ? 'in ' + h + ' h' + (m ? ' ' + m + ' min' : '') : 'через ' + h + ' ч' + (m ? ' ' + m + ' мин' : '');
}
/* «Начнётся через 35 мин» · «Начнётся завтра в 11:00» */
function startsText(e) {
  const df = startMin(e) - nowMin(), dd = e.d - NOW.d;
  if (df < 120) return Lt('Начнётся через ', 'Starts in ') + minsText(Math.max(df, 0));
  if (dd === 0) return Lt('Начнётся сегодня в ', 'Starts today at ') + hm(e.s);
  if (dd === 1) return Lt('Начнётся завтра в ', 'Starts tomorrow at ') + hm(e.s);
  return Lt('Начнётся в ', 'Starts ') + dayShort(e.d) + Lt(' в ', ' at ') + hm(e.s);
}
/* Everything a Home popover needs about one meeting. x = event or id; S optional. */
function joinInfo(x, S) {
  const e = typeof x === 'string' ? eventById(x, S) : x;
  if (!e) return null;
  const ph = evPhase(e), j = e.join || null, P = j ? (JOIN_PROV[j.prov] || JOIN_PROV.app) : null;
  const df = startMin(e) - nowMin();
  let host = ''; try { host = j ? new URL(j.url).host : ''; } catch (_) {}
  return { id:e.id, title:Lx(e.title), phase:ph, past:ph === 'past', live:ph === 'live', canJoin:!!j && (ph === 'live' || ph === 'soon'),
    provider:j ? j.prov : (e.room ? 'room' : 'none'), providerName:P ? Lx(P.name) : '', color:P ? P.c : '', url:j ? j.url : '', host,
    meetingId:(j && j.mid) || '', passcode:(j && j.pass) || '', dial:(j && j.dial) || '',
    room:e.room ? Lx(e.room.name) : '', roomFloor:e.room ? Lx(e.room.floor) : '',
    minsToStart:df, joinOpensIn:Math.max(0, df - JOIN_BEFORE), rel:relLabel(e), startsText:ph === 'live' ? Lt('Идёт сейчас', 'In progress') : ph === 'past' ? Lt('Записано', 'Recorded') : startsText(e),
    time:hm(e.s) + '–' + hm(e.e), organizer:e.org || null, recorded:ph === 'past' && !!e.rec, hasRecording:!!(e.rec && e.rec.call) };
}
/* First meeting that has not ended yet (live or upcoming), with its joinInfo. */
function nextMeeting(S) {
  const n = nowMin(), list = allEvents(S || _S || {}).filter(e => !e.all && endMin(e) > n).sort((a, b) => startMin(a) - startMin(b));
  return list.length ? { event:list[0], join:joinInfo(list[0], S) } : null;
}
/* Text + toast copy for «copy» buttons: kind = link | mid | pass | dial */
function copyField(S, id, kind) {
  const e = eventById(id, S), j = e && e.join; if (!j) return null;
  const m = { link:[j.url, 'Ссылка скопирована', 'Link copied'], mid:[j.mid, 'ID встречи скопирован', 'Meeting ID copied'], pass:[j.pass, 'Пароль скопирован', 'Passcode copied'], dial:[j.dial, 'Номер скопирован', 'Number copied'] }[kind];
  return m && m[0] ? { text:m[0], ru:m[1], en:m[2] } : null;
}
const XI = {
  vid:'<rect x="3" y="6.5" width="12.5" height="11" rx="2.6"/><path d="M15.5 10.4l5-2.9v9l-5-2.9"/>',
  pin:'<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  rep:'<path d="M17 4l3 3-3 3M4 11V9.5A2.5 2.5 0 0 1 6.5 7H20M7 20l-3-3 3-3M20 13v1.5a2.5 2.5 0 0 1-2.5 2.5H4"/>',
  bell:'<path d="M6 17v-5.5a6 6 0 0 1 12 0V17l1.5 2h-15zM10 21.5h4"/>',
  play:'<path d="M8.5 5.5v13l10-6.5z"/>',
};
const svg = (n, s = 16, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${extra}>${XI[n] || ''}</svg>`;

function renderCalSb(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const mo = S.calMonth.slice(0, 7), today = dFromNum(NOW.d), sel = S.calDate, gs = dWeekStart(S.calMonth);
  /* roving tabindex: the focus date when it is in the shown month, else the selected date, today, or the 1st */
  const foc = S.calFocus && S.calFocus.slice(0, 7) === mo ? S.calFocus : sel.slice(0, 7) === mo ? sel : today.slice(0, 7) === mo ? today : S.calMonth;
  const mTitle = dTxt(S.calMonth, 'mon');
  const wdh = WD_RU_S.map((w, i) => `<span class="w" role="columnheader" aria-label="${esc(LG() === 'en' ? WD_EN[i] : WD_RU[i])}">${esc(LG() === 'en' ? WD_EN_S[i] : w)}</span>`).join('');
  let rows = `<div class="r" role="row">${wdh}</div>`;
  for (let r = 0; r < 6; r++) {
    let cells = '';
    for (let c = 0; c < 7; c++) {
      const k = dAdd(gs, r * 7 + c), dn = dNum(k), dots = dayDots(S, dn), isT = k === today, isS = k === sel;
      const cl = dots ? t(dots.count + ' ' + ruN(dots.count, 'событие', 'события', 'событий'), dots.count + (dots.count === 1 ? ' event' : ' events')) + ': ' + dots.vis.map(l => T(l.name)).join(', ') : '';
      const lab = dTxt(k, 'full') + (isT ? t(', сегодня', ', today') : '') + (isS ? t(', выбрано', ', selected') : '') + (cl ? ', ' + cl : '');
      cells += `<button class="c ${k.slice(0, 7) !== mo ? 'out' : ''} ${isT ? 'td' : ''} ${isS ? 'sel' : ''} ${dn < NOW.d ? 'pa' : ''}" role="gridcell" tabindex="${k === foc ? 0 : -1}" aria-selected="${isS}" ${isT ? 'aria-current="date"' : ''} data-a="calday" data-d="${k}" data-date="${k}" data-tip="${esc(dTxt(k, 'full') + (cl ? ' · ' + cl : ''))}" aria-label="${esc(lab)}"><span>${+k.slice(8)}</span>${dots ? `<i class="dts" aria-hidden="true">${dots.top.map((l, i) => `<u style="--c:${l.color}"${dots.more && i === 2 ? ' class="m"' : ''}></u>`).join('')}</i>` : ''}</button>`;
    }
    rows += `<div class="r" role="row">${cells}</div>`;
  }
  const sbh = ctx.sbHead ? ctx.sbHead(t('Календарь', 'Calendar')) : `<div class="sb-h"><b>${t('Календарь', 'Calendar')}</b></div>`;
  return sbh + `
    <div class="gm-mini"><div class="gm-mini-h"><span class="ttl">${esc(mTitle)}</span><button class="tdy" data-a="caltoday" data-tip="${esc(dTxt(today, 'full'))}" data-tip-kbd="T">${t('Сегодня', 'Today')}</button><button class="ib sm" data-a="calmon" data-d="-1" data-tip="${t('Предыдущий месяц', 'Previous month')}" aria-label="${t('Предыдущий месяц', 'Previous month')}">${ic('chl', 13)}</button><button class="ib sm" data-a="calmon" data-d="1" data-tip="${t('Следующий месяц', 'Next month')}" aria-label="${t('Следующий месяц', 'Next month')}">${ic('chr', 13)}</button></div>
      <div class="gm-mini-g" role="grid" aria-label="${esc(mTitle)}">${rows}</div></div>
    <div class="sl">${t('Календари', 'Calendars')}</div>
    ${CAL_LAYERS.map(l => `<button class="gm-lay ${layOn(S, l.id) ? 'on' : ''}" style="--c:${l.color}" data-a="callayer" data-d="${l.id}"><span class="bx">${ic('check', 10, 'stroke-width="3"')}</span><span>${esc(T(l.name))}</span></button>`).join('')}`;
}

/* overlap lanes inside one day: events that intersect share the column width */
function calLanes(list) {
  const out = new Map(); let cl = [], end = -1;
  const flush = () => { const k = Math.max(...cl.map(x => x.l)) + 1; cl.forEach(x => out.set(x.e.id, { l:x.l, k })); cl = []; end = -1; };
  list.slice().sort((a, b) => a.s - b.s || b.e - a.e).forEach(e => {
    if (cl.length && e.s >= end) flush();
    const used = cl.filter(x => x.e.e > e.s).map(x => x.l); let l = 0; while (used.includes(l)) l++;
    cl.push({ e, l }); end = Math.max(end, e.e);
  });
  if (cl.length) flush();
  return out;
}
/* where the time grid starts: a bit above «now» when today is shown, else a bit above the first meeting */
function calAutoScroll(S) {
  const sc = document.querySelector('.gm-week-sc'); if (!sc || !S) return;
  const keys = calKeys(S), today = dFromNum(NOW.d);
  let h = 9;
  if (keys.includes(today)) h = NOW.h - 0.5;
  else { const hs = keys.flatMap(k => dayEvents(S, dNum(k))).filter(e => !e.all).map(e => e.s); if (hs.length) h = Math.min(...hs); }
  sc.scrollTop = Math.max(0, (h - HOUR0 - 1) * HH);
}

function renderCalView(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const v = S.calView, sel = S.calDate, today = dFromNum(NOW.d), en = LG() === 'en';
  const unit = v === 'day' ? [['день', 'day'], ['Предыдущий день', 'Previous day'], ['Следующий день', 'Next day']] : v === 'week' ? [['неделя', 'week'], ['Предыдущая неделя', 'Previous week'], ['Следующая неделя', 'Next week']] : [['месяц', 'month'], ['Предыдущий месяц', 'Previous month'], ['Следующий месяц', 'Next month']];
  const evBtn = (e, extra) => {
    const dur = e.e - e.s, isShort = dur < 0.7;
    const ph = evPhase(e), hasJ = !!e.join && ph !== 'past', jn = hasJ && (ph === 'live' || ph === 'soon');
    const gj = hasJ ? (jn && !isShort ? `<span class="ev-gj on" data-a="evjoin" data-d="${e.id}" title="${esc(t('Подключиться', 'Join'))}">${svg('vid', 12)}${t('Подключиться', 'Join')}</span>` : `<span class="ev-gj" title="${esc(Lx(JOIN_PROV[e.join.prov || 'app'].name))}">${svg('vid', 12)}</span>`) : '';
    const place = e.room && dur >= 0.9 ? ' · ' + esc(T(e.room.name).replace(/^Переговорная |^Meeting room /, '')) : '';
    return `<button class="gm-ev ${isShort ? 'short' : ''} ${ph === 'past' ? 'past' : ''} ${hasJ ? 'hasj' : ''} ${S.calEvent === e.id ? 'sel' : ''} ${extra.cls || ''}" style="--c:${layer(e.cal).color};top:${(e.s - HOUR0) * HH}px;height:${Math.max(30, dur * HH - 3)}px${extra.st || ''}" title="${esc(T(e.title) + ' · ' + hm(e.s) + '–' + hm(e.e))}" data-a="calev" data-d="${e.id}"><b>${esc(T(e.title))}</b><span>${isShort ? hm(e.s) : hm(e.s) + '–' + hm(e.e) + place}</span>${gj}</button>`;
  };
  let main = '';
  if (v === 'month') {
    const ms = dMonthStart(sel), gs = dWeekStart(ms), nRows = Math.ceil((dDow(ms) + dDays(ms)) / 7), mo = ms.slice(0, 7);
    const head = WD_RU_S.map((w, i) => `<span>${esc(en ? WD_EN_S[i] : w)}</span>`).join('');
    let cells = '';
    for (let i = 0; i < nRows * 7; i++) {
      const k = dAdd(gs, i), list = dayEvents(S, dNum(k)), p = dParts(k);
      const chips = list.slice(0, 3).map(e => `<button class="mch ${evPhase(e) === 'past' ? 'past' : ''}" style="--c:${layer(e.cal).color}" data-a="calev" data-d="${e.id}"><i></i>${e.all ? '' : `<em>${hm(e.s)}</em>`}<span>${esc(T(e.title))}</span></button>`).join('');
      const more = list.length > 3 ? `<button class="mmore" data-a="calopenday" data-d="${k}">${t('Ещё ' + (list.length - 3), '+' + (list.length - 3) + ' more')}</button>` : '';
      const lab = dTxt(k, 'full') + (k === today ? t(', сегодня', ', today') : '') + (k === sel ? t(', выбрано', ', selected') : '') + (list.length ? t(', встреч: ' + list.length, ', ' + list.length + (list.length === 1 ? ' event' : ' events')) : '');
      cells += `<div class="gm-mc ${k.slice(0, 7) !== mo ? 'out' : ''} ${k === today ? 'td' : ''} ${k === sel ? 'sel' : ''}" role="gridcell" aria-selected="${k === sel}" data-a="calday" data-d="${k}" aria-label="${esc(lab)}"><b class="n">${p.d === 1 ? (en ? MON_EN[p.m].slice(0, 3) + ' 1' : '1 ' + MON_RU_S[p.m]) : p.d}</b>${chips}${more}</div>`;
    }
    main = `<div class="gm-month" style="--rows:${nRows}"><div class="gm-mo-h" aria-hidden="true">${head}</div><div class="gm-mo-g" role="grid" aria-label="${esc(dTxt(ms, 'mon'))}" data-sc="calm">${cells}</div></div>`;
  } else {
    const keys = calKeys(S), total = (HOUR1 - HOUR0) * HH;
    const hours = Array.from({ length: HOUR1 - HOUR0 + 1 }, (_, i) => `<span style="top:${i * HH}px">${String(HOUR0 + i).padStart(2, '0')}:00</span>`).join('');
    const cols = keys.map(k => {
      const list = dayEvents(S, dNum(k)).filter(e => !e.all), ln = calLanes(list);
      const html = list.map(e => { const L = ln.get(e.id) || { l:0, k:1 }; return evBtn(e, L.k > 1 ? { cls:'ln', st:`;--l:${L.l};--k:${L.k}` } : {}); }).join('');
      const now = k === today && NOW.h >= HOUR0 && NOW.h <= HOUR1 ? `<div class="gm-now" style="top:${(NOW.h - HOUR0) * HH}px"></div>` : '';
      return `<div class="gm-col ${k === sel ? 'sel' : ''}" data-date="${k}" style="--hh:${HH}px;height:${total}px">${now}${html}</div>`;
    }).join('');
    const head = keys.map(k => { const p = dParts(k), w = dDow(k); return `<div class="${k === today ? 'td' : ''} ${k === sel ? 'sel' : ''}" ${v === 'day' ? '' : `data-a="calday" data-d="${k}"`} aria-label="${esc(dTxt(k, 'full'))}">${esc(en ? WD_EN_S[w] : WD_RU_S[w])}<b>${p.d}</b>${p.d === 1 && v === 'week' ? `<em>${esc(en ? MON_EN[p.m].slice(0, 3) : MON_RU_S[p.m])}</em>` : ''}</div>`; }).join('');
    const ad = keys.map(k => dayEvents(S, dNum(k)).filter(e => e.all));
    const allday = ad.some(a => a.length) ? `<div class="gm-allday"><div class="lb">${t('Весь день', 'All day')}</div>${ad.map(a => `<div>${a.map(e => `<button class="mch" style="--c:${layer(e.cal).color}" data-a="calev" data-d="${e.id}"><i></i><span>${esc(T(e.title))}</span></button>`).join('')}</div>`).join('')}</div>` : '';
    main = `<div class="gm-wk-h" style="--n:${keys.length}"><div></div>${head}</div>${allday ? allday.replace('class="gm-allday"', `class="gm-allday" style="--n:${keys.length}"`) : ''}
    <div class="gm-week-sc" data-sc="cal" style="--n:${keys.length}"><div class="gm-week" style="--n:${keys.length}"><div class="gm-hours" style="height:${total}px">${hours}</div>${cols}</div></div>`;
  }
  const seg = [['day', 'День', 'Day'], ['week', 'Неделя', 'Week'], ['month', 'Месяц', 'Month']].map(([k, ru, e]) => `<button class="${v === k ? 'on' : ''}" data-a="calview" data-d="${k}" aria-pressed="${v === k}">${t(ru, e)}</button>`).join('');
  return `
  <div class="topbar"><div class="crumb"><span>${t('Календарь', 'Calendar')}</span>${ic('chr', 12)}<b>${esc(calTitle(S))}</b></div>
    <div class="seg" role="group" aria-label="${t('Вид календаря', 'Calendar view')}">${seg}</div>
    <button class="btn" data-a="caltoday" data-tip="${esc(dTxt(today, 'full'))}" style="background:var(--s3);height:28px">${t('Сегодня', 'Today')}</button>
    <button class="ib" data-a="calstep" data-d="-1" data-tip="${t(unit[1][0], unit[1][1])}" aria-label="${t(unit[1][0], unit[1][1])}">${ic('chl', 15)}</button><button class="ib" data-a="calstep" data-d="1" data-tip="${t(unit[2][0], unit[2][1])}" aria-label="${t(unit[2][0], unit[2][1])}">${ic('chr', 15)}</button>
    <button class="btn" data-a="calnew" aria-label="${t('Новая встреча', 'New meeting')}" style="background:var(--s3);height:28px">${ic('plus', 13)}<span class="lb">${t('Встреча', 'Meeting')}</span></button></div>
  <div class="gm-cal-shell gm-v-${v}">${main}</div>`;
}

/* Fold / «Показать ещё» state per event: survives re-render (RSVP etc.). Toggled by [data-a="evtog"] below. */
const EVOPEN = new Map();
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-a="evtog"]'); if (!b) return;
  const key = b.dataset.d;
  if (b.classList.contains('ev-more')) {
    const w = b.closest('.ev-lw'); if (!w) return;
    const o = !w.classList.contains('all'); w.classList.toggle('all', o);
    b.textContent = o ? b.dataset.less : b.dataset.more; b.setAttribute('aria-expanded', o); EVOPEN.set(key, o);
  } else {
    const f = b.closest('.ev-fold'); if (!f) return;
    const o = !f.classList.contains('open'); f.classList.toggle('open', o); b.setAttribute('aria-expanded', o); EVOPEN.set(key, o);
  }
});

/* Returns drawer HTML; if ctx.el is given, also fills it.
   Layout: title -> one meta block (same .mg/.mr pattern as the task drawer) -> sections ordered by importance. */
function renderEventDrawer(ctx) {
  const { S, t, T, esc, ic, av, pn } = H(ctx); ensureState(S); _S = S;
  const e = allEvents(S).find(x => x.id === S.calEvent);
  if (!e) return '';
  const l = layer(e.cal), dayT = dTxt(evKey(e), 'wd'), ph = evPhase(e), allDay = !!e.all, past = !allDay && ph === 'past', live = !allDay && ph === 'live';
  const solo = (e.who || []).every(p => p === 'yakov'), plain = allDay || solo;   // all-day markers and personal events: no RSVP, agenda or prep
  const j = e.join || null, P = j ? (JOIN_PROV[j.prov] || JOIN_PROV.app) : null, ji = joinInfo(e, S), mine = myRs(e, S), rec = e.rec || null;
  const rsOf = p => p === 'yakov' ? mine : ((e.rs && e.rs[p]) || 'wait');
  const rsLab = st => ({ yes:past ? t('На встрече', 'Attended') : t('Идёт', 'Going'), maybe:past ? t('На встрече', 'Attended') : t('Под вопросом', 'Maybe'), no:past ? t('Не было', 'Absent') : t('Не сможет', 'Can\'t go'), wait:t('Нет ответа', 'No reply') }[st]);
  const people = (e.org && !e.who.includes(e.org) ? [e.org] : []).concat(e.who).sort((a, b) => (b === e.org) - (a === e.org));
  const ext = { dana:'Northpeak', sam:t('Northpeak · юрист', 'Northpeak · legal') };
  const fmtTs = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const isOpen = (k, def) => EVOPEN.has(e.id + ':' + k) ? EVOPEN.get(e.id + ':' + k) : def;
  const tog = k => `data-a="evtog" data-d="${e.id}:${k}"`;

  /* helpers: fold section, capped list with «Показать ещё» */
  const fold = (k, title, meta, body, def, cls, head) => { const o = isOpen(k, def); return `<section class="ev-fold ${cls || ''} ${o ? 'open' : ''}"><button class="ev-fh" ${tog(k)} aria-expanded="${o}"><span class="ch">${ic('chr', 12)}</span><b>${title}</b>${head || ''}${meta ? `<span class="m">${meta}</span>` : ''}</button><div class="ev-fb">${body}</div></section>`; };
  const lw = (k, items, fn, n, tag, cls) => {
    const o = isOpen(k, false), more = t('Показать ещё ' + (items.length - n), 'Show ' + (items.length - n) + ' more'), less = t('Свернуть', 'Show less');
    return `<div class="ev-lw ${o ? 'all' : ''}"><${tag || 'div'} class="${cls || ''}">${items.map((x, i) => fn(x, i >= n ? 'ev-x' : '', i)).join('')}</${tag || 'div'}>${items.length > n ? `<button class="ev-more" ${tog(k)} aria-expanded="${o}" data-more="${esc(more)}" data-less="${esc(less)}">${o ? less : more}</button>` : ''}</div>`;
  };
  const cp = (k, lab) => `<button class="ib sm" data-a="evcopy" data-d="${k}:${e.id}" aria-label="${esc(lab)}" title="${esc(lab)}">${ic('copy', 14)}</button>`;

  /* ---- meta block: every fact once ---- */
  const row = (icn, k, v, cls) => `<div class="mr ${cls || ''}"><span class="k">${icn}${k}</span>${v}</div>`;
  const ro = inner => `<span class="v ro">${inner}</span>`;
  const stTxt = past ? [t('Записано', 'Recorded'), 'var(--green)'] : live ? [t('Идёт сейчас', 'In progress'), 'var(--red)'] : ph === 'soon' ? [t('Скоро начнётся', 'Starting soon'), 'var(--amber)']
    : ({ yes:[t('Вы идёте', 'You\'re going'), 'var(--green)'], maybe:[t('Под вопросом', 'Maybe'), 'var(--amber)'], no:[t('Вы отказались', 'Declined'), 'var(--red)'], wait:[t('Нужен ответ', 'Reply needed'), 'var(--t3)'] }[mine]);
  const rows = [];
  const dd = e.d - NOW.d, relDay = dd === 0 ? t('сегодня', 'today') : dd === 1 ? t('завтра', 'tomorrow') : dd === -1 ? t('вчера', 'yesterday') : dd > 0 ? t('через ' + dd + ' ' + ruN(dd, 'день', 'дня', 'дней'), 'in ' + dd + ' days') : t(-dd + ' ' + ruN(-dd, 'день', 'дня', 'дней') + ' назад', -dd + ' days ago');
  rows.push(row(ic('clock', 14), t('Время', 'Time'), allDay ? ro(`<span class="vt"><b>${esc(dayT)}</b> · ${t('весь день', 'all day')}</span><span class="ev-rel ${dd < 0 ? 'past' : ''}">${esc(relDay)}</span>`)
    : ro(`<span class="vt"><b>${esc(dayT)}</b> · ${hm(e.s)}–${hm(e.e)} · ${durText(e)}</span><span class="ev-rel ${past ? 'past' : ''}">${esc(ji.rel)}</span>`), 'full'));
  if (!plain) rows.push(row(ic('timer', 14), t('Статус', 'Status'), ro(`<i class="ev-d" style="background:${stTxt[1]}"></i><span class="vt">${stTxt[0]}</span>`)));
  rows.push(row(ic('cal', 14), t('Календарь', 'Calendar'), ro(`<i class="ev-d" style="background:${l.color}"></i><span class="vt">${esc(T(l.name))}</span>`)));
  if (e.org && !(plain && e.org === 'yakov' && (e.who || []).length < 2)) rows.push(row(ic('user', 14), t('Организатор', 'Organizer'), ro(`${av(e.org, 18)}<span class="vt">${esc(pn(e.org))}${e.org === 'yakov' ? t(' · вы', ' · you') : ''}</span>`)));
  if (e.rep) rows.push(row(svg('rep', 14), t('Повтор', 'Repeats'), ro(`<span class="vt">${esc(T(e.rep))}</span>`)));
  if (e.rem && !past && e.rem <= 30) rows.push(row(svg('bell', 14), t('Напоминание', 'Reminder'), ro(`<span class="vt">${t('за ' + e.rem + ' мин', e.rem + ' min before')}</span>`)));
  if (j && !past) {
    const near = (startMin(e) - nowMin()) <= 120, can = ji.canJoin;
    const lab = can || !near ? t('Подключиться', 'Join') : startsText(e);
    const hint = can ? '' : t('Кнопка станет активной за ' + JOIN_BEFORE + ' мин до начала', 'The button activates ' + JOIN_BEFORE + ' min before the start');
    rows.push(row(svg('vid', 14), t('Звонок', 'Call'), `${ro(`<span class="ev-pt" style="--pc:${P.c}">${svg('vid', 11)}</span><span class="vt">${esc(T(P.name))}</span>`)}${cp('link', t('Скопировать ссылку', 'Copy link'))}<span class="ev-sp"></span>`
      + (can ? `<a class="btn pri ev-joinbtn" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">${svg('vid', 14)}${t('Подключиться', 'Join')}</a>`
        : `<button class="btn pri ev-joinbtn" disabled aria-disabled="true" title="${esc(hint)}">${svg('vid', 14)}${esc(lab)}</button>`), 'full ev-jr'));
  } else if (j) {
    rows.push(row(svg('vid', 14), t('Звонок', 'Call'), ro(`<span class="ev-pt" style="--pc:${P.c}">${svg('vid', 11)}</span><span class="vt">${esc(T(P.name))}</span>`), 'full'));
  }
  if (e.room) rows.push(row(svg('pin', 14), t('Место', 'Place'), ro(`<span class="vt">${esc(T(e.room.name))}</span><span class="ev-mut">· ${esc(T(e.room.floor))}</span>`), 'full'));
  const meta = `<div class="mg">${rows.join('')}</div>`;

  /* ---- join details disclosure (upcoming) ---- */
  const kvr = (k, lab, val, shown) => val ? `<div class="ev-kvr"><small>${lab}</small><span title="${esc(val)}">${esc(shown || val)}</span>${cp(k, t('Копировать', 'Copy') + ': ' + lab)}</div>` : '';
  const joinData = (j && !past) ? fold('join', t('Данные для подключения', 'Connection details'), '', kvr('link', t('Ссылка', 'Link'), j.url, j.url.replace(/^https?:\/\//, ''))
    + kvr('mid', t('ID встречи', 'Meeting ID'), j.mid) + kvr('pass', t('Пароль', 'Passcode'), j.pass) + kvr('dial', t('Телефон', 'Dial-in'), j.dial), false, 'sm') : '';

  /* ---- agenda ---- */
  let cur = e.s;
  const plan = (e.plan || []).map(it => { const o = { it, st:cur }; cur += it.m / 60; return o; });
  const agenda = plan.length ? fold('plan', t('Повестка', 'Agenda'), durText(e), lw('plan', plan, (o, x) => `<li class="${x}"><span class="tm">${hm(o.st)}</span><span class="tx">${esc(T(o.it.t))}</span>${o.it.p ? av(o.it.p, 20) : '<span></span>'}<span class="mn">${minsText(o.it.m)}</span></li>`, 3, 'ol', 'ev-plan'), !past) : '';

  /* ---- participants: avatar row + counts in the header, full list inside ---- */
  const cnt = st => people.filter(p => rsOf(p) === st).length;
  const sumTxt = [cnt('yes') ? (past ? t(cnt('yes') + ' на встрече', cnt('yes') + ' attended') : t(cnt('yes') + ' идут', cnt('yes') + ' going')) : '', cnt('maybe') && !past ? t(cnt('maybe') + ' под вопросом', cnt('maybe') + ' maybe') : '', cnt('no') ? t(cnt('no') + (past ? ' не было' : ' не сможет'), cnt('no') + (past ? ' absent' : ' can\'t go')) : '', cnt('wait') ? t(cnt('wait') + ' без ответа', cnt('wait') + ' no reply') : ''].filter(Boolean).join(' · ');
  const att = (allDay || solo) && people.length < 2 ? '' : fold('ppl', t('Участники', 'Participants') + ' · ' + people.length, esc(sumTxt), `<div class="ev-att">${people.map(p => { const st = rsOf(p), sub = p === e.org ? t('Организатор', 'Organizer') : (ext[p] || ''); return `<div class="ev-p">${av(p, 28)}<div class="n"><b>${esc(pn(p))}${p === 'yakov' ? t(' · вы', ' · you') : ''}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div><span class="ev-rs ${st}">${st === 'yes' ? ic('check', 11, 'stroke-width="2.4"') : '<i></i>'}${esc(rsLab(st))}</span></div>`; }).join('')}</div>`, false, '', `<span class="stack">${people.slice(0, 4).map(p => av(p, 18)).join('')}</span>`);

  /* ---- Agent prep (upcoming) ---- */
  let prep = '';
  if (!past) {
    const pr = e.prep, bl = [];
    if (pr) {
      const li = (a, b) => a && a.length ? { b, h:a.map(x => `<li>${esc(T(x))}</li>`).join('') } : null;
      [li(pr.talk, t('Что обсудить', 'What to discuss')), li(pr.open, t('Открытые вопросы', 'Open questions')),
        pr.last && pr.last.length ? { b:t('Последние решения', 'Latest decisions'), h:pr.last.map(x => `<li>${esc(T(x.t))}${x.a ? ` <button class="ev-src" data-a="${x.a}" data-d="${x.d}">${t('Источник', 'Source')}</button>` : ''}</li>`).join('') } : null].forEach(x => x && bl.push(x));
    }
    prep = fold('prep', t('Подготовка от Agent', 'Agent prep'), '', bl.length
      ? `<div class="ev-prep">${ic('spark', 15)}<div class="bd">${lw('prep', bl, (x, c) => `<div class="ev-pb ${c}"><b>${x.b}</b><ul>${x.h}</ul></div>`, 2, 'div', 'ev-pbs')}</div></div>`
      : `<div class="ev-prep">${ic('spark', 15)}<div class="bd"><div class="ev-pb"><ul><li>${esc(T(e.agenda || bi('Agent подготовит повестку по связанным материалам.', 'Agent will prepare an agenda from the linked material.')))}</li></ul></div></div></div>`, true);
  }

  /* ---- past: summary + notes, action items, recording ---- */
  let summary = '', acts = '', recRow = '';
  if (past) {
    summary = fold('sum', t('Итоги', 'Summary'), t('заметки Agent', 'Agent notes'),
      `<p class="ev-sum">${esc(rec ? T(rec.sum) : t('Итогов нет: заметки по этой встрече не сохранились.', 'No summary: notes for this meeting were not saved.'))}</p>`
      + (rec && rec.notes && rec.notes.length ? lw('notes', rec.notes, (x, c) => `<li class="${c}">${esc(T(x))}</li>`, 2, 'ul', 'ev-notes') : ''), true);
    if (rec && rec.actions && rec.actions.length) acts = fold('acts', t('Задачи после встречи', 'Action items') + ' · ' + rec.actions.length, '', lw('acts', rec.actions, (a, c) => `<div class="ev-act ${c}">${av(a.p, 24)}<div class="tx"><b>${esc(T(a.n))}</b><small>${esc(pn(a.p))} · ${esc(T(a.due))}</small></div>${a.task ? `<button class="ev-src" data-a="opentask" data-d="${a.task}">${esc(TASK_KEYS[a.task] || a.task)}</button>` : ''}${a.ts !== undefined ? `<button class="ev-src" data-a="srccall" data-d="${a.ts}" title="${esc(t('Открыть в записи', 'Open in recording'))}">${svg('play', 10)}${fmtTs(a.ts)}</button>` : ''}</div>`, 3, 'div', 'ev-acts'), true);
    if (rec && rec.call) recRow = `<div class="ev-rec"><span class="ic">${svg('play', 14)}</span><div class="tx"><b>${t('Запись', 'Recording')} · ${esc(T(rec.dur))}</b><small>${t('Транскрипт и сводка', 'Transcript and summary')}</small></div><div class="bt"><button class="btn pri" data-a="srccall" data-d="14">${t('Открыть', 'Open')}</button><button class="btn" data-a="srccall" data-d="12">${t('Транскрипт', 'Transcript')}</button><button class="btn" data-a="callsum" data-d="${rec.call}">${t('Сводка', 'Summary')}</button></div></div>`;
  }

  /* ---- materials + linked items (data-a hooks kept) ---- */
  const KIND = { task:['tasks', 'opentask', t('Задача', 'Task')], call:['phone', 'srccall', t('Звонок', 'Call')], rec:['phone', 'callsum', t('Запись', 'Recording')], doc:['doc', 'fdoc', t('Документ', 'Doc')], mail:['mail', 'mopen', t('Письмо', 'Email')], chat:['hash', 'chatopen', t('Канал', 'Channel')] };
  const lk = (L, x) => {
    const m = KIND[L.k]; if (!m) return '';
    let icn = m[0], sub = m[2];
    if (L.k === 'doc') { const f = findNode(S, L.id); if (f && f.node) { if (f.node.kind === 'xls') { icn = 'xls'; sub = t('Таблица', 'Sheet'); } sub += ' · ' + pn(f.node.owner) + ' · ' + T(f.node.size); } }
    return `<button class="gm-card ev-lk ${x}" data-a="${m[1]}" data-d="${L.id}"><span class="ic">${ic(icn, 18)}</span><div><b>${esc(T(L.l))}</b><span class="s">${esc(sub)}</span></div><span style="flex:1"></span>${ic('arrow', 12)}</button>`;
  };
  const allLinks = (e.links || []).filter(x => x.pre).concat((e.links || []).filter(x => !x.pre)).filter(x => KIND[x.k]);
  const mats = allLinks.length ? fold('mats', t('Материалы', 'Materials') + ' · ' + allLinks.length, '', lw('mats', allLinks, lk, 3, 'div', 'ev-lks'), !past) : '';

  const rs = (k, ru, en) => `<button class="btn ${mine === k ? 'ok' : ''}" data-a="rsvp" data-d="${k}" aria-pressed="${mine === k}">${mine === k ? ic('check', 13, 'stroke-width="2"') : ''}${t(ru, en)}</button>`;
  const descr = plain && e.agenda ? fold('desc', t('Описание', 'Details'), '', `<p class="ev-sum">${esc(T(e.agenda))}</p>`, true) : '';
  const body = plain ? [descr, att, mats] : past ? [summary, acts, recRow, att, agenda, mats] : [joinData, agenda, att, prep, mats];
  const html = `
    <div class="dr-h"><div class="crumb">${ic('cal', 14)}<span>${t('Календарь', 'Calendar')}</span>${ic('chr', 11)}<span>${esc(dayT)}</span></div><span style="flex:1"></span>
      ${ctx.bmBtn ? ctx.bmBtn('ev', e.id) : ''}<button class="ib sm" data-a="drawer-close" aria-label="${esc(t('Закрыть', 'Close'))}">${ic('x', 14)}</button></div>
    <div class="dr-body ev-dr" data-sc="drawer">
      <h2 class="dr-title">${esc(T(e.title))}</h2>
      ${meta}
      ${body.join('')}
    </div>
    ${past || plain ? '' : `<div class="dr-f"><div class="gm-rsvp" role="group" aria-label="${esc(t('Ответ на приглашение', 'Your response'))}">${rs('yes', 'Иду', 'Going')}${rs('maybe', 'Под вопросом', 'Maybe')}${rs('no', 'Не смогу', 'Can\'t go')}</div></div>`}`;
  if (ctx.el) ctx.el.innerHTML = html;
  return html;
}

/* =====================================================================
   3. CALLS
   ===================================================================== */
const CALLS_LIST = [
  { id:'standup', title:bi('Утренний стендап', 'Morning standup'), date:bi('3 ноября 2026', 'November 3, 2026'), time:'9:48', dur:1080, durLabel:bi('18 мин', '18 min'),
    speakers:['yakov', 'timofey', 'yulia', 'valentina'], sbIcon:'phone', chan:'int', proj:'q4',
    summary:[
      { ts:21, text:bi('Песочница для Northpeak будет готова к четвергу; доступы уйдут сразу после согласования юристов.', 'The Northpeak sandbox will be ready by Thursday; access goes out right after legal signs off.') },
      { ts:38, text:bi('Пресс-релиз переносится на 18 ноября, пресс-кит обновляется сегодня.', 'The press release moves to November 18; the press kit is updated today.') },
      { ts:52, text:bi('Лендинг с финальным текстом уйдёт на стейджинг сегодня вечером, пилот стартует в понедельник.', 'The landing page with final copy goes to staging tonight; the pilot kicks off Monday.') },
    ],
    tasks:[
      { n:bi('Выдать доступы к песочнице', 'Grant sandbox access'), short:bi('Выдать доступы к песочнице', 'Grant sandbox access'), due:bi('чт', 'Thu'), day:5, p:'timofey', ts:21, q:bi('«Доступы отправлю, как только юристы согласуют»', '"I\'ll send the access as soon as legal signs off"') },
      { n:bi('Обновить пресс-кит и дату релиза', 'Update press kit and release date'), due:bi('сегодня', 'today'), day:3, p:'yulia', ts:38, q:bi('«Сегодня обновляю пресс-кит»', '"Updating the press kit today"') },
      { n:bi('Выложить лендинг на стейджинг', 'Deploy the landing page to staging'), due:bi('сегодня', 'today'), day:3, p:'valentina', ts:52, q:bi('«Сегодня вечером выложу на стейджинг»', '"I\'ll push it to staging tonight"') },
    ],
    files:[
      { id:'d-plan', icon:'doc', label:bi('План запуска Q4', 'Q4 Launch Plan'), meta:bi('Запуск Q4 / Презентация и PR', 'Q4 Launch / Deck & PR') },
      { id:'d-sandbox', icon:'doc', label:bi('Требования к песочнице', 'Sandbox requirements'), meta:bi('Запуск Q4 / Пилот Northpeak', 'Q4 Launch / Northpeak Pilot') },
      { id:'d-press', icon:'doc', label:bi('Пресс-кит · v3', 'Press kit · v3'), meta:bi('Обновлён сегодня · Юлия', 'Updated today · Yulia') },
    ],
    mentions:[
      { k:'mail', id:'dana', label:bi('Письмо Даны «План запуска Q4»', 'Dana\'s email "Q4 launch plan"'), meta:bi('Почта · сегодня 14:24', 'Mail · today 14:24') },
      { k:'chat', id:'launch', label:bi('#запуск', '#launch'), meta:bi('Канал · 2 новых', 'Channel · 2 unread') },
      { k:'task', id:'t1', label:bi('GAR-142 · Отправить Дане план запуска', 'GAR-142 · Send Dana the launch plan'), meta:bi('Срочный · Завтра', 'Urgent · Tomorrow') },
      { k:'cal', id:'ev-sandbox', label:bi('Сдача песочницы Northpeak', 'Northpeak sandbox handoff'), meta:bi('Чт, 5 нояб. · 14:00', 'Thu, Nov 5 · 14:00') },
    ],
    utt:[
      { p:'yakov', ts:12, text:bi('Всем доброе утро. Сначала один вопрос: песочница для Northpeak готова?', 'Good morning everyone. First question: is the sandbox for Northpeak ready?') },
      { p:'timofey', ts:21, text:bi('Да, к четвергу будет готова, до старта пилота. Доступы отправлю, как только юристы согласуют.', 'Yes, it will be ready by Thursday, before the pilot starts. I\'ll send the access as soon as legal signs off.') },
      { p:'yulia', ts:38, text:bi('Тогда я переношу пресс-релиз на 18-е и сегодня обновляю пресс-кит.', 'Then I\'m moving the press release to the 18th and updating the press kit today.') },
      { p:'valentina', ts:52, text:bi('Текст лендинга финальный. Сегодня вечером выложу на стейджинг.', 'The landing page copy is final. I\'ll push it to staging tonight.') },
      { p:'yakov', ts:69, text:bi('Отлично, тогда фиксируем: пилот стартует в понедельник, я вернусь к вам с датами.', 'Great, then we lock it in: the pilot starts on Monday, I\'ll get back to you with dates.') },
    ] },
  { id:'review', title:bi('Ревью дизайна онбординга', 'Onboarding design review'), date:bi('2 ноября 2026', 'November 2, 2026'), time:'15:10', dur:1500, durLabel:bi('25 мин', '25 min'),
    speakers:['valentina', 'timofey', 'yakov'], sbIcon:'phone', chan:'ch1', proj:'plat',
    summary:[
      { ts:8, text:bi('Четыре экрана онбординга приняты: приветствие, почта, календарь и приглашение команды.', 'Four onboarding screens accepted: welcome, mail, calendar, and team invite.') },
      { ts:48, text:bi('В карточке тарифов нужно поправить вертикальные отступы и адаптив на мобильных.', 'Pricing card vertical spacing and mobile layout need fixes.') },
      { ts:96, text:bi('Подключение календаря сокращаем до одной кнопки; тексты тарифов Тимофей вычитает до среды.', 'Calendar onboarding becomes a single CTA; Timofey proofreads pricing copy by Wednesday.') },
    ],
    tasks:[
      { n:bi('Поправить отступы в карточке тарифов', 'Fix spacing on the pricing card'), due:bi('ср', 'Wed'), day:4, p:'valentina', ts:48, q:bi('«Отступы поправлю до завтра»', '"I\'ll fix the spacing by tomorrow"') },
      { n:bi('Упростить шаг подключения календаря', 'Simplify calendar connection step'), due:bi('чт', 'Thu'), day:5, p:'valentina', ts:63, q:bi('«Заодно упрощу шаг с календарём до одной кнопки»', '"Simplify the calendar step to one button"') },
      { n:bi('Вычитать тексты страницы тарифов', 'Proofread pricing page copy'), due:bi('ср', 'Wed'), day:4, p:'timofey', ts:96, q:bi('«Тексты вычитаю до среды»', '"I\'ll proofread the copy by Wednesday"') },
    ],
    files:[
      { id:'d-onb', icon:'doc', label:bi('Экраны онбординга', 'Onboarding screens'), meta:bi('Дизайн-система · Валентина', 'Design System · Valentina') },
      { id:'d-price', icon:'doc', label:bi('Тексты страницы тарифов', 'Pricing page copy'), meta:bi('Дизайн-система · Тимофей', 'Design System · Timofey') },
    ],
    mentions:[
      { k:'chat', id:'design', label:bi('#дизайн', '#design'), meta:bi('Канал · обсуждение макетов', 'Channel · mockup thread') },
      { k:'cal', id:'ev-design', label:bi('Дизайн-ревью онбординга', 'Onboarding design review'), meta:bi('Ср, 4 нояб. · 11:00', 'Wed, Nov 4 · 11:00') },
      { k:'task', id:'t3', label:bi('GAR-138 · Исправить оплату на тарифах', 'GAR-138 · Fix pricing checkout'), meta:bi('Высокий · 6 нояб.', 'High · Nov 6') },
    ],
    utt:[
      { p:'valentina', ts:8, text:bi('Показываю четыре экрана онбординга: приветствие, почта, календарь и приглашение команды.', 'Showing four onboarding screens: welcome, mail, calendar and inviting the team.') },
      { p:'timofey', ts:48, text:bi('На карточке тарифов отступы плывут, особенно на мобильном.', 'Spacing on the pricing card drifts, especially on mobile.') },
      { p:'valentina', ts:63, text:bi('Да, поправлю до завтра и заодно упрощу шаг с календарём до одной кнопки.', 'Yes, I\'ll fix it by tomorrow and simplify the calendar step to one button.') },
      { p:'yakov', ts:96, text:bi('Отлично. Тимофей, тексты на тарифах вычитаешь до среды?', 'Great. Timofey, can you proofread the pricing copy by Wednesday?') },
      { p:'timofey', ts:104, text:bi('Да, вычитаю до среды и сразу отдам Валентине в макет.', 'Yes, I\'ll proofread by Wednesday and hand it straight to Valentina.') },
    ] },
  { id:'client', title:bi('Звонок с Northpeak', 'Northpeak client call'), date:bi('30 октября 2026', 'October 30, 2026'), time:'12:00', dur:1980, durLabel:bi('33 мин', '33 min'),
    speakers:['yakov', 'dana', 'sam', 'timofey'], sbIcon:'globe', chan:'ext', proj:'q4',
    summary:[
      { ts:14, text:bi('Northpeak подтвердил старт пилота на 40 человек при условии изолированной песочницы и SSO.', 'Northpeak confirmed a 40-seat pilot contingent on an isolated sandbox and SSO.') },
      { ts:402, text:bi('Дана ждёт итоговый план запуска Q4, смету видеозаставки и список выступающих до пятницы.', 'Dana needs the final Q4 launch plan, intro video budget, and presenter list by Friday.') },
      { ts:1100, text:bi('По NDA открыты два пункта (хранение логов и SLA) — Сэм вернётся с ответом юристов.', 'Two NDA clauses remain open (log retention and SLA) — Sam will return with legal\'s sign-off.') },
    ],
    tasks:[
      { n:bi('Подготовить песочницу с SSO для Northpeak', 'Prepare SSO sandbox for Northpeak'), due:bi('чт', 'Thu'), day:5, p:'timofey', ts:640, q:bi('«Песочницу с SSO соберём к четвергу»', '"We\'ll have the SSO sandbox by Thursday"') },
      { n:bi('Согласовать правки NDA с Сэмом Окафором', 'Finalize NDA edits with Sam Okafor'), due:bi('ср', 'Wed'), day:4, p:'yakov', ts:1100, q:bi('«По договору остались два пункта, вернусь с юристами»', '"Two contract clauses are open, I\'ll check with legal"') },
    ],
    files:[
      { id:'d-nda', icon:'doc', label:bi('NDA и согласование юристов', 'NDA & legal sign-off'), meta:bi('Пилот Northpeak · 2 правки', 'Northpeak Pilot · 2 edits') },
      { id:'d-budget', icon:'xls', label:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx'), meta:bi('Итого 510 тыс. ₽', 'Total ₽510k') },
      { id:'d-plan', icon:'doc', label:bi('План запуска Q4', 'Q4 Launch Plan'), meta:bi('Запуск Q4 / Презентация и PR', 'Q4 Launch / Deck & PR') },
    ],
    mentions:[
      { k:'mail', id:'sam', label:bi('Письмо Сэма Окафора по NDA', 'Sam Okafor\'s email on NDA'), meta:bi('Почта · юристы', 'Mail · legal') },
      { k:'chat', id:'northpeak', label:bi('#northpeak-пилот', '#northpeak-pilot'), meta:bi('Канал пилота', 'Pilot channel') },
      { k:'cal', id:'ev-dana', label:bi('Ревью плана запуска Q4', 'Q4 launch plan review'), meta:bi('Пт, 6 нояб. · 11:00', 'Fri, Nov 6 · 11:00') },
      { k:'task', id:'t1', label:bi('GAR-142 · Отправить Дане план запуска', 'GAR-142 · Send Dana the launch plan'), meta:bi('Срочный · Завтра', 'Urgent · Tomorrow') },
    ],
    utt:[
      { p:'dana', ts:14, text:bi('Спасибо, что нашли время. Мы готовы стартовать пилот на 40 человек, но нужны SSO и отдельная песочница.', 'Thanks for making time. We\'re ready to start the 40-seat pilot, but we need SSO and a separate sandbox.') },
      { p:'yakov', ts:60, text:bi('Понял. Тимофей, сможем собрать отдельный тенант к началу следующей недели?', 'Understood. Timofey, can we spin up an isolated tenant by early next week?') },
      { p:'dana', ts:402, text:bi('И пришлите, пожалуйста, итоговый план запуска Q4 со сметой до пятницы — мне нужно показать руководству.', 'And please send the final Q4 launch plan with budget by Friday — I need to share it with leadership.') },
      { p:'timofey', ts:640, text:bi('Песочницу с SSO соберём к четвергу, сразу после апрува юристов выдам доступы.', 'We\'ll have the SSO sandbox ready by Thursday and send credentials right after legal approves.') },
      { p:'sam', ts:1100, text:bi('По NDA остались два пункта — хранение логов и SLA. Вернусь с финальным текстом от наших юристов завтра.', 'Two NDA clauses are open — log retention and SLA. I\'ll come back with our legal team\'s final text tomorrow.') },
    ] },
];

/* =====================================================================
   4. OVERLAYS
   ===================================================================== */
function renderQuickMenu(ctx) {
  const { t, ic } = H(ctx);
  const it = (icn, a, label, kbd) => `<button class="gm-pi" data-a="${a}"><span class="ic">${ic(icn, 15)}</span><span class="tx">${label}</span>${kbd ? `<kbd>${kbd}</kbd>` : ''}</button>`;
  const pos = ctx.pos || { left:68, top:96 };
  return `<div class="gm-ov clear" data-a="ovclose"><div class="gm-pop" style="left:${pos.left}px;top:${pos.top}px;width:240px">
    ${it('tasks', 'qm-task', t('Новая задача', 'New task'))}${it('mail', 'qm-mail', t('Новое письмо', 'New email'))}${it('draft', 'fnew', t('Новый файл', 'New file'))}${it('cal', 'calnew', t('Новая встреча', 'New meeting'))}
    <div style="height:1px;background:var(--s5,#262626);margin:4px 6px"></div>${it('search', 'spot', t('Поиск', 'Search'), '⌘K')}</div></div>`;
}

/* «Создать» menu of the Files section (sidebar button, top bar, empty states). Same popover style as the quick menu.
   The target is the open folder (or the folder of the open file); without one the item lands in the root. */
function renderCreateMenu(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const f = S.folderId ? findNode(S, S.folderId) : null;
  const fol = f && f.node.type === 'folder' ? f.node : null;
  const where = fol ? t('В папке «' + T(fol.name) + '»', 'In “' + T(fol.name) + '”') : t('В корне', 'In the root');
  const p = S.fcpos || { left:68, top:96, width:252 };
  const it = (icn, a, label, hint) => `<button class="gm-pi" role="menuitem" data-a="${a}"><span class="ic">${ic(icn, 15)}</span><span class="tx">${label}<span>${hint}</span></span></button>`;
  return `<div class="gm-ov clear" data-a="ovclose"><div class="gm-pop gm-cm" role="menu" aria-label="${esc(t('Создать', 'Create'))}" style="left:${p.left}px;top:${p.top}px;width:${p.width}px">
    <div class="ph" title="${esc(where)}">${esc(where)}</div>
    ${it('doc', 'fnew', t('Файл', 'File'), t('Страница с текстом', 'A page with text'))}
    ${it('folder', 'fnewfolder', t('Папка', 'Folder'), t('Для группировки файлов', 'To group your files'))}
    <div class="gm-sep"></div>
    ${it('up', 'fupload', t('Загрузить файл', 'Upload a file'), t('С вашего компьютера', 'From your computer'))}
  </div></div>`;
}
(function bindCreateKeys() {
  if (window.__gmFcBound) return; window.__gmFcBound = true;
  const items = () => [...document.querySelectorAll('.gm-cm [role="menuitem"]')];
  const focusAnchor = () => { const a = FC_ANCHOR && FC_ANCHOR.isConnected ? FC_ANCHOR : document.querySelector('[data-a="fcreate"]'); if (a) a.focus(); };
  document.addEventListener('keydown', e => {
    const S = FSTATE; if (!S || S.overlay !== 'fcreate') return;
    const its = items(); if (!its.length) return;
    const i = its.indexOf(document.activeElement), n = its.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); its[(i + 1) % n].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); its[(i - 1 + n) % n].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); its[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); its[n - 1].focus(); }
    else if (e.key === 'Tab') { e.preventDefault(); const ov = document.querySelector('.gm-ov[data-a="ovclose"]'); if (ov) ov.click(); setTimeout(focusAnchor, 0); }
    else if (e.key === 'Escape') setTimeout(focusAnchor, 0);   /* app.js closes the overlay; focus goes back to the button */
  }, true);
  /* inline rename of a freshly created folder (sidebar row, or the page title when the sidebar is hidden) */
  const finish = (inp, cancel, inPlace) => {
    const S = FSTATE; if (!S || S.frename == null) return;
    const id = S.frename; S.frename = null;
    const v = cancel ? '' : (inp.value || '').trim();
    if (v && window.GARRY_ED) window.GARRY_ED.setName(S, id, v);
    const fnode = findNode(S, id), nm = fnode ? Lx(fnode.node.name) : v, isDoc = !!fnode && fnode.node.type === 'doc';
    if (!inPlace) {
      if (FRENDER) FRENDER();
      const b = document.querySelector('#sb .si[data-d="' + id + '"]'); if (b) b.focus();
      return;
    }
    const ren = inp.closest('.si.ren');
    if (ren) {
      const b = document.createElement('button');
      b.className = 'si' + ((isDoc ? S.fileId === id : S.folderId === id && !S.fileId) ? ' on' : ''); b.dataset.a = isDoc ? 'fdoc' : 'fopen'; b.dataset.d = id; b.title = nm;
      while (ren.firstChild) b.appendChild(ren.firstChild);
      const sp = document.createElement('span'); sp.textContent = nm; inp.replaceWith(sp); ren.replaceWith(b);
    } else {
      const h1 = document.createElement('h1'); h1.className = 'gm-h1'; h1.textContent = nm; (inp.closest('h1') || inp).replaceWith(h1);
    }
    if (S.folderId === id && !S.fileId) document.querySelectorAll('.gm-crumbs b').forEach(b => { b.textContent = nm; });
    /* a blur usually comes from a mouse press: re-render once the click has landed (or shortly after, when nothing was clicked) */
    clearTimeout(pend); pend = setTimeout(flush, 600);
  };
  let pend = 0;
  const flush = () => { if (!pend) return; clearTimeout(pend); pend = 0; if (FRENDER) FRENDER(); };
  document.addEventListener('click', () => { if (pend) setTimeout(flush, 0); });
  document.addEventListener('keydown', e => {
    const tg = e.target; if (!tg || tg.id !== 'frn') return;
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!(tg.value || '').trim()) { tg.classList.add('bad'); return; } finish(tg, false, false); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(tg, true, false); }
  }, true);
  document.addEventListener('focusout', e => { if (e.target && e.target.id === 'frn') finish(e.target, false, true); }, true);
})();

function renderSettingsModal(ctx) {
  const { S, t, ic } = H(ctx); ensureState(S);
  const lang = H(ctx).lang, st = S.settings;
  const seg = (key, opts) => `<span class="gm-seg">${opts.map(([v, label]) => `<button class="${v === key.cur ? 'on' : ''}" data-a="setopt" data-d="${key.name}:${v}">${label}</button>`).join('')}</span>`;
  const row = (title, sub, ctl) => `<div class="gm-set"><div><b style="font-weight:500">${title}</b><small>${sub}</small></div><span class="sp"></span>${ctl}</div>`;
  return `<div class="gm-ov" data-a="ovclose"><div class="gm-modal">
    <div class="gm-mh">${ic('settings', 16)}${t('Настройки', 'Settings')}<span class="sp"></span><button class="ib sm" data-a="ovclose" title="${t('Закрыть', 'Close')}" data-tip-kbd="Esc" aria-label="${t('Закрыть', 'Close')}">${ic('x', 14)}</button></div>
    <div class="gm-mb">
      ${row(t('Язык', 'Language'), t('Интерфейс и демо-данные', 'Interface and demo data'), seg({ name:'lang', cur:lang }, [['ru', 'Русский'], ['en', 'English']]))}
      ${row(t('Плотность', 'Density'), t('Размер строк в списках', 'Row size in lists'), seg({ name:'density', cur:st.density }, [['normal', t('Обычная', 'Comfortable')], ['compact', t('Компактная', 'Compact')]]))}
      ${row(t('Автосводки Agent', 'Agent auto-briefs'), t('Готовить сводку к встречам и письмам', 'Prepare briefs for meetings and emails'), seg({ name:'auto', cur:st.auto ? 'on' : 'off' }, [['on', t('Вкл', 'On')], ['off', t('Выкл', 'Off')]]))}
      ${row(t('Тур по Garry', 'Garry tour'), t('Короткий обзор разделов', 'A short walkthrough of the sections'), `<button class="btn" data-a="tour">${t('Показать', 'Show')}</button>`)}
    </div></div></div>`;
}

const COMPOSE_FILES = [
  { id:'d-plan', icon:'doc', name:bi('План запуска Q4', 'Q4 Launch Plan') },
  { id:'d-budget', icon:'xls', name:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx') },
  { id:'d-nda', icon:'doc', name:bi('NDA Northpeak', 'Northpeak NDA') },
  { id:'d-press', icon:'doc', name:bi('Пресс-релиз', 'Press release') },
];
function renderComposeModal(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const c = S.compose;
  const files = c.files || [];
  const chips = files.map(id => {
    const f = COMPOSE_FILES.find(x => x.id === id);
    if (!f) return '';
    return `<span class="cmp-chip">${ic(f.icon, 13)}<b>${esc(T(f.name))}</b><button data-a="cmpx" data-d="${id}" aria-label="${esc(t('Убрать', 'Remove'))}">${ic('x', 11)}</button></span>`;
  }).join('');
  const pick = c.pick ? `<div class="cmp-pick">${COMPOSE_FILES.map(f => `<button class="gm-pi" data-a="cmpatt" data-d="${f.id}"><span class="ic">${ic(f.icon, 15)}</span><span class="tx">${esc(T(f.name))}</span>${files.includes(f.id) ? ic('check', 13) : ''}</button>`).join('')}</div>` : '';
  return `<div class="gm-ov clear" style="align-items:flex-end;justify-content:flex-end;padding:0 24px 24px;pointer-events:none"><div class="gm-modal" style="pointer-events:auto;width:min(520px,92vw)">
    <div class="gm-mh">${ic('mail', 16)}${t('Новое письмо', 'New email')}<span class="sp"></span><button class="ib sm" data-a="cmpclose" title="${t('Закрыть', 'Close')}" data-tip-kbd="Esc" aria-label="${t('Закрыть', 'Close')}">${ic('x', 14)}</button></div>
    <div class="gm-mb">
      <div class="gm-f"><label>${t('Кому', 'To')}</label><input data-in="cmpto" aria-label="${t('Кому', 'To')}" value="${esc(c.to)}" placeholder="dana@northpeak.com" autocomplete="off"></div>
      <div class="gm-f"><label>${t('Тема', 'Subject')}</label><input data-in="cmpsubj" aria-label="${t('Тема', 'Subject')}" value="${esc(c.subj)}" autocomplete="off"></div>
      <textarea class="gm-ta" data-in="cmpbody" aria-label="${t('Текст', 'Message')}" placeholder="${esc(t('Текст', 'Message'))}">${esc(c.body)}</textarea>
      ${chips ? `<div class="cmp-atts">${chips}</div>` : ''}
      ${pick}
    </div>
    <div class="gm-mf"><button class="ib ${c.pick ? 'on' : ''}" data-a="cmpclip" title="${esc(t('Прикрепить файл', 'Attach a file'))}">${ic('clip', 15)}</button><span class="sp"></span><button class="btn" data-a="cmpdraft">${t('В черновики', 'Save draft')}</button><button class="btn pri" data-a="cmpsend">${ic('send', 13)}${t('Отправить', 'Send')}</button></div>
  </div></div>`;
}

const DOWNLOADS = [
  { n:bi('План запуска Q4.pdf', 'Q4 launch plan.pdf'), s:bi('1,2 МБ · сегодня', '1.2 MB · today'), icon:'doc', open:'d-plan' },
  { n:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx'), s:bi('84 КБ · сегодня', '84 KB · today'), icon:'xls', open:'d-budget' },
  { n:bi('Видеозаставка_v2.mp4', 'Video_intro_v2.mp4'), s:bi('48 МБ · вчера', '48 MB · yesterday'), icon:'phone', open:'d-press' },
];
function renderDownloadsPop(ctx) {
  const { t, T, esc, ic } = H(ctx);
  const pos = ctx.pos || { left:68, bottom:56 };
  return `<div class="gm-ov clear" data-a="ovclose"><div class="gm-pop" style="left:${pos.left}px;bottom:${pos.bottom}px">
    <div class="ph">${t('Недавние загрузки', 'Recent downloads')}</div>
    ${DOWNLOADS.map(d => `<button class="gm-pi" data-a="fdoc" data-d="${d.open}"><span class="ic">${ic(d.icon, 16)}</span><span class="tx">${esc(T(d.n))}<span>${T(d.s)}</span></span>${ic('arrow', 12)}</button>`).join('')}</div></div>`;
}

/* ---------- export ---------- */
window.GARRY_MODS = {
  ensureState, createDoc, createFolder, renderCreateMenu, findNode, pathTo, fullTree, docRecap, docHtml,
  FILES_TREE, favDocs, renderFilesSb, renderFilesView, filesAction, filesSearch, focusFilesSearch,
  CAL_LAYERS, EVENTS0, renderCalSb, renderCalView, renderEventDrawer, dayIndex, dayEvents, dayDots, calInvalidate, layOn,
  /* calendar dates: calPatch(S, 'YYYY-MM-DD') -> state patch · calStep(S, ±1) · calToday(S) · calTitle(S) · calAutoScroll(S) · dTxt(key, short|long|full|wd|mon) · dNum/dFromNum (event.d <-> key) */
  calPatch, calStep, calToday, calTitle, calAutoScroll, calKeys, dTxt, dParse, dNum, dFromNum, dAdd, dDow, dMonthAdd, dMonthStart, dWeekStart, evKey,
  /* meetings API (Home popovers): eventById(id[,S]) · joinInfo(idOrEvent[,S]) -> {phase:'past|live|soon|future', canJoin, url, provider, providerName,
     meetingId, passcode, dial, room, rel, startsText, minsToStart, time, ...} · nextMeeting([S]) -> {event, join} · copyField(S,id,kind) · NOW · JOIN_BEFORE */
  eventById, joinInfo, nextMeeting, copyField, evPhase, relLabel, NOW, JOIN_BEFORE,
  CALLS_LIST,
  DOWNLOADS, renderQuickMenu, renderSettingsModal, renderComposeModal, renderDownloadsPop,
};

/* ---------------------------------------------------------------------
   WIRING CONTRACT (for app.js)
   State (via ensureState): fileId, folderId, openFolders{}, userDocs[], docNotes{}, docChecks{},
     calDate, calView, calMonth, calFocus, calLayers{}, calEvent, rsvp{}, userEvents[], callId, settings{density,auto,scen},
     compose{to,subj,body}, overlay (null|'quick'|'settings'|'compose'|'downloads').
   data-a actions emitted:
     files:  ftoggle d=folderId | fopen d=folderId (sets folderId, fileId=null) | fdoc d=docId (sets fileId, folderId=parent)
             fhome (fileId=null, folderId='f-q4') | fback (fileId=null) | fnew (createDoc(S,S.folderId)) | fcheck d="docId:idx"
             fcreate (opens overlay 'fcreate': Файл=fnew · Папка=fnewfolder → createFolder + inline rename · Загрузить=fupload)
     cal:    calday d=YYYY-MM-DD | caltoday | calstep d=±1 | calmon d=±1 | calview d=day|week|month | calopenday d=key | callayer d=layerId | calev d=eventId (S.calEvent=id; open #drawer via renderEventDrawer({...,el}))
             calnew (quick-add) | rsvp d=yes|maybe|no (S.rsvp[S.calEvent]=d)
     overlays: ovclose | setopt d="lang|density|auto|scen:value" | qm-task | qm-mail | cmpsend | cmpdraft | cmpclose
     reused existing: opentask, mopen, srccall, drawer-close, spot, stub
   data-in inputs: docnote (data-d=docId -> S.docNotes[id]), cmpto, cmpsubj, cmpbody.
   Calls: CALLS_LIST[i] = {id,title,date,time,dur,durLabel,speakers,summary[],tasks[],utt[]}; S.callId selects.
--------------------------------------------------------------------- */
})();
