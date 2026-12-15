/* Garry calendar seed — October 2026 … January 2027 around the demo day (Tue Nov 3, 14:25).
   window.GARRY_CALSEED.build(baseEvents) → events in the same model as EVENTS0 in modules.js.
   Event.d = day number counted from Oct 31 2026 (Nov 3 = 3). Series are expanded here (standup, planning, design review, 1:1s,
   metrics sync, all-hands) with stable ids like standup-2026-11-10; everything else is a hand-written key event or a lightweight
   template placement. Nobody is double-booked: every placement checks the busy slots of all its attendees. */
(function () {
  'use strict';
  const bi = (a, b) => [a, b];
  const EP = Date.UTC(2026, 9, 31), DAY = 864e5;
  const K = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - EP) / DAY);
  const dow = d => (((d + 5) % 7) + 7) % 7;               // Monday = 0
  const iso = d => new Date(EP + d * DAY).toISOString().slice(0, 10);
  const NOW_D = 3, NOW_H = 14 + 25 / 60;
  const isPast = (d, e) => d < NOW_D || (d === NOW_D && e <= NOW_H);
  let seed = 20261103;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  const pick = a => a[Math.floor(rnd() * a.length)];

  /* ---------- places and links ---------- */
  const ROOMS = [
    { name:bi('Переговорная «Нева»', 'Meeting room Neva'), floor:bi('3 этаж, большой стол', '3rd floor, large table') },
    { name:bi('Переговорная «Охта»', 'Meeting room Okhta'), floor:bi('2 этаж, экран и доска', '2nd floor, screen and whiteboard') },
    { name:bi('Переговорная «Фонтанка»', 'Meeting room Fontanka'), floor:bi('4 этаж, на шесть человек', '4th floor, seats six') },
  ];
  const HALL = { name:bi('Большой зал', 'Main hall'), floor:bi('1 этаж, сцена и проектор', '1st floor, stage and projector') };
  const b36 = (h, n) => { let s = h.toString(36).replace(/[^a-z]/g, 'q'); while (s.length < n) s += 'x' + s; return s.slice(0, n); };
  const digits = (h, n) => { let s = String(h * 7919 + 1000000007); while (s.length < n) s += s; return s.slice(0, n); };
  const mkJoin = (id, kind) => {
    const h = hash(id);
    if (kind === 'zoom') { const n = digits(h, 11); return { prov:'zoom', url:'https://zoom.us/j/' + n + '?pwd=' + b36(h >> 3, 6), mid:n.slice(0, 3) + ' ' + n.slice(3, 7) + ' ' + n.slice(7, 11), pass:'np' + digits(h >> 2, 4), dial:'+1 646 555 0' + digits(h, 3) }; }
    if (kind === 'tm') return { prov:'tm', url:'https://telemost.360.yandex.ru/j/' + digits(h, 10) };
    return { prov:'app', url:'https://meet.garry.app/' + b36(h, 3) + '-' + b36(h >> 4, 4) + '-' + b36(h >> 9, 3) };
  };
  const place = (id, kind) => kind === 'room' ? { room:ROOMS[hash(id) % ROOMS.length] } : kind === 'hall' ? { room:HALL } : { join:mkJoin(id, kind) };
  const DOCS = { plan:['d-plan', bi('План запуска Q4', 'Q4 Launch Plan')], budget:['d-budget', bi('Смета Q4.xlsx', 'Q4 Estimate.xlsx')], press:['d-press', bi('Пресс-кит · v3', 'Press kit · v3')],
    sandbox:['d-sandbox', bi('Требования к песочнице', 'Sandbox requirements')], onb:['d-onb', bi('Экраны онбординга', 'Onboarding screens')], price:['d-price', bi('Страница тарифов · спека', 'Pricing page · spec')],
    nda:['d-nda', bi('NDA и согласование юристов', 'NDA & legal sign-off')], agenda:['d-agenda', bi('Повестка ноябрьского выезда', 'November offsite agenda')] };
  const CHATS = { launch:bi('#запуск', '#launch'), northpeak:bi('#northpeak-пилот', '#northpeak-pilot'), design:bi('#дизайн', '#design') };
  const doc = (k, pre) => ({ k:'doc', id:DOCS[k][0], l:DOCS[k][1], ...(pre ? { pre:true } : {}) });
  const chat = k => ({ k:'chat', id:k, l:CHATS[k] });
  const task = (id, ru, en) => ({ k:'task', id, l:bi(ru, en) });

  /* ---------- shorthand → model ---------- */
  const PL = a => a.map(([ru, en, m, p]) => ({ t:bi(ru, en), m, ...(p ? { p } : {}) }));
  const NT = a => a.map(([ru, en]) => bi(ru, en));
  const AC = a => a.map(([ru, en, p, dr, de, tk]) => ({ n:bi(ru, en), p, due:bi(dr, de), ...(tk ? { task:tk } : {}) }));
  const PR = (talk, open, last) => ({ talk:NT(talk), open:NT(open), last:(last || []).map(([ru, en]) => ({ t:bi(ru, en) })) });
  const RC = (ru, en, notes, acts, x) => ({ sum:bi(ru, en), notes:NT(notes || []), actions:AC(acts || []), ...(x || {}) });
  const rsFor = (e, hand) => {
    const rs = {};
    e.who.forEach(p => {
      const h = hash(e.id + p) % 20;
      rs[p] = p === e.org ? 'yes' : isPast(e.d, e.e) ? (h === 0 ? 'no' : 'yes') : (h < 13 ? 'yes' : h < 16 ? 'wait' : h < 19 ? 'maybe' : 'no');
      if (rs[p] === 'no' && (p === 'yakov' || hand)) rs[p] = 'yes';
    });
    return rs;
  };

  /* every event gets the same shape the drawer expects */
  const finish = (o, hand) => {
    const e = Object.assign({ rem:10 }, o);
    e.who = e.who.slice(); if (!e.org) e.org = e.who[0]; if (!e.who.includes(e.org)) e.who.unshift(e.org);
    e.rs = Object.assign(rsFor(e, hand), e.rs || {});
    if (!e.desc) e.desc = e.agenda;
    return e;
  };

  function build(base) {
  seed = 20261103;
  const OUT = [], busy = {}, counts = {};
  const free = (d, s, e, who) => who.every(p => !(((busy[d] || {})[p]) || []).some(a => s < a[1] && e > a[0]));
  const take = (d, s, e, who) => { const m = busy[d] || (busy[d] = {}); who.forEach(p => (m[p] || (m[p] = [])).push([s, e])); };
  (base || []).forEach(e => { if (!e.all) take(e.d, e.s, e.e, e.who || []); });

  /* ---------- hand-written key events ---------- */
  const hand = (id, d, s, e, cal, ru, en, org, who, o) => { const ev = finish(Object.assign({ id, d, s, e, cal, title:bi(ru, en), org, who }, o), true); take(d, s, e, ev.who); OUT.push(ev); };
  const allDay = (id, d, cal, ru, en, descRu, descEn, o) => OUT.push(finish(Object.assign({ id, d, s:0, e:24, all:true, cal, title:bi(ru, en), org:'yakov', who:['yakov'],
    agenda:bi(descRu, descEn), rs:{ yakov:'yes' }, rem:0, gen:false }, o), true));

  /* October (past) */
  hand('ev-oct-kick', K(2026, 10, 6), 15, 16, 'q4', 'Старт запуска Q4', 'Q4 launch kickoff', 'yakov', ['yakov', 'timofey', 'yulia', 'valentina'],
    { room:ROOMS[0], agenda:bi('Договориться о треках запуска, владельцах и датах до анонса.', 'Agree on launch tracks, owners, and dates before the announcement.'),
      plan:PL([['Цели запуска и метрики', 'Launch goals and metrics', 15, 'yakov'], ['Треки: пилот, пресс-кит, видео', 'Tracks: pilot, press kit, video', 20, 'yulia'], ['Владельцы и даты', 'Owners and dates', 15], ['Риски', 'Risks', 10]]),
      links:[doc('plan'), chat('launch')],
      rec:RC('Договорились о трёх треках: пилот Northpeak, пресс-кит и видеозаставка. Анонс планируем на ноябрь, план собирает Яков.', 'We agreed on three tracks: the Northpeak pilot, the press kit, and the video intro. The announcement is planned for November; Yakov assembles the plan.',
        [['Пилот на 40 мест — основная ставка запуска.', 'The 40-seat pilot is the main bet of the launch.'], ['Видеозаставку оцениваем до конца месяца.', 'The video intro gets estimated by the end of the month.']],
        [['Собрать черновик плана запуска', 'Draft the launch plan', 'yakov', 'пт', 'Fri'], ['Оценить видеозаставку', 'Estimate the video intro', 'yulia', 'пн', 'Mon'], ['Список выступающих для анонса', 'List of presenters for the announcement', 'valentina', 'ср', 'Wed']]) });
  hand('ev-oct-np', K(2026, 10, 14), 14, 14.75, 'np', 'Знакомство с Northpeak', 'Northpeak intro call', 'dana', ['dana', 'yakov', 'timofey'],
    { ...place('ev-oct-np', 'zoom'), agenda:bi('Понять задачи Northpeak и условия пилота.', 'Understand Northpeak\'s goals and the pilot terms.'),
      plan:PL([['Кто такие Northpeak и их команда', 'Who Northpeak are and their team', 10, 'dana'], ['Сценарии для пилота', 'Pilot scenarios', 20, 'timofey'], ['Условия: SSO, NDA, сроки', 'Terms: SSO, NDA, timing', 15, 'yakov']]),
      links:[chat('northpeak')],
      rec:RC('Northpeak хочет пилот на 40 мест с SSO. Условия старта — NDA и готовая песочница.', 'Northpeak wants a 40-seat pilot with SSO. The start conditions are an NDA and a ready sandbox.',
        [['Пилот — минимум две недели.', 'The pilot runs for at least two weeks.'], ['Контакт по юридическим вопросам — Сэм Окафор.', 'Sam Okafor is the legal contact.']],
        [['Прислать черновик NDA', 'Send the NDA draft', 'yakov', 'пт', 'Fri'], ['Описать требования к песочнице', 'Describe the sandbox requirements', 'timofey', 'вт', 'Tue', 't3']]) });
  hand('ev-oct-price', K(2026, 10, 22), 15, 16, 'team', 'Дизайн-ревью: страница тарифов', 'Design review: pricing page', 'valentina', ['valentina', 'timofey', 'yakov'],
    { room:ROOMS[1], rep:bi('Раз в две недели · чт 15:00', 'Every other week · Thu 15:00'), agenda:bi('Выбрать вариант карточки тарифов и зафиксировать правки по адаптиву.', 'Pick the pricing card variant and log the mobile fixes.'),
      plan:PL([['Три варианта карточки', 'Three card variants', 20, 'valentina'], ['Годовая скидка: бейдж или цена', 'Annual discount: badge or price', 15, 'timofey'], ['Адаптив и отступы', 'Mobile and spacing', 15], ['Решения', 'Decisions', 10, 'yakov']]),
      links:[doc('price'), chat('design')],
      rec:RC('Выбрали вариант с бейджем «−20%» и итоговой суммой за год. Отступы на мобильном правим до пятницы.', 'We picked the variant with the “−20%” badge and the yearly total. Mobile spacing gets fixed by Friday.',
        [['Бейдж читается лучше перечёркнутой цены.', 'The badge reads better than a struck-through price.']],
        [['Обновить макет карточки тарифов', 'Update the pricing card mock', 'valentina', 'пт', 'Fri'], ['Проверить адаптив на трёх ширинах', 'Check the layout at three widths', 'timofey', 'пн', 'Mon']]) });
  hand('ev-dentist', K(2026, 10, 27), 18, 19, 'me', 'Стоматолог', 'Dentist', 'yakov', ['yakov'],
    { room:{ name:bi('Клиника «Белый кедр»', 'Cedar dental clinic'), floor:bi('Тверская, 12 · кабинет 4', 'Tverskaya 12 · room 4') }, rem:60, agenda:bi('Плановый осмотр.', 'Routine check-up.') });
  hand('ev-oct-client', K(2026, 10, 30), 12, 12.75, 'np', 'Звонок с Northpeak: пилот', 'Northpeak call: pilot', 'dana', ['dana', 'yakov', 'timofey'],
    { ...place('ev-oct-client', 'zoom'), agenda:bi('Подтвердить пилот на 40 человек и дату старта.', 'Confirm the 40-seat pilot and the start date.'),
      plan:PL([['Объём пилота', 'Pilot scope', 10, 'dana'], ['SSO и песочница', 'SSO and sandbox', 15, 'timofey'], ['Дата старта и контакты', 'Start date and contacts', 10, 'yakov']]),
      links:[chat('northpeak')],
      rec:RC('Пилот на 40 человек подтверждён. Старт — в понедельник 9 ноября, если юристы закроют NDA.', 'The 40-seat pilot is confirmed. It starts Monday, November 9, if legal closes the NDA.',
        [['Дана просит план запуска до пятничного ревью.', 'Dana asks for the launch plan before Friday\'s review.']],
        [['Отправить Дане план запуска', 'Send Dana the launch plan', 'yakov', 'пт', 'Fri', 't1'], ['Подготовить песочницу', 'Prepare the sandbox', 'timofey', 'чт', 'Thu']],
        { call:'client', dur:bi('33 мин', '33 min') }) });
  allDay('ev-bday-valentina', K(2026, 10, 22), 'me', 'День рождения Валентины', 'Valentina\'s birthday', 'Не забыть поздравить Валентину.', 'Remember to congratulate Valentina.', { who:['yakov', 'valentina'] });

  /* November (the demo month: the existing Nov 2–6 events live in modules.js) */
  hand('ev-landing', 3, 13, 13.5, 'q4', 'Синк по лендингу', 'Landing page sync', 'valentina', ['valentina', 'yakov', 'timofey'],
    { ...place('ev-landing', 'app'), agenda:bi('Финальный текст лендинга, форма заявки и выкладка на стейджинг сегодня вечером.', 'Final landing copy, the signup form, and tonight\'s staging release.'),
      plan:PL([['Тексты и призыв к действию', 'Copy and call to action', 10, 'valentina'], ['Форма заявки', 'Signup form', 10, 'timofey'], ['Выкладка на стейджинг', 'Staging release', 10]]),
      links:[doc('plan'), chat('launch')],
      rec:RC('Текст финальный. Форма заявки проходит проверку, лендинг уходит на стейджинг вечером.', 'The copy is final. The signup form passes QA; the landing page goes to staging tonight.',
        [['Тимофей проверит события аналитики на форме.', 'Timofey checks analytics events on the form.']],
        [['Выложить лендинг на стейджинг', 'Deploy the landing page to staging', 'valentina', 'сегодня', 'today'], ['Проверить события аналитики', 'Check analytics events', 'timofey', 'ср', 'Wed']]) });
  hand('ev-landing-demo', 3, 16.5, 17, 'q4', 'Демо лендинга', 'Landing page demo', 'valentina', ['valentina', 'yakov', 'yulia'],
    { ...place('ev-landing-demo', 'app'), agenda:bi('Показать собранный лендинг и собрать замечания до выкладки на стейджинг.', 'Show the assembled landing page and collect feedback before the staging release.'),
      plan:PL([['Проход по лендингу', 'Landing walkthrough', 10, 'valentina'], ['Замечания по тексту', 'Copy feedback', 10, 'yulia'], ['Что правим сегодня', 'What we fix today', 10]]),
      prep:PR([['Финальные тексты утверждены.', 'Final copy is approved.'], ['Форма заявки работает на стейджинге.', 'The signup form works on staging.']], [['Нужен ли второй вариант заголовка?', 'Do we need a second headline variant?']]),
      links:[doc('plan'), chat('launch')] });
  hand('ev-postmortem', K(2026, 11, 6), 14, 14.75, 'work', 'Постмортем: синк календаря', 'Postmortem: calendar sync', 'ravi', ['ravi', 'chaitanya', 'yakov', 'timofey'],
    { room:ROOMS[0], agenda:bi('Разобрать причины остановки синка, зафиксировать меры и владельцев.', 'Go through why sync stopped, log the fixes and owners.'),
      plan:PL([['Хронология инцидента', 'Incident timeline', 15, 'ravi'], ['Причина: лимит воркеров', 'Root cause: worker limit', 15, 'chaitanya'], ['Меры и алерты', 'Fixes and alerts', 15, 'timofey']]),
      prep:PR([['Хронология: от первого письма Рави до фикса.', 'Timeline from Ravi\'s first email to the fix.'], ['Алерты на длину очереди синка.', 'Alerts on the sync queue length.']], [['Кто дежурит на синке в выходные?', 'Who is on call for sync on weekends?']], [['Лимиты воркеров подняли (GAR-128).', 'Worker limits were raised (GAR-128).']]),
      links:[task('t2', 'GAR-139 · Исправить синк', 'GAR-139 · Fix calendar sync'), task('t6', 'GAR-128 · Лимиты на воркеры', 'GAR-128 · Sync worker limits')] });
  hand('ev-pilot-kick', K(2026, 11, 9), 12, 13, 'np', 'Старт пилота Northpeak', 'Northpeak pilot kickoff', 'timofey', ['timofey', 'yakov', 'dana', 'sam'],
    { ...place('ev-pilot-kick', 'zoom'), agenda:bi('Запустить пилот на 40 человек: доступы, SSO, каналы поддержки и первый чек-ин.', 'Launch the 40-seat pilot: access, SSO, support channels, and the first check-in.'),
      plan:PL([['Приветствие и цели пилота', 'Welcome and pilot goals', 10, 'dana'], ['Доступы и SSO', 'Access and SSO', 20, 'timofey'], ['Поддержка и каналы связи', 'Support and channels', 15], ['Следующий чек-ин', 'Next check-in', 15, 'yakov']]),
      prep:PR([['40 мест, вход через SSO.', '40 seats, SSO sign-in.'], ['Канал поддержки #northpeak-пилот.', 'Support channel #northpeak-pilot.']], [['Кто отвечает за вопросы Northpeak по ночам?', 'Who covers Northpeak questions after hours?']], [['Песочница сдана 5 ноября.', 'The sandbox was handed off on November 5.']]),
      links:[doc('sandbox', true), doc('nda'), chat('northpeak')] });
  hand('ev-budget', K(2026, 11, 10), 14, 15, 'q4', 'Бюджет Q4: финальная сверка', 'Q4 budget: final check', 'yulia', ['yulia', 'yakov', 'timofey'],
    { ...place('ev-budget', 'app'), agenda:bi('Сверить смету Q4 (510 тыс. ₽) с фактом и закрыть вопросы по видеозаставке.', 'Check the Q4 estimate (₽510k) against actuals and close the video intro questions.'),
      plan:PL([['Смета и факт', 'Estimate vs actuals', 20, 'yulia'], ['Видеозаставка · 280 тыс. ₽', 'Video intro · ₽280k', 15, 'yulia'], ['Резерв и риски', 'Reserve and risks', 15], ['Решения', 'Decisions', 10, 'yakov']]),
      prep:PR([['Смета сходится: 510 тыс. ₽ в сумме.', 'The estimate adds up: ₽510k in total.'], ['Резерв на пресс-тур не заложен.', 'No reserve is set aside for the press tour.']], [['Двигаем ли часть бюджета на рекламу?', 'Do we shift part of the budget to ads?']]),
      links:[doc('budget', true), doc('plan'), chat('launch')] });
  hand('ev-nda-sign', K(2026, 11, 11), 16, 16.5, 'np', 'Подписание NDA Northpeak', 'Northpeak NDA signing', 'sam', ['sam', 'yakov', 'timofey'],
    { ...place('ev-nda-sign', 'tm'), agenda:bi('Подписать итоговую версию NDA после согласования пунктов 7.2 и 9.1.', 'Sign the final NDA once clauses 7.2 and 9.1 are agreed.'),
      plan:PL([['Итоговая редакция', 'Final wording', 10, 'sam'], ['Подписание', 'Signing', 10, 'yakov'], ['Доступы к песочнице', 'Sandbox access', 10, 'timofey']]),
      prep:PR([['Пункты 7.2 и 9.1 согласованы 4 ноября.', 'Clauses 7.2 and 9.1 were agreed on November 4.']], [['Кто подписывает от Northpeak?', 'Who signs for Northpeak?']]),
      links:[doc('nda', true)] });
  /* an intentional conflict: two invitations overlap and the second one waits for an answer — the week and day grids lay them out in columns */
  hand('ev-demo-rehearsal', K(2026, 11, 17), 15, 16, 'q4', 'Репетиция демо для партнёров', 'Partner demo rehearsal', 'yulia', ['yulia', 'yakov', 'valentina'],
    { ...place('ev-demo-rehearsal', 'room'), agenda:bi('Прогнать демо перед анонсом: сценарий, слайды и тайминг.', 'Run the demo before the announcement: script, slides, and timing.'),
      plan:PL([['Сценарий демо', 'Demo script', 20, 'yulia'], ['Слайды', 'Slides', 20, 'valentina'], ['Тайминг и вопросы', 'Timing and questions', 20]]), links:[doc('plan'), chat('launch')] });
  hand('ev-sync-retro', K(2026, 11, 17), 15.5, 16.25, 'work', 'Ретро по синку календаря', 'Calendar sync retro', 'ravi', ['ravi', 'chaitanya', 'yakov'],
    { ...place('ev-sync-retro', 'app'), rs:{ yakov:'wait' }, agenda:bi('Что изменили в синке за месяц и что делаем дальше.', 'What changed in sync over the month and what comes next.'),
      plan:PL([['Что починили', 'What we fixed', 15, 'chaitanya'], ['Метрики синка', 'Sync metrics', 15, 'ravi'], ['Что дальше', 'What is next', 15]]), links:[task('t2', 'GAR-139 · Исправить синк', 'GAR-139 · Fix calendar sync')] });
  [['Выезд команды', 'Team offsite', 'День 1 из 3: стратегия Q1 и командная работа.', 'Day 1 of 3: Q1 strategy and teamwork.', 12],
   ['Выезд команды', 'Team offsite', 'День 2 из 3: воркшопы по дизайн-системе и процессам.', 'Day 2 of 3: design system and process workshops.', 13],
   ['Выезд команды', 'Team offsite', 'День 3 из 3: ретро запуска и свободное время.', 'Day 3 of 3: launch retro and free time.', 14]].forEach(([ru, en, dr, de, day]) =>
    allDay('offsite-2026-11-' + day, K(2026, 11, day), 'team', ru, en, dr, de,
      { org:'valentina', who:['valentina', 'yakov', 'timofey', 'yulia', 'ravi', 'chaitanya', 'lena'], room:{ name:bi('Усадьба «Берёзки»', 'Beryozki estate'), floor:bi('Подмосковье, выезд на три дня', 'Moscow region, three-day offsite') },
        rep:bi('12–14 ноября', 'Nov 12–14'), links:[doc('agenda')], rs:{ yakov:'yes' } }));
  allDay('ev-holiday-nov4', K(2026, 11, 4), 'me', 'День народного единства', 'Unity Day', 'Государственный праздник в России. Встречи в этот день — только по запуску Q4.', 'Public holiday in Russia. Only Q4 launch meetings are on the calendar.');
  hand('ev-announce-live', K(2026, 11, 18), 11, 12, 'q4', 'Прямой эфир: анонс Q4', 'Live announcement: Q4', 'yulia', ['yulia', 'yakov', 'dana', 'timofey', 'valentina'],
    { ...place('ev-announce-live', 'zoom'), agenda:bi('Провести публичный анонс запуска Q4 и ответить на вопросы партнёров.', 'Run the public Q4 launch announcement and take partner questions.'),
      plan:PL([['Приветствие', 'Welcome', 5, 'yulia'], ['Что нового в Q4', 'What is new in Q4', 20, 'yakov'], ['Демо пилота', 'Pilot demo', 15, 'timofey'], ['Вопросы', 'Q&A', 15, 'dana'], ['Что дальше', 'What is next', 5]]),
      prep:PR([['Анонс 18 ноября в 11:00.', 'Announcement on November 18 at 11:00.'], ['Демо идёт на песочнице Northpeak.', 'The demo runs on the Northpeak sandbox.']], [['Кто модерирует вопросы в чате?', 'Who moderates questions in the chat?']]),
      links:[doc('press', true), doc('plan'), chat('launch')] });
  allDay('launch-2026-11-18', K(2026, 11, 18), 'q4', 'Анонс запуска Q4', 'Q4 launch announcement', 'Публичный анонс запуска Q4. Пресс-кит v3 уходит в рассылку утром.', 'The public Q4 launch announcement. Press kit v3 goes out in the morning.', { org:'yulia', who:['yulia', 'yakov', 'dana'], links:[doc('press')] });
  hand('ev-flight', K(2026, 11, 20), 17.5, 19, 'me', 'Рейс в Санкт-Петербург', 'Flight to St. Petersburg', 'yakov', ['yakov'],
    { room:{ name:bi('Шереметьево, терминал B', 'Sheremetyevo, terminal B'), floor:bi('Рейс SU 6013 · выход B12', 'Flight SU 6013 · gate B12') }, rem:60, agenda:bi('Регистрация открыта за три часа до вылета.', 'Check-in opens three hours before departure.') });
  allDay('ev-spb-weekend', K(2026, 11, 21), 'me', 'Выходные в Петербурге', 'Weekend in St. Petersburg', 'Два дня в Петербурге.', 'Two days in St. Petersburg.');
  allDay('ev-spb-weekend-2', K(2026, 11, 22), 'me', 'Выходные в Петербурге', 'Weekend in St. Petersburg', 'Возвращение вечером.', 'Return in the evening.');
  hand('ev-pilot-2w', K(2026, 11, 23), 13, 14, 'np', 'Итоги пилота Northpeak: две недели', 'Northpeak pilot results: two weeks', 'dana', ['dana', 'yakov', 'timofey', 'sam'],
    { ...place('ev-pilot-2w', 'zoom'), agenda:bi('Разобрать метрики первых двух недель пилота и решить, продлеваем ли.', 'Review the first two weeks of pilot metrics and decide on extending.'),
      plan:PL([['Активность по неделям', 'Weekly activity', 15, 'timofey'], ['Обратная связь Northpeak', 'Northpeak feedback', 20, 'dana'], ['Продление и условия', 'Extension and terms', 15, 'yakov'], ['Следующие шаги', 'Next steps', 10]]),
      prep:PR([['Активность выросла с 22 до 37 из 40 мест.', 'Activity grew from 22 to 37 of the 40 seats.'], ['Главный запрос: синхронизация с календарём Google.', 'The main request: Google calendar sync.']], [['Просим ли расширение до 100 мест?', 'Do we ask for an expansion to 100 seats?']]),
      links:[chat('northpeak'), doc('sandbox')] });
  hand('ev-retro-q4', K(2026, 11, 25), 15, 16, 'team', 'Ретро запуска Q4', 'Q4 launch retro', 'yakov', ['yakov', 'timofey', 'yulia', 'valentina', 'ravi', 'chaitanya'],
    { room:ROOMS[0], agenda:bi('Что сработало в запуске, что нет, и что берём в следующий квартал.', 'What worked in the launch, what did not, and what we carry into next quarter.'),
      plan:PL([['Что получилось', 'What went well', 15, 'yakov'], ['Что не получилось', 'What did not', 15, 'valentina'], ['Идеи на Q1', 'Ideas for Q1', 20], ['Владельцы действий', 'Action owners', 10, 'yakov']]),
      prep:PR([['Анонс прошёл по плану, пилот вырос до 37 мест.', 'The announcement went to plan; the pilot grew to 37 seats.']], [['Что мешало синку между командами?', 'What got in the way of cross-team sync?']]) });
  allDay('ev-bday-timofey', K(2026, 11, 27), 'me', 'День рождения Тимофея', 'Timofey\'s birthday', 'Торт в Большом зале в 16:00.', 'Cake in the main hall at 4 pm.', { who:['yakov', 'timofey'] });

  /* December / January */
  hand('ev-planning-q1', K(2026, 12, 1), 11, 12.5, 'team', 'Планирование Q1', 'Q1 planning', 'yakov', ['yakov', 'timofey', 'yulia', 'valentina', 'ravi', 'chaitanya'],
    { room:ROOMS[2], agenda:bi('Выбрать приоритеты первого квартала и распределить ёмкость команды.', 'Pick first-quarter priorities and allocate team capacity.'),
      plan:PL([['Итоги Q4', 'Q4 results', 15, 'yakov'], ['Кандидаты в приоритеты', 'Priority candidates', 30, 'timofey'], ['Ёмкость и отпуска', 'Capacity and time off', 20], ['Решения', 'Decisions', 15, 'yakov']]),
      prep:PR([['Запрос Northpeak на синхронизацию с Google-календарём.', 'Northpeak\'s request for Google calendar sync.'], ['Нагрузка команды в январе ниже из-за каникул.', 'Team capacity is lower in January because of the holidays.']], [['Берём ли мобильное приложение в Q1?', 'Do we take the mobile app in Q1?']]),
      links:[doc('plan')] });
  hand('ev-np-renew', K(2026, 12, 8), 15, 15.75, 'np', 'Продление договора Northpeak', 'Northpeak contract renewal', 'dana', ['dana', 'yakov', 'sam'],
    { ...place('ev-np-renew', 'zoom'), agenda:bi('Согласовать условия продления на 100 мест и срок договора.', 'Agree on the renewal terms for 100 seats and the contract term.'),
      plan:PL([['Условия продления', 'Renewal terms', 20, 'dana'], ['Юридические правки', 'Legal edits', 15, 'sam'], ['Сроки подписания', 'Signing timeline', 10, 'yakov']]),
      prep:PR([['Цена за место и скидка за год.', 'Price per seat and the annual discount.']], [['Нужен ли SLA на 99,9%?', 'Do we need a 99.9% SLA?']]),
      links:[doc('nda'), chat('northpeak')] });
  hand('ev-dentist-2', K(2026, 12, 15), 18, 19, 'me', 'Стоматолог: контроль', 'Dentist: follow-up', 'yakov', ['yakov'],
    { room:{ name:bi('Клиника «Белый кедр»', 'Cedar dental clinic'), floor:bi('Тверская, 12 · кабинет 4', 'Tverskaya 12 · room 4') }, rem:60, agenda:bi('Контрольный осмотр после лечения.', 'Follow-up check after treatment.') });
  hand('ev-party', K(2026, 12, 30), 17, 18.5, 'team', 'Новогодний корпоратив', 'Year-end party', 'valentina', ['valentina', 'yakov', 'timofey', 'yulia', 'ravi', 'chaitanya', 'lena'],
    { ...place('ev-party', 'hall'), agenda:bi('Подвести итоги года и поужинать всей командой.', 'Wrap up the year and have dinner together.'),
      plan:PL([['Итоги года', 'Year in review', 20, 'yakov'], ['Награды команды', 'Team awards', 20, 'valentina'], ['Ужин', 'Dinner', 30]]), links:[chat('launch')] });
  allDay('ev-lastday', K(2026, 12, 31), 'team', 'Последний рабочий день года', 'Last working day of the year', 'Короткий день: офис закрывается в 15:00.', 'A short day: the office closes at 3 pm.', { who:['yakov', 'timofey', 'yulia', 'valentina'], org:'valentina' });
  allDay('ev-newyear', K(2027, 1, 1), 'me', 'Новый год', 'New Year', 'Каникулы до 10 января.', 'Holidays through January 10.');
  allDay('ev-xmas', K(2027, 1, 7), 'me', 'Рождество', 'Orthodox Christmas', 'Выходной день.', 'Day off.');
  hand('ev-jan-goals', K(2027, 1, 12), 11, 12, 'team', 'Старт 2027: цели года', '2027 kickoff: yearly goals', 'yakov', ['yakov', 'timofey', 'yulia', 'valentina', 'ravi', 'chaitanya'],
    { room:ROOMS[0], agenda:bi('Показать цели года, расклад по кварталам и роли в командах.', 'Present yearly goals, the quarter split, and team roles.'),
      plan:PL([['Цели года', 'Yearly goals', 20, 'yakov'], ['Квартальный расклад', 'Quarterly split', 20, 'timofey'], ['Вопросы команды', 'Team questions', 20]]), links:[doc('plan')] });
  hand('ev-jan-np', K(2027, 1, 19), 14, 15, 'np', 'Ревью пилота Northpeak', 'Northpeak pilot review', 'dana', ['dana', 'yakov', 'timofey'],
    { ...place('ev-jan-np', 'zoom'), agenda:bi('Подвести итоги продления и обсудить расширение на 100 мест.', 'Review the extension and discuss expanding to 100 seats.'),
      plan:PL([['Метрики использования', 'Usage metrics', 20, 'timofey'], ['Расширение', 'Expansion', 25, 'dana'], ['Следующие шаги', 'Next steps', 15, 'yakov']]), links:[chat('northpeak')] });

  /* ---------- series and templates ---------- */
  const blocked = d => d === K(2026, 11, 4) || (d >= K(2026, 11, 12) && d <= K(2026, 11, 14)) || (d >= K(2026, 12, 29) && d <= K(2027, 1, 10));
  const D0 = K(2026, 10, 1), D1 = K(2027, 1, 29);
  const clock = x => { const h = Math.floor(x), m = Math.round((x - h) * 60); return h + ':' + String(m).padStart(2, '0'); };

  /* a generated event: ids are stable, every field the drawer reads is filled */
  const add = (key, d, s, dur, tp, rep) => {
    const e = s + dur / 60, who = tp.who;
    if (!free(d, s, e, who) || (d === NOW_D && e > NOW_H && s < 15)) return null;
    const id = key + '-' + iso(d); if (OUT.some(x => x.id === id)) return null;
    take(d, s, e, who);
    const n = Math.max(1, tp.items.length), per = Math.max(5, Math.floor(dur / n / 5) * 5);
    const o = { id, d, s, e, cal:tp.cal, title:bi(tp.ru, tp.en), org:who[0], who, gen:true, agenda:bi(tp.ag[0], tp.ag[1]),
      plan:tp.items.map(([ru, en], i) => ({ t:bi(ru, en), m:i === n - 1 ? Math.max(5, dur - per * (n - 1)) : per, ...(who[i % who.length] !== 'yakov' ? { p:who[i % who.length] } : {}) })),
      ...place(id, tp.where === 'rnd' ? (hash(id) % 3 === 0 ? 'room' : 'app') : tp.where) };
    if (rep) o.rep = rep;
    const ev = finish(o, false);
    if (isPast(d, e)) {
      const h = hash(id) % 5;
      if (tp.sums && h < 3) ev.rec = RC(tp.sums[hash(id + 's') % tp.sums.length][0], tp.sums[hash(id + 's') % tp.sums.length][1], [],
        h === 0 && tp.act ? [[tp.act[0], tp.act[1], who.find(p => p !== 'yakov') || 'yakov', tp.act[2], tp.act[3]]] : []);
    } else if (hash(id) % 4 === 0 && tp.prep) ev.prep = PR(tp.prep.map(x => [x[0], x[1]]), [], []);
    OUT.push(ev); counts[key] = (counts[key] || 0) + 1; return ev;
  };
  const T = (key, cal, ru, en, durs, who, where, ag, items, x) => Object.assign({ key, cal, ru, en, durs, who, where, ag, items }, x || {});
  const Y = 'yakov';

  const STANDUP = T('standup', 'work', 'Утренний стендап', 'Morning standup', [30], [Y, 'timofey', 'yulia', 'valentina'], 'app',
    ['Статусы по запуску Q4, блокеры, планы на день.', 'Q4 launch status, blockers, plans for the day.'], [['Песочница Northpeak', 'Northpeak sandbox'], ['Пресс-кит и лендинг', 'Press kit and landing page'], ['Блокеры', 'Blockers']],
    { sums:[['Блокеров нет, лендинг и пресс-кит идут по плану.', 'No blockers; the landing page and press kit are on track.'], ['Песочница почти готова, ждём доступы от юристов.', 'The sandbox is almost ready; we wait for access from legal.'],
      ['Договорились сверить правки по тарифам после обеда.', 'We agreed to review the pricing edits after lunch.']], act:['Обновить статус в #запуск', 'Update the status in #launch', 'сегодня', 'today'], prep:[['Статус песочницы Northpeak.', 'Northpeak sandbox status.']] });
  const PLANNING = T('plan', 'team', 'Планёрка недели', 'Weekly kickoff', [60], [Y, 'timofey', 'yulia', 'valentina'], 'room',
    ['Приоритеты недели, блокеры и загрузка команды.', 'Weekly priorities, blockers, and team load.'], [['Итоги прошлой недели', 'Last week recap'], ['Приоритеты недели', 'Priorities for the week'], ['Загрузка и отпуска', 'Load and time off']],
    { sums:[['Неделя идёт под запуск Q4, главный риск — сроки пилота.', 'The week runs on the Q4 launch; the main risk is the pilot timeline.'], ['Приоритеты не меняются, добавили ревью дизайна.', 'Priorities stay; we added a design review.']], act:['Собрать статусы к пятнице', 'Collect statuses by Friday', 'пт', 'Fri'] });
  const DESIGN = T('design', 'team', 'Дизайн-ревью', 'Design review', [60], ['valentina', Y, 'timofey', 'lena'], 'room',
    ['Смотрим свежие экраны, фиксируем правки по состояниям и отступам.', 'We review fresh screens and log fixes for states and spacing.'], [['Новые экраны', 'New screens'], ['Состояния и ошибки', 'States and errors'], ['Решения', 'Decisions']],
    { sums:[['Экраны приняты с правками по отступам.', 'The screens are accepted with spacing fixes.'], ['Два экрана вернулись на доработку.', 'Two screens went back for rework.']], act:['Внести правки в макеты', 'Apply the fixes to the mocks', 'чт', 'Thu'], prep:[['Четыре экрана на ревью.', 'Four screens up for review.']] });
  const METRICS = T('metrics', 'q4', 'Синк по метрикам Q4', 'Q4 metrics sync', [45], ['yulia', Y, 'timofey'], 'app',
    ['Воронка пилота, смета Q4 и метрики лендинга.', 'Pilot funnel, the Q4 estimate, and landing metrics.'], [['Воронка пилота', 'Pilot funnel'], ['Смета и бюджет', 'Estimate and budget'], ['Метрики лендинга', 'Landing metrics']],
    { sums:[['Воронка сходится, бюджет в рамках сметы 510 тыс. ₽.', 'The funnel adds up; the budget stays within the ₽510k estimate.']], act:['Обновить дашборд метрик', 'Update the metrics dashboard', 'ср', 'Wed'] });
  const ONE = (who, ru, en, ag) => T('one-' + who, 'work', ru, en, [30], [Y, who], 'rnd', ag, [['Что получилось', 'What went well'], ['Что мешает', 'What is blocking'], ['Следующие шаги', 'Next steps']],
    { sums:[['Договорились о приоритетах на неделю, блокеров нет.', 'We agreed on weekly priorities; no blockers.']] });
  const HANDS = T('allhands', 'team', 'Общий созвон команды', 'Team all-hands', [60], [Y, 'timofey', 'yulia', 'valentina', 'ravi', 'chaitanya', 'lena'], 'app',
    ['Итоги месяца, новости продукта и вопросы к команде.', 'Monthly recap, product news, and questions for the team.'], [['Итоги месяца', 'Monthly recap'], ['Новости продукта', 'Product news'], ['Вопросы команды', 'Team questions']],
    { sums:[['Подвели итоги месяца, ответили на вопросы по запуску Q4.', 'We recapped the month and answered questions about the Q4 launch.']], prep:[['Итоги месяца и запуск Q4.', 'Monthly recap and the Q4 launch.']] });

  const inRange = (d, a, b) => d >= a && d <= b;
  for (let d = D0; d <= D1; d++) {
    if (blocked(d)) continue;
    if (['2026-10-02', '2026-11-06', '2026-12-04', '2027-01-15'].includes(iso(d))) add('allhands', d, 16, 60, HANDS, bi('Раз в месяц · первая пятница', 'Monthly · first Friday'));
  }
  for (let d = D0; d <= D1; d++) {
    if (blocked(d)) continue;
    const w = dow(d), pre = d < K(2026, 12, 28);
    if (w === 0 && d !== 2) add('plan', d, 10, 60, PLANNING, bi('Каждый понедельник · 10:00', 'Every Monday · 10:00'));
    if (w >= 1 && w <= 4) add('standup', d, 9.75, 30, STANDUP, bi('Вт–пт · 9:45', 'Tue–Fri · 9:45'));
    if (w === 0 && d !== 2 && d <= K(2026, 12, 21)) add('metrics', d, 15, 45, METRICS, bi('Каждый понедельник · 15:00', 'Every Monday · 15:00'));
    if (w === 3 && (d - K(2026, 10, 8)) % 14 === 0) add('design', d, 15, 60, DESIGN, bi('Раз в две недели · чт 15:00', 'Every other week · Thu 15:00'));
    if (w === 1) add('one-timofey', d, 11.5, 30, ONE('timofey', '1:1 с Тимофеем', '1:1 with Timofey', ['Приоритеты недели и блокеры по песочнице.', 'Weekly priorities and sandbox blockers.']), bi('Каждый вторник · 11:30', 'Every Tuesday · 11:30'));
    if (w === 2) add('one-valentina', d, 12, 30, ONE('valentina', '1:1 с Валентиной', '1:1 with Valentina', ['Дизайн-задачи недели и обратная связь.', 'Design tasks of the week and feedback.']), bi('Каждую среду · 12:00', 'Every Wednesday · 12:00'));
    if (w === 4) add('one-yulia', d, 12.5, 30, ONE('yulia', '1:1 с Юлией', '1:1 with Yulia', ['Статус пресс-кита, бюджет и коммуникации.', 'Press kit status, budget, and communications.']), bi('Каждую пятницу · 12:30', 'Every Friday · 12:30'));
  }

  /* lighter one-off templates placed pseudo-randomly, weighted */
  const AD = [
    T('landing', 'q4', 'Синк по лендингу', 'Landing page sync', [30], ['valentina', Y, 'timofey'], 'rnd', ['Правки текста, состояния форм и дата выкладки лендинга.', 'Copy edits, form states, and the landing release date.'], [['Тексты и призыв к действию', 'Copy and call to action'], ['Формы и состояния', 'Forms and states'], ['Выкладка', 'Release']],
      { w:[D0, K(2026, 11, 18)], wt:2, sums:[['Правки по тексту внесены, форма проходит проверку.', 'Copy edits are in; the form passes QA.']], act:['Выложить правки на стейджинг', 'Deploy the edits to staging', 'пт', 'Fri'] }),
    T('pricing', 'team', 'Ревью страницы тарифов', 'Pricing page review', [45], ['valentina', 'timofey', Y], 'room', ['Карточки тарифов, годовая скидка и адаптив.', 'Pricing cards, the annual discount, and mobile layout.'], [['Карточки тарифов', 'Pricing cards'], ['Годовая скидка', 'Annual discount'], ['Адаптив', 'Mobile layout']], { w:[D0, K(2026, 12, 4)], sums:[['Вариант с бейджем принят, адаптив правим.', 'The badge variant is accepted; we are fixing mobile.']] }),
    T('press', 'q4', 'Правки пресс-кита v3', 'Press kit v3 edits', [30], ['yulia', Y], 'app', ['Цитаты, даты и подписи к фото в пресс-ките v3.', 'Quotes, dates, and photo captions in press kit v3.'], [['Цитаты', 'Quotes'], ['Даты анонса', 'Announcement dates'], ['Подписи', 'Captions']], { w:[K(2026, 10, 12), K(2026, 11, 17)], wt:2, sums:[['Цитаты согласованы, даты совпадают с анонсом 18 ноября.', 'Quotes are agreed; dates match the November 18 announcement.']], act:['Отправить пресс-кит партнёрам', 'Send the press kit to partners', 'пт', 'Fri'] }),
    T('sandbox', 'np', 'Синк по песочнице Northpeak', 'Northpeak sandbox sync', [30], ['timofey', 'ravi', Y], 'app', ['Тенант, SSO и доступы для пилота Northpeak.', 'Tenant, SSO, and access for the Northpeak pilot.'], [['Тенант и SSO', 'Tenant and SSO'], ['Доступы', 'Access'], ['Риски пилота', 'Pilot risks']], { w:[K(2026, 10, 15), K(2026, 11, 20)], wt:2, sums:[['SSO работает на тестовом тенанте, доступы готовим.', 'SSO works on the test tenant; access is being prepared.']], act:['Проверить SSO на втором тенанте', 'Check SSO on the second tenant', 'ср', 'Wed'] }),
    T('np-call', 'np', 'Звонок с Northpeak', 'Northpeak call', [30, 45], ['dana', Y, 'timofey'], 'zoom', ['Статус пилота и вопросы команды Northpeak.', 'Pilot status and questions from the Northpeak team.'], [['Статус пилота', 'Pilot status'], ['Вопросы Northpeak', 'Northpeak questions'], ['Следующие шаги', 'Next steps']], { w:[K(2026, 10, 19), D1], wt:2, sums:[['Пилот идёт по плану, вопросов по SSO нет.', 'The pilot is on track; no SSO questions.']], act:['Прислать Northpeak обновлённый план', 'Send Northpeak the updated plan', 'пт', 'Fri'] }),
    T('np-weekly', 'np', 'Чек-ин пилота Northpeak', 'Northpeak pilot check-in', [30], ['timofey', 'dana', Y], 'zoom', ['Недельный чек-ин: активность, обращения, новые запросы.', 'Weekly check-in: activity, tickets, new requests.'], [['Активность', 'Activity'], ['Обращения', 'Tickets'], ['Запросы', 'Requests']], { w:[K(2026, 11, 10), K(2026, 12, 22)], wt:2, sums:[['Активность выросла, критичных обращений нет.', 'Activity grew; no critical tickets.']] }),
    T('legal', 'np', 'Юристы: правки договора', 'Legal: contract edits', [30], ['sam', Y], 'tm', ['Правки Northpeak к договору и сроки подписания.', 'Northpeak\'s contract edits and signing dates.'], [['Правки к договору', 'Contract edits'], ['Сроки подписания', 'Signing dates']], { w:[K(2026, 10, 16), K(2026, 12, 18)], sums:[['Согласовали формулировки, договор уходит на подпись.', 'We agreed on the wording; the contract goes out for signature.']], act:['Отправить юристам итоговую версию', 'Send legal the final version', 'ср', 'Wed'] }),
    T('mkt', 'q4', 'Маркетинг: контент-план', 'Marketing: content plan', [45], ['yulia', 'lena', Y], 'rnd', ['Посты, рассылка и страница запуска.', 'Posts, newsletter, and the launch page.'], [['Посты и рассылка', 'Posts and newsletter'], ['Страница запуска', 'Launch page'], ['Календарь публикаций', 'Publishing calendar']], { w:[D0, K(2026, 12, 4)], wt:2, sums:[['Контент-план на три недели утверждён.', 'The three-week content plan is approved.']] }),
    T('budget', 'q4', 'Бюджет Q4', 'Q4 budget check', [30], ['yulia', Y], 'app', ['Смета Q4, затраты на видеозаставку и резерв.', 'The Q4 estimate, video intro costs, and the reserve.'], [['Смета', 'Estimate'], ['Видеозаставка', 'Video intro'], ['Резерв', 'Reserve']], { w:[K(2026, 10, 7), K(2026, 11, 25)], sums:[['Видеозаставка укладывается в 280 тыс. ₽.', 'The video intro fits ₽280k.']] }),
    T('funnel', 'q4', 'Аналитика воронки', 'Funnel analytics review', [45], ['ravi', 'yulia', Y], 'rnd', ['Конверсия лендинга и воронка пилота.', 'Landing conversion and the pilot funnel.'], [['Конверсия лендинга', 'Landing conversion'], ['Воронка пилота', 'Pilot funnel']], { w:[K(2026, 10, 20), K(2026, 12, 18)] }),
    T('critique', 'team', 'Дизайн-критика', 'Design critique', [60], ['valentina', Y, 'lena', 'timofey'], 'room', ['Разбор макетов командой: что работает, что нет.', 'The team goes through mocks: what works and what does not.'], [['Показ макетов', 'Mock walkthrough'], ['Обратная связь', 'Feedback'], ['Решения', 'Decisions']], { w:[D0, K(2026, 12, 22)], sums:[['Выбрали направление, детали вернутся на следующей критике.', 'We picked a direction; details return at the next critique.']] }),
    T('sprint', 'work', 'Планирование спринта', 'Sprint planning', [60], ['timofey', 'ravi', 'chaitanya', Y], 'room', ['Задачи спринта, оценки и ёмкость команды.', 'Sprint tasks, estimates, and team capacity.'], [['Бэклог', 'Backlog'], ['Оценки', 'Estimates'], ['Ёмкость', 'Capacity']], { w:[D0, K(2026, 12, 22)], sums:[['Взяли в спринт 14 задач, синк календаря — первым пунктом.', 'We took 14 tasks into the sprint, calendar sync first.']] }),
    T('groom', 'work', 'Разбор бэклога', 'Backlog grooming', [45], ['timofey', 'ravi', Y], 'app', ['Приоритеты бэклога и оценки задач.', 'Backlog priorities and task estimates.'], [['Приоритеты', 'Priorities'], ['Оценки', 'Estimates']], { w:[D0, D1] }),
    T('sync-fix', 'work', 'Проверка синка календаря', 'Calendar sync check', [30], ['ravi', 'chaitanya', Y], 'app', ['Метрики синка и очередь воркеров после фикса.', 'Sync metrics and the worker queue after the fix.'], [['Метрики очереди', 'Queue metrics'], ['Воркеры', 'Workers'], ['Что дальше', 'What is next']], { w:[K(2026, 10, 19), K(2026, 12, 11)], sums:[['Очередь синка в норме, алерты настроены.', 'The sync queue is healthy; alerts are set up.']] }),
    T('demo', 'q4', 'Репетиция демо', 'Demo rehearsal', [45], ['yulia', 'valentina', Y], 'room', ['Прогон демо для партнёров по слайдам и сценарию.', 'A run of the partner demo with slides and a script.'], [['Сценарий', 'Script'], ['Слайды', 'Slides'], ['Время', 'Timing']], { w:[K(2026, 11, 2), K(2026, 11, 17)] }),
    T('interview', 'team', 'Собеседование: продакт-дизайнер', 'Interview: product designer', [60], ['valentina', Y], 'app', ['Разговор о портфолио и опыте кандидата.', 'A conversation about the candidate\'s portfolio and experience.'], [['Портфолио', 'Portfolio'], ['Опыт', 'Experience'], ['Вопросы кандидата', 'Candidate questions']], { w:[K(2026, 10, 13), K(2026, 12, 18)] }),
    T('onb', 'np', 'Онбординг команды Northpeak', 'Northpeak team onboarding', [60], ['timofey', 'dana', Y], 'zoom', ['Показать продукт новым участникам пилота.', 'Show the product to new pilot participants.'], [['Знакомство с продуктом', 'Product intro'], ['Календарь и почта', 'Calendar and mail'], ['Вопросы', 'Q&A']], { w:[K(2026, 11, 9), K(2026, 12, 15)] }),
    T('arch', 'work', 'Архитектура синка', 'Sync architecture', [60], ['chaitanya', 'ravi', Y], 'room', ['Очередь, повторы и лимиты воркеров.', 'The queue, retries, and worker limits.'], [['Очередь и повторы', 'Queue and retries'], ['Лимиты', 'Limits'], ['План работ', 'Work plan']], { w:[K(2026, 10, 12), K(2026, 12, 11)] }),
    T('support', 'work', 'Разбор обращений поддержки', 'Support tickets review', [30], ['lena', 'timofey', Y], 'app', ['Повторяющиеся обращения и что чинить первым.', 'Recurring tickets and what to fix first.'], [['Топ обращений', 'Top tickets'], ['Что чинить первым', 'What to fix first']], { w:[D0, D1] }),
  ];
  const PERSONAL = [
    T('gym', 'me', 'Тренировка', 'Workout', [60], [Y], 'room', ['Силовая тренировка.', 'Strength session.'], [], { room:{ name:bi('Фитнес-клуб', 'Fitness club'), floor:bi('Тверская, 12 · зал 2', 'Tverskaya 12 · hall 2') }, w:[D0, D1], wt:2 }),
    T('family', 'me', 'Семейный обед', 'Family lunch', [90], [Y], 'room', ['Обед с семьёй.', 'Lunch with the family.'], [], { room:{ name:bi('Ресторан «Сад»', 'Sad restaurant'), floor:bi('Столик на четверых', 'Table for four') }, w:[D0, D1], wk:true }),
    T('walk', 'me', 'Прогулка', 'Walk', [60], [Y], 'room', ['Прогулка в парке.', 'A walk in the park.'], [], { room:{ name:bi('Парк Горького', 'Gorky Park'), floor:bi('Встреча у главного входа', 'Meet at the main entrance') }, w:[D0, D1], wk:true }),
    T('hair', 'me', 'Парикмахер', 'Haircut', [60], [Y], 'room', ['Стрижка.', 'Haircut.'], [], { room:{ name:bi('Барбершоп «Нож»', 'Blade barbershop'), floor:bi('Покровка, 5', 'Pokrovka 5') }, w:[D0, D1], wk:true, wt:1 }),
    T('expo', 'me', 'Выставка', 'Exhibition', [90], [Y], 'room', ['Выставка современного искусства.', 'A contemporary art exhibition.'], [], { room:{ name:bi('Музей современного искусства', 'Museum of contemporary art'), floor:bi('Петровка, 25', 'Petrovka 25') }, w:[D0, D1], wk:true, wt:1 }),
  ];
  const pool = (list, d) => { const r = []; list.forEach(t => { if (!t.w || (d >= t.w[0] && d <= t.w[1])) for (let i = 0; i < (t.wt || 1); i++) r.push(t); }); return r; };
  for (let d = D0; d <= D1; d++) {
    if (blocked(d) || d === 3 || d === 4) continue;
    const w = dow(d), late = d >= K(2026, 12, 21), jan = d >= K(2027, 1, 11);
    if (w >= 5) {
      if (rnd() < (w === 5 ? 0.5 : 0.3) && !(d >= K(2026, 11, 21) && d <= K(2026, 11, 22))) {
        const tp = pick(pool(PERSONAL.filter(p => p.wk), d)), s = pick([10, 11, 12, 13, 14, 15]);
        addPersonal(d, s, tp);
      }
      continue;
    }
    let n = w === 0 || w === 4 ? pick([1, 2, 2, 3]) : pick([2, 2, 3, 3]);
    if (late) n = Math.max(0, n - 1); if (jan) n = Math.min(n, 2);
    const used = new Set();
    for (let tries = 0; n > 0 && tries < 14; tries++) {
      const tp = pick(pool(AD, d)); if (!tp || used.has(tp.key)) continue;
      const s = pick([9, 9, 10.5, 11, 11.5, 12, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 17.5]), dur = pick(tp.durs);
      if (s + dur / 60 > 19) continue;
      if (add(tp.key, d, s, dur, tp)) { used.add(tp.key); n--; }
    }
    if (w < 5 && rnd() < 0.22) { const tp = PERSONAL[0]; addPersonal(d, 18, tp); }
  }
  function addPersonal(d, s, tp) {
    const id = tp.key + '-' + iso(d);
    if (!free(d, s, s + tp.durs[0] / 60, [Y]) || OUT.some(x => x.id === id)) return;
    take(d, s, s + tp.durs[0] / 60, [Y]);
    const o = { id, d, s, e:s + tp.durs[0] / 60, cal:'me', title:bi(tp.ru, tp.en), org:Y, who:[Y], room:tp.room, gen:true, rem:30, agenda:bi(tp.ag[0], tp.ag[1]) };
    OUT.push(finish(o, false)); counts[tp.key] = (counts[tp.key] || 0) + 1;
  }

  OUT.counts = counts;
  return OUT;
  }
  window.GARRY_CALSEED = { build, K, iso };
})();
