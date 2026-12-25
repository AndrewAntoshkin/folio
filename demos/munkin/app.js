(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EN = /[?&]lang=en/.test(location.search);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NB = '\u00a0';
const fmt = n => Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const sg = n => n < 0 ? '−' : n > 0 ? '+' : '';
const money = (n, signed) => `${signed ? sg(n) : ''}${fmt(n)}<i>₽</i>`;
const I = n => `<img src="a/${n}.svg" alt="">`;
const nb = s => s.replace(/ ₽/g, NB + '₽');
const wait = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 60) : ms));
const buzz = (p = 8) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ───────── data ───────── */
const CH = { cafe: ['🍔', 'КАФЕ', 'cafe'], ret: ['↩️', 'ВОЗВРАТ', 'ret'], bak: ['🥖', 'ПЕКАРНЯ', 'bak'] };
const TX = {
  surf:  { id: 'surf',  ico: '☕', tint: '#fff1dc', g: ['#fff1dc', '#ffd9a3'], name: 'Surf Coffee', amt: -390, date: 'Вт, 8 декабря · 09:12', chip: 'cafe',
           expl: 'Кофе в Surf Coffee вы берёте почти каждое утро. 390 ₽ — ваш обычный чек, ничего необычного.', src: 'Сверил с прошлыми покупками' },
  terem: { id: 'terem', ico: '🍝', tint: '#fde8e4', g: ['#fde8e4', '#ffc3b6'], name: 'Теремок', amt: -620, date: 'Вт, 8 декабря · 13:40', chip: 'cafe',
           expl: 'Обед в Теремке в будни обходится вам примерно в 600 ₽. Сегодня на 20 ₽ дороже из-за добавки к блинам.', src: 'Сверил с прошлыми покупками' },
  dodoR: { id: 'dodoR', ico: '🍕', tint: '#e3f7ec', g: ['#e3f7ec', '#a9e6c4'], name: 'Dodo Pizza · возврат', amt: 1200, date: 'Пн, 7 декабря · 22:05', chip: 'ret',
           expl: 'Это возврат за отменённую позицию в заказе от 5 декабря. Деньги вернулись на ту же карту.', src: 'Нашёл исходный заказ' },
  dodo:  { id: 'dodo',  ico: '🍕', tint: '#fde8e4', g: ['#ffe6d8', '#ffb394'], name: 'Dodo Pizza', amt: -1150, date: 'Пн, 7 декабря · 21:14', chip: 'cafe',
           expl: 'Обычный заказ в Dodo Pizza у вас — около 780 ₽. В этот раз в чеке две большие пиццы и доставка, поэтому вышло на 370 ₽ больше.',
           src: 'Сравнил с 12 прошлыми заказами',
           receipt: [['Две большие пиццы', 890], ['Доставка', 190], ['Сервисный сбор', 70]] },
  hleb:  { id: 'hleb',  ico: '🥖', tint: '#fff6c9', g: ['#fff6c9', '#ffe082'], name: 'Хлеб и Соль', amt: -880, date: 'Пн, 7 декабря · 08:30', chip: 'bak',
           expl: 'Продукты в «Хлебе и Соли» — 880 ₽, как и в прошлые выходные. Бюджет «Продукты» не затронут.', src: 'Сверил с прошлыми покупками' },
};
const TABS = ['Инвестиции', 'Дашборд', 'Транзакции', 'Бюджеты', 'Повторы', 'Счета'];
const RINGS = [
  ['🍔', 110, 'перерасход', 100, '#ea3b2a'], ['🎬', 200, 'перерасход', 100, '#ea3b2a'],
  ['🚗', 670, 'осталось', 93, '#fc9800'], ['🚇', 410, 'осталось', 86, '#fc9800'], ['🥑', 1830, 'осталось', 70, '#00cc48'],
];
const C = 2 * Math.PI * 28;

/* ───────── templates ───────── */
const txRow = t => {
  const [e, l, c] = CH[t.chip];
  return `<div class="item tap" role="button" tabindex="0" data-tx="${t.id}" aria-label="${t.name}, ${sg(t.amt)}${fmt(t.amt)} ₽"><div class="tile" style="background:${t.tint}">${t.ico}</div>
    <div class="rt"><b>${t.name}</b><div class="chips"><span class="chip ${c}"><em>${e}</em>${l}</span><span class="av">А</span></div></div>
    <span class="amt m ${t.amt > 0 ? 'pos' : ''}">${money(t.amt, t.amt > 0)}</span></div>`;
};
const recRow = (ico, tint, name, sub, amt, st, ok) => `<div class="item t70"><div class="tile" style="background:${tint}">${ico}</div>
  <div class="rt"><b>${name}</b><span>${sub}</span></div>
  <div class="end"><span class="amt m">${money(amt)}</span>${ok ? `<span class="st ok">${I('check')}ОПЛАЧЕНО</span>` : `<span class="st">${st}</span>`}</div></div>`;
const sec = (t, act, id) => `<div class="sec">${t}${act ? `<button type="button" ${id ? `data-go="${id}"` : ''}>${act}${I('chevr')}</button>` : ''}</div>`;
const per = () => `<div class="per">${['1Н', '1М', '3М', 'Год', 'Всё'].map((p, i) => `<button type="button" class="${i === 1 ? 'on' : ''}">${p}</button>`).join('')}</div>`;
const pcard = (bg, lg, lgc, name, who, num) => `<div class="pcard" style="background:${bg}"><div class="tp"><span class="lg" style="color:${lgc}">${lg}</span>${name}</div><div class="bt"><span>${who}</span><span>${num}</span></div></div>`;
const ringHTML = ([e, n, cap, p, col]) => `<div class="ring" data-go="3"><div class="rg"><svg viewBox="0 0 64 64"><circle class="tr" cx="32" cy="32" r="28"/><circle class="pg" cx="32" cy="32" r="28" stroke="${col}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}" data-p="${p}"/></svg><div class="em">${e}</div></div><b class="m" data-count="${n}">${money(n)}</b><span>${cap}</span></div>`;

const PAGES = {
  0: () => `<div class="card pf"><div class="lab"><span>СТОИМОСТЬ ПОРТФЕЛЯ</span><span class="badge">${I('upright')}27%</span></div>
      <div class="val m"><span data-count="2482310">${fmt(2482310)}</span><i style="font-style:normal">₽</i></div>
      <div class="gain"><b>+528${NB}400${NB}₽</b><span>за месяц</span></div>
      <div class="leg"><span><i style="background:#3a7cf0"></i>Портфель <b style="color:#0b8a2f">+27%</b></span><span><i style="background:#a3aec4"></i>Индекс МосБиржи <b style="color:#4a5a73">+18%</b></span></div>
      <div class="gr" style="height:96px"><img src="a/idx.svg" alt="" width="309" height="96"><img src="a/port.svg" alt="" width="309" height="96"><i class="pt" style="left:303px;top:5.4px"></i><span class="tip" style="left:170px;top:-4px">8 дек · 2,48 млн</span></div>
      ${per()}</div>
    ${sec('ЛИДЕРЫ ДНЯ', 'Цена')}
    <div class="assets">${[['SBER', 'Сбербанк', 'up', '1,55%'], ['YDEX', 'Яндекс', 'up', '3,40%'], ['GAZP', 'Газпром', 'dn', '1,23%'], ['LKOH', 'Лукойл', 'up', '0,87%']].map(([s, n, d, p]) =>
      `<div class="asset"><b>${s}</b><span>${n}</span><div class="sp"><img src="a/spark-${d === 'up' ? 'up' : 'dn'}.svg" alt="" width="120" height="46"></div><div class="badge ${d === 'dn' ? 'dn' : ''}">${I(d === 'up' ? 'upright' : 'downleft')}${p}</div></div>`).join('')}</div>`,

  1: () => `<div class="card hero"><div class="big m"><span data-count="68400">${fmt(68400)}</span>₽ осталось</div><div class="sub">из 162${NB}000 ₽ бюджета</div>
      <img class="info" src="a/info.svg" alt="">
      <div class="fc"><img class="dash" src="a/dash.svg" alt=""><img class="fact" src="a/fact.svg" alt=""><i class="dot"></i><div class="flag"><b>−800 ₽ ниже плана</b><img src="a/tail.svg" alt=""></div></div></div>
    <div class="collapse" id="review"><div>
      ${sec('НА ПРОВЕРКУ', 'Все')}
      <div class="stack"><i class="back"></i><div class="card review">
        <div class="ttl">${I('nav-title')}Исправление транзакций</div>
        <div class="desc">Одна транзакция требует быстрой правки.</div>
        <div class="rv-row"><div class="tile" style="background:#fce4f3">🛍️</div><div class="rt"><b>Target Online</b><span>Совпадает с возвратом от 23 дек</span></div><span class="amt m">+3${NB}490<i>₽</i></span></div>
        <div class="btns"><button type="button" id="btnDecline">ОТКЛОНИТЬ</button><button type="button" class="pr" id="btnApprove">ОДОБРИТЬ</button></div>
      </div></div></div></div>
    ${sec('БЮДЖЕТЫ', 'Все', 3)}
    <div class="rings">${RINGS.map(ringHTML).join('')}</div>
    ${sec('ПРЕДСТОЯЩИЕ', 'Повторы', 4)}
    <div class="card list">${recRow('🎵', '#ebe7fd', 'Яндекс Плюс', '12 дек · Тинькофф', 299, 'ЧЕРЕЗ 4 ДНЯ')}</div>`,

  2: () => `<div class="card srch">${I('search')}<span>Поиск</span>${I('sliders-g')}</div>
    <div class="tot"><div><small>ПОТРАЧЕНО</small><b class="m"><span data-count="5840">${fmt(5840)}</span><i style="font-style:normal">₽</i></b></div><div><small>ДОХОДЫ</small><b class="m pos"><span data-count="1200">${fmt(1200)}</span><i style="font-style:normal">₽</i></b></div><div><small>ИТОГО</small><b class="m"><span data-count="4640">${fmt(4640)}</span><i style="font-style:normal">₽</i></b></div></div>
    <div class="day"><span>ВТ, 8 ДЕК</span><span class="m">−1${NB}010<i>₽</i></span></div>
    <div class="card list">${txRow(TX.surf)}${txRow(TX.terem)}</div>
    <div class="day"><span>ПН, 7 ДЕК</span><span class="m pos">+1${NB}200<i>₽</i></span></div>
    <div class="card list">${txRow(TX.dodoR)}${txRow(TX.dodo)}${txRow(TX.hleb)}</div>`,

  3: () => `<div class="card sum2"><div class="cols"><div><b class="m"><span data-count="162000">${fmt(162000)}</span>₽</b><small>лимит на месяц</small></div><div><b class="m" style="color:#0b8a2f"><span data-count="93600">${fmt(93600)}</span>₽</b><small>потрачено</small></div></div>
      <div class="bar"><i data-w="58"></i></div></div>
    ${sec('КАТЕГОРИИ')}
    <div class="card list">${[['🍔', '#ffefdb', 'Кафе', 15110, 15000, 100, '#ea3b2a'], ['🎬', '#ebe7fd', 'Развлечения', 6200, 6000, 100, '#ea3b2a'], ['🚗', '#e9f0fd', 'Авто', 8330, 9000, 93, '#fc9800'], ['🚇', '#e0f6e8', 'Транспорт', 2590, 3000, 86, '#fc9800'], ['🥑', '#e3f7ec', 'Продукты', 4170, 6000, 70, '#00cc48']].map(([e, t, n, sp, lim, p, c]) =>
      `<div class="bud"><div class="tile" style="background:${t}">${e}</div><div class="mid"><b>${n}</b><div class="tr"><i data-w="${p}" style="background:${c}"></i></div></div><div class="r"><b class="m">${money(sp)}</b><span class="${sp > lim ? 'red' : ''}">${sp > lim ? 'перерасход ' + fmt(sp - lim) + NB + '₽' : 'осталось ' + fmt(lim - sp) + NB + '₽'}</span></div></div>`).join('')}</div>`,

  4: () => `<div class="card sum2"><div class="cols"><div><b class="m"><span data-count="12800">${fmt(12800)}</span>₽</b><small>осталось оплатить</small></div><div><b class="m" style="color:#0b8a2f"><span data-count="127200">${fmt(127200)}</span>₽</b><small>уже оплачено</small></div></div>
      <div class="bar"><i data-w="90"></i></div></div>
    ${sec('В ЭТОМ МЕСЯЦЕ')}
    <div class="card list">${recRow('🏠', '#e9f0fd', 'Аренда квартиры', '1 дек · Тинькофф', 72000, '', 1)}${recRow('📱', '#e0f6e8', 'МТС', '2 дек · Тинькофф', 690, '', 1)}
      <div class="today"><i></i>СЕГОДНЯ · 8 ДЕК</div>
      ${recRow('🎵', '#ebe7fd', 'Яндекс Плюс', '12 дек · Тинькофф', 299, 'ЧЕРЕЗ 4 ДНЯ')}${recRow('🛡️', '#ffefdb', 'Страховка авто', '18 дек · Сбер', 7800, 'ЧЕРЕЗ 10 ДНЕЙ')}${recRow('💡', '#fff3c9', 'ЖКХ', '20 дек · Сбер', 4300, 'ЧЕРЕЗ 12 ДНЕЙ')}</div>
    ${sec('В БУДУЩЕМ')}
    <div class="card list">${recRow('💳', '#e9f0fd', 'Тинькофф Platinum', '5 янв · годовое обслуживание', 24990, 'ЧЕРЕЗ 28 ДНЕЙ')}</div>`,

  5: () => `<div class="card nw"><div class="lab" style="font-size:10.5px;font-weight:600;letter-spacing:.09em;color:#7f899b">ЧИСТЫЙ КАПИТАЛ</div>
      <div class="val m"><span data-count="3184900">${fmt(3184900)}</span><i style="font-style:normal">₽</i></div>
      <div class="leg two"><span><em><i style="background:#3a7cf0"></i>Активы</em><b>4${NB}092${NB}600₽</b></span><span><em><i style="background:#fc9800"></i>Долги</em><b>907${NB}700₽</b></span></div>
      <div class="gr" style="height:84px"><img src="a/assets.svg" alt="" width="309" height="84"><img src="a/debts.svg" alt="" width="309" height="84"></div>
      ${per()}</div>
    <div class="grp">${I('chevd-g')}БАНКОВСКИЕ КАРТЫ<span class="sum m">907${NB}700<i>₽</i></span></div>
    <div class="card accs">
      <div class="acc sel">${pcard('linear-gradient(148deg,#3a3f4c 15%,#12151c 85%)', 'Т', '#0b2038', 'Platinum', 'АННА', '1234').replace('class="lg" style="color:#0b2038"', 'class="lg" style="color:#0b2038;background:#ffdd2df2"')}<div class="c1"><small>БАЛАНС</small><b class="m">${money(412300)}</b></div><div class="c2"><small>ЛИМИТ</small><b>41%</b></div></div>
      <div class="acc">${pcard('linear-gradient(148deg,#35d07f 15%,#0e9f5b 85%)', 'С', '#0e9f5b', 'Кредитная', 'МАКСИМ', '5678')}<div class="c1"><small>БАЛАНС</small><b class="m">${money(495400)}</b></div><div class="c2"><small>ЛИМИТ</small><b>66%</b></div></div></div>
    <div class="grp">${I('chevd-g')}НАКОПЛЕНИЯ<span class="sum m">4${NB}092${NB}600<i>₽</i></span></div>
    <div class="card accs">
      <div class="acc">${pcard('linear-gradient(148deg,#ff6b5b 15%,#e32b22 85%)', 'А', '#e32b22', 'Вклад', 'АННА', '9012')}<div class="c1"><small>БАЛАНС</small><b class="m">${money(2250000)}</b></div><div class="c2"><small>СТАВКА</small><b>16%</b></div></div>
      <div class="acc">${pcard('linear-gradient(148deg,#a78bfa 15%,#f9a8d4 50%,#fdba74 85%)', 'С', '#7b5cf5', 'Накопит.', 'МАКСИМ', '3456')}<div class="c1"><small>БАЛАНС</small><b class="m">${money(1842600)}</b></div><div class="c2"><small>СТАВКА</small><b>14%</b></div></div></div>`,
};

/* ───────── shell: tabs & pages ───────── */
const ph = $('#ph'), stage = $('#stage'), pagesEl = $('#pages'), tabRow = $('#tabRow'), tabSel = $('#tabSel');
let cur = 1, scale = 1;
const pageEls = TABS.map((_, i) => {
  const p = document.createElement('section');
  p.className = 'page'; p.dataset.i = i; p.setAttribute('role', 'tabpanel');
  p.innerHTML = PAGES[i]();
  pagesEl.appendChild(p); return p;
});
const tabEls = TABS.map((t, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'tab'; b.dataset.i = i; b.textContent = t; b.setAttribute('role', 'tab');
  tabRow.appendChild(b); return b;
});
tabEls.forEach(b => b.addEventListener('click', () => { buzz(); setTab(+b.dataset.i); }));

const PHONE = matchMedia('(max-width: 500px), (max-height: 500px) and (pointer: coarse)');
const device = $('#device'), probe = document.createElement('i');
probe.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)';
document.body.appendChild(probe);
function fit() {
  const phone = PHONE.matches;
  document.documentElement.classList.toggle('is-phone', phone);
  if (phone) {
    scale = Math.min(innerWidth / 393, innerHeight / 660);
    // The drawn status bar is hidden, so the screen moves up into its place.
    const lift = Math.max(0, 48 - parseFloat(getComputedStyle(probe).paddingTop) / scale);
    ph.style.setProperty('--h', `${innerHeight / scale + lift}px`);
    ph.style.setProperty('--lift', `${lift}px`);
    Object.assign(stage.style, { transform: `scale(${scale})`, left: `${(innerWidth - 393 * scale) / 2}px`, top: `${-lift * scale}px` });
    device.style.width = device.style.height = '';
  } else {
    scale = Math.min(1, (innerHeight - 32) / 868);
    ph.style.removeProperty('--h');
    Object.assign(stage.style, { transform: `scale(${scale})`, left: '0px', top: '0px' });
    device.style.width = `${409 * scale}px`;
    device.style.height = `${868 * scale}px`;
  }
}
addEventListener('resize', fit); fit();

function layoutPages(dx = 0, animate = true) {
  pageEls.forEach((p, i) => {
    p.classList.toggle('dragging', !animate);
    p.style.transform = `translateX(calc(${(i - cur) * 100}% + ${dx}px))`;
    const on = i === cur;
    p.setAttribute('aria-hidden', on ? 'false' : 'true');
    if (on) p.removeAttribute('inert'); else p.setAttribute('inert', '');
  });
}
function tabGeom(i) {
  const t = tabEls[i];
  const left = Math.max(393 - 9 - tabRow.scrollWidth, Math.min(9, 196.5 - (t.offsetLeft + t.offsetWidth / 2)));
  return [left, t.offsetLeft, t.offsetWidth];
}
function moveTabs([row, x, w]) {
  tabRow.style.transform = `translateX(${row}px)`;
  tabSel.style.width = w + 'px';
  tabSel.style.transform = `translateX(${x}px)`;
}
function placeTabs(instant) {
  if (instant) { tabRow.style.transition = 'none'; tabSel.style.transition = 'none'; }
  moveTabs(tabGeom(cur));
  if (instant) { void tabRow.offsetWidth; tabRow.style.transition = ''; tabSel.style.transition = ''; }
}
function followTabs(dx) {
  const next = clamp(cur - Math.sign(dx), 0, TABS.length - 1), k = Math.min(1, Math.abs(dx) / 393);
  const a = tabGeom(cur), b = tabGeom(next);
  tabRow.style.transition = 'none'; tabSel.style.transition = 'none';
  moveTabs(a.map((v, i) => v + (b[i] - v) * k));
}
function setTab(i, o = {}) {
  i = Math.max(0, Math.min(TABS.length - 1, i));
  const prev = cur; cur = i;
  tabRow.style.transition = ''; tabSel.style.transition = '';
  tabEls.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
  placeTabs(o.instant);
  layoutPages(0, !o.instant);
  if (prev !== i || o.force) {
    if (prev !== i) pageEls[prev].classList.remove('on-screen');
    if (!o.primed) enter(i);
  }
}
function enter(i) {
  const p = pageEls[i];
  p.classList.remove('on-screen');
  $$('.ring .pg', p).forEach(c => { c.style.transition = 'none'; c.style.strokeDashoffset = C; });
  $$('[data-w]', p).forEach(b => { b.style.transition = 'none'; b.style.width = '0'; });
  void p.offsetWidth;
  $$('.ring .pg', p).forEach(c => c.style.transition = '');
  $$('[data-w]', p).forEach(b => b.style.transition = '');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    p.classList.add('on-screen');
    $$('.ring .pg', p).forEach(c => c.style.strokeDashoffset = C * (1 - c.dataset.p / 100));
    $$('[data-w]', p).forEach(b => b.style.width = b.dataset.w + '%');
    $$('[data-count]', p).forEach(countUp);
  }));
}
function countUp(el) {
  const to = +el.dataset.count;
  const isMoney = el.tagName === 'B';
  if (RM) return;
  const t0 = performance.now(), D = 1000;
  const tick = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    const v = Math.round(to * e);
    if (isMoney) el.innerHTML = money(v); else el.textContent = fmt(v);
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* One gesture for touch and mouse. `claim` decides, after the first few pixels, whether it is ours;
   what we do not claim is left to the browser, so lists keep their native scrolling. */
function gesture(el, { start, hold, claim, move, end }) {
  let s = null, dragged = false;
  const begin = (x, y, target) => { s = start && start(target) === false ? null : { x, y, lx: x, ly: y, t: performance.now(), dx: 0, dy: 0, vx: 0, vy: 0, on: false, target }; };
  const drag = (x, y, e) => {
    if (!s) return;
    s.dx = (x - s.x) / scale; s.dy = (y - s.y) / scale;
    if (!s.on) {
      // Held from the first move, or iOS starts rubber-banding the page before we know the gesture is ours.
      if (hold?.(s.dx, s.dy, s.target) && e.cancelable) e.preventDefault();
      if (Math.hypot(s.dx, s.dy) < 7) return;
      if (!claim(Math.abs(s.dx) > Math.abs(s.dy) * 1.2 ? 'x' : 'y', s.dx, s.dy, s.target)) { s = null; return; }
      s.on = true;
    }
    if (e.cancelable) e.preventDefault();
    const now = performance.now(), dt = Math.max(1, now - s.t);
    s.vx = (x - s.lx) / scale / dt; s.vy = (y - s.ly) / scale / dt; s.lx = x; s.ly = y; s.t = now;
    move(s.dx, s.dy, x);
  };
  const stop = () => {
    if (s && s.on) {
      const still = performance.now() - s.t > 100;
      dragged = true; setTimeout(() => dragged = false, 60);
      end(s.dx, s.dy, still ? 0 : s.vx, still ? 0 : s.vy);
    }
    s = null;
  };
  el.addEventListener('touchstart', e => e.touches.length === 1 ? begin(e.touches[0].clientX, e.touches[0].clientY, e.target) : stop(), { passive: true });
  el.addEventListener('touchmove', e => drag(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
  el.addEventListener('touchend', stop);
  el.addEventListener('touchcancel', stop);
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    begin(e.clientX, e.clientY, e.target);
    const mm = ev => drag(ev.clientX, ev.clientY, ev);
    const up = () => { removeEventListener('pointermove', mm); removeEventListener('pointerup', up); stop(); };
    addEventListener('pointermove', mm); addEventListener('pointerup', up);
  });
  // A drag that ends over a button is not a tap on it.
  el.addEventListener('click', e => { if (dragged && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true);
}

/* swipe between tabs: pages and the glass pill move together */
(() => {
  let primed = -1;
  gesture(pagesEl, {
    start: t => !t.closest('.rings,.assets,.review,.fc,.gr'),
    claim: axis => axis === 'x',
    move: dx => {
      const next = cur - Math.sign(dx);
      // The neighbour draws its charts while it slides in, not after.
      if (next !== primed && next >= 0 && next < TABS.length) { primed = next; enter(next); }
      if ((cur === 0 && dx > 0) || (cur === TABS.length - 1 && dx < 0)) dx *= .3;
      layoutPages(dx, false); followTabs(dx);
    },
    end: (dx, dy, vx) => {
      const next = dx < -130 || vx < -.4 ? cur + 1 : dx > 130 || vx > .4 ? cur - 1 : cur;
      const to = clamp(next, 0, TABS.length - 1);
      if (to !== cur) buzz();
      setTab(to, { primed: to === primed });
      primed = -1;
    },
  });
})();

/* sideways rows: touch scrolls them natively, the mouse drags them */
function dragScroll(el) {
  let from = 0;
  gesture(el, { start: () => { from = el.scrollLeft; }, claim: axis => axis === 'x', move: dx => { el.scrollLeft = from - dx; }, end: (dx, dy, vx) => el.scrollBy({ left: -vx * 180, behavior: 'smooth' }) });
}
$$('.rings,.assets', pagesEl).forEach(dragScroll);

/* swipe the review card: right approves, left declines */
(() => {
  const card = $('.review', pagesEl), yes = $('#btnApprove'), no = $('#btnDecline');
  gesture(card, {
    start: () => !reviewBusy,
    claim: axis => axis === 'x',
    move: dx => {
      card.classList.add('drag');
      card.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
      yes.classList.toggle('arm', dx > 110); no.classList.toggle('arm', dx < -110);
    },
    end: (dx, dy, vx) => {
      card.classList.remove('drag');
      yes.classList.remove('arm'); no.classList.remove('arm');
      const side = dx > 110 || vx > .6 ? 1 : dx < -110 || vx < -.6 ? -1 : 0;
      if (!side) { card.style.transform = ''; return; }
      card.style.transform = `translateX(${side * 460}px) rotate(${side * 14}deg)`;
      card.classList.add('gone');
      buzz([8, 30, 14]);
      review(side > 0 ? 'ОДОБРЕНО' : 'ОТКЛОНЕНО', side > 0, 260);
    },
  });
})();

/* run a finger along a chart */
const svgHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
svgHost.setAttribute('aria-hidden', 'true');
svgHost.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
document.body.appendChild(svgHost);
/** y for any x on the drawn line of an exported chart. */
async function lineOf(name) {
  const doc = new DOMParser().parseFromString(await (await fetch(`a/${name}.svg`)).text(), 'image/svg+xml');
  const path = document.createElementNS(svgHost.namespaceURI, 'path');
  path.setAttribute('d', doc.querySelector('path[stroke]').getAttribute('d'));
  svgHost.appendChild(path);
  const len = path.getTotalLength();
  const pts = Array.from({ length: 200 }, (_, i) => path.getPointAtLength(len * i / 199));
  const x0 = pts[0].x, x1 = pts.at(-1).x;
  const at = x => {
    const i = pts.findIndex(p => p.x >= x);
    if (i <= 0) return i === 0 ? pts[0].y : pts.at(-1).y;
    const a = pts[i - 1], b = pts[i];
    return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x || 1);
  };
  return { x0, x1, at, first: pts[0].y, last: pts.at(-1).y };
}
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const SPAN = { '1Н': 7, '1М': 30, '3М': 91, 'Год': 365, 'Всё': 730 };
function dateAt(chart, k) {
  const span = SPAN[$('.per button.on', chart.closest('.card')).textContent];
  const d = new Date(2026, 11, 8 - Math.round(span * (1 - k)));
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${span > 300 ? ' ' + String(d.getFullYear()).slice(2) : ''}`;
}
const mln = v => (v / 1e6).toFixed(2).replace('.', ',') + NB + 'млн';
function scrub(chart, show, hide) {
  let last = null;
  const at = clientX => {
    const r = chart.getBoundingClientRect();
    const step = show(clamp((clientX - r.left) / (r.width / chart.offsetWidth), 0, chart.offsetWidth));
    if (step !== last) { last = step; buzz(3); }
  };
  gesture(chart, {
    claim: axis => axis === 'x',
    move: (dx, dy, x) => { chart.classList.add('scrubbing'); at(x); },
    end: () => { chart.classList.remove('scrubbing'); hide(); },
  });
}
(async () => {
  const [fact, port, assets, debts] = await Promise.all(['fact', 'port', 'assets', 'debts'].map(lineOf));

  const fc = $('.fc'), dot = $('.dot', fc), flag = $('.flag', fc), note = $('b', flag), left = $('.hero .big span');
  scrub(fc, x => {
    const px = clamp(x - 6.5, fact.x0, fact.x1), y = fact.at(px);
    const day = 1 + Math.round(7 * (px - fact.x0) / (fact.x1 - fact.x0));
    const spent = Math.round(93600 * (fact.first - y) / (fact.first - fact.last) / 100) * 100;
    dot.style.left = `${6.5 + px - 7}px`; dot.style.top = `${41 + y - 7}px`;
    const flagX = clamp(6.5 + px - 63.5, 0, 182);
    flag.style.left = `${flagX}px`; flag.style.top = `${41 + y - 37}px`;
    $('img', flag).style.transform = `translateX(${6.5 + px - 63.5 - flagX}px)`;
    note.textContent = `${day} дек · ${fmt(spent)}${NB}₽`;
    left.textContent = fmt(162000 - spent);
    return day;
  }, () => {
    dot.style.cssText = flag.style.cssText = $('img', flag).style.cssText = '';
    note.textContent = '−800 ₽ ниже плана';
    left.textContent = fmt(68400);
  });

  const pf = $('.pf .gr'), pt = $('.pt', pf), tip = $('.tip', pf), total = $('.pf .val span');
  scrub(pf, x => {
    const px = clamp(x, port.x0, port.x1), y = port.at(px), k = (px - port.x0) / (port.x1 - port.x0);
    const value = 1953910 + (2482310 - 1953910) * (port.first - y) / (port.first - port.last);
    pt.style.left = `${px - 6}px`; pt.style.top = `${y - 6}px`;
    tip.textContent = `${dateAt(pf, k)} · ${mln(value)}`;
    tip.style.left = `${clamp(px - tip.offsetWidth / 2, 0, 309 - tip.offsetWidth)}px`; tip.style.top = `${y - 34}px`;
    total.textContent = fmt(Math.round(value / 10) * 10);
    return Math.round(k * 28);
  }, () => {
    pt.style.cssText = 'left:303px;top:5.4px';
    tip.style.cssText = 'left:170px;top:-4px';
    tip.textContent = '8 дек · 2,48 млн';
    total.textContent = fmt(2482310);
  });

  const nw = $('.nw .gr'), worth = $('.nw .val span');
  let mark = null;
  scrub(nw, x => {
    if (!mark) {
      nw.insertAdjacentHTML('beforeend', '<i class="pt"></i><span class="tip"></span>');
      mark = [$('.pt', nw), $('.tip', nw)];
    }
    const px = clamp(x, assets.x0, assets.x1), y = assets.at(px), k = (px - assets.x0) / (assets.x1 - assets.x0);
    const own = 4092600 * (1 - (y - assets.last) / 260), debt = 907700 * (1 - (debts.at(px) - debts.last) / 200);
    mark[0].style.left = `${px - 6}px`; mark[0].style.top = `${y - 6}px`;
    mark[1].textContent = dateAt(nw, k);
    mark[1].style.left = `${clamp(px - mark[1].offsetWidth / 2, 0, 309 - mark[1].offsetWidth)}px`; mark[1].style.top = `${y - 34}px`;
    worth.textContent = fmt(Math.round((own - debt) / 100) * 100);
    return Math.round(k * 28);
  }, () => {
    mark?.forEach(el => el.remove()); mark = null;
    worth.textContent = fmt(3184900);
  });
})();

/* in-page interactions */
pagesEl.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) { buzz(); return setTab(+go.dataset.go); }
  const row = e.target.closest('[data-tx]'); if (row) return openSheet(row.dataset.tx);
  const per = e.target.closest('.per button');
  if (per) {
    $$('button', per.parentNode).forEach(b => b.classList.toggle('on', b === per));
    const p = per.closest('.page'); p.classList.remove('on-screen'); void p.offsetWidth; requestAnimationFrame(() => p.classList.add('on-screen')); return;
  }
  const acc = e.target.closest('.acc'); if (acc) { $$('.acc').forEach(a => a.classList.toggle('sel', a === acc && !a.classList.contains('sel'))); return; }
  if (e.target.closest('#btnApprove')) return review('ОДОБРЕНО', true);
  if (e.target.closest('#btnDecline')) return review('ОТКЛОНЕНО', false);
});
let reviewBusy = false;
function review(label, ok, delay = 750) {
  if (reviewBusy) return; reviewBusy = true;
  const b = $(ok ? '#btnApprove' : '#btnDecline');
  b.classList.add('done'); b.textContent = '✓ ' + label;
  $$('.btns button').forEach(x => x.style.pointerEvents = 'none');
  setTimeout(() => $('#review').classList.add('shut'), RM ? 0 : delay);
}
function resetReview() {
  reviewBusy = false;
  $('#review').classList.remove('shut');
  const card = $('.review'); card.classList.remove('gone'); card.style.transform = '';
  const a = $('#btnApprove'), d = $('#btnDecline');
  a.classList.remove('done'); a.textContent = 'ОДОБРИТЬ'; d.classList.remove('done'); d.textContent = 'ОТКЛОНИТЬ';
  $$('.btns button').forEach(x => x.style.pointerEvents = '');
}

/* ───────── bottom sheet ───────── */
const sheet = $('#sheet'), scrim = $('#scrim');
let curTx = null, explTimer = null;
function openSheet(id) {
  const t = TX[id]; curTx = t;
  const [e, l, c] = CH[t.chip];
  sheet.innerHTML = `<div class="grab" id="grab"></div>
    <div class="hd"><div class="logo" style="background:linear-gradient(135deg,${t.g[0]} 15%,${t.g[1]} 85%)">${t.ico}</div><h3>${t.name}</h3>
      <div class="am m ${t.amt > 0 ? 'pos' : ''}">${money(t.amt, t.amt > 0)}</div><div class="dt">${t.date}</div>
      <div class="chips"><span class="chip ${c}"><em>${e}</em>${l}</span></div>
      <div class="pcard" style="background:linear-gradient(150deg,#3a3f4c 15%,#12151c 85%)"><div class="tp"><span class="lg" style="background:#ffdd2df2;color:#0b2038">Т</span>Platinum</div><div class="bt"><span></span><span style="font-size:12px;opacity:.9">1234</span></div></div></div>
    <div class="acts"><div><button class="pill round" id="btnAsk" type="button" aria-label="Спросить помощника">${I('nav-bar')}</button><button class="pill" id="btnExplain" type="button">Объяснить</button></div>
      <button class="pill more" id="btnSplit" type="button">Разделить<i></i>${I('more')}</button></div>
    <div class="expl" id="expl"><div class="in"><div class="ttl">${I('nav-expl')}${t.amt > 0 ? 'Что это за возврат' : 'Почему больше обычного'}<img class="x" src="a/close.svg" alt="" id="explX"></div><div id="explBody"></div></div></div>`;
  sheet.setAttribute('aria-label', 'Детали транзакции: ' + t.name);
  sheet.classList.remove('explained'); sheet.scrollTop = 0;
  scrim.classList.add('show'); void sheet.offsetWidth; sheet.classList.add('show');
  setTimeout(() => $('#btnExplain')?.focus({ preventScroll: true }), 50);
}
function closeSheet() {
  clearTimeout(explTimer); explGen++;
  scrim.classList.remove('show'); sheet.classList.remove('show'); sheet.style.transform = '';
}
let explGen = 0;
async function explain() {
  const t = curTx, g = ++explGen, ex = $('#expl'), body = $('#explBody'), btn = $('#btnExplain');
  btn.disabled = true;
  body.innerHTML = '<div class="sk"><i style="width:96%"></i><i style="width:88%"></i><i style="width:62%"></i></div>';
  ex.classList.add('show'); sheet.classList.add('explained');
  await wait(1100); if (g !== explGen) return;
  body.innerHTML = '<p id="explText"><span class="ca"></span></p>';
  const p = $('#explText'), words = nb(t.expl).split(' ');
  let out = '';
  for (const w of words) {
    out += (out ? ' ' : '') + w; p.innerHTML = out + '<span class="ca"></span>';
    await wait(42); if (g !== explGen) return;
  }
  p.textContent = nb(t.expl);
  body.insertAdjacentHTML('beforeend', `<button class="pill" id="btnDiscuss" type="button" style="margin-top:12px;animation:pop .5s var(--ease) both">Обсудить в чате</button>`);
}
sheet.addEventListener('click', e => {
  if (e.target.closest('#btnExplain')) return explain();
  if (e.target.closest('#explX')) { explGen++; $('#expl').classList.remove('show'); sheet.classList.remove('explained'); $('#btnExplain').disabled = false; return; }
  const to = e.target.closest('#btnDiscuss,#btnAsk') ? 'tx' : e.target.closest('#btnSplit') ? 'split' : null;
  if (to) { const t = curTx; closeSheet(); setTimeout(() => openChat(to, t), 120); }
});
scrim.addEventListener('click', closeSheet);
const rubber = d => (1 - 1 / (d * .55 / 60 + 1)) * 40;
gesture(sheet, {
  hold: (dx, dy) => dy > Math.abs(dx) && sheet.scrollTop <= 0,
  claim: (axis, dx, dy) => axis === 'y' && sheet.scrollTop <= 0 && (dy > 0 || sheet.scrollHeight <= sheet.clientHeight),
  move: (dx, dy) => {
    sheet.classList.add('drag');
    sheet.style.transform = `translateY(${dy > 0 ? dy : -rubber(-dy)}px)`;
    scrim.style.transition = 'none';
    scrim.style.opacity = 1 - clamp(dy / sheet.offsetHeight, 0, 1);
  },
  end: (dx, dy, vx, vy) => {
    sheet.classList.remove('drag'); scrim.style.transition = ''; scrim.style.opacity = '';
    if (dy > 120 || (dy > 0 && vy > .5)) { buzz(); closeSheet(); } else sheet.style.transform = '';
  },
});

/* ───────── chat ───────── */
const chat = $('#chat'), log = $('#log'), hintsEl = $('#hints'), inp = $('#inp'), inpText = $('#inpText');
let chatGen = 0, chatMode = null, chatTx = null;
const GEN = { 1: 'Знает ваши бюджеты и транзакции', tx: 'Разговор о транзакции' };
class Cancel extends Error {}
const cw = async (ms, g) => { await wait(ms); if (g !== chatGen) throw new Cancel(); };
const scrollLog = () => { log.scrollTop = log.scrollHeight; };
const avatar = () => `<div class="av2"><img src="a/nav-av.svg" alt=""></div>`;

function addMe(text, blue) { log.insertAdjacentHTML('beforeend', `<div class="msg me"><div class="bub ${blue ? 'blue' : ''}">${text}</div></div>`); scrollLog(); }
function typing() { const el = document.createElement('div'); el.className = 'msg'; el.innerHTML = `${avatar()}<div class="col"><div class="typing"><i></i><i></i><i></i></div></div>`; log.appendChild(el); scrollLog(); return el; }
async function bot(g, { src, text, cards = [], acts, rate = false, pause = 900 }) {
  const ty = typing(); await cw(pause, g); ty.remove();
  const el = document.createElement('div'); el.className = 'msg';
  el.innerHTML = `${avatar()}<div class="col">${src ? `<div class="src">${I('sparkle-s')}${src}</div>` : ''}<div class="t"></div></div>`;
  log.appendChild(el); scrollLog();
  const t = $('.t', el), col = $('.col', el);
  const words = nb(text).split(' '); let out = '';
  for (const w of words) { out += (out ? ' ' : '') + w; t.innerHTML = out; scrollLog(); await cw(34, g); }
  for (const c of cards) { await cw(260, g); col.insertAdjacentHTML('beforeend', c); scrollLog(); await cw(80, g); activateCard(col); }
  if (acts) { await cw(240, g); col.insertAdjacentHTML('beforeend', `<div class="acts2">${acts}</div>`); scrollLog(); }
  if (rate) { await cw(200, g); col.insertAdjacentHTML('beforeend', `<div class="rate">${I('copy')}${I('up')}${I('down')}${I('redo')}</div>`); scrollLog(); }
  return el;
}
function activateCard(col) { requestAnimationFrame(() => { const i = $('.sc i:not(.go)', col); if (i) { i.classList.add('go'); i.style.width = i.dataset.w + 'px'; } }); }
const budgetCard = () => `<div class="cc"><div class="t2"><div><div class="big m">${money(68400)}</div><div class="cap">осталось из 162${NB}000 ₽</div></div><span class="tag">−800 ₽ ниже плана</span></div>
  <div class="sc"><i data-w="168"></i><u></u></div><div class="lg"><span>Потрачено 93${NB}600 ₽</span><span>24 дня осталось</span></div></div>`;
const txCard = t => `<div class="cc tx">${txRow(t)}</div>`;
const receiptCard = t => `<div class="cc rc">${t.receipt.map(([n, v]) => `<div class="rw"><span>${n}</span><b class="m">${fmt(v)}${NB}₽</b></div>`).join('')}<div class="rw tt"><span>Итого</span><b class="m">${fmt(-t.amt)}${NB}₽</b></div></div>`;
const pillA = (id, txt, cls = '') => `<button type="button" class="pill ${cls}" data-act="${id}">${txt}</button>`;

function setHints(list) {
  hintsEl.innerHTML = list.map(([id, ic, txt]) => `<button type="button" class="hint" data-h="${id}">${I(ic)}${txt}</button>`).join('');
}
function hintLeft(id) { const h = $(`.hint[data-h="${id}"]`); if (h) h.classList.add('gone'); }
let busy = false;
async function say(me, fn) {
  const g = chatGen; if (busy) return; busy = true;
  try { addMe(me, chatMode !== 'gen'); await cw(500, g); await fn(g); } catch (e) { if (!(e instanceof Cancel)) throw e; } finally { busy = false; }
}
const HINTS_TX = [['split', 'sparkle', 'Разделить с Анной'], ['limit', 'bolt', 'Поставить лимит на кафе'], ['past', 'receipt', 'Прошлые заказы'], ['more', 'sparkle', 'Что ещё подорожало']];
const HINTS_GEN = [['why', 'sparkle', 'Почему кафе в минусе?'], ['move', 'sparkle', 'Перенести 5 000 ₽ в «Кафе»'], ['lim', 'bolt', 'Поставить лимит'], ['all', 'receipt', 'Все заказы']];

async function openChat(mode, t) {
  chatMode = mode; chatTx = t; const g = ++chatGen; busy = false;
  log.innerHTML = ''; hintsEl.innerHTML = ''; inpText.value = '';
  $('#chatSub').textContent = GEN[mode === 'gen' ? 1 : 'tx'];
  chat.removeAttribute('inert'); void chat.offsetWidth; chat.classList.add('show');
  ph.classList.add('chat-open');
  busy = true;
  try {
    await cw(650, g);
    if (mode === 'tx') {
      log.insertAdjacentHTML('beforeend', txCard(t)); scrollLog();
      await bot(g, { src: t.src, text: t.expl, cards: t.receipt ? [receiptCard(t)] : [], pause: 800 });
      setHints(HINTS_TX);
    } else if (mode === 'split') {
      log.insertAdjacentHTML('beforeend', txCard(t)); scrollLog();
      await cw(300, g);
      const [me, fn] = SCRIPTS.split(t);
      addMe(me, true); await cw(400, g); await fn(g);
      setHints(HINTS_TX.filter(h => h[0] !== 'split'));
    } else {
      addMe('Сколько я могу потратить до конца месяца?');
      await cw(500, g);
      await bot(g, { text: 'До конца декабря остаётся 68 400 ₽ — около 2 850 ₽ в день. Вы идёте чуть лучше плана.', cards: [budgetCard()], rate: true });
      setHints(HINTS_GEN);
    }
  } catch (e) { if (!(e instanceof Cancel)) throw e; } finally { if (g === chatGen) busy = false; }
}
function closeChat() {
  chatGen++; busy = false;
  chat.classList.remove('show'); setTimeout(() => { if (!chat.classList.contains('show')) chat.setAttribute('inert', ''); }, 600);
  ph.classList.remove('chat-open');
}
$('#chatClose').addEventListener('click', closeChat);
gesture(chat, {
  start: t => !t.closest('.inp,.hints'),
  hold: (dx, dy, t) => dy > Math.abs(dx) && (!t.closest('.log') || log.scrollTop <= 0),
  claim: (axis, dx, dy, t) => axis === 'y' && dy > 0 && (!t.closest('.log') || log.scrollTop <= 0),
  move: (dx, dy) => { chat.classList.add('drag'); chat.style.transform = `translateY(${Math.max(0, dy)}px)`; },
  end: (dx, dy, vx, vy) => {
    chat.classList.remove('drag'); chat.style.transform = '';
    if (dy > 180 || (dy > 40 && vy > .5)) { buzz(); closeChat(); }
  },
});
dragScroll(hintsEl);

const SCRIPTS = {
  split: t => ['Можно разделить с Анной?', g => bot(g, { text: `Конечно. Пополам выйдет по ${fmt(-t.amt / 2)} ₽. Отправить Анне запрос на перевод?`, acts: pillA('send', `Отправить запрос`) + pillA('other', 'Другая сумма', 'g') })],
  limit: () => ['Поставь лимит на кафе', g => bot(g, { text: 'Готово: лимит на «Кафе» — 12 000 ₽ в месяц. Предупрежу, когда останется 20%.', rate: true })],
  past: t => ['Покажи прошлые заказы', g => bot(g, { src: 'Нашёл 12 заказов', text: 'За три месяца вы заказывали на 780, 820, 740 и 790 ₽. Средний чек — около 780 ₽, этот выше на 370 ₽.' })],
  more: () => ['Что ещё подорожало?', g => bot(g, { text: 'Сильнее всего выросли доставка (+14%) и кофе (+9%). Продукты почти не изменились.' })],
  why: () => ['Почему кафе в минусе?', g => bot(g, { src: 'Сверил 214 транзакций за декабрь', text: 'Главная причина — заказ в Dodo Pizza на 1 150 ₽ при обычных 780 ₽. Без него кафе укладывалось бы в лимит.', cards: [txCard(TX.dodo)], rate: true })],
  move: () => ['Перенеси 5 000 ₽ в «Кафе»', g => bot(g, { text: 'Перенёс 5 000 ₽ из «Продуктов» в «Кафе». Теперь лимит кафе — 20 000 ₽, перерасхода нет.', rate: true })],
  lim: () => ['Поставь лимит', g => bot(g, { text: 'На какую категорию поставить лимит и на какую сумму? Например: «Такси, 6 000 ₽».' })],
  all: () => ['Покажи все заказы', g => bot(g, { text: 'В декабре в кафе — 14 операций на 15 110 ₽. Самая крупная — Dodo Pizza, 1 150 ₽.', cards: [txCard(TX.dodo)] })],
};
hintsEl.addEventListener('click', e => {
  const h = e.target.closest('.hint'); if (!h || busy) return;
  const [me, fn] = SCRIPTS[h.dataset.h](chatTx || TX.dodo);
  hintLeft(h.dataset.h); say(me, fn);
});
log.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a || busy) return;
  const t = chatTx || TX.dodo;
  if (a.dataset.act === 'send') {
    a.classList.add('ok'); a.innerHTML = I('check') + 'Запрос отправлен'; a.dataset.act = ''; a.style.pointerEvents = 'none';
    const g = chatGen; busy = true; (async () => { try { await cw(300, g); await bot(g, { text: 'Готово — Анна получит уведомление и сможет перевести 575 ₽ в один клик.', rate: true, pause: 700 }); } catch (e) { if (!(e instanceof Cancel)) throw e; } finally { busy = false; } })();
  } else if (a.dataset.act === 'other') {
    const g = chatGen; busy = true; (async () => { try { await cw(200, g); await bot(g, { text: 'Напишите сумму, которую хотите запросить у Анны.', pause: 600 }); inpText.focus({ preventScroll: true }); } catch (e) { if (!(e instanceof Cancel)) throw e; } finally { busy = false; } })();
  }
});
inp.addEventListener('submit', e => {
  e.preventDefault(); const v = inpText.value.trim(); if (!v || busy) return; inpText.value = '';
  const num = v.match(/\d[\d\s]*/);
  say(v, g => bot(g, { text: num && /(анн|запрос|сумм|₽|руб|\d{3})/i.test(v) ? `Принял: ${num[0].trim()} ₽. Отправляю запрос Анне.` : 'Это демо: я знаю только сценарии из подсказок внизу. В приложении ответ строится по вашим реальным данным.' }));
});

/* open chat triggers */
$('#btnChat').addEventListener('click', () => openChat('gen'));
$('#btnAssist').addEventListener('click', () => openChat('gen'));
$('#btnSettings').addEventListener('click', e => e.currentTarget.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.34,1.4,.5,1)' }));
$('#btnSet2').addEventListener('click', e => spin(e.currentTarget));
function spin(b) { const i = $('img', b); i.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(120deg)' }], { duration: 500, easing: 'cubic-bezier(.32,.72,0,1)' }); }

/* ───────── keyboard ───────── */
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (chat.classList.contains('show')) closeChat(); else if (sheet.classList.contains('show')) closeSheet(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tap')) { e.preventDefault(); e.target.click(); }
});

/* ───────── scenario (ghost finger) ───────── */
const finger = $('#finger'), btnTour = $('#btnTour'), tourLabel = $('#tourLabel'), tourIcon = $('#tourIcon'), hintText = $('#hintText');
const L = EN ? { hint: 'A live prototype — tap around', run: 'Scenario', stop: 'Stop', running: 'Scenario is running — tap to take over' } : { hint: 'Это живой прототип — нажимайте', run: 'Сценарий', stop: 'Стоп', running: 'Идёт сценарий — коснитесь, чтобы взять управление' };
let tourGen = 0, touring = false;
class Stop extends Error {}
const tw = async (ms, g) => { await wait(ms); if (g !== tourGen) throw new Stop(); };
function ui() {
  tourLabel.textContent = touring ? L.stop : L.run;
  hintText.textContent = touring ? L.running : L.hint;
  tourIcon.setAttribute('d', touring ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z');
}
function stopTour() {
  tourGen++; touring = false;
  finger.classList.remove('show', 'press'); ui();
}
function posOf(el) {
  const r = el.getBoundingClientRect(), p = ph.getBoundingClientRect();
  return [(r.left + r.width / 2 - p.left) / scale - 8, (r.top + r.height / 2 - p.top) / scale - 8];
}
async function tap(sel, g, dx = 0, dy = 0) {
  const el = typeof sel === 'string' ? $(sel) : sel;
  if (!el) throw new Stop();
  const pg = el.closest('.page');
  if (pg) {
    const r = el.getBoundingClientRect(), p = ph.getBoundingClientRect(); const y = (r.top - p.top) / scale;
    if (y > 640 || y < 190) { pg.scrollTo({ top: pg.scrollTop + (y - 360), behavior: 'smooth' }); await tw(600, g); }
  }
  let [x, y] = posOf(el); x += dx; y += dy;
  if (!finger.classList.contains('show')) { finger.style.transition = 'opacity .3s'; finger.style.transform = `translate(${x + 30}px,${y + 90}px)`; void finger.offsetWidth; finger.style.transition = ''; }
  finger.classList.add('show');
  finger.style.transform = `translate(${x}px,${y}px)`;
  await tw(RM ? 0 : 950, g);
  [x, y] = posOf(el); finger.style.transform = `translate(${x + dx}px,${y + dy}px)`;
  finger.classList.add('press');
  const rp = document.createElement('i'); rp.className = 'ripple'; rp.style.left = x + dx + 'px'; rp.style.top = y + dy + 'px'; ph.appendChild(rp); setTimeout(() => rp.remove(), 700);
  await tw(130, g);
  el.click();
  finger.classList.remove('press');
  await tw(160, g);
}
async function until(fn, g, max = 12000) {
  const t0 = performance.now();
  while (!fn()) { await tw(100, g); if (performance.now() - t0 > max) throw new Stop(); }
}
const idle = () => !busy;
async function reset() {
  closeSheet(); closeChat(); resetReview();
  pageEls.forEach(p => p.scrollTop = 0);
  setTab(1, { instant: true, force: true });
  await wait(RM ? 0 : 700);
}
async function tour(g) {
  await reset(); if (g !== tourGen) return;
  const go = i => tap(`.tab[data-i="${i}"]`, g);
  while (g === tourGen) {
    await tw(2400, g);
    await go(2); await tw(1000, g);
    await tap('[data-tx="dodo"]', g); await tw(1000, g);
    await tap('#btnExplain', g); await until(() => $('#btnDiscuss'), g); await tw(1600, g);
    await tap('#btnDiscuss', g); await until(() => $('.hint[data-h="split"]') && idle(), g); await tw(900, g);
    await tap('.hint[data-h="split"]', g); await until(() => $('[data-act="send"]') && idle(), g); await tw(900, g);
    await tap('[data-act="send"]', g); await until(idle, g); await tw(2200, g);
    await tap('#chatClose', g); await tw(1100, g);
    await go(4); await tw(2300, g);
    await go(0); await tw(2500, g);
    await go(5); await tw(2200, g);
    await tap('#btnAssist', g); await until(() => $('.hint[data-h="why"]') && idle(), g); await tw(900, g);
    await tap('.hint[data-h="why"]', g); await until(() => $$('.cc.tx', log).length && idle(), g); await tw(2200, g);
    await tap('#chatClose', g); await tw(1000, g);
    await go(1); await tw(1400, g);
    await tap('#btnApprove', g); await tw(2600, g);
    await reset(); if (g !== tourGen) return;
  }
}
function startTour() {
  if (touring) return; stopTour();
  touring = true; ui();
  const g = ++tourGen;
  tour(g).catch(e => { if (!(e instanceof Stop)) console.error(e); });
}
btnTour.addEventListener('click', () => touring ? stopTour() : startTour());
ph.addEventListener('pointerdown', e => { if (touring && e.isTrusted) stopTour(); }, true);
ph.addEventListener('keydown', e => { if (touring && e.isTrusted) stopTour(); }, true);

document.addEventListener('visibilitychange', () => { if (document.hidden && touring) stopTour(); });
$('#btnReset').addEventListener('click', () => location.reload());
if (EN) {
  document.documentElement.lang = 'en';
  document.title = 'Munkin — interactive prototype';
  $$('[data-en]').forEach(el => el.textContent = el.dataset.en);
  $$('[data-en-href]').forEach(el => el.href = el.dataset.enHref);
}

/* ───────── boot ───────── */
const boot = () => {
  setTab(1, { instant: true, force: true });
  void ph.offsetWidth; requestAnimationFrame(() => ph.classList.add('ready')); ui();
};
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(boot));
window.__munkin = { setTab, openSheet, openChat, startTour, stopTour };
})();
