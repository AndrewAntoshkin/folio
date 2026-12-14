/* Garry prototype — extension modules: nested files, week calendar, multi-call data, overlays.
   Exposes window.GARRY_MODS. All render* functions are pure: (ctx) => HTML string.
   ctx = { S, t, T, esc, ic, av, pn, tag, PROJ, el? }  (helpers from app.js; S = app state)
   Delegated actions (data-a / data-d) are documented in README block at the bottom of this file. */
(() => {
'use strict';

/* ---------- ctx helpers (fall back to sane defaults when app.js omits them) ---------- */
const H = ctx => {
  const lang = ctx.lang || (new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru');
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
.gm-crumbs b{color:var(--t1,#f2f2f2);font-weight:500}
.gm-wrap{max-width:860px;margin:0 auto;padding:28px 32px 90px}
.gm-h1{font-size:26px;font-weight:600;letter-spacing:-.02em;margin:0 0 6px;color:var(--t1,#f2f2f2)}
.gm-meta{display:flex;flex-wrap:wrap;align-items:center;gap:14px;font-size:12.5px;color:var(--t3);margin-bottom:18px}
.gm-meta span{display:inline-flex;align-items:center;gap:6px}
.gm-badge{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 9px;border-radius:11px;font-size:12px;background:var(--s4,#202020);color:var(--t2,#d4d4d4)}
.gm-badge i{width:7px;height:7px;border-radius:50%;background:var(--c,#4c8df6)}
.gm-strip{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:12px;background:var(--s3,#1c1c1c);border:1px solid var(--s5,#262626);margin-bottom:22px;font-size:13px;line-height:1.5;color:var(--t2,#d4d4d4)}
.gm-strip>svg{flex:none;margin-top:2px;color:var(--blue,#4c8df6)}.gm-strip b{display:block;color:var(--t1,#f2f2f2);font-weight:500;margin-bottom:2px}
.gm-sec{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--t3);margin:24px 0 10px;display:flex;align-items:center;gap:8px}
.gm-sec .sp{flex:1}
.gm-p{font-size:14px;line-height:1.6;color:var(--t2,#d4d4d4);margin:0 0 10px}
.gm-note{width:100%;min-height:96px;resize:vertical;border-radius:12px;background:var(--s2,#171717);border:1px solid var(--s5,#262626);color:var(--t1,#f2f2f2);font:inherit;font-size:14px;line-height:1.6;padding:12px 14px;outline:none}
.gm-note:focus{border-color:var(--blue,#4c8df6)}
.gm-check{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;font-size:14px;color:var(--t1,#f2f2f2);cursor:pointer;width:100%;text-align:left}
.gm-check:hover{background:var(--s3,#1c1c1c)}
.gm-check .cb{width:16px;height:16px;border-radius:5px;border:1.5px solid var(--t3);display:grid;place-items:center;flex:none;color:transparent}
.gm-check.done .cb{background:var(--green,#22c55e);border-color:var(--green,#22c55e);color:#fff}
.gm-check.done .tx{color:var(--t3);text-decoration:line-through}.gm-check .tx{flex:1}.gm-check .dt{font-size:12px;color:var(--t3)}
.gm-links{display:flex;flex-wrap:wrap;gap:8px}
.gm-table{width:100%;border-collapse:collapse;font-size:14px}
.gm-table th{font-size:12px;font-weight:500;color:var(--t3);text-align:left;padding:8px 12px;border-bottom:1px solid var(--s5,#262626)}
.gm-table td{padding:11px 12px;border-bottom:1px solid var(--s4,#202020);color:var(--t1,#f2f2f2)}
.gm-table .r{text-align:right;font-variant-numeric:tabular-nums}.gm-table tr.tot td{font-weight:600;border-bottom:0;background:var(--s3,#1c1c1c)}
.gm-table td .who{display:inline-flex;align-items:center;gap:8px;color:var(--t2,#d4d4d4)}
.gm-q{border-left:2px solid var(--blue,#4c8df6);padding:2px 0 2px 14px;margin:0 0 12px;color:var(--t2,#d4d4d4);font-size:14px;line-height:1.55}
.gm-q small{display:block;color:var(--t3);margin-top:2px;font-size:12px}
.gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.gm-card{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:var(--s3,#1c1c1c);border:1px solid var(--s5,#262626);text-align:left;color:var(--t1,#f2f2f2);width:100%}
.gm-card:hover{background:var(--s4,#202020)}.gm-card .ic{color:var(--t3)}.gm-card b{display:block;font-weight:500;font-size:14px}.gm-card span.s{font-size:12px;color:var(--t3)}
.gm-frow{display:grid;grid-template-columns:22px 1fr auto auto;gap:12px;align-items:center;padding:10px 12px;border-radius:10px;width:100%;text-align:left;color:var(--t1,#f2f2f2);font-size:14px}
.gm-frow:hover{background:var(--s3,#1c1c1c)}.gm-frow .s{font-size:12px;color:var(--t3)}.gm-frow .ic{color:var(--t3)}
.gm-tree .gm-node{display:flex;align-items:center;gap:2px;width:100%}
.gm-tree .gm-chev{width:20px;height:24px;display:grid;place-items:center;color:var(--t3);border-radius:6px;flex:none}
.gm-tree .gm-chev:hover{background:var(--s5,#262626)}.gm-tree .gm-chev.sp{pointer-events:none}
.gm-tree .gm-chev svg{transition:transform .15s}.gm-tree .gm-chev.open svg{transform:rotate(90deg)}
.gm-tree .si{flex:1;min-width:0;width:auto}.gm-tree .si>span:not(.cnt){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-mini{width:100%;box-sizing:border-box;padding:2px 2px 12px}
.gm-mini-h{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;font-size:14px;font-weight:600;color:var(--t1,#f2f2f2);padding:2px 6px 10px}
.gm-mini-h>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-mini-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));width:100%;row-gap:1px}
.gm-mini-g .w{height:24px;display:grid;place-items:center;font-size:11px;font-weight:500;color:var(--t3);letter-spacing:.01em}
.gm-mini-g .e{height:32px;pointer-events:none}
.gm-mini-g button{height:32px;width:100%;min-width:0;padding:0;margin:0;display:grid;place-items:center;font-size:12.5px;font-variant-numeric:tabular-nums;color:var(--t2,#d4d4d4);border-radius:0;background:transparent;text-align:center;position:relative}
.gm-mini-g button>span{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;position:relative;z-index:1}
.gm-mini-g button.wk{background:rgba(255,255,255,.055)}
.gm-mini-g button.wk.f{border-radius:9px 0 0 9px}
.gm-mini-g button.wk.l{border-radius:0 9px 9px 0}
.gm-mini-g button.td:not(.sel){color:var(--blue,#4c8df6);font-weight:600}
.gm-mini-g button.sel>span{background:var(--blue,#4c8df6);color:#fff;font-weight:600}
.gm-mini-g button:hover>span{background:var(--s5,#262626)}
.gm-mini-g button.sel:hover>span{background:var(--blue,#4c8df6)}
.gm-lay{display:flex;align-items:center;gap:10px;width:100%;min-width:0;padding:6px 10px;border-radius:8px;font-size:13px;color:var(--t2,#d4d4d4);text-align:left}
.gm-lay>span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-lay:hover{background:var(--s4,#202020)}
.gm-lay .bx{width:15px;height:15px;border-radius:5px;border:1.5px solid var(--c);display:grid;place-items:center;color:#fff;flex:none}
.gm-lay.on .bx{background:var(--c)}.gm-lay:not(.on) .bx svg{display:none}.gm-lay:not(.on){color:var(--t3)}
.gm-cal-shell{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.gm-wk-h{display:grid;grid-template-columns:58px repeat(5,minmax(0,1fr));padding:0 16px 0 0;border-bottom:1px solid var(--s5,#262626);background:var(--s2,#171717);flex:none}
.gm-wk-h>div{padding:10px 10px;font-size:12.5px;color:var(--t3);display:flex;align-items:center;gap:6px;cursor:pointer}
.gm-wk-h>div:first-child{cursor:default}
.gm-wk-h>div b{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:12px;font-weight:500;color:var(--t1,#f2f2f2)}
.gm-wk-h>div.td b{background:var(--blue,#4c8df6);color:#fff}.gm-wk-h>div.sel{color:var(--t1,#f2f2f2)}
.gm-week-sc{flex:1;min-height:0;overflow:auto}
.gm-week{display:grid;grid-template-columns:58px repeat(5,minmax(0,1fr));padding:14px 16px 48px 0;min-height:100%;position:relative}
.gm-hours{position:relative}.gm-hours span{position:absolute;right:10px;font-size:11px;color:var(--t3);transform:translateY(-50%);font-variant-numeric:tabular-nums}
.gm-col{position:relative;border-left:1px solid var(--s4,#202020);background-image:linear-gradient(var(--s4,#202020) 1px,transparent 1px);background-size:100% var(--hh)}
.gm-col.sel{background-color:rgba(76,141,246,.04)}
.gm-ev{position:absolute;left:5px;right:7px;border-radius:8px;padding:6px 9px;font-size:12px;line-height:1.3;overflow:hidden;text-align:left;color:var(--t1,#f2f2f2);background:color-mix(in srgb,var(--c) 22%,var(--s2,#171717));border-left:3px solid var(--c);z-index:2;display:flex;flex-direction:column;gap:2px;transition:background .12s}
.gm-ev:hover,.gm-ev.sel{background:color-mix(in srgb,var(--c) 34%,var(--s2,#171717))}
.gm-ev b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gm-ev span{color:var(--t2,#d4d4d4);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
.gm-ev.short{flex-direction:row;align-items:center;gap:8px;padding:0 9px}
.gm-ev.short b{flex:1;min-width:0}
.gm-ev.short span{flex:none;opacity:.85}
.gm-now{position:absolute;left:0;right:0;height:0;border-top:1.5px solid var(--red,#ef4444);z-index:4;pointer-events:none}
.gm-now::before{content:'';position:absolute;left:-4px;top:-5px;width:8px;height:8px;border-radius:50%;background:var(--red,#ef4444)}
.gm-rsvp{display:flex;gap:8px}.gm-rsvp .btn.ok{background:var(--s6,#2e2e2e);color:var(--t1,#f2f2f2)}
.gm-ppl-inline{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--t1,#f2f2f2);line-height:1.45}
.gm-ppl-inline .stack{display:inline-flex;align-items:center;flex:none}
.gm-ppl-inline .stack .av{box-shadow:0 0 0 2px var(--s2,#171717)}
.gm-ppl-inline .names{color:var(--t2,#d4d4d4)}
.gm-ov{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}
.gm-ov.clear{background:transparent;align-items:flex-start;justify-content:flex-start}
.gm-modal{width:min(480px,92vw);border-radius:16px;background:var(--s3,#1c1c1c);border:1px solid var(--s6,#2e2e2e);box-shadow:0 24px 60px rgba(0,0,0,.5);overflow:hidden}
.gm-mh{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--s5,#262626);font-weight:500;color:var(--t1,#f2f2f2)}.gm-mh .sp{flex:1}
.gm-mb{padding:6px 16px 14px}.gm-mf{display:flex;gap:8px;justify-content:flex-end;padding:12px 16px;border-top:1px solid var(--s5,#262626)}
.gm-set{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--s4,#202020);font-size:14px;color:var(--t1,#f2f2f2)}.gm-set:last-child{border:0}
.gm-set .sp{flex:1}.gm-set small{display:block;color:var(--t3);font-size:12px;margin-top:2px}
.gm-seg{display:inline-flex;padding:2px;border-radius:9px;background:var(--s2,#171717)}
.gm-seg button{height:26px;padding:0 12px;border-radius:7px;font-size:12.5px;color:var(--t3)}.gm-seg button.on{background:var(--s6,#2e2e2e);color:var(--t1,#f2f2f2)}
.gm-f{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--s4,#202020)}
.gm-f label{width:48px;font-size:12.5px;color:var(--t3)}.gm-f input{flex:1;font-size:14px;color:var(--t1,#f2f2f2)}
.gm-ta{width:100%;min-height:150px;margin-top:10px;resize:vertical;font:inherit;font-size:14px;line-height:1.55;color:var(--t1,#f2f2f2);outline:none}
.cmp-pick{margin-top:8px;padding:4px;border-radius:12px;background:var(--s2,#171717)}
.cmp-atts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.cmp-chip{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 4px 0 8px;border-radius:8px;background:var(--s4,#202020);color:var(--t1,#f2f2f2);font-size:12px}
.cmp-chip b{font-weight:500}
.cmp-chip button{width:18px;height:18px;border-radius:5px;display:grid;place-items:center;color:var(--t3)}
.cmp-chip button:hover{background:var(--s5,#262626);color:var(--t1,#f2f2f2)}
.gm-pop{position:fixed;width:300px;border-radius:14px;padding:6px;background:var(--s3,#1c1c1c);border:1px solid var(--s6,#2e2e2e);box-shadow:0 18px 44px rgba(0,0,0,.5)}
.gm-pop .ph{font-size:12px;color:var(--t3);padding:8px 10px 6px}
.gm-pi{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:9px;text-align:left;font-size:13.5px;color:var(--t1,#f2f2f2)}
.gm-pi:hover{background:var(--s4,#202020)}.gm-pi .ic{color:var(--t3);display:grid;place-items:center}.gm-pi .tx{flex:1;min-width:0}.gm-pi .tx span{display:block;font-size:11.5px;color:var(--t3)}
.gm-pi kbd{font:inherit;font-size:11px;color:var(--t3);background:var(--s5,#262626);border-radius:5px;padding:1px 6px}
.gm-call-pick{display:flex;flex-direction:column;gap:2px}
`;
(function injectCss() {
  if (document.getElementById('gm-css')) return;
  const s = document.createElement('style'); s.id = 'gm-css'; s.textContent = CSS;
  (document.head || document.documentElement).appendChild(s);
})();

/* =====================================================================
   1. FILES & FOLDERS
   ===================================================================== */
const FILES_TREE = [
  { id:'f-q4', type:'folder', name:bi('Запуск Q4', 'Q4 Launch'), open:false, children:[
    { id:'f-pr', type:'folder', name:bi('Презентация и PR', 'Launch & PR'), open:false, children:[
      { id:'d-plan', type:'doc', kind:'doc', name:bi('План запуска Q4', 'Q4 Launch Plan'), owner:'yakov', upd:bi('Сегодня, 14:24', 'Today, 14:24'), size:bi('1,2 МБ', '1.2 MB') },
      { id:'d-budget', type:'doc', kind:'xls', name:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx'), owner:'yulia', upd:bi('Сегодня, 11:40', 'Today, 11:40'), size:bi('84 КБ', '84 KB') },
      { id:'d-press', type:'doc', kind:'doc', name:bi('Пресс-кит · v3', 'Press kit · v3'), owner:'yulia', upd:bi('Сегодня, 12:05', 'Today, 12:05'), size:bi('3,4 МБ', '3.4 MB') },
    ] },
    { id:'f-np', type:'folder', name:bi('Пилот Northpeak', 'Northpeak Pilot'), open:false, children:[
      { id:'d-sandbox', type:'doc', kind:'doc', name:bi('Требования к песочнице', 'Sandbox requirements'), owner:'timofey', upd:bi('Вчера', 'Yesterday'), size:bi('220 КБ', '220 KB') },
      { id:'d-nda', type:'doc', kind:'doc', name:bi('NDA и согласование юристов', 'NDA & legal sign-off'), owner:'yakov', upd:bi('1 нояб.', 'Nov 1'), size:bi('410 КБ', '410 KB') },
    ] },
  ] },
  { id:'f-ds', type:'folder', name:bi('Дизайн-система', 'Design System'), open:false, children:[
    { id:'d-onb', type:'doc', kind:'doc', name:bi('Экраны онбординга', 'Onboarding screens'), owner:'valentina', upd:bi('Вчера', 'Yesterday'), size:bi('5,8 МБ', '5.8 MB') },
    { id:'d-price', type:'doc', kind:'doc', name:bi('Страница тарифов · спека', 'Pricing page · spec'), owner:'timofey', upd:bi('29 окт.', 'Oct 29'), size:bi('310 КБ', '310 KB') },
  ] },
  { id:'f-off', type:'folder', name:bi('Выезд команды', 'Team Offsite'), open:false, children:[
    { id:'d-agenda', type:'doc', kind:'doc', name:bi('Повестка ноябрьского выезда', 'November offsite agenda'), owner:'valentina', upd:bi('Вчера', 'Yesterday'), size:bi('96 КБ', '96 KB') },
  ] },
];

/* Initialise module-owned slots on S (idempotent). Call once after S is created. */
function ensureState(S) {
  if (S.fileId === undefined) S.fileId = null;
  if (S.folderId === undefined) S.folderId = null;
  if (!S.openFolders) { S.openFolders = {}; walk(FILES_TREE, n => { if (n.type === 'folder') S.openFolders[n.id] = !!n.open; }); }
  if (!S.userDocs) S.userDocs = [];
  if (!S.docNotes) S.docNotes = {};
  if (!S.docChecks) S.docChecks = { 'd-plan:0':true, 'd-plan:1':true };
  if (S.calDay === undefined) S.calDay = 3;
  if (!S.calLayers) S.calLayers = { work:true, q4:true, np:true, team:true };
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
function walk(list, fn, parent) { list.forEach(n => { fn(n, parent); if (n.children) walk(n.children, fn, n); }); }
/* Tree including user-created docs (appended into their folder). */
function fullTree(S) {
  const docs = S.userDocs || [];
  const clone = list => list.map(n => n.type === 'folder'
    ? Object.assign({}, n, { children: clone(n.children).concat(docs.filter(d => d.folder === n.id)) })
    : n);
  return clone(FILES_TREE).concat(docs.filter(d => !d.folder));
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
  const doc = { id:'d-new' + n, type:'doc', kind:'doc', user:true, folder:fid,
    name: title ? bi(title, title) : bi('Новый файл ' + n, 'New file ' + n), owner:'yakov', upd:bi('Только что', 'Just now'), size:bi('0 КБ', '0 KB') };
  S.userDocs.push(doc);
  if (fid) S.openFolders[fid] = true;
  S.folderId = fid; S.fileId = doc.id;
  return doc.id;
}
const fIc = n => n.type === 'folder' ? 'folder' : (n.kind === 'xls' ? 'xls' : 'doc');

function renderFilesSb(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const row = (n, depth) => {
    const isF = n.type === 'folder', open = isF && S.openFolders[n.id];
    const on = isF ? (S.fileId === null && S.folderId === n.id) : S.fileId === n.id;
    const kids = isF ? n.children.slice().sort((a, b) => (a.type === 'folder' ? 0 : 1) - (b.type === 'folder' ? 0 : 1)) : [];
    const cnt = isF ? n.children.length : null;
    let h = `<div class="gm-node" style="padding-left:${depth * 14}px">` +
      (isF ? `<button class="gm-chev ${open ? 'open' : ''}" data-a="ftoggle" data-d="${n.id}" aria-label="toggle">${ic('chr', 12)}</button>` : `<span class="gm-chev sp"></span>`) +
      `<button class="si ${on ? 'on' : ''}" data-a="${isF ? 'fopen' : 'fdoc'}" data-d="${n.id}">${ic(fIc(n), 14)}<span>${esc(T(n.name))}</span>${cnt != null ? `<span class="cnt">${cnt}</span>` : ''}</button></div>`;
    if (isF && open) h += kids.map(c => row(c, depth + 1)).join('');
    return h;
  };
  const sbh = ctx.sbHead ? ctx.sbHead(t('Файлы', 'Files')) : `<div class="sb-h"><b>${t('Файлы', 'Files')}</b></div>`;
  return sbh +
    `<div class="sl">${t('Рабочее пространство', 'Workspace')}<button class="ib" data-a="fnew" title="${esc(t('Новый файл', 'New file'))}">${ic('plus', 12)}</button></div>` +
    `<div class="gm-tree">${fullTree(S).slice().sort((a, b) => (a.type === 'folder' ? 0 : 1) - (b.type === 'folder' ? 0 : 1)).map(n => row(n, 0)).join('')}</div>` +
    `<div class="sl">${t('Недавние', 'Recent')}</div>` +
    ['d-plan', 'd-budget', 'd-sandbox'].map(id => { const n = findNode(S, id).node; return `<button class="si ${S.fileId === id ? 'on' : ''}" data-a="fdoc" data-d="${id}">${ic(fIc(n), 14)}<span>${esc(T(n.name))}</span></button>`; }).join('');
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
};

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

function renderFilesView(ctx) {
  const h = H(ctx), { S, t, T, esc, ic, av, pn } = h; ensureState(S);
  if (S.fileId) {
    const f = findNode(S, S.fileId);
    if (!f) { S.fileId = null; return renderFilesView(ctx); }
    const d = f.node, parent = f.parent;
    const note = S.docNotes[d.id] != null ? S.docNotes[d.id] : (d.id === 'd-plan' ? t('Дописать выступающих после ответа Валентины.', 'Add presenters once Valentina replies.') : '');
    const stat = d.user ? [t('Черновик', 'Draft'), 'var(--orange,#f59e0b)'] : d.id === 'd-nda' ? [t('На согласовании', 'In review'), 'var(--orange,#f59e0b)'] : [t('Актуально', 'Current'), 'var(--green,#22c55e)'];
    return `
    <div class="topbar"><div class="gm-crumbs">${crumbs(S, h)}</div>
      <button class="ib" data-a="fback" title="${esc(t('Назад к папке', 'Back to folder'))}">${ic('chl', 15)}</button>
      <button class="ib" data-a="stub">${ic('download', 15)}</button><button class="ib" data-a="stub">${ic('dots', 15)}</button>${ctx.agentBtn ? ctx.agentBtn() : ''}</div>
    <div class="scroll" data-sc="files"><div class="gm-wrap">
      <h1 class="gm-h1">${esc(T(d.name))}</h1>
      <div class="gm-meta"><span class="gm-badge" style="--c:${stat[1]}"><i></i>${stat[0]}</span><span>${av(d.owner, 18)}${pn(d.owner)}</span><span>${ic('clock', 13)}${T(d.upd)}</span><span>${ic(fIc(d), 13)}${T(d.size)}</span><span>${ic('folder', 13)}${parent ? esc(T(parent.name)) : t('Файлы', 'Files')}</span></div>
      <div class="gm-strip">${ic('spark', 15)}<div><b>${t('Кратко от Garry', 'Garry recap')}</b>${esc(T(DOC_RECAP[d.id] || bi('Новая страница. Garry свяжет её с задачами и письмами, когда появится текст.', 'New page. Garry will link it to tasks and mail once there is text.')))}</div></div>
      ${d.user ? '' : `${docBody(d.id, h, ctx)}<div class="gm-sec">${t('Моя заметка', 'My note')}</div>`}
      <textarea class="gm-note" data-in="docnote" data-d="${d.id}" placeholder="${esc(d.user ? t('Текст страницы — сохраняется автоматически', 'Page text — saved automatically') : t('Пишите здесь — сохраняется автоматически', 'Write here — saved automatically'))}">${esc(note)}</textarea>
    </div></div>`;
  }
  const found = S.folderId ? findNode(S, S.folderId) : null;
  const folder = found && found.node.type === 'folder' ? found.node : null;
  const items = folder ? folder.children : fullTree(S);
  const subs = items.filter(c => c.type === 'folder'), docs = items.filter(c => c.type !== 'folder');
  const folderRow = s => `<button class="gm-frow" data-a="fopen" data-d="${s.id}"><span class="ic">${ic('folder', 16)}</span><span>${esc(T(s.name))}</span><span class="s"></span><span class="s">${bagLabel(s.children, t)}</span></button>`;
  const fileRow = n => `<button class="gm-frow" data-a="fdoc" data-d="${n.id}"><span class="ic">${ic(fIc(n), 16)}</span><span>${esc(T(n.name))}</span><span class="s">${av(n.owner, 18)}</span><span class="s">${T(n.upd)}</span></button>`;
  return `
  <div class="topbar"><div class="gm-crumbs">${crumbs(S, h)}</div>${ctx.agentBtn ? ctx.agentBtn() : ''}</div>
  <div class="scroll" data-sc="files"><div class="gm-wrap">
    <h1 class="gm-h1">${folder ? esc(T(folder.name)) : t('Файлы', 'Files')}</h1>
    <div class="gm-meta">${subs.length ? `<span>${ic('folder', 13)}${t(ruCount(subs.length, 'папка', 'папки', 'папок'), subs.length === 1 ? '1 folder' : subs.length + ' folders')}</span>` : ''}${docs.length ? `<span>${ic('doc', 13)}${t(ruCount(docs.length, 'файл', 'файла', 'файлов'), docs.length === 1 ? '1 file' : docs.length + ' files')}</span>` : ''}</div>
    ${subs.length ? `<div class="gm-sec">${t('Папки', 'Folders')}</div>${subs.map(folderRow).join('')}` : ''}
    ${docs.length ? `<div class="gm-sec">${t('Файлы', 'Files')}</div>${docs.map(fileRow).join('')}` : ''}
    ${!subs.length && !docs.length ? `<div class="empty">${t('Здесь пока пусто', 'Nothing here yet')}</div>` : ''}
  </div></div>`;
}

/* =====================================================================
   2. CALENDAR
   ===================================================================== */
const CAL_LAYERS = [
  { id:'work', name:bi('Рабочий', 'Work'), color:'#4c8df6' },
  { id:'q4', name:bi('Запуск Q4', 'Q4 Launch'), color:'#22c55e' },
  { id:'np', name:bi('Northpeak', 'Northpeak'), color:'#8b5cf6' },
  { id:'team', name:bi('Команда', 'Team'), color:'#f59e0b' },
];
const layer = id => CAL_LAYERS.find(l => l.id === id) || CAL_LAYERS[0];
/* d = November day (2..6), s/e = hours as decimals */
const EVENTS0 = [
  { id:'ev-mon-plan', d:2, s:10, e:11, cal:'team', title:bi('Планёрка недели', 'Weekly kickoff'), who:['yakov', 'timofey', 'yulia', 'valentina'],
    agenda:bi('Сверяем приоритеты запуска Q4, статус пилота Northpeak и ревью дизайна онбординга.', 'Align on Q4 launch priorities, Northpeak pilot status, and onboarding design review.'),
    links:[{ k:'doc', id:'d-plan', l:bi('План запуска Q4', 'Q4 Launch Plan') }] },
  { id:'ev-mon-rev', d:2, s:15, e:15.75, cal:'q4', title:bi('Синк по метрикам Q4', 'Q4 metrics sync'), who:['yakov', 'yulia', 'timofey'],
    agenda:bi('Сверили воронку пилота Northpeak и бюджет на видеозаставку в смете Q4.', 'Reviewed the Northpeak pilot funnel and intro video budget in the Q4 estimate.'),
    links:[{ k:'doc', id:'d-budget', l:bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx') }] },
  { id:'ev-standup', d:3, s:9.75, e:10.25, cal:'work', title:bi('Утренний стендап', 'Morning standup'), who:['yakov', 'timofey', 'yulia', 'valentina'],
    agenda:bi('Статус песочницы Northpeak, перенос пресс-релиза на 18-е, лендинг на стейджинг.', 'Northpeak sandbox status, moving the press release to the 18th, landing page to staging.'),
    links:[{ k:'call', id:'14', l:bi('Запись · Утренний стендап', 'Recording · Morning standup') }, { k:'task', id:'t1', l:bi('GAR-142 · План запуска Дане', 'GAR-142 · Launch plan for Dana') }] },
  { id:'ev-sync', d:3, s:15, e:16, cal:'work', title:bi('Разбор синка календаря', 'Calendar sync review'), who:['ravi', 'chaitanya', 'yakov'],
    agenda:bi('Почему остановился синк у команды Рави, что сделали с лимитами воркеров, план проверки.', 'Why sync stopped for Ravi\'s team, what changed with worker limits, verification plan.'),
    links:[{ k:'mail', id:'ravi', l:bi('Письмо · Синк календаря остановился', 'Email · Calendar sync has stopped') }, { k:'task', id:'t2', l:bi('GAR-139 · Исправить синк', 'GAR-139 · Fix calendar sync') }] },
  { id:'ev-design', d:4, s:11, e:12, cal:'team', title:bi('Дизайн-ревью онбординга', 'Onboarding design review'), who:['valentina', 'timofey', 'yakov'],
    agenda:bi('Пройти четыре экрана онбординга, зафиксировать правки по отступам и состояниям.', 'Walk through four onboarding screens, capture spacing and state fixes.'),
    links:[{ k:'doc', id:'d-onb', l:bi('Экраны онбординга', 'Onboarding screens') }] },
  { id:'ev-legal', d:4, s:16, e:16.75, cal:'np', title:bi('Юристы: NDA Northpeak', 'Legal: Northpeak NDA'), who:['sam', 'timofey', 'yakov'],
    agenda:bi('Закрыть два открытых пункта договора, чтобы выдать доступы к песочнице.', 'Close the two open clauses so sandbox access can be granted.'),
    links:[{ k:'doc', id:'d-nda', l:bi('NDA и согласование юристов', 'NDA & legal sign-off') }, { k:'mail', id:'sam', l:bi('Письмо Сэма Окафора', 'Sam Okafor\'s email') }] },
  { id:'ev-sandbox', d:5, s:14, e:15, cal:'np', title:bi('Сдача песочницы Northpeak', 'Northpeak sandbox handoff'), who:['timofey', 'yakov'],
    agenda:bi('Показать тенант, проверить SSO, передать доступы перед стартом пилота в понедельник.', 'Show the tenant, verify SSO, hand over access before Monday\'s pilot kickoff.'),
    links:[{ k:'doc', id:'d-sandbox', l:bi('Требования к песочнице', 'Sandbox requirements') }] },
  { id:'ev-press', d:5, s:17, e:17.75, cal:'q4', title:bi('Финальная вычитка пресс-кита', 'Final press kit proofread'), who:['yulia', 'yakov'],
    agenda:bi('Вычитать цитаты и даты (анонс 18-го), согласовать v3.', 'Proofread quotes and dates (announcement on the 18th), approve v3.'),
    links:[{ k:'doc', id:'d-press', l:bi('Пресс-кит · v3', 'Press kit · v3') }, { k:'task', id:'t5', l:bi('GAR-136 · Вычитка пресс-кита', 'GAR-136 · Press kit proofread') }] },
  { id:'ev-dana', d:6, s:11, e:12, cal:'q4', title:bi('Ревью плана запуска Q4', 'Q4 launch plan review'), who:['dana', 'yakov', 'timofey'],
    agenda:bi('Решить три вопроса Даны: дата анонса, бюджет видеозаставки (280 тыс. ₽), выступающие.', 'Settle Dana\'s three questions: announcement date, video intro budget (₽280k), presenters.'),
    links:[{ k:'task', id:'t1', l:bi('GAR-142 · Отправить Дане план', 'GAR-142 · Send Dana the plan') }, { k:'mail', id:'dana', l:bi('Письмо Даны', 'Dana\'s email') }] },
];
const DAYS = [[2, 'Пн', 'Mon'], [3, 'Вт', 'Tue'], [4, 'Ср', 'Wed'], [5, 'Чт', 'Thu'], [6, 'Пт', 'Fri']];
const HOUR0 = 9, HOUR1 = 20, HH = 68, NOW = { d:3, h:14 + 25 / 60 };
const hm = x => { const h = Math.floor(x), m = Math.round((x - h) * 60); return h + ':' + String(m).padStart(2, '0'); };
const allEvents = S => EVENTS0.concat(S.userEvents || []);

function renderCalSb(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const wd = [['Пн', 'Mon'], ['Вт', 'Tue'], ['Ср', 'Wed'], ['Чт', 'Thu'], ['Пт', 'Fri'], ['Сб', 'Sat'], ['Вс', 'Sun']];
  // 1 Nov 2026 is a Sunday -> 6 leading blanks in a Monday-first grid
  let cells = '<span class="e"></span>'.repeat(6);
  for (let d = 1; d <= 30; d++) {
    const wk = d >= 2 && d <= 6, cls = [wk ? 'wk' : '', d === 2 ? 'f' : '', d === 6 ? 'l' : '', d === 3 ? 'td' : '', d === S.calDay ? 'sel' : ''].join(' ');
    cells += `<button class="${cls}" data-a="calday" data-d="${d}"><span>${d}</span></button>`;
  }
  const sbh = ctx.sbHead ? ctx.sbHead(t('Календарь', 'Calendar')) : `<div class="sb-h"><b>${t('Календарь', 'Calendar')}</b></div>`;
  return sbh + `
    <div class="gm-mini"><div class="gm-mini-h"><span>${t('Ноябрь 2026', 'November 2026')}</span><span style="display:flex;gap:2px"><button class="ib sm" data-a="calday" data-d="${Math.max(2, (S.calDay || 3) - 1)}">${ic('chl', 13)}</button><button class="ib sm" data-a="calday" data-d="${Math.min(6, (S.calDay || 3) + 1)}">${ic('chr', 13)}</button></span></div>
      <div class="gm-mini-g">${wd.map(w => `<span class="w">${T(w)}</span>`).join('')}${cells}</div></div>
    <div class="sl">${t('Календари', 'Calendars')}</div>
    ${CAL_LAYERS.map(l => `<button class="gm-lay ${S.calLayers[l.id] ? 'on' : ''}" style="--c:${l.color}" data-a="callayer" data-d="${l.id}"><span class="bx">${ic('check', 10, 'stroke-width="3"')}</span><span>${esc(T(l.name))}</span></button>`).join('')}`;
}

function renderCalView(ctx) {
  const { S, t, T, esc, ic } = H(ctx); ensureState(S);
  const total = (HOUR1 - HOUR0) * HH;
  const hours = Array.from({ length: HOUR1 - HOUR0 + 1 }, (_, i) => `<span style="top:${i * HH}px">${String(HOUR0 + i).padStart(2, '0')}:00</span>`).join('');
  const evs = allEvents(S).filter(e => S.calLayers[e.cal]);
  const cols = DAYS.map(([d]) => {
    const html = evs.filter(e => e.d === d).map(e => {
      const dur = e.e - e.s;
      const top = (e.s - HOUR0) * HH, hgt = Math.max(30, dur * HH - 3);
      const isShort = dur < 0.7;
      return `<button class="gm-ev ${isShort ? 'short' : ''} ${S.calEvent === e.id ? 'sel' : ''}" style="--c:${layer(e.cal).color};top:${top}px;height:${hgt}px" data-a="calev" data-d="${e.id}"><b>${esc(T(e.title))}</b><span>${hm(e.s)}–${hm(e.e)}</span></button>`;
    }).join('');
    const now = d === NOW.d ? `<div class="gm-now" style="top:${(NOW.h - HOUR0) * HH}px"></div>` : '';
    return `<div class="gm-col ${d === S.calDay ? 'sel' : ''}" style="--hh:${HH}px;height:${total}px">${now}${html}</div>`;
  }).join('');
  const head = DAYS.map(([d, ru, en]) => `<div class="${d === 3 ? 'td' : ''} ${d === S.calDay ? 'sel' : ''}" data-a="calday" data-d="${d}">${t(ru, en)}<b>${d}</b></div>`).join('');
  return `
  <div class="topbar"><div class="crumb"><span>${t('Календарь', 'Calendar')}</span>${ic('chr', 12)}<b>${t('2–6 ноября 2026', 'Nov 2–6, 2026')}</b></div>
    <button class="btn" data-a="calday" data-d="3" style="background:var(--s3);height:28px">${t('Сегодня', 'Today')}</button>
    <button class="ib" data-a="calday" data-d="${Math.max(2, (S.calDay || 3) - 1)}">${ic('chl', 15)}</button><button class="ib" data-a="calday" data-d="${Math.min(6, (S.calDay || 3) + 1)}">${ic('chr', 15)}</button>
    <button class="btn" data-a="calnew" style="background:var(--s3);height:28px">${ic('plus', 13)}${t('Встреча', 'Meeting')}</button>${ctx.agentBtn ? ctx.agentBtn() : ''}</div>
  <div class="gm-cal-shell">
    <div class="gm-wk-h"><div></div>${head}</div>
    <div class="gm-week-sc" data-sc="cal"><div class="gm-week"><div class="gm-hours" style="height:${total}px">${hours}</div>${cols}</div></div>
  </div>`;
}

/* Returns drawer HTML; if ctx.el is given, also fills it. */
function renderEventDrawer(ctx) {
  const { S, t, T, esc, ic, av, pn } = H(ctx); ensureState(S);
  const e = allEvents(S).find(x => x.id === S.calEvent);
  if (!e) return '';
  const l = layer(e.cal), day = DAYS.find(d => d[0] === e.d) || DAYS[1], mine = S.rsvp[e.id];
  const lk = L => {
    const m = { task:['tasks', 'opentask', t('Задача', 'Task')], call:['phone', 'srccall', t('Звонок', 'Call')], doc:['doc', 'fdoc', t('Документ', 'Doc')], mail:['mail', 'mopen', t('Письмо', 'Email')] }[L.k];
    return `<button class="gm-card" data-a="${m[1]}" data-d="${L.id}"><span class="ic">${ic(m[0], 18)}</span><div><b>${esc(T(L.l))}</b><span class="s">${m[2]}</span></div><span style="flex:1"></span>${ic('arrow', 12)}</button>`;
  };
  const rs = (k, ru, en) => `<button class="btn ${mine === k ? 'ok' : ''}" data-a="rsvp" data-d="${k}">${mine === k ? ic('check', 13, 'stroke-width="2"') : ''}${t(ru, en)}</button>`;
  const html = `
    <div class="dr-h"><div class="crumb">${ic('cal', 14)}<span>${t('Календарь', 'Calendar')}</span>${ic('chr', 11)}<span>${t(day[1], day[2])} ${e.d} ${t('нояб.', 'Nov')}</span></div>
      <button class="ib sm" data-a="drawer-close" aria-label="close">${ic('x', 14)}</button></div>
    <div class="dr-body" data-sc="drawer">
      <h2 class="dr-title">${esc(T(e.title))}</h2>
      <div class="gm-meta"><span>${ic('clock', 14)}${t(day[1], day[2])}, ${e.d} ${t('нояб.', 'Nov')} · ${hm(e.s)}–${hm(e.e)}</span><span class="gm-badge" style="--c:${l.color}"><i></i>${esc(T(l.name))}</span></div>
      <div class="gm-sec">${t('Участники', 'Participants')}</div>
      <div class="gm-ppl-inline"><span class="stack">${e.who.map(p => av(p, 22)).join('')}</span><span class="names">${e.who.map(p => esc(pn(p))).join(', ')}</span></div>
      <div class="gm-sec">${t('Подготовка от Garry', 'Garry agenda prep')}</div>
      <div class="gm-strip" style="margin:0">${ic('spark', 15)}<div>${esc(T(e.agenda || bi('Garry подготовит повестку по связанным материалам.', 'Garry will prepare an agenda from the linked material.')))}</div></div>
      ${(e.links && e.links.length) ? `<div class="gm-sec">${t('Связано', 'Linked')}</div><div style="display:flex;flex-direction:column;gap:8px">${e.links.map(lk).join('')}</div>` : ''}
    </div>
    <div class="dr-f"><div class="gm-rsvp">${rs('yes', 'Иду', 'Going')}${rs('maybe', 'Под вопросом', 'Maybe')}${rs('no', 'Не смогу', 'Can\'t go')}</div></div>`;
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
      { k:'mail', id:'dana', label:bi('Письмо Даны «План запуска Q4»', 'Dana\'s email "Q4 launch plan"'), meta:bi('Почта · вчера 14:24', 'Mail · yesterday 14:24') },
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
      { id:'d-budget', icon:'xls', label:bi('Смета Q4.xlsx', 'Q4 estimate.xlsx'), meta:bi('Итого 1 110 тыс. ₽', 'Total ₽1,110k') },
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

function renderSettingsModal(ctx) {
  const { S, t, ic } = H(ctx); ensureState(S);
  const lang = H(ctx).lang, st = S.settings;
  const seg = (key, opts) => `<span class="gm-seg">${opts.map(([v, label]) => `<button class="${v === key.cur ? 'on' : ''}" data-a="setopt" data-d="${key.name}:${v}">${label}</button>`).join('')}</span>`;
  const row = (title, sub, ctl) => `<div class="gm-set"><div><b style="font-weight:500">${title}</b><small>${sub}</small></div><span class="sp"></span>${ctl}</div>`;
  return `<div class="gm-ov" data-a="ovclose"><div class="gm-modal">
    <div class="gm-mh">${ic('settings', 16)}${t('Настройки', 'Settings')}<span class="sp"></span><button class="ib sm" data-a="ovclose" aria-label="close">${ic('x', 14)}</button></div>
    <div class="gm-mb">
      ${row(t('Язык', 'Language'), t('Интерфейс и демо-данные', 'Interface and demo data'), seg({ name:'lang', cur:lang }, [['ru', 'Русский'], ['en', 'English']]))}
      ${row(t('Плотность', 'Density'), t('Размер строк в списках', 'Row size in lists'), seg({ name:'density', cur:st.density }, [['normal', t('Обычная', 'Comfortable')], ['compact', t('Компактная', 'Compact')]]))}
      ${row(t('Авто-сводки Garry', 'Auto Garry briefs'), t('Готовить сводку к встречам и письмам', 'Prepare briefs for meetings and emails'), seg({ name:'auto', cur:st.auto ? 'on' : 'off' }, [['on', t('Вкл', 'On')], ['off', t('Выкл', 'Off')]]))}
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
    <div class="gm-mh">${ic('mail', 16)}${t('Новое письмо', 'New email')}<span class="sp"></span><button class="ib sm" data-a="cmpclose" aria-label="close">${ic('x', 14)}</button></div>
    <div class="gm-mb">
      <div class="gm-f"><label>${t('Кому', 'To')}</label><input data-in="cmpto" value="${esc(c.to)}" placeholder="dana@northpeak.com" autocomplete="off"></div>
      <div class="gm-f"><label>${t('Тема', 'Subject')}</label><input data-in="cmpsubj" value="${esc(c.subj)}" autocomplete="off"></div>
      <textarea class="gm-ta" data-in="cmpbody" placeholder="${esc(t('Текст', 'Message'))}">${esc(c.body)}</textarea>
      ${chips ? `<div class="cmp-atts">${chips}</div>` : ''}
      ${pick}
    </div>
    <div class="gm-mf"><button class="ib ${c.pick ? 'on' : ''}" data-a="cmpclip" title="${esc(t('Прикрепить файл', 'Attach a file'))}">${ic('clip', 15)}</button><span class="sp"></span><button class="btn" data-a="cmpdraft">${t('В черновики', 'Save draft')}</button><button class="btn" data-a="cmpsend" style="background:var(--blue,#4c8df6);color:#fff">${ic('send', 13)}${t('Отправить', 'Send')}</button></div>
  </div></div>`;
}

const DOWNLOADS = [
  { n:bi('План запуска Q4.pdf', 'Q4 launch plan.pdf'), s:bi('1,2 МБ · сегодня', '1.2 MB · today'), icon:'doc', open:'d-plan' },
  { n:bi('Смета Q4.xlsx', 'Q4 estimate.xlsx'), s:bi('84 КБ · сегодня', '84 KB · today'), icon:'xls', open:'d-budget' },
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
  ensureState, createDoc, findNode, pathTo, fullTree,
  FILES_TREE, renderFilesSb, renderFilesView,
  CAL_LAYERS, EVENTS0, renderCalSb, renderCalView, renderEventDrawer,
  CALLS_LIST,
  DOWNLOADS, renderQuickMenu, renderSettingsModal, renderComposeModal, renderDownloadsPop,
};

/* ---------------------------------------------------------------------
   WIRING CONTRACT (for app.js)
   State (via ensureState): fileId, folderId, openFolders{}, userDocs[], docNotes{}, docChecks{},
     calDay, calLayers{}, calEvent, rsvp{}, userEvents[], callId, settings{density,auto,scen},
     compose{to,subj,body}, overlay (null|'quick'|'settings'|'compose'|'downloads').
   data-a actions emitted:
     files:  ftoggle d=folderId | fopen d=folderId (sets folderId, fileId=null) | fdoc d=docId (sets fileId, folderId=parent)
             fhome (fileId=null, folderId='f-q4') | fback (fileId=null) | fnew (createDoc(S,S.folderId)) | fcheck d="docId:idx"
     cal:    calday d=day | callayer d=layerId | calev d=eventId (S.calEvent=id; open #drawer via renderEventDrawer({...,el}))
             calnew (quick-add) | rsvp d=yes|maybe|no (S.rsvp[S.calEvent]=d)
     overlays: ovclose | setopt d="lang|density|auto|scen:value" | qm-task | qm-mail | cmpsend | cmpdraft | cmpclose
     reused existing: opentask, mopen, srccall, drawer-close, spot, stub
   data-in inputs: docnote (data-d=docId -> S.docNotes[id]), cmpto, cmpsubj, cmpbody.
   Calls: CALLS_LIST[i] = {id,title,date,time,dur,durLabel,speakers,summary[],tasks[],utt[]}; S.callId selects.
--------------------------------------------------------------------- */
})();
