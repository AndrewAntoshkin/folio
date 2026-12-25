/* Agent panel: what the Agent knows about the thing you are looking at.
   window.GARRY_AGENT(helpers, ref) -> { key, label, q, sub, ps[], cards[], next[], sugg[] } (null on Home — app.js owns that brief).
   ref is the open object ({ type, id }: task · ev · mail · doc · call · msg · thr · chan) or null for the section itself.
   q / sugg are [ru, en] pairs so the history survives a language switch. */
window.GARRY_AGENT = function (h, ref) {
  const { S, t, T, esc, ic, av, pn, MOD, MAILS, PROJ, stName, prioName, taskById, curCall, hclock } = h;

  /* ---------- chips, cards, actions ---------- */
  const mn = (a, d, html) => `<button class="mn" data-a="${a}" data-d="${d}">${html}</button>`;
  const chat = id => S.chats.find(c => c.id === id);
  const who = id => {
    const inner = `${av(id, 16)}<span>${esc(pn(id))}</span>`;
    if (chat('dm-' + id)) return mn('chatopen', 'dm-' + id, inner);
    const m = MAILS.find(x => x.p === id);
    return m ? mn('mopen', m.id, inner) : `<b>${esc(pn(id))}</b>`;
  };
  const chName = c => c.type === 'ch' ? '#' + T(c.name) : pn(c.p);
  const ch = id => { const c = chat(id); return c ? mn('chatopen', id, esc(chName(c))) : ''; };
  const tk = (id, label) => { const x = taskById(id); return x ? mn('opentask', id, label || x.key) : ''; };
  const ml = (id, label) => mn('mopen', id, label);
  const ev = (id, label) => mn('calev', id, label);
  const doc = (id, label) => mn('fdoc', id, label);
  const call = (id, label) => mn('callsum', id, ic('phone', 12) + `<span>${label}</span>`);

  const card = (icon, a, d, title, meta) => ({ icon, a, d, title, meta });
  const step = (title, text, a, d) => ({ title, text, a, d });
  const sg = (qru, qen, aru, aen) => ({ q:[qru, qen], a:[aru, aen] });
  const ul = items => items.length ? `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const head = (ru, en) => `<b>${t(ru, en)}</b>`;

  const due = x => x.st === 'done' ? t('закрыта', 'done') : x.day === 3 ? t('сегодня', 'today') : x.day === 4 ? t('завтра', 'tomorrow') : t(`${x.day} нояб.`, `Nov ${x.day}`);
  const taskCard = id => { const x = taskById(id); return x ? card('tasks', 'opentask', id, `${x.key} · ${esc(T(x.n))}`, `${stName(x.st)} · ${due(x)}`) : null; };
  const mailCard = id => { const m = MAILS.find(x => x.id === id); return m ? card('mail', 'mopen', id, esc(T(m.subj)), `${esc(m.name ? T(m.name) : pn(m.p))} · ${esc(typeof m.time === 'string' ? m.time : T(m.time))}`) : null; };
  const node = id => { const f = MOD.findNode && MOD.findNode(S, id); return f && f.node; };
  const docCard = (id, meta) => { const n = node(id); return n ? card(n.kind === 'xls' ? 'xls' : 'doc', 'fdoc', id, esc(T(n.name)), meta || (n.hint ? esc(T(n.hint)) : `${esc(pn(n.owner))}`)) : null; };
  const events = () => (MOD.EVENTS0 || []).concat(S.userEvents || []);
  const event = id => events().find(e => e.id === id);
  const evWhen = e => `${e.d === 3 ? t('сегодня', 'today') : e.d === 4 ? t('завтра', 'tomorrow') : MOD.dTxt ? MOD.dTxt(MOD.dFromNum(e.d), 'wd') : t(`${e.d} нояб.`, `Nov ${e.d}`)}${e.all ? '' : ' · ' + hclock(e.s)}`;
  const evCard = id => { const e = event(id); return e ? card('cal', 'calev', id, esc(T(e.title)), evWhen(e)) : null; };
  const chatCard = (id, meta) => { const c = chat(id); return c ? card('chat', 'chatopen', id, esc(chName(c)), meta || (c.type === 'ch' ? esc(T(c.desc)) : t('Личная переписка', 'Direct messages'))) : null; };
  const callCard = id => { const c = (MOD.CALLS_LIST || []).find(x => x.id === id); return c ? card('phone', 'callsum', id, esc(T(c.title)), `${esc(T(c.date))} · ${esc(T(c.durLabel))}`) : null; };

  const R = (key, o) => Object.assign({ key, label:'', ps:[], cards:[], next:[], sugg:[] }, o, { cards:(o.cards || []).filter(Boolean) });

  /* ---------- tasks ---------- */
  const TASK = {
    t1: () => ({
      ps:[t(
        `Пришла из письма ${ml('dana', 'Даны')}: ей нужны дата анонса, смета заставки и спикеры. Дата (18 ноября) и смета (280 тыс. ₽) подтверждены, открыты спикеры: ${who('valentina')} в 14:08 написала, что один подтвердил, второй ответит до 16:00.`,
        `It came from ${ml('dana', 'Dana’s email')}: she needs the announcement date, the intro budget and the presenters. Date (Nov 18) and budget (₽280k) are confirmed; presenters are open — at 14:08 ${who('valentina')} wrote that one is in, the second replies by 4pm.`),
      t(`Срок в задаче — завтра, но в ${ch('launch')} договорились ответить Дане <b>сегодня до 17:00</b>.`,
        `The task is due tomorrow, but in ${ch('launch')} the team agreed to reply to Dana <b>today by 5pm</b>.`)],
      cards:[mailCard('dana'), docCard('d-plan'), docCard('d-budget', t('Итого 510 000 ₽', 'Total ₽510,000'))],
      next:[step(t('Дождаться второго спикера', 'Wait for the second speaker'), t('срок — 16:00, потом отправлять.', 'due 4pm, then send.'), 'chatopen', 'dm-valentina'),
        step(t('Отправить план Дане', 'Send Dana the plan'), t('до 17:00, ответом на её письмо.', 'by 5pm, as a reply to her email.'), 'mopen', 'dana')],
      sugg:[sg('Набросай ответ Дане', 'Draft a reply to Dana', 'Дана, привет! Анонс — 18 ноября, видеозаставка — 280 тыс. ₽ (итого по смете 510 тыс. ₽). Первый спикер подтверждён, второго назову сегодня после 16:00. План и смета во вложении.', 'Hi Dana! The announcement is November 18, the video intro is ₽280k (₽510k total). One speaker is confirmed, I’ll name the second after 4pm today. Plan and estimate attached.'),
        sg('Что мешает закрыть задачу?', 'What blocks this task?', 'Только второй спикер: Валентина ждёт ответ до 16:00. Дата и смета уже подтверждены.', 'Only the second speaker: Valentina expects an answer by 4pm. Date and budget are confirmed.')],
    }),
    t2: () => ({
      ps:[t(`Это тот самый синк, о котором пишет ${ml('ravi', 'Рави')}: у всех шестерых из его команды с вчера 22:40 не приходят события. ${who('chaitanya')} нашёл причину — очередь на воркерах после ночного импорта — и поднял лимиты.`,
          `This is the sync ${ml('ravi', 'Ravi')} reported: all six on his team have had no events since 10:40pm yesterday. ${who('chaitanya')} found the cause — a worker queue backed up by the nightly import — and raised the limits.`),
        t(`В 14:24 он написал, что очередь разобрана и синк возвращается. Задача в ревью, а Рави обещан апдейт <b>до 15:00</b>.`,
          `At 14:24 he wrote that the queue is clear and sync is coming back. The task is in review, and Ravi was promised an update <b>by 3pm</b>.`)],
      cards:[mailCard('ravi'), taskCard('t6'), evCard('ev-sync')],
      next:[step(t('Сообщить Рави', 'Tell Ravi'), t('что синк восстанавливается, и попросить проверить.', 'sync is recovering, ask him to check.'), 'chatopen', 'support'),
        step(t('Обсудить на разборе в 15:00', 'Cover it at the 3pm review'), t('хватит ли нового лимита в пик.', 'whether the new limit holds at peak.'), 'calev', 'ev-sync')],
      sugg:[sg('Что ответить Рави?', 'What should I tell Ravi?', 'Рави, синк восстанавливается: после ночного импорта забилась очередь, лимиты подняли, очередь разобрана. Проверьте, пожалуйста, появились ли события. Подробности обсудим в 15:00.', 'Ravi, sync is recovering: the queue backed up after the nightly import, we raised the limits and it’s now clear. Could you check that your events are back? We’ll go through details at 3pm.')],
    }),
    t3: () => ({
      ps:[t(`Делает ${who('timofey')}, в работе. Ретраи для вебхука тарифов уже в main (${ml('gh', 'PR #482')}), по #487 ${who('chaitanya')} оставил два комментария о таймаутах.`,
          `${who('timofey')} is on it, in progress. Webhook retries are already in main (${ml('gh', 'PR #482')}); ${who('chaitanya')} left two timeout comments on #487.`)],
      cards:[docCard('d-comp'), taskCard('t4'), chatCard('dev')],
      next:[step(t('Проверить статус #487', 'Check #487'), t('два комментария по таймаутам ещё открыты.', 'two timeout comments are still open.'), 'chatopen', 'dev')],
      sugg:[sg('Успеем к 6 ноября?', 'Will it make Nov 6?', 'Похоже, да: основная часть влита, открыты два комментария по таймаутам в #487.', 'Looks like it: the main part is merged, two timeout comments on #487 remain.')],
    }),
    t4: () => ({
      ps:[t(`Тексты у ${who('timofey')}: на звонке 2 ноября он обещал вычитать до среды, а сегодня прислал ${ml('timofey', 'комментарии по тексту')}. В ${ch('design')} решили: бейдж «−20%» и сумма за год — тексты должны это учитывать.`,
          `${who('timofey')} owns the copy: on the Nov 2 call he promised to proofread by Wednesday, and today sent ${ml('timofey', 'comments on the copy')}. In ${ch('design')} the team picked a “−20%” badge and a yearly total — the copy has to match.`)],
      cards:[mailCard('timofey'), docCard('d-price'), callCard('review')],
      next:[step(t('Разобрать комментарии', 'Go through the comments'), t('в основном мелочи — это быстро.', 'mostly nitpicks, so it’s quick.'), 'mopen', 'timofey')],
      sugg:[sg('Что решили по скидке?', 'What was decided on the discount?', 'Бейдж «−20%» вместо перечёркнутой цены и итоговая сумма за год. Валентина выложит макет к вечеру, Юлия напишет в рассылке «экономия 20%».', 'A “−20%” badge instead of a struck-through price, plus the yearly total. Valentina posts the mock tonight; Yulia will write “save 20%” in the newsletter.')],
    }),
    t5: () => ({
      ps:[t(`${who('yulia')} залила v3 в 12:15, спорную фразу про Northpeak вы уже поправили: «пилотный партнёр». Вычитка — в ${ev('ev-press', 'четверг в 17:00')}, вы ответили «возможно».`,
          `${who('yulia')} uploaded v3 at 12:15, and you already fixed the Northpeak wording to “pilot partner”. Proofread is ${ev('ev-press', 'Thursday at 5pm')}; you answered “maybe”.`)],
      cards:[docCard('d-press'), evCard('ev-press'), chatCard('launch')],
      next:[step(t('Подтвердить участие', 'Confirm you’ll attend'), t('в четверг в 17:00.', 'Thursday at 5pm.'), 'calev', 'ev-press')],
      sugg:[sg('Что осталось проверить?', 'What’s left to check?', 'Цитаты и подписи, дату анонса 18 ноября и цитату Даны — на неё нужен ответ до рассылки.', 'Quotes and captions, the November 18 date, and Dana’s quote — it needs a reply before sending.')],
    }),
  };
  const task = id => {
    const x = taskById(id); if (!x) return null;
    const done = x.sub.filter(s => s.done).length;
    const fact = `<b>${stName(x.st)}</b> · ${prioName(x.prio)} · ${t('срок', 'due')} ${due(x)}${x.sub.length ? ` · ${done}/${x.sub.length}` : ''}.`;
    const own = TASK[id] ? TASK[id]() : {
      ps:[t(`Проект «${T(PROJ[x.proj] || ['—', '—'])}», исполнитель: ${x.as.map(p => p === 'yakov' ? 'вы' : who(p)).join(', ')}.`,
            `Project “${T(PROJ[x.proj] || ['—', '—'])}”, assignee: ${x.as.map(p => p === 'yakov' ? 'you' : who(p)).join(', ')}.`)],
      cards:x.src && x.src.type === 'mail' ? [mailCard(x.src.id)] : [],
      sugg:[sg('Откуда эта задача?', 'Where did this come from?', x.src ? 'Задача создана из письма или звонка — источник приложен в карточке задачи.' : 'У задачи нет связанного письма или звонка: её завели вручную.', x.src ? 'It was created from an email or a call — the source is attached to the task.' : 'No linked email or call: it was added by hand.')],
    };
    return R('task:' + id, Object.assign({}, own, { label:x.key, q:['Что по этой задаче?', 'Where does this task stand?'], sub:t('кратко по задаче', 'task brief'), ps:[fact + ' ' + own.ps[0]].concat(own.ps.slice(1)) }));
  };

  const taskList = () => {
    const p = S.projFilter, all = S.tasks.filter(x => !p || x.proj === p), open = all.filter(x => x.st !== 'done');
    const mine = open.filter(x => x.as.includes('yakov')), urg = open.filter(x => x.prio === 'urgent'), rev = open.filter(x => x.st === 'rev');
    const stat = t(`Открыто <b>${open.length}</b>, из них на вас <b>${mine.length}</b>, срочных <b>${urg.length}</b>, на проверке <b>${rev.length}</b>.`,
      `<b>${open.length}</b> open: <b>${mine.length}</b> yours, <b>${urg.length}</b> urgent, <b>${rev.length}</b> in review.`);
    const by = {
      all:{ ps:[stat, t(`Горят две. ${tk('t1')} — ответ Дане: ждём второго спикера. ${tk('t2')} — синк у команды Рави: фикс на ревью, апдейт обещан до 15:00.`,
            `Two are on fire. ${tk('t1')}, the reply to Dana, waits on the second speaker. ${tk('t2')}, sync for Ravi’s team: the fix is in review, an update is promised by 3pm.`)],
        cards:[taskCard('t1'), taskCard('t2'), taskCard('t3')],
        next:[step(t('Сначала синк', 'Sync first'), t('апдейт Рави нужен раньше всего.', 'Ravi’s update is due soonest.'), 'opentask', 't2'),
          step(t('Потом план для Даны', 'Then Dana’s plan'), t('отправить до 17:00.', 'send by 5pm.'), 'opentask', 't1')],
        sugg:[sg('Что горит на этой неделе?', 'What’s due this week?', 'GAR-142 — завтра, GAR-139 — в четверг, тарифы (GAR-131 и GAR-133) — в пятницу, пресс-кит (GAR-136) — в субботу.', 'GAR-142 tomorrow, GAR-139 Thursday, pricing (GAR-131 and GAR-133) Friday, press kit (GAR-136) Saturday.'),
          sg('Что можно передать другим?', 'What can I delegate?', 'GAR-115 (архив черновиков пресс-кита) — низкий приоритет, его может забрать Юлия. Вычитка GAR-136 уже общая с ней.', 'GAR-115 (archive press kit drafts) is low priority — Yulia can take it. GAR-136 proofreading is already shared with her.')] },
      q4:{ ps:[stat, t(`Запуск держится на трёх вещах: ответ Дане (${tk('t1')}), оплата и тексты тарифов (${tk('t3')}, ${tk('t4')}). Анонс — 18 ноября.`,
            `The launch hinges on three things: the reply to Dana (${tk('t1')}) and pricing billing and copy (${tk('t3')}, ${tk('t4')}). Announcement is Nov 18.`)],
        cards:[taskCard('t1'), taskCard('t3'), taskCard('t4'), docCard('d-plan')],
        next:[step(t('Показать план на ревью', 'Bring the plan to review'), t('пятница, 11:00, с Даной.', 'Friday 11:00 with Dana.'), 'calev', 'ev-dana')],
        sugg:[sg('Успеваем к 18 ноября?', 'Are we on track for Nov 18?', 'Пока да. Риски: второй спикер не подтверждён и два комментария по таймаутам в #487 по тарифам.', 'So far yes. Risks: the second speaker isn’t confirmed, and two timeout comments on pricing PR #487.')] },
      plat:{ ps:[stat, t(`Главное — синк календаря: ${tk('t2')} и лимиты воркеров ${tk('t6')} обе на ревью. Очередь разобрана в 14:24.`,
            `The main item is calendar sync: ${tk('t2')} and worker limits ${tk('t6')} are both in review. The queue cleared at 14:24.`)],
        cards:[taskCard('t2'), taskCard('t6'), chatCard('support')],
        next:[step(t('Разбор в 15:00', '3pm review'), t('решить, нужен ли временный откат.', 'decide whether a temporary rollback is needed.'), 'calev', 'ev-sync'),
          step(t('Постмортем в пятницу', 'Friday postmortem'), t('уже стоит в календаре.', 'already on the calendar.'), 'calev', 'ev-postmortem')],
        sugg:[sg('Что с инцидентом синка?', 'What’s the sync incident status?', 'Причина — очередь после ночного импорта. Лимиты подняли до 24, очередь разобрана, синк возвращается. Рави ещё ждёт подтверждения.', 'Cause: a queue backed up by the nightly import. Limits raised to 24, queue cleared, sync is returning. Ravi still awaits confirmation.')] },
      trip:{ ps:[stat, t(`Выезд 21–22 ноября. Повестка (${tk('t8')}) у ${who('valentina')}, приглашения клиентам (${tk('t9')}) в работе. ${doc('d-offbudget', 'Бюджет 295 тыс. ₽')} ждёт вашего утверждения.`,
            `Offsite is Nov 21–22. ${who('valentina')} owns the agenda (${tk('t8')}); client invites (${tk('t9')}) are in progress. The ${doc('d-offbudget', '₽295k budget')} awaits your approval.`)],
        cards:[docCard('d-agenda'), docCard('d-offbudget'), chatCard('offsite')],
        next:[step(t('Утвердить бюджет', 'Approve the budget'), t('без этого не забронировать.', 'booking depends on it.'), 'fdoc', 'd-offbudget'),
          step(t('Подтвердить двух клиентов', 'Confirm two clients'), t(`Лена ждёт до пятницы.`, `Lena needs it by Friday.`), 'chatopen', 'dm-lena')],
        sugg:[sg('Кто едет на выезд?', 'Who’s going to the offsite?', 'Пока 9 человек, скорее 10, плюс клиент в одноместной. Валентина бронирует 5 двухместных.', '9 people so far, likely 10, plus a client in a single. Valentina is booking 5 doubles.')] },
    };
    return R('tasks:' + (p || 'all'), Object.assign({ label:p ? T(PROJ[p]) : t('Все задачи', 'All tasks'), q:p ? ['Что с этим проектом?', 'How is this project doing?'] : ['Что у меня по задачам?', 'What’s on my task list?'], sub:t('кратко по задачам · 14:25', 'task brief · 14:25') }, by[p || 'all']));
  };

  /* ---------- mail ---------- */
  const MAIL = {
    dana: () => ({
      ps:[t(`Три вопроса, и по двум уже есть ответ: анонс <b>18 ноября</b> (${who('timofey')} подтвердил в ${ch('launch')}), заставка <b>280 тыс. ₽</b> (совпадает со сметой). Открыты только спикеры.`,
          `Three questions, two already answered: announcement <b>Nov 18</b> (${who('timofey')} confirmed in ${ch('launch')}), video intro <b>₽280k</b> (matches the estimate). Only presenters are open.`),
        t(`Из письма я создал ${tk('t1')}. В 13:50 Дана спрашивала про озвучку — вы ответили, что она входит в 280 тыс.`,
          `I created ${tk('t1')} from this email. At 13:50 Dana asked about voice-over — you replied it’s included in the ₽280k.`)],
      cards:[taskCard('t1'), docCard('d-budget', t('Итого 510 000 ₽', 'Total ₽510,000')), evCard('ev-dana')],
      next:[step(t('Уточнить спикера', 'Check on the speaker'), t('Валентина ждёт ответ до 16:00.', 'Valentina expects an answer by 4pm.'), 'chatopen', 'dm-valentina'),
        step(t('Забрать слот у Тимофея', 'Book Timofey’s slot'), t('Дана предлагает на завтра.', 'Dana suggests tomorrow.'), 'chatopen', 'dm-dana')],
      sugg:[sg('Набросай ответ Дане', 'Draft a reply to Dana', 'Дана, привет! Анонс — 18 ноября, заставка — 280 тыс. ₽ вместе с озвучкой. Первый спикер подтверждён, второго назову сегодня после 16:00.', 'Hi Dana! Announcement is November 18, the intro is ₽280k including voice-over. One speaker is confirmed, I’ll name the second after 4pm today.'),
        sg('Что мы ей уже обещали?', 'What have we promised her?', 'Смету к вечеру вторника (это сегодня) и подтверждения по дате, смете и спикерам до пятницы.', 'The estimate by Tuesday evening (today), and date, budget and presenters confirmed by Friday.')],
    }),
    ravi: () => ({
      ps:[t(`Срочное. Синк не работает у всех шестерых из команды Рави с вчера 22:40. ${who('chaitanya')} поднял лимиты воркеров и в 14:24 написал: очередь разобрана, <b>Рави можно писать</b>.`,
          `Urgent. Sync has been down for all six on Ravi’s team since 10:40pm yesterday. ${who('chaitanya')} raised worker limits and at 14:24 wrote: the queue is clear, <b>you can tell Ravi</b>.`),
        t(`Рави в 14:22 всё ещё ждал — и вы обещали апдейт до 15:00.`, `At 14:22 Ravi was still waiting — and you promised an update by 3pm.`)],
      cards:[taskCard('t2'), chatCard('support', t('Здесь вся хронология', 'The full timeline is here')), evCard('ev-sync')],
      next:[step(t('Ответить Рави сейчас', 'Reply to Ravi now'), t('синк восстанавливается, просим проверить.', 'sync is recovering, ask him to check.'), 'chatopen', 'dm-ravi')],
      sugg:[sg('Набросай ответ Рави', 'Draft a reply to Ravi', 'Рави, синк восстанавливается: очередь после ночного импорта разобрана. Проверьте, пожалуйста, появились ли события — в 15:00 разберём причину вместе.', 'Ravi, sync is recovering: the queue from the nightly import is cleared. Could you check your events are back? We’ll go through the cause together at 3pm.')],
    }),
    timofey: () => ({
      ps:[t(`Это вычитка, которую ${who('timofey')} обещал на ${call('review', 'звонке 2 ноября')}. Замечания в основном мелкие. Связано с ${tk('t4')}.`,
          `This is the proofread ${who('timofey')} promised on the ${call('review', 'Nov 2 call')}. Mostly small notes. Linked to ${tk('t4')}.`),
        t(`Учтите свежее решение из ${ch('design')}: на карточке будет бейдж «−20%» и сумма за год.`, `Mind the latest decision in ${ch('design')}: the card gets a “−20%” badge and a yearly total.`)],
      cards:[taskCard('t4'), docCard('d-price'), callCard('review')],
      next:[step(t('Открыть спеку тарифов', 'Open the pricing spec'), t('и пройти замечания по ней.', 'and go through the notes there.'), 'fdoc', 'd-price')],
      sugg:[sg('Набросай ответ Тимофею', 'Draft a reply to Timofey', 'Тимофей, спасибо! Правки принимаю. Добавь, пожалуйста, строчку про годовую сумму и «экономия 20%» — так договорились в #дизайн.', 'Thanks, Timofey! Happy with the edits. Please add a line with the yearly total and “save 20%” — that’s what we agreed in #design.')],
    }),
    lena: () => ({
      ps:[t(`Продление на 2027 год и <b>+12 мест</b>, в следующем месяце. Похожий запрос пришёл от ${ml('owen', 'Оуэна')}: ещё три места.`,
          `A 2027 renewal with <b>+12 seats</b> next month. A similar request came from ${ml('owen', 'Owen')}: three more seats.`),
        t(`Отдельно Лена ждёт до пятницы двух клиентов на выезд.`, `Separately, Lena needs two offsite clients confirmed by Friday.`)],
      cards:[mailCard('owen'), chatCard('dm-lena'), taskCard('t9')],
      next:[step(t('Ответить Лене', 'Reply to Lena'), t('по местам и по клиентам сразу.', 'seats and clients in one go.'), 'chatopen', 'dm-lena')],
      sugg:[sg('Набросай ответ Лене', 'Draft a reply to Lena', 'Лена, добавим 12 мест при продлении — пришлю расчёт. По выезду: Дана и ещё один клиент, подтвержу до пятницы.', 'Lena, we’ll add 12 seats at renewal — I’ll send the numbers. For the offsite: Dana and one more client, confirming by Friday.')],
    }),
    ellen: () => ({
      ps:[t(`Нужна выгрузка переписки по всем каналам за квартал — для аудита. Задачи под это ещё нет.`, `She needs a quarter’s conversations from all channels exported for an audit. There’s no task for it yet.`),
        t(`Не путать с CSV-экспортом отчётов из ${ch('support')}: тот в бэклоге на декабрь.`, `Not to be confused with CSV report export from ${ch('support')}: that one is in the December backlog.`)],
      cards:[chatCard('support')],
      next:[step(t('Уточнить у команды', 'Ask the team'), t('кто может сделать выгрузку.', 'who can run the export.'), 'chatopen', 'dev')],
      sugg:[sg('Набросай ответ', 'Draft a reply', 'Эллен, привет! Уточню, в каком формате и за какие даты нужна выгрузка, и вернусь с ответом по срокам.', 'Hi Ellen! Let me confirm the format and dates you need, then I’ll come back with a timeline.')],
    }),
    sam: () => ({
      ps:[t(`Два спорных пункта — 7.2 и 9.1. Сегодня в 14:20 ${who('timofey')} написал, что <b>7.2 закрыт</b>. Про 9.1 он не упомянул, а ${who('sam')} в 11:20 предупреждал: без него доступы пилоту выдавать нельзя.`,
          `Two open clauses, 7.2 and 9.1. At 14:20 today ${who('timofey')} wrote that <b>7.2 is closed</b>. He didn’t mention 9.1, and at 11:20 ${who('sam')} warned: no pilot access without it.`)],
      cards:[docCard('d-nda'), evCard('ev-legal'), chatCard('legal')],
      next:[step(t('Спросить Сэма про 9.1', 'Ask Sam about 9.1'), t('до того, как давать Тимофею «ок».', 'before giving Timofey the “ok”.'), 'chatopen', 'dm-sam')],
      sugg:[sg('Можно выдавать доступы?', 'Can we grant access?', 'Пока не подтверждено. 7.2 закрыт, по 9.1 подтверждения в переписке нет. Сначала спросите Сэма.', 'Not confirmed yet. 7.2 is closed; there’s no confirmation on 9.1 in any thread. Ask Sam first.')],
    }),
    valentina2: () => ({
      ps:[t(`Черновик повестки выезда 21–22 ноября. Команда в ${ch('general')} просила меньше активностей, больше разбора Q4 и свободный вечер. Вы предложили перенести разбор на утро второго дня — ${who('valentina')} согласилась.`,
          `Draft agenda for the Nov 21–22 offsite. In ${ch('general')} the team asked for fewer activities, more Q4 review and a free evening. You suggested moving the review to day-two morning — ${who('valentina')} agreed.`)],
      cards:[docCard('d-agenda'), docCard('d-offbudget'), taskCard('t8')],
      next:[step(t('Проверить обновлённую повестку', 'Check the updated agenda'), t('перенесён ли разбор Q4.', 'whether the Q4 review moved.'), 'fdoc', 'd-agenda')],
      sugg:[sg('Что ещё не решено по выезду?', 'What’s still open for the offsite?', 'Бюджет 295 тыс. ₽ ждёт вашего утверждения, и нужно подтвердить двух клиентов до пятницы.', 'The ₽295k budget awaits your approval, and two clients need confirming by Friday.')],
    }),
  };
  const NOTE = { gh:['t3'], figma:['t4'], linear:['t1'], vercel:[] };
  const mail = id => {
    const m = MAILS.find(x => x.id === id); if (!m) return null;
    const from = m.name ? esc(T(m.name)) : who(m.p);
    const linked = S.tasks.filter(x => x.src && x.src.type === 'mail' && x.src.id === id).map(x => x.id);
    let own = MAIL[id] && MAIL[id]();
    if (!own) {
      const note = m.tab === 'oth', rel = note ? (NOTE[id] || []) : linked;
      own = {
        ps:[`${from}: ${esc(T(m.prev))}.`, note ? t('Это уведомление — отвечать не нужно.', 'This is a notification — no reply needed.') : rel.length ? t('Связанную задачу я уже нашёл.', 'I found the linked task.') : t('Связанных задач пока нет.', 'No linked tasks yet.')],
        cards:rel.map(taskCard).concat(!note && !m.p.startsWith('x:') ? [chatCard('dm-' + m.p)] : []),
        sugg:note ? [] : [sg('Набросай ответ', 'Draft a reply', 'Спасибо, получил. Посмотрю и вернусь с ответом до конца недели.', 'Thanks, got it. I’ll take a look and get back to you by the end of the week.')],
      };
    }
    return R('mail:' + id, Object.assign({ label:T(m.subj), q:['О чём это письмо?', 'What is this email about?'], sub:t('кратко по письму', 'email brief') }, own));
  };
  const mailList = () => {
    const F = S.mailFolder || 'inbox';
    if (F === 'inbox' && S.mailTab !== 'oth') {
      const un = MAILS.filter(m => m.tab === 'imp' && m.un && !(S.archived || {})[m.id] && !(S.trashed || {})[m.id]);
      return R('mail:inbox', {
        label:t('Входящие', 'Inbox'),
        q:['Что в почте требует меня?', 'What in my mail needs me?'], sub:t('кратко по входящим · 14:25', 'inbox brief · 14:25'),
        ps:[t(`Непрочитанных в важном — <b>${un.length}</b>. Ответа по-настоящему ждут три письма.`, `<b>${un.length}</b> unread in Important. Three emails really wait for you.`),
          ul([t(`${ml('ravi', 'Рави')}: не работает синк — апдейт обещан <b>до 15:00</b>.`, `${ml('ravi', 'Ravi')}: sync is down — update promised <b>by 3pm</b>.`),
            t(`${ml('dana', 'Дана')}: план запуска Q4 — ответить <b>сегодня до 17:00</b>.`, `${ml('dana', 'Dana')}: the Q4 launch plan — reply <b>today by 5pm</b>.`),
            t(`${ml('lena', 'Лена')}: +12 мест при продлении.`, `${ml('lena', 'Lena')}: +12 seats at renewal.`)]),
          t(`Остальное подождёт: вычитка тарифов от ${ml('timofey', 'Тимофея')} и выгрузка для ${ml('ellen', 'Эллен')}.`, `The rest can wait: ${ml('timofey', 'Timofey')}’s pricing proofread and an export for ${ml('ellen', 'Ellen')}.`)],
        cards:[mailCard('ravi'), mailCard('dana'), mailCard('lena')],
        next:[step(t('Начать с Рави', 'Start with Ravi'), t('фикс уже есть, можно отвечать.', 'the fix is in, you can reply.'), 'mopen', 'ravi'),
          step(t('Потом Дана', 'Then Dana'), t('ждём второго спикера до 16:00.', 'the second speaker is due by 4pm.'), 'mopen', 'dana')],
        sugg:[sg('Какие письма требуют ответа?', 'Which emails need a reply?', 'Рави (до 15:00), Дана (сегодня до 17:00), Лена (продление), Тимофей (вычитка тарифов), Эллен (выгрузка), Сэм (правки в договоре).', 'Ravi (by 3pm), Dana (today by 5pm), Lena (renewal), Timofey (pricing proofread), Ellen (export), Sam (contract edits).'),
          sg('Что из писем уже стало задачами?', 'Which emails became tasks?', 'Письмо Даны — GAR-142. Жалоба Рави связана с GAR-139. Под выгрузку для Эллен задачи пока нет.', 'Dana’s email → GAR-142. Ravi’s report is linked to GAR-139. No task yet for Ellen’s export.')],
      });
    }
    if (F === 'inbox') return R('mail:oth', {
      label:t('Прочие', 'Other'),
      q:['Что в уведомлениях важного?', 'Anything important in notifications?'], sub:t('кратко по уведомлениям', 'notifications brief'),
      ps:[t(`Отвечать тут не на что. По делу: ${ml('gh', 'PR #482 влит')} (тарифы), ${ml('figma', 'комментарий Юлии')} про кнопку и ${ml('vercel', 'готовый стейджинг')}.`, `Nothing here needs a reply. Worth a look: ${ml('gh', 'PR #482 merged')} (pricing), ${ml('figma', 'Yulia’s comment')} on the button, and ${ml('vercel', 'staging is ready')}.`)],
      cards:[taskCard('t3'), docCard('d-price')],
      sugg:[sg('Можно всё это прочитать потом?', 'Can this all wait?', 'Да. Срочного нет: это статусы из GitHub, Figma, Stripe, Linear, Vercel и Notion.', 'Yes. Nothing urgent: status updates from GitHub, Figma, Stripe, Linear, Vercel and Notion.')],
    });
    const folder = ({ drafts:t('Черновики', 'Drafts'), sent:t('Отправленные', 'Sent'), star:t('Избранное', 'Starred'), arch:t('Архив', 'Archive'), trash:t('Корзина', 'Trash'), spam:t('Спам', 'Spam'), all:t('Вся почта', 'All mail'), shared:t('Общий доступ', 'Shared'), sched:t('Запланированные', 'Scheduled') })[F] || t('Почта', 'Mail');
    return R('mail:' + F, {
      label:folder, q:['Что здесь есть?', 'What’s in here?'], sub:t('кратко по папке', 'folder brief'),
      ps:[t(`Это «${folder}». Откройте любое письмо — покажу, с какими задачами, встречами и переписками оно связано.`, `This is “${folder}”. Open any email and I’ll show the tasks, meetings and threads linked to it.`)],
      sugg:[sg('Что сейчас самое срочное в почте?', 'What’s most urgent in mail?', 'Письмо Рави про синк (апдейт до 15:00) и план запуска от Даны (ответ до 17:00).', 'Ravi’s sync report (update by 3pm) and Dana’s launch plan (reply by 5pm).')],
    });
  };

  /* ---------- chats ---------- */
  const CHAT = {
    launch: () => ({
      ps:[t(`Договорились ответить Дане <b>сегодня до 17:00</b> по трём пунктам. Дата и смета есть, по спикерам ${who('valentina')} спрашивает вас: отправлять с плейсхолдером?`,
          `The team agreed to answer Dana <b>today by 5pm</b> on three points. Date and budget are in; on speakers ${who('valentina')} is asking you: send with a placeholder?`),
        t(`${who('timofey')} в 14:20: NDA вернулся, 7.2 закрыт, ждёт вашего «ок» на доступы. <b>Пока не давайте:</b> про пункт 9.1 там ни слова.`,
          `${who('timofey')} at 14:20: the NDA is back, 7.2 closed, he needs your “ok” to grant access. <b>Hold it:</b> nothing is said about clause 9.1.`)],
      cards:[taskCard('t1'), docCard('d-sandbox'), docCard('d-press')],
      next:[step(t('Спросить Сэма про 9.1', 'Ask Sam about 9.1'), t('прежде чем отвечать Тимофею.', 'before answering Timofey.'), 'chatopen', 'dm-sam'),
        step(t('Ответить Валентине', 'Answer Valentina'), t('второй спикер ответит до 16:00.', 'the second speaker replies by 4pm.'), 'chatopen', 'launch')],
      sugg:[sg('О чём договорились в канале?', 'What was agreed here?', 'Анонс 18 ноября, смета 510 тыс. ₽ (заставка 280), «пилотный партнёр» вместо «стратегического» в пресс-ките, стейджинг лендинга в 19:00 с плейсхолдером спикеров.', 'Announcement Nov 18, budget ₽510k (intro ₽280k), “pilot partner” instead of “strategic” in the press kit, landing to staging at 19:00 with a speaker placeholder.'),
        sg('Что ответить Тимофею?', 'What should I tell Timofey?', 'Тимофей, 7.2 принял. Перед доступами проверю с Сэмом 9.1 — он писал, что без него выдавать нельзя. Вернусь сегодня.', 'Timofey, got it on 7.2. Before access I’ll check 9.1 with Sam — he said we can’t grant it without that. Back to you today.')],
    }),
    support: () => ({
      ps:[t(`Инцидент у Рави: синк стоял с вчера 22:40. Причина — очередь после ночного импорта, ${who('chaitanya')} поднял лимиты. В 14:24 очередь разобрана.`,
          `Ravi’s incident: sync was down since 10:40pm yesterday. Cause: a queue from the nightly import; ${who('chaitanya')} raised limits. Queue cleared at 14:24.`),
        t(`Осталось одно: написать Рави. Вы обещали апдейт до 15:00.`, `One thing left: tell Ravi. You promised an update by 3pm.`)],
      cards:[taskCard('t2'), mailCard('ravi'), evCard('ev-sync')],
      next:[step(t('Написать Рави', 'Message Ravi'), t('и попросить проверить события.', 'and ask him to check events.'), 'chatopen', 'dm-ravi')],
      sugg:[sg('Подведи итоги треда с Рави', 'Recap Ravi’s thread', 'Затронуты все 6 пользователей, последний успешный синк вчера в 22:40. Лимиты подняты, очередь разобрана, синк возвращается. Апдейт клиенту — до 15:00.', 'All 6 users affected, last good sync yesterday 10:40pm. Limits raised, queue cleared, sync is returning. Customer update due by 3pm.')],
    }),
    legal: () => ({
      ps:[t(`По 7.2 договорились: хранить данные пилота 12 месяцев. По 9.1 (подрядчики) ${who('sam')} пояснил, что можно с письменного согласия, и обещал финальную версию до конца дня.`,
          `7.2 agreed: keep pilot data 12 months. On 9.1 (contractors) ${who('sam')} said it’s allowed with written consent, and promised the final version by end of day.`),
        t(`Финальной версии в канале пока нет, а от неё зависят доступы к песочнице.`, `The final version isn’t here yet, and sandbox access depends on it.`)],
      cards:[docCard('d-nda'), mailCard('sam'), evCard('ev-legal')],
      next:[step(t('Напомнить Сэму', 'Nudge Sam'), t('про финальную версию сегодня.', 'about the final version today.'), 'chatopen', 'dm-sam')],
      sugg:[sg('Что ещё открыто по NDA?', 'What’s still open on the NDA?', '7.2 согласован (12 месяцев). По 9.1 есть разъяснение, но финального текста от Сэма ещё нет.', '7.2 is agreed (12 months). 9.1 is explained, but Sam hasn’t sent the final text.')],
    }),
    northpeak: () => ({
      ps:[t(`Зафиксировано: сдача песочницы в четверг, старт пилота в понедельник на 40 человек. В пилоте SSO, импорт календаря и общие папки; отчёты — позже.`,
          `Locked: sandbox handoff Thursday, 40-seat pilot starts Monday. Pilot covers SSO, calendar import and shared folders; reports later.`),
        t(`Запасной план: если юристы затянут, сдача сдвигается на пятницу, старт не трогаем. ${ev('ev-dana', 'Пятница, 11:00')} — презентация плана Дане.`,
          `Fallback: if legal drags, handoff moves to Friday, the start holds. ${ev('ev-dana', 'Friday 11:00')} — presenting the plan to Dana.`)],
      cards:[docCard('d-sandbox'), evCard('ev-sandbox'), callCard('client')],
      next:[step(t('Следить за NDA', 'Watch the NDA'), t('это единственный блокер сдачи.', 'it’s the only handoff blocker.'), 'chatopen', 'legal')],
      sugg:[sg('Что обещали Northpeak?', 'What did we promise Northpeak?', 'Пилот на 40 человек с SSO и отдельной песочницей; план, смету и спикеров — до пятницы.', 'A 40-seat pilot with SSO and an isolated sandbox; plan, budget and presenters by Friday.')],
    }),
    design: () => ({
      ps:[t(`Решено: на карточке тарифов бейдж «−20%» и сумма за год, макет от ${who('valentina')} к вечеру. Цвет кнопок переведён на токен primary-500.`,
          `Decided: the pricing card gets a “−20%” badge and a yearly total; ${who('valentina')} posts the mock tonight. Button colour moved to the primary-500 token.`),
        t(`Вас ждёт вчерашний вопрос ${who('yulia')}: иллюстрация А или Б для лендинга. Валентина и Тимофей за Б.`,
          `${who('yulia')}’s question from yesterday still waits for you: illustration A or B. Valentina and Timofey vote B.`)],
      cards:[docCard('d-onb'), docCard('d-price'), evCard('ev-design')],
      next:[step(t('Ответить на приглашение', 'RSVP'), t('дизайн-ревью завтра в 11:00.', 'design review tomorrow at 11:00.'), 'calev', 'ev-design')],
      sugg:[sg('Что ответить Юлии?', 'What should I tell Yulia?', 'Берём Б: спокойнее и легче на мобильном — так считают Валентина и Тимофей.', 'Let’s go with B: calmer and lighter on mobile — Valentina and Timofey agree.')],
    }),
    general: () => ({
      ps:[t(`Квартальный созвон в <b>пятницу в 16:00</b>, слайды от команд — к четвергу. Вы обещали слайды по запуску.`, `Quarter review call <b>Friday 4pm</b>, team slides due Thursday. You promised the launch slides.`),
        t(`По выезду: меньше активностей, больше разбора Q4, свободный вечер.`, `Offsite: fewer activities, more Q4 review, a free evening.`)],
      cards:[docCard('d-deck'), docCard('d-agenda')],
      next:[step(t('Подготовить слайды', 'Prepare slides'), t('основа — презентация для партнёров.', 'start from the partner deck.'), 'fdoc', 'd-deck')],
      sugg:[sg('Что от меня ждут?', 'What’s expected of me?', 'Слайды по запуску к пятничному созвону.', 'Launch slides for Friday’s call.')],
    }),
    dev: () => ({
      ps:[t(`Релиз 4.12 на проде без откатов, лимиты воркеров подняты до 24. ${who('chaitanya')} посмотрел #487: два комментария по таймаутам.`,
          `Release 4.12 is live with no rollbacks; worker limits are now 24. ${who('chaitanya')} reviewed #487: two timeout comments.`),
        t(`<b>Без вашего ответа</b> с вчера: согласование текста уведомления про лимиты синка до релиза 4.13.`, `<b>Waiting on you</b> since yesterday: sign-off on the sync limits notification text before 4.13.`)],
      cards:[taskCard('t6'), taskCard('t3')],
      next:[step(t('Дать ответ по тексту', 'Answer on the text'), t('Тимофей заменил «ошибка» на «задержка».', 'Timofey changed “error” to “delay”.'), 'chatopen', 'dev')],
      sugg:[sg('Набросай ответ Чайтанье', 'Draft a reply to Chaitanya', 'Текст согласован, вариант с «задержкой» подходит. Можно в 4.13.', 'Approved — the “delay” wording works. Good for 4.13.')],
    }),
    marketing: () => ({
      ps:[t(`Пресс-релиз выходит <b>18-го в 10:00</b>, вычитка в четверг. По заголовку вы предложили «понимает контекст» — ${who('yulia')} и ${who('valentina')} согласны.`,
          `The press release goes out <b>on the 18th at 10:00</b>, proofreading Thursday. You suggested “understands context” for the headline — ${who('yulia')} and ${who('valentina')} agree.`)],
      cards:[docCard('d-press'), taskCard('t5'), evCard('ev-press')],
      next:[step(t('Сверить пресс-кит', 'Check the press kit'), t('заголовок и дата должны совпадать.', 'headline and date must match.'), 'fdoc', 'd-press')],
      sugg:[sg('Какой заголовок утвердили?', 'Which headline was approved?', '«Garry — рабочее пространство, которое понимает контекст»: «всё» убрали по вашему замечанию.', '“Garry — the workspace that understands context”: “everything” was dropped after your note.')],
    }),
    offsite: () => ({
      ps:[t(`Выезд 21–22 ноября, «Сосновка». Пока 9 человек, скорее 10: бронируют 5 двухместных и одноместную для клиента. Список нужен ${who('lena')} до завтра.`,
          `Offsite Nov 21–22 at Sosnovka. 9 people so far, likely 10: booking 5 doubles and a single for a client. ${who('lena')} needs the list by tomorrow.`)],
      cards:[docCard('d-logistics'), docCard('d-offbudget'), taskCard('t9')],
      next:[step(t('Утвердить бюджет', 'Approve the budget'), t('295 тыс. ₽ ждут вас.', '₽295k is waiting on you.'), 'fdoc', 'd-offbudget')],
      sugg:[sg('Сколько комнат бронировать?', 'How many rooms?', '5 двухместных и одна одноместная для клиента.', '5 doubles and one single for the client.')],
    }),
    'dm-timofey': () => ({
      ps:[t(`SSO для пилота сделан, остался тест на тенанте Northpeak — минут 20 после доступов. Доступы ждут юристов: в ${ch('launch')} он просит ваше «ок».`,
          `SSO for the pilot is done; only a test on Northpeak’s tenant is left, ~20 minutes after access. Access waits on legal: in ${ch('launch')} he’s asking for your “ok”.`)],
      cards:[chatCard('launch'), docCard('d-sandbox'), evCard('ev-sandbox')],
      next:[step(t('Сначала проверить 9.1', 'Check 9.1 first'), t('Сэм просил без него не выдавать.', 'Sam asked not to grant access without it.'), 'chatopen', 'dm-sam')],
      sugg:[sg('Что Тимофей ждёт от меня?', 'What does Timofey need from me?', '«Ок» на выдачу доступов к песочнице. Перед этим проверьте пункт 9.1 с Сэмом.', 'An “ok” to grant sandbox access. Check clause 9.1 with Sam first.')],
    }),
    'dm-yulia': () => ({
      ps:[t(`Смета сошлась: заставка 280 тыс. ₽, итого <b>510 тыс. ₽</b>. Если Дана попросит скидку, запас около 20 тысяч.`, `The budget adds up: intro ₽280k, <b>₽510k</b> total. If Dana asks for a discount there’s about ₽20k of room.`)],
      cards:[docCard('d-budget'), taskCard('t5')],
      next:[step(t('Приложить смету к ответу', 'Attach the estimate'), t('в письмо Дане.', 'to the reply to Dana.'), 'mopen', 'dana')],
      sugg:[sg('Какую скидку можем дать?', 'How much discount is possible?', 'По словам Юлии, запас — около 20 тыс. ₽ от 510.', 'According to Yulia, about ₽20k out of ₽510k.')],
    }),
    'dm-valentina': () => ({
      ps:[t(`Здесь про повестку выезда: второй день перегружен, разбор Q4 переносим на утро. Отдельно в ${ch('launch')} она ждёт решение по спикерам.`,
          `This is about the offsite agenda: day two is overloaded, the Q4 review moves to the morning. Separately, in ${ch('launch')} she waits for your call on speakers.`)],
      cards:[docCard('d-agenda'), chatCard('launch'), taskCard('t1')],
      sugg:[sg('Что она ждёт от меня?', 'What does she need from me?', 'Решить, отправлять ли Дане план с плейсхолдером вместо второго спикера.', 'Whether to send Dana the plan with a placeholder for the second speaker.')],
    }),
    'dm-dana': () => ({
      ps:[t(`Дана — клиент из Northpeak. Озвучку в 280 тыс. вы подтвердили, в 14:25 она прислала ${ml('dana', 'план и смету')} и предлагает взять слот у Тимофея завтра.`,
          `Dana is the Northpeak client. You confirmed voice-over is within ₽280k; at 14:25 she sent ${ml('dana', 'the plan and estimate')} and suggests booking Timofey’s slot tomorrow.`)],
      cards:[mailCard('dana'), taskCard('t1'), evCard('ev-dana')],
      next:[step(t('Подтвердить после 16:00', 'Confirm after 4pm'), t('когда будет второй спикер.', 'once the second speaker is in.'), 'opentask', 't1')],
      sugg:[sg('Что ей ответить?', 'What should I reply?', 'Дана, получил, спасибо! Дата и смета подтверждены, вернусь по спикерам сегодня после 16:00 — тогда и заберём слот.', 'Got it, Dana, thanks! Date and budget are confirmed; I’ll come back on speakers after 4pm today, then we’ll book the slot.')],
    }),
    'dm-sam': () => ({
      ps:[t(`${who('sam')} предупредил в 11:20: без пункта <b>9.1</b> доступы пилоту выдавать нельзя. А ${who('timofey')} уже просит «ок», сообщая только про 7.2.`,
          `${who('sam')} warned at 11:20: no pilot access without clause <b>9.1</b>. Meanwhile ${who('timofey')} is already asking for an “ok”, mentioning only 7.2.`)],
      cards:[docCard('d-nda'), chatCard('legal'), evCard('ev-legal')],
      next:[step(t('Спросить статус 9.1', 'Ask where 9.1 stands'), t('одним сообщением здесь.', 'one message right here.'), 'chatopen', 'dm-sam')],
      sugg:[sg('Набросай вопрос Сэму', 'Draft a question to Sam', 'Сэм, юристы закрыли 7.2. Что с 9.1 — можно выдавать доступы к песочнице?', 'Sam, legal closed 7.2. Where is 9.1 — can we grant sandbox access?')],
    }),
    'dm-ravi': () => ({
      ps:[t(`Рави ждёт апдейт по синку: в 14:22 ещё не работало. Но в 14:24 ${who('chaitanya')} разобрал очередь — новость уже есть.`,
          `Ravi is waiting for a sync update: at 14:22 it was still down. But at 14:24 ${who('chaitanya')} cleared the queue — you have news now.`)],
      cards:[mailCard('ravi'), taskCard('t2'), chatCard('support')],
      sugg:[sg('Набросай апдейт Рави', 'Draft an update for Ravi', 'Рави, очередь разобрана, синк возвращается. Проверьте, пожалуйста, события в календаре — в 15:00 разберём причину.', 'Ravi, the queue is cleared and sync is coming back. Please check your calendar events — we’ll go through the cause at 3pm.')],
    }),
    'dm-chaitanya': () => ({
      ps:[t(`Причина сбоя — очередь после ночного импорта; он добавил воркеров. Подтверждение пришло в ${ch('support')} в 14:24: синк возвращается.`,
          `The outage came from a queue after the nightly import; he added workers. Confirmation landed in ${ch('support')} at 14:24: sync is returning.`)],
      cards:[taskCard('t2'), taskCard('t6'), evCard('ev-sync')],
      next:[step(t('Сообщить Рави', 'Tell Ravi'), t('до обещанных 15:00.', 'before the promised 3pm.'), 'chatopen', 'dm-ravi')],
      sugg:[sg('Какая была причина?', 'What was the root cause?', 'Очередь на воркерах синка забилась после ночного импорта.', 'The sync worker queue backed up after the nightly import.')],
    }),
    'dm-lena': () => ({
      ps:[t(`Вы обещали сегодня согласовать двух клиентов на выезд: Дана и ещё один. Лене нужно до пятницы. Ещё от неё ${ml('lena', 'письмо про продление')}: +12 мест.`,
          `You promised to line up two offsite clients today: Dana and one more. Lena needs it by Friday. She also sent ${ml('lena', 'a renewal email')}: +12 seats.`)],
      cards:[taskCard('t9'), mailCard('lena'), chatCard('offsite')],
      sugg:[sg('Что я ей обещал?', 'What did I promise her?', 'Подтвердить двух клиентов на выезд: Дану и ещё одного — согласовать сегодня.', 'To confirm two offsite clients: Dana and one more, agreed today.')],
    }),
  };
  const unreadIn = c => c.msgs.reduce((n, m) => n + [m].concat(m.replies || []).filter(x => x.nw).length, 0);
  const chatRoom = id => {
    const c = chat(id); if (!c) return null;
    let own = CHAT[id] && CHAT[id]();
    if (!own) {
      const last = c.msgs[c.msgs.length - 1];
      own = {
        ps:[last ? t(`Последнее сообщение — ${who(last.p)} в ${last.time}: «${esc(T(last.text))}»`, `Latest message — ${who(last.p)} at ${last.time}: “${esc(T(last.text))}”`) : t('Здесь пока тихо.', 'Nothing here yet.')],
        sugg:[],
      };
    }
    return R('chat:' + id, Object.assign({ label:chName(c), q:c.type === 'ch' ? ['Что важного в этом канале?', 'What matters in this channel?'] : ['Что у нас здесь открыто?', 'What’s open between us?'], sub:c.type === 'ch' ? t('кратко по каналу', 'channel brief') : t('кратко по переписке', 'conversation brief') }, own));
  };
  const chatView = v => {
    if (v === 'rem') return R('chat:rem', {
      label:t('Напоминания', 'Reminders'),
      q:['О чём мне напомнить?', 'What should I be reminded of?'], sub:t('по напоминаниям и обещаниям', 'reminders and promises'),
      ps:[t('Из переписки — то, что вы обещали сами и что ещё не закрыто:', 'From your threads — what you promised and haven’t closed yet:'),
        ul([t(`Апдейт ${ch('dm-ravi')} по синку — до 15:00.`, `Sync update to ${ch('dm-ravi')} — by 3pm.`),
          t(`Смета и ответ Дане — сегодня, ${tk('t1')}.`, `Estimate and reply to Dana — today, ${tk('t1')}.`),
          t(`Два клиента на выезд для ${ch('dm-lena')}.`, `Two offsite clients for ${ch('dm-lena')}.`),
          t(`Слайды по запуску к пятнице — ${ch('general')}.`, `Launch slides by Friday — ${ch('general')}.`)])],
      sugg:[sg('Что из этого самое срочное?', 'Which is most urgent?', 'Апдейт Рави: до 15:00, осталось 35 минут.', 'Ravi’s update: due by 3pm, 35 minutes left.')],
    });
    const n = S.chats.reduce((a, c) => a + unreadIn(c), 0);
    return R('chat:' + v, {
      label:v === 'unread' ? t('Непрочитанные', 'Unread') : t('Все треды', 'All threads'),
      q:v === 'unread' ? ['Что я пропустил?', 'What did I miss?'] : ['Что происходит в тредах?', 'What’s going on in the threads?'],
      sub:t('по всем перепискам · 14:25', 'across all chats · 14:25'),
      ps:[n ? t(`Непрочитанных сообщений — <b>${n}</b>. Вашего ответа ждут:`, `<b>${n}</b> unread messages. These need your answer:`) : t('Всё прочитано, но ответа всё ещё ждут:', 'All read, but these still need your answer:'),
        ul([t(`${ch('launch')}: Тимофею — «ок» на доступы. Сначала проверьте п. 9.1.`, `${ch('launch')}: Timofey’s access “ok”. Check clause 9.1 first.`),
          t(`${ch('launch')}: Валентине — отправлять ли план с плейсхолдером.`, `${ch('launch')}: Valentina — send the plan with a placeholder?`),
          t(`${ch('support')}: Чайтанья говорит, что Рави уже можно писать.`, `${ch('support')}: Chaitanya says you can tell Ravi.`),
          t(`${ch('dev')}: текст уведомления к релизу 4.13, с вчера.`, `${ch('dev')}: notification text for 4.13, since yesterday.`)])],
      cards:[chatCard('support'), chatCard('launch'), chatCard('dev')],
      next:[step(t('Начать с поддержки', 'Start with support'), t('клиент ждёт с утра.', 'the customer has waited since morning.'), 'chatopen', 'support'),
        step(t('Потом запуск', 'Then launch'), t('два вопроса к вам.', 'two questions for you.'), 'chatopen', 'launch')],
      sugg:[sg('Перескажи за утро', 'Recap the morning', 'Видеозаставка v2 принята, смета 510 тыс. ₽, NDA 7.2 закрыт, релиз 4.12 на проде, у клиента был сбой синка — уже чинится.', 'Video intro v2 accepted, budget ₽510k, NDA 7.2 closed, release 4.12 live, a customer sync outage that is now recovering.')],
    });
  };

  /* ---------- meetings ---------- */
  const EVX = {
    'ev-sync': () => t(`<b>Свежее:</b> в 14:24 ${who('chaitanya')} разобрал очередь, синк возвращается. Встреча — уже не тушить, а понять, выдержит ли новый лимит.`, `<b>Latest:</b> at 14:24 ${who('chaitanya')} cleared the queue, sync is returning. The meeting is no longer firefighting — it’s whether the new limit holds.`),
    'ev-legal': () => t(`<b>Свежее:</b> по словам ${who('timofey')}, 7.2 уже закрыт (14:20). Остаётся подтвердить 9.1.`, `<b>Latest:</b> per ${who('timofey')}, 7.2 is already closed (14:20). 9.1 still needs confirming.`),
    'ev-dana': () => t(`<b>Свежее:</b> дата и смета подтверждены, по спикерам один из двух (14:08).`, `<b>Latest:</b> date and budget confirmed; one of two speakers is in (14:08).`),
    'ev-design': () => t(`<b>Свежее:</b> в ${ch('design')} выбрали бейдж «−20%» и сумму за год — это стоит посмотреть на карточке тарифов.`, `<b>Latest:</b> ${ch('design')} picked a “−20%” badge and a yearly total — worth checking on the pricing card.`),
  };
  const LINK = { doc:l => docCard(l.id), task:l => taskCard(l.id), mail:l => mailCard(l.id), chat:l => chatCard(l.id), rec:l => callCard(l.id) };
  const meeting = id => {
    const e = event(id); if (!e) return null;
    const me = (S.rsvp && S.rsvp[id]) || (e.rs && e.rs.yakov);
    const others = (e.who || []).filter(p => p !== 'yakov');
    const when = evWhen(e);
    const ps = [`<b>${when.charAt(0).toUpperCase() + when.slice(1)}</b>${others.length ? ` · ${others.slice(0, 3).map(who).join(' ')}` : ''}. ${e.agenda ? esc(T(e.agenda)) : e.desc ? esc(T(e.desc)) : ''}`];
    if (me === 'wait') ps.push(t('<b>Вы ещё не ответили на приглашение.</b>', '<b>You haven’t replied to the invite yet.</b>'));
    if (EVX[id]) ps.push(EVX[id]());
    const past = e.d < 3 || (e.d === 3 && e.e <= 14.42);
    if (past && e.rec) {
      ps.push(head('Итог', 'Outcome') + ': ' + esc(T(e.rec.sum)));
      ps.push(ul((e.rec.actions || []).slice(0, 4).map(a => `${a.p === 'yakov' ? t('Вы', 'You') : esc(pn(a.p))}: ${esc(T(a.n))}`)));
    } else if (!past && e.prep) {
      if (e.prep.open && e.prep.open.length) ps.push(head('Открытые вопросы', 'Open questions') + ul(e.prep.open.map(x => esc(T(x)))));
    } else if (past) {
      ps.push(t('Записи и связанных материалов у этой встречи нет.', 'No recording or linked items for this meeting.'));
    } else if (!e.agenda && !e.desc) {
      ps.push(t('Повестки пока нет. Могу собрать её из связанных писем и задач, если они появятся.', 'No agenda yet. I can draft one from linked mail and tasks if they show up.'));
    }
    const cards = (e.links || []).map(l => LINK[l.k] && LINK[l.k](l)).filter(Boolean).slice(0, 4);
    const next = !past && e.prep ? (e.prep.last || []).map(x => step(t('Уже известно', 'Already known'), esc(T(x.t)), x.a, x.d)) : [];
    return R('ev:' + id, {
      label:T(e.title), q:!past ? ['Подготовь меня к этой встрече', 'Prep me for this meeting'] : e.rec ? ['Чем закончилась встреча?', 'How did the meeting go?'] : ['Что это была за встреча?', 'What was this meeting?'],
      sub:!past ? t('подготовка к встрече', 'meeting prep') : e.rec ? t('итоги встречи', 'meeting outcome') : t('прошедшая встреча', 'past meeting'), ps, cards, next, nextLead:t('Из прошлых обсуждений:', 'From earlier discussions:'),
      sugg:e.prep && e.prep.talk && !past ? [{ q:['Что мне сказать на встрече?', 'What should I bring up?'], a:[e.prep.talk.map(x => x[0]).join(' '), e.prep.talk.map(x => x[1]).join(' ')] }] : [],
    });
  };
  const calendar = () => {
    const view = S.calView || 'week', key = S.calDate || '2026-11-03', n = MOD.dNum ? MOD.dNum(key) : 3;
    let from = n, to = n;
    if (view === 'week' && MOD.dWeekStart) { from = MOD.dNum(MOD.dWeekStart(key)); to = from + 6; }
    else if (view === 'month' && MOD.dMonthStart) { from = MOD.dNum(MOD.dMonthStart(key)); to = MOD.dNum(MOD.dMonthAdd(MOD.dMonthStart(key), 1)) - 1; }
    if (from <= 3 && to >= 3) return R('cal', {
      label:MOD.calTitle ? MOD.calTitle(S) : t('Календарь', 'Calendar'),
      q:['Что у меня в календаре?', 'What’s on my calendar?'], sub:t('по расписанию · 14:25', 'your schedule · 14:25'),
      ps:[t(`Сегодня впереди ${ev('ev-sync', 'разбор синка в 15:00')} и ${ev('ev-landing-demo', 'демо лендинга в 16:30')}. После 17:00 свободно.`, `Still today: the ${ev('ev-sync', 'sync review at 15:00')} and the ${ev('ev-landing-demo', 'landing demo at 16:30')}. Free after 17:00.`),
        t(`Завтра ${ev('ev-design', 'дизайн-ревью в 11:00')} — <b>вы не ответили на приглашение</b> — и ${ev('ev-legal', 'юристы в 16:00')}. Без них не сдать песочницу ${ev('ev-sandbox', 'в четверг')}.`,
          `Tomorrow: ${ev('ev-design', 'design review at 11:00')} — <b>you haven’t RSVP’d</b> — and ${ev('ev-legal', 'legal at 16:00')}. ${ev('ev-sandbox', 'Thursday’s')} sandbox depends on the latter.`)],
      cards:[evCard('ev-sync'), evCard('ev-design'), evCard('ev-dana')],
      next:[step(t('Ответить на приглашение', 'RSVP'), t('дизайн-ревью завтра.', 'design review tomorrow.'), 'calev', 'ev-design'),
        step(t('Подготовиться к синку', 'Prep for the sync review'), t('есть свежие данные из поддержки.', 'there’s fresh news from support.'), 'calev', 'ev-sync')],
      /* no canned answer: answer() in app.js computes these from the live calendar */
      sugg:[{ q:['Найди свободный слот на завтра', 'Find a free slot tomorrow'] }, { q:['Что у меня в пятницу?', 'What do I have on Friday?'] }],
    });
    const list = [];
    for (let d = from; d <= to; d++) { const r = MOD.dayIndex && MOD.dayIndex(S).days.get(d); if (r) r.list.forEach(e => list.push(e)); }
    const timed = list.filter(e => !e.all).sort((a, b) => a.d - b.d || a.s - b.s);
    return R('cal', {
      label:MOD.calTitle ? MOD.calTitle(S) : t('Календарь', 'Calendar'),
      q:['Что в эти даты?', 'What’s on these dates?'], sub:t('по выбранным датам', 'selected dates'),
      ps:[timed.length ? t(`Встреч в этом диапазоне: <b>${timed.length}</b>. Первые из них:`, `Meetings in this range: <b>${timed.length}</b>. The first ones:`) : t('В эти даты встреч нет.', 'No meetings on these dates.')],
      cards:timed.slice(0, 4).map(e => card('cal', 'calev', e.id, esc(T(e.title)), evWhen(e))),
    });
  };

  /* ---------- files ---------- */
  const DOC = {
    'd-plan': () => ({
      ps:[t(`Осталось одно: состав спикеров. ${who('valentina')} получила первое подтверждение, второе ждёт до 16:00. Хронометраж заставки (4 с) она уже внесла.`,
          `One thing left: the presenter list. ${who('valentina')} has one confirmation, the second is due by 4pm. She already added the 4s intro timing.`),
        t(`Документ нужен в ${tk('t1')} и на ${ev('ev-dana', 'ревью с Даной в пятницу')}.`, `It feeds ${tk('t1')} and ${ev('ev-dana', 'Friday’s review with Dana')}.`)],
      cards:[taskCard('t1'), docCard('d-budget', t('Итого 510 000 ₽', 'Total ₽510,000')), mailCard('dana')],
      next:[step(t('Добавить спикеров', 'Add the presenters'), t('или плейсхолдер, если второй не ответит.', 'or a placeholder if the second is silent.'), 'chatopen', 'dm-valentina')],
    }),
    'd-budget': () => ({
      ps:[t(`Итого <b>510 000 ₽</b>, из них заставка 280 000 ₽. Эта же цифра — в письме Даны, в ${ch('dm-yulia')} и в итогах синка по метрикам: расхождений нет.`,
          `Total <b>₽510,000</b>, ₽280,000 of it the video intro. The same figure appears in Dana’s email, in ${ch('dm-yulia')} and in the metrics sync outcome: no mismatches.`),
        t(`Запас на скидку — около 20 тыс. ₽.`, `About ₽20k of room for a discount.`)],
      cards:[mailCard('dana'), evCard('ev-budget'), docCard('d-plan')],
    }),
    'd-press': () => ({
      ps:[t(`v3 от ${who('yulia')}. «Стратегический партнёр» заменили на «пилотный» по вашему комментарию. Анонс — 18 ноября в 10:00.`,
          `v3 by ${who('yulia')}. “Strategic partner” became “pilot partner” after your comment. Announcement Nov 18 at 10:00.`),
        t(`Не хватает цитаты Даны — ответ нужен до рассылки.`, `Dana’s quote is missing — needed before sending.`)],
      cards:[taskCard('t5'), evCard('ev-press'), chatCard('marketing')],
    }),
    'd-nda': () => ({
      ps:[t(`7.2 согласован: данные пилота храним 12 месяцев. По 9.1 финального текста ещё нет, а ${who('sam')} просил без него доступы не выдавать.`,
          `7.2 is agreed: pilot data kept 12 months. No final text on 9.1 yet, and ${who('sam')} asked not to grant access without it.`)],
      cards:[mailCard('sam'), chatCard('legal'), evCard('ev-legal')],
      next:[step(t('Уточнить 9.1', 'Clarify 9.1'), t('у Сэма.', 'with Sam.'), 'chatopen', 'dm-sam')],
    }),
    'd-sandbox': () => ({
      ps:[t(`Отдельный тенант уже создан, SSO сделан. Сдача — ${ev('ev-sandbox', 'в четверг в 14:00')}; держит только NDA.`,
          `The isolated tenant exists and SSO is done. Handoff ${ev('ev-sandbox', 'Thursday at 14:00')}; only the NDA holds it.`)],
      cards:[docCard('d-testdata'), docCard('d-nda'), callCard('standup')],
    }),
    'd-offbudget': () => ({
      ps:[t(`Итого <b>295 000 ₽</b>, ждёт вашего утверждения. Бронь на 9–10 человек и клиента уже собирают в ${ch('offsite')}.`,
          `Total <b>₽295,000</b>, awaiting your approval. Rooms for 9–10 people and a client are being booked in ${ch('offsite')}.`)],
      cards:[docCard('d-agenda'), docCard('d-logistics'), chatCard('offsite')],
    }),
  };
  const docBrief = id => {
    const n = node(id); if (!n || n.type === 'folder') return null;
    const recap = esc(T(MOD.docRecap(id)));
    let own = DOC[id] && DOC[id]();
    if (!own) {
      const l = n.link, m = l && { task:taskCard, mail:mailCard, event:evCard, chat:chatCard, call:() => callCard('standup') }[l.k];
      own = { ps:[recap, t(`Ведёт ${n.owner === 'yakov' ? 'вы' : who(n.owner)}.`, `Owned by ${n.owner === 'yakov' ? 'you' : who(n.owner)}.`)], cards:m ? [m(l.id)] : [] };
    }
    return R('doc:' + id, Object.assign({ label:T(n.name), q:['Что важного в этом документе?', 'What matters in this document?'], sub:t('кратко по файлу', 'file brief') }, own, {
      sugg:[{ q:['Сделай выжимку', 'Summarize it'], a:MOD.docRecap(id) },
        sg('С чем он связан?', 'What is it linked to?', 'Связанные задачи, письма и встречи — в карточках выше.', 'Linked tasks, emails and meetings are in the cards above.')],
    }));
  };
  const FOLDER = {
    'f-q4': () => ({
      ps:[t(`Две подпапки: презентация с PR и пилот Northpeak. К пятнице должны быть готовы ${doc('d-plan', 'план')} и ${doc('d-deck', 'слайды')}, к четвергу — песочница.`,
          `Two subfolders: Launch & PR and the Northpeak pilot. The ${doc('d-plan', 'plan')} and ${doc('d-deck', 'slides')} are due Friday, the sandbox Thursday.`)],
      cards:[docCard('d-plan'), docCard('d-budget'), docCard('d-nda')],
    }),
    'f-pr': () => ({
      ps:[t(`Всё для Даны и анонса 18 ноября. В ${doc('d-plan', 'плане')} не хватает спикеров, в ${doc('d-deck', 'слайдах')} — дат, в ${doc('d-press', 'пресс-ките')} — цитаты Даны.`,
          `Everything for Dana and the Nov 18 announcement. The ${doc('d-plan', 'plan')} lacks presenters, the ${doc('d-deck', 'slides')} lack dates, the ${doc('d-press', 'press kit')} lacks Dana’s quote.`)],
      cards:[docCard('d-plan'), docCard('d-deck'), docCard('d-press')],
    }),
    'f-np': () => ({
      ps:[t(`Пилот на 40 человек, старт в понедельник. Блокер один — ${doc('d-nda', 'NDA, п. 9.1')}. ${doc('d-testdata', 'Тестовые данные')} импортируем до среды.`,
          `A 40-seat pilot starting Monday. One blocker: ${doc('d-nda', 'NDA clause 9.1')}. ${doc('d-testdata', 'Test data')} gets imported by Wednesday.`)],
      cards:[docCard('d-sandbox'), docCard('d-nda'), evCard('ev-sandbox')],
    }),
    'f-ds': () => ({
      ps:[t(`${doc('d-onb', 'Онбординг')} идёт на ревью ${ev('ev-design', 'завтра в 11:00')}. ${doc('d-price', 'Спека тарифов')} ждёт бейджа «−20%» и суммы за год.`,
          `${doc('d-onb', 'Onboarding')} goes to review ${ev('ev-design', 'tomorrow at 11:00')}. The ${doc('d-price', 'pricing spec')} needs the “−20%” badge and yearly total.`)],
      cards:[docCard('d-onb'), docCard('d-price'), docCard('d-comp')],
    }),
    'f-off': () => ({
      ps:[t(`Выезд 21–22 ноября. Отель и трансфер подтверждены, ${doc('d-offbudget', 'бюджет 295 тыс. ₽')} ждёт вас, в ${doc('d-agenda', 'повестке')} переносят разбор Q4 на утро.`,
          `Offsite Nov 21–22. Hotel and transfer confirmed; the ${doc('d-offbudget', '₽295k budget')} awaits you; the ${doc('d-agenda', 'agenda')} moves the Q4 review to the morning.`)],
      cards:[docCard('d-offbudget'), docCard('d-agenda'), docCard('d-logistics')],
    }),
  };
  const files = () => {
    if (S.fileId) { const d = docBrief(S.fileId); if (d) return d; }
    const n = S.folderId && node(S.folderId);
    const common = [sg('Сверь смету с планом', 'Check the estimate against the plan', 'Сходится: в смете 510 тыс. ₽, заставка 280 тыс. ₽ — как в письме Даны и переписке с Юлией.', 'They match: ₽510k total, ₽280k intro — same as Dana’s email and the chat with Yulia.'),
      sg('Что ждёт моего решения?', 'What waits for my decision?', 'Бюджет выезда на 295 тыс. ₽ и состав спикеров в плане запуска.', 'The ₽295k offsite budget and the presenter list in the launch plan.')];
    if (n) {
      const own = FOLDER[S.folderId] ? FOLDER[S.folderId]() : { ps:[t('Откройте файл — покажу, с какими задачами, письмами и встречами он связан.', 'Open a file and I’ll show the tasks, emails and meetings linked to it.')] };
      return R('folder:' + S.folderId, Object.assign({ label:T(n.name), q:['Что в этой папке?', 'What’s in this folder?'], sub:t('кратко по папке', 'folder brief'), sugg:common }, own));
    }
    return R('files', {
      label:t('Файлы', 'Files'),
      q:['Что изменилось в файлах?', 'What changed in files?'], sub:t('по файлам · 14:25', 'your files · 14:25'),
      ps:[t(`Сегодня обновляли ${doc('d-plan', 'план запуска')} (14:24), ${doc('d-press', 'пресс-кит')} и ${doc('d-budget', 'смету')}. Все три — для ответа Дане и анонса.`,
          `Updated today: the ${doc('d-plan', 'launch plan')} (14:24), the ${doc('d-press', 'press kit')} and the ${doc('d-budget', 'estimate')} — all for Dana and the announcement.`),
        t(`Отдельно вашего решения ждёт ${doc('d-offbudget', 'бюджет выезда')}.`, `Separately, the ${doc('d-offbudget', 'offsite budget')} waits for your decision.`)],
      cards:[docCard('d-plan'), docCard('d-press'), docCard('d-budget'), docCard('d-offbudget')],
      sugg:common,
    });
  };

  /* ---------- calls ---------- */
  const SINCE = {
    standup: () => ({
      ps:[t(`<b>С утра изменилось:</b> юристы вернули NDA (7.2 закрыт, 9.1 не подтверждён), ${who('yulia')} залила пресс-кит v3, стейджинг лендинга назначен на 19:00.`,
          `<b>Since the call:</b> legal returned the NDA (7.2 closed, 9.1 unconfirmed), ${who('yulia')} uploaded press kit v3, landing staging is set for 19:00.`)],
      next:[step(t('Проверить 9.1', 'Check 9.1'), t('от него зависят доступы из первой задачи.', 'the first task depends on it.'), 'chatopen', 'dm-sam'),
        step(t('В 19:00 — стейджинг', 'Staging at 19:00'), t('посмотреть лендинг.', 'review the landing page.'), 'chatopen', 'launch')],
    }),
    review: () => ({
      ps:[t(`<b>После звонка:</b> ${who('timofey')} прислал ${ml('timofey', 'вычитку тарифов')}, в ${ch('design')} выбрали бейдж «−20%». Повторное ревью — ${ev('ev-design', 'завтра в 11:00')}.`,
          `<b>Since the call:</b> ${who('timofey')} sent the ${ml('timofey', 'pricing proofread')}, ${ch('design')} picked the “−20%” badge. Follow-up review ${ev('ev-design', 'tomorrow at 11:00')}.`)],
      next:[step(t('Ответить на приглашение', 'RSVP'), t('на завтрашнее ревью.', 'for tomorrow’s review.'), 'calev', 'ev-design')],
    }),
    client: () => ({
      ps:[t(`<b>С 30 октября:</b> песочница с SSO собрана, смета на заставку есть, по NDA закрыт 7.2. Не хватает 9.1 и второго спикера — оба обещаны до пятницы.`,
          `<b>Since Oct 30:</b> the SSO sandbox is built, the intro estimate is in, NDA 7.2 is closed. Missing: 9.1 and the second speaker — both promised by Friday.`)],
      next:[step(t('Ревью с Даной', 'Review with Dana'), t('пятница, 11:00.', 'Friday 11:00.'), 'calev', 'ev-dana')],
    }),
  };
  const callBrief = id => {
    const c = (MOD.CALLS_LIST || []).find(x => x.id === id) || curCall(); if (!c) return null;
    const own = SINCE[c.id] ? SINCE[c.id]() : { ps:[] };
    const lines = f => [0, 1].map(i => (c.tasks || []).map(k => f(k, i)).join('; ') + '.');
    return R('call:' + c.id, Object.assign({ label:`${T(c.title)} · ${T(c.date).split(' ').slice(0, 2).join(' ').replace(/,$/, '')}`, q:['Что решили и что изменилось с тех пор?', 'What was decided, and what changed since?'], sub:t('по транскрипту звонка', 'from the call transcript') }, own, {
      sugg:[{ q:['Кто за что отвечает?', 'Who owns what?'], a:lines((k, i) => `${pn(k.p)} — ${k.n[i].toLowerCase()}`) },
        { q:['Какие сроки назвали?', 'What deadlines were mentioned?'], a:lines((k, i) => `${k.n[i]}: ${k.due[i]}`) }],
    }));
  };

  /* ---------- which context is this ---------- */
  if (ref) {
    const id = ref.id;
    const hit = ref.type === 'task' ? task(id) : ref.type === 'ev' ? meeting(id) : ref.type === 'mail' ? mail(id) : ref.type === 'doc' ? docBrief(id)
      : ref.type === 'call' ? callBrief(id) : chatRoom(String(id).split(':')[0]);
    if (hit) return hit;
  }
  switch (S.section) {
    case 'home': return null;
    case 'tasks': return taskList();
    case 'cal': return calendar();
    case 'files': return files();
    case 'calls': return callBrief(curCall().id);
    case 'chat': return ['threads', 'unread', 'rem'].includes(S.chatView) ? chatView(S.chatView) : chatRoom(S.chatId) || chatView('unread');
    default: {
      const dr = (S.drafts || []).find(x => x.id === S.mailOpen);
      if (dr) return R('mail:' + dr.id, { label:T(dr.subj) || t('Черновик', 'Draft'), q:['Помоги с черновиком', 'Help me with this draft'], sub:t('по черновику', 'this draft'),
        ps:[t('Вижу черновик. Могу дописать, сократить или проверить факты по задачам и переписке.', 'I can see the draft. I can finish it, shorten it, or check facts against tasks and threads.')],
        sugg:[sg('Проверь факты', 'Check the facts', 'Актуальные цифры: анонс 18 ноября, смета 510 тыс. ₽ (заставка 280), пилот на 40 человек со стартом в понедельник.', 'Current facts: announcement Nov 18, budget ₽510k (intro ₽280k), a 40-seat pilot starting Monday.')] });
      return (S.mailOpen && mail(S.mailOpen)) || mailList();
    }
  }
};
