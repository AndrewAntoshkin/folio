(() => {
'use strict';
const Q = new URLSearchParams(location.search);
let lang = Q.get('lang') === 'en' ? 'en' : 'ru';
document.documentElement.lang = lang;
const t = (ru, en) => lang === 'en' ? en : ru;
const T = x => Array.isArray(x) ? (lang === 'en' ? x[1] : x[0]) : x;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);

/* ---------- icons ---------- */
const P = {
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  chat:'<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
  tasks:'<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  spark:'<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 16.5v3M17.5 18h3"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  dots:'<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
  download:'<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>',
  settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  chl:'<path d="M14.5 6l-6 6 6 6"/>', chr:'<path d="M9.5 6l6 6-6 6"/>', chd:'<path d="M6 9.5l6 6 6-6"/>', chu:'<path d="M6 14.5l6-6 6 6"/>',
  side:'<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M9.5 5v14"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  inbox:'<path d="M4 13l2-7h12l2 7v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 13h5l1 2h4l1-2h5"/>',
  star:'<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.8 5.4-.7z"/>',
  draft:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5"/>',
  send:'<path d="M21 4L10 14M21 4l-6.5 17-3.5-7-7-3.5z"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
  users:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="10" r="2.3"/><path d="M16.5 14.5a4.5 4.5 0 0 1 4.5 4.5"/>',
  ban:'<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  trash:'<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',
  filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',
  layout:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M4 10h16"/>',
  clip:'<path d="M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 5 5l-8 8a1.7 1.7 0 0 1-2.5-2.5l7.5-7.5"/>',
  up:'<path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/>',
  hash:'<path d="M9.5 4l-2 16M16.5 4l-2 16M4 9h16.5M3.5 15H20"/>',
  tag:'<path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9z"/><circle cx="8" cy="8" r="1.2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
  flag:'<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>',
  box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  eye:'<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  timer:'<circle cx="12" cy="13.5" r="7"/><path d="M12 10v4l2 2M9.5 3h5"/>',
  check:'<path d="M5.5 12.5l4 4L18.5 8"/>',
  reply:'<path d="M9 8L4 13l5 5M4 13h10a6 6 0 0 1 6 6"/>',
  fwd:'<path d="M15 8l5 5-5 5M20 13H10a6 6 0 0 0-6 6"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>',
  build:'<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 20v-3h4v3"/>',
  arrow:'<path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/>',
  copy:'<rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M5 15V7a2 2 0 0 1 2-2h8"/>',
  lib:'<path d="M5 4h4v16H5zM11 4h4v16h-4zM17.5 5.5l3 .8-3.5 13.7-3-.8z"/>',
  list:'<path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
  doc:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  xls:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9.5 12.5l5 5M14.5 12.5l-5 5"/>',
  sort:'<path d="M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3"/>',
  stack:'<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  kanban:'<rect x="4" y="5" width="6" height="14" rx="1.5"/><rect x="14" y="5" width="6" height="9" rx="1.5"/>',
  chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
};
const ic = (n, s = 16, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${extra}>${P[n] || ''}</svg>`;
const playIc = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>`;
const pauseIc = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>`;

/* ---------- data ---------- */
const PEOPLE = {
  yakov:['Яков','Yakov','av-yakov'], timofey:['Тимофей','Timofey','av-timofey'], yulia:['Юлия','Yulia','av-yulia'],
  valentina:['Валентина','Valentina','av-valentina'], dana:['Дана Уитфилд','Dana Whitfield','av-dana'],
  ravi:['Рави Мехта','Ravi Mehta','av-ravi'], lena:['Лена Ортис','Lena Ortiz','av-lena'], ellen:['Эллен Парк','Ellen Park','av-ellen'],
  marcus:['Маркус Белл','Marcus Bell','av-marcus'], owen:['Оуэн Харт','Owen Hart','av-owen'],
  chaitanya:['Чайтанья','Chaitanya','av-chaitanya'], sam:['Сэм Окафор','Sam Okafor','av-sam'],
};
const pn = id => T(PEOPLE[id]);
const av = (id, s = 20) => `<img class="av s${s}" src="assets/${PEOPLE[id][2]}.jpg" alt="" loading="lazy">`;
const mono = (txt, s = 28, sq = false) => `<span class="mono${sq ? ' sq' : ''}" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px">${esc(txt)}</span>`;

const TAGS = {
  clients:['клиенты','clients','#22c55e'], launch:['запуск','launch','#4c8df6'], q4:['Q4','Q4','#4c8df6'],
  design:['дизайн','design','#8b5cf6'], support:['поддержка','support','#14b8a6'], contracts:['договоры','contracts','#ec4899'],
  urgent:['срочно','urgent','#ef4444'], bug:['баг','bug','#ef4444'], partners:['партнёры','partners','#94a3b8'],
  finance:['финансы','finance','#f59e0b'], product:['продукт','product','#f59e0b'], press:['пресса','press','#f59e0b'],
  team:['команда','team','#94a3b8'], dev:['разработка','dev','#14b8a6'], hiring:['найм','hiring','#ec4899'],
  news:['рассылки','newsletters','#94a3b8'],
};
const tag = k => `<span class="tag"><i style="background:${TAGS[k][2]}"></i>${T(TAGS[k])}</span>`;

const PROJ = { q4:['Запуск Q4','Launch Q4'], plat:['Платформа','Platform'], trip:['Выезд','Offsite'] };
const PRIOS = [['urgent', 'Срочные', 'Urgent'], ['high', 'Высокие', 'High'], ['med', 'Средние', 'Medium'], ['low', 'Низкие', 'Low']];
const prioName = p => ({ urgent:t('Срочный','Urgent'), high:t('Высокий','High'), med:t('Средний','Medium'), low:t('Низкий','Low') }[p]);
const stName = s => ({ todo:t('Не начата','Not started'), prog:t('В работе','In progress'), rev:t('На проверке','In review'), done:t('Готово','Done') }[s]);

let seq = 150;
const mk = (n, o) => Object.assign({ id: 't' + (++seq), key: 'GAR-' + seq, n, prio:'med', st:'todo', day:7, proj:'q4', as:['yakov'], tags:[], upd:['Вчера','Yesterday'], by:'other', est:['2 часа','2 hours'], sub:[], act:[], watchers:['timofey','yulia'] }, o);
const TASKS0 = [
  { id:'t1', key:'GAR-142', n:['Отправить Дане план запуска','Send Dana the launch plan'], prio:'urgent', st:'todo', day:4, proj:'q4', as:['yakov'], tags:['clients','q4'], upd:'15:00', by:'yakov', est:['4 часа','4 hours'], watchers:['timofey','yulia','valentina'], src:{ type:'mail', id:'dana' },
    desc:['Дана просит прислать итоговый план запуска Q4 до встречи в пятницу. Нужно собрать в одном документе даты анонса, бюджет на видеозаставку и список выступающих на презентации для партнёров.','Dana asks for the final Q4 launch plan before Friday\'s meeting. Put the announcement dates, the video intro budget and the list of presenters for the partner presentation in a single document.'],
    sub:[{ n:['Собрать даты анонса и дедлайны','Collect announcement dates and deadlines'], d:['3 нояб.','Nov 3'], p:'timofey', done:true },{ n:['Свести бюджет на видеозаставку','Reconcile video intro budget'], d:['3 нояб.','Nov 3'], p:'yulia', done:true },{ n:['Согласовать состав выступающих','Confirm the list of presenters'], d:['4 нояб.','Nov 4'], p:'valentina', done:false },{ n:['Отправить план Дане','Send the plan to Dana'], d:['4 нояб.','Nov 4'], p:'yakov', done:false }],
    act:[{ p:'timofey', time:'13:40', text:['Юлия обещала прислать смету до обеда — вставлю в бюджет, как придёт.','Yulia promised to send the estimate before lunch — I\'ll drop it into the budget once it arrives.'] },{ p:'yakov', time:'13:52', text:['Принято. Дана ждёт до пятницы, так что смета нужна сегодня.','Got it. Dana needs it by Friday, so we need the estimate today.'] }] },
  { id:'t2', key:'GAR-139', n:['Исправить синк календаря','Fix calendar sync'], prio:'urgent', st:'rev', day:5, proj:'plat', as:['chaitanya','timofey'], tags:['bug','clients'], upd:'14:00', by:'other' },
  { id:'t3', key:'GAR-131', n:['Исправить оплату на тарифах','Fix billing on the pricing page'], prio:'high', st:'prog', day:6, proj:'q4', as:['timofey'], tags:['bug','finance','product'], upd:'14:00', by:'yakov' },
  { id:'t4', key:'GAR-133', n:['Обновить тексты на странице тарифов','Update copy on the pricing page'], prio:'high', st:'todo', day:6, proj:'q4', as:['timofey'], tags:['q4'], upd:'13:00', by:'other' },
  { id:'t5', key:'GAR-136', n:['Финальная вычитка пресс-кита','Final proofread of the press kit'], prio:'high', st:'todo', day:7, proj:'q4', as:['yulia','yakov'], tags:['q4'], upd:'12:00', by:'yakov' },
  { id:'t6', key:'GAR-128', n:['Лимиты на воркеры синхронизации','Sync worker limits'], prio:'med', st:'rev', day:9, proj:'plat', as:['chaitanya'], tags:['bug'], by:'other' },
  { id:'t7', key:'GAR-124', n:['Видеозаставка для запуска','Launch video intro'], prio:'med', st:'prog', day:10, proj:'q4', as:['timofey'], tags:['q4','design'], by:'yakov' },
  { id:'t8', key:'GAR-120', n:['Повестка выезда команды','Team offsite agenda'], prio:'med', st:'todo', day:12, proj:'trip', as:['valentina'], tags:[], by:'other' },
  { id:'t9', key:'GAR-121', n:['Пригласить двух клиентов на выезд','Invite two clients to the offsite'], prio:'med', st:'prog', day:13, proj:'trip', as:['valentina'], tags:['clients'], by:'other' },
  { id:'t10', key:'GAR-117', n:['Обновить скриншоты в документации','Update screenshots in the docs'], prio:'low', st:'done', day:3, proj:'plat', as:['yulia'], tags:['product'], upd:'11:20', by:'other' },
  { id:'t11', key:'GAR-115', n:['Архивировать черновики пресс-кита','Archive press kit drafts'], prio:'low', st:'todo', day:14, proj:'q4', as:['yakov'], tags:['press'], by:'yakov' },
].map(o => Object.assign({ est:['2 часа','2 hours'], sub:[], act:[], watchers:['timofey','yulia'], upd:['Вчера','Yesterday'] }, o));

const CALL_TASKS = [
  { n:['Выдать доступы к песочнице','Grant sandbox access'], short:['Выдать доступы к песочнице','Grant sandbox access'], due:['чт','Thu'], day:5, p:'timofey', ts:21, q:['«Доступы отправлю, как только юристы согласуют»','"I\'ll send the access as soon as legal signs off"'] },
  { n:['Обновить пресс-кит и дату релиза','Update press kit and release date'], due:['сегодня','today'], day:3, p:'yulia', ts:38, q:['«Сегодня обновляю пресс-кит»','"Updating the press kit today"'] },
  { n:['Выложить лендинг на стейджинг','Deploy the landing page to staging'], due:['сегодня','today'], day:3, p:'valentina', ts:52, q:['«Сегодня вечером выложу на стейджинг»','"I\'ll push it to staging tonight"'] },
];

const UTT = [
  { p:'yakov', ts:12, text:['Всем доброе утро. Сначала один вопрос: песочница для Northpeak готова?','Good morning everyone. First question: is the sandbox for Northpeak ready?'] },
  { p:'timofey', ts:21, text:['Да, к четвергу будет готова, до старта пилота. Доступы отправлю, как только юристы согласуют.','Yes, it will be ready by Thursday, before the pilot starts. I\'ll send the access as soon as legal signs off.'] },
  { p:'yulia', ts:38, text:['Тогда я переношу пресс-релиз на 18-е и сегодня обновляю пресс-кит.','Then I\'m moving the press release to the 18th and updating the press kit today.'] },
  { p:'valentina', ts:52, text:['Текст лендинга финальный. Сегодня вечером выложу на стейджинг.','The landing page copy is final. I\'ll push it to staging tonight.'] },
  { p:'yakov', ts:69, text:['Отлично, тогда фиксируем: пилот стартует в понедельник, я вернусь к вам с датами.','Great, then we lock it in: the pilot starts on Monday, I\'ll get back to you with dates.'] },
];
const DUR = 1080;

const DANA_BODY = [
  'Привет!\n\nВот план запуска Q4. Посмотри, пожалуйста, до встречи — нужно решить три вопроса до пятницы:\n1. Дата публичного анонса: 18 или 25 ноября.\n2. Бюджет на видеозаставку — Юлия оценивает в 280 тыс. ₽.\n3. Кто выступает на презентации для партнёров.\n\nЕсли всё устраивает, подтверди до завтра — тогда я заберу слот на ревью у Тимофея.\n\nДана',
  'Hi!\n\nHere is the Q4 launch plan. Please take a look before we meet — there are three questions to settle by Friday:\n1. Public announcement date: November 18 or 25.\n2. Video intro budget — Yulia estimates it at ₽280k.\n3. Who presents at the partner presentation.\n\nIf everything works for you, please confirm by tomorrow — then I\'ll book the review slot with Timofey.\n\nDana',
];
const M = (id, p, s, pv, tags, time, un, more = 0, extra = {}) => Object.assign({ id, p, subj:s, prev:pv, tags, time, un, more, tab:'imp' }, extra);
const MAILS = [
  M('dana','dana',['План запуска Q4','Q4 launch plan'],['Вот план запуска. Посмотри, пожалуйста, до встречи','Here is the launch plan. Please take a look before we meet'],['launch','clients','urgent'],'14:24',false,1,{ full:true }),
  M('ravi','ravi',['Синк календаря остановился','Calendar sync has stopped'],['У нашей команды с утра не синхронизируются события','Events haven\'t been syncing for our team since this morning'],['support','clients','urgent'],'14:10',true),
  M('timofey','timofey',['Ревью страницы тарифов','Pricing page review'],['Оставил несколько комментариев к тексту, в основном мелочи','Left a few comments on the copy, mostly nitpicks'],['product','design'],'13:51',true),
  M('lena','lena',['Продление на 2027','2027 renewal'],['Хотим добавить 12 мест при продлении в следующем месяце','We\'d like to add 12 seats when we renew next month'],['clients','finance','urgent'],'13:12',false),
  M('ellen','ellen',['Выгрузка для аудита','Export for the audit'],['Можно ли выгрузить переписку по всем каналам за квартал?','Can we export conversations from all channels for the quarter?'],['support','clients','contracts'],'12:58',true),
  M('marcus','marcus',['Знакомство: Прия из Fieldnote','Intro: Priya from Fieldnote'],['Знакомлю вас: Прия делает продукт, который вам точно понравится','Introducing you: Priya builds a product you will definitely like'],['partners'],'12:40',false),
  M('valentina','valentina',['Итоги дизайн-ревью','Design review recap'],['Что решили на сегодняшнем ревью и какие вопросы остались','What we decided at today\'s review and which questions remain'],['design','product'],['Вчера','Yesterday'],false),
  M('owen','owen',['Добавляем места','Adding seats'],['Мы наняли трёх сотрудников. Как добавить их в тариф?','We hired three people. How do we add them to the plan?'],['support','clients','finance'],['Вчера','Yesterday'],false),
  M('valentina2','valentina',['Повестка выезда','Offsite agenda'],['Черновик повестки ноябрьского выезда, посмотри','Draft agenda for the November offsite, take a look'],['team'],['Вчера','Yesterday'],false),
  M('chaitanya','chaitanya',['Лимиты API','API limits'],['Подняли лимит для воркеров синхронизации, всё должно работать','We raised the limit for sync workers, everything should work'],['dev'],['Вчера','Yesterday'],false),
  M('sam','sam',['Правки в договоре','Contract edits'],['Приложил договор с нашими правками, остались два спорных пункта','Attached the contract with our edits, two points are still open'],['contracts','clients','finance'],['1 нояб.','Nov 1'],false,1),
  M('gabriel','x:Г',['Найм дизайнера','Hiring a designer'],['Предлагаем панель интервью и тестовое задание для кандидатов','Proposing an interview panel and a test assignment for candidates'],['hiring','design'],['1 нояб.','Nov 1'],false,0,{ name:['Габриэль','Gabriel'] }),
  M('noah','x:Н',['Итоги звонка с клиентом','Client call recap'],['Клиенту нужны SSO и песочница до старта пилота','The client needs SSO and a sandbox before the pilot starts'],['clients','product','dev'],['1 нояб.','Nov 1'],false,0,{ name:['Ноа Ким','Noah Kim'] }),
  M('yulia','yulia',['Видеозаставка v2','Video intro v2'],['Новая версия готова: короткое интро и новая концовка','The new version is ready: a shorter intro and a new ending'],['launch','design','press'],['30 окт.','Oct 30'],false),
  M('maria','x:М',['Счёт за октябрь','October invoice'],['Прикладываю счёт и акт, оплата до конца месяца','Attaching the invoice and act, payment is due by month end'],['finance'],['30 окт.','Oct 30'],false,0,{ name:['Мария Левина','Maria Levina'] }),
  M('darya','x:Д',['Приглашение на Product Camp','Invitation to Product Camp'],['Зовёт выступить с докладом про ассистентов, нужна тема до пятницы','Invites you to speak about assistants, topic needed by Friday'],['partners'],['29 окт.','Oct 29'],false,0,{ name:['Дарья Ким','Darya Kim'] }),
  M('timofey2','timofey',['Новые макеты онбординга','New onboarding mockups'],['Выложил обновлённые экраны, посмотри на выходных','Uploaded the updated screens, take a look over the weekend'],['design'],['29 окт.','Oct 29'],false),
  M('ellen2','ellen',['Вопрос по интеграции с Slack','Question about the Slack integration'],['Подскажите, как подключить несколько рабочих пространств?','How do we connect multiple workspaces?'],['support'],['28 окт.','Oct 28'],false),
  M('valentina3','valentina',['Опрос пользователей: итоги','User survey: results'],['Собрала ответы 42 человек, главное во вложении','Collected 42 responses, the highlights are attached'],['design','product'],['28 окт.','Oct 28'],false),
  M('gh','x:GH',['[folio] Pull request #482 merged','[folio] Pull request #482 merged'],['Тимофей влил «Fix pricing webhook retries» в main','Timofey merged "Fix pricing webhook retries" into main'],['news'],'13:40',true,0,{ tab:'oth', name:['GitHub','GitHub'], sq:1 }),
  M('figma','x:F',['Новый комментарий в «Тарифы v3»','New comment on "Pricing v3"'],['Юлия: «Можно сделать кнопку чуть заметнее?»','Yulia: "Could we make the button a bit more prominent?"'],['news'],'12:15',true,0,{ tab:'oth', name:['Figma','Figma'], sq:1 }),
  M('stripe','x:S',['Выплата 4 820 $ отправлена','Payout of $4,820 sent'],['Деньги поступят на счёт в течение 2 рабочих дней','The funds will arrive within 2 business days'],['news','finance'],'11:02',false,0,{ tab:'oth', name:['Stripe','Stripe'], sq:1 }),
  M('linear','x:L',['GAR-142 обновлена','GAR-142 was updated'],['Яков изменил приоритет на «Срочный»','Yakov changed the priority to "Urgent"'],['news'],['Вчера','Yesterday'],false,0,{ tab:'oth', name:['Linear','Linear'], sq:1 }),
  M('vercel','x:V',['Деплой staging готов','Staging deployment is ready'],['northpeak-landing · ветка main · 42 сек.','northpeak-landing · main branch · 42s'],['news'],['Вчера','Yesterday'],false,0,{ tab:'oth', name:['Vercel','Vercel'], sq:1 }),
  M('notion','x:N',['Недельный дайджест','Weekly digest'],['Что изменилось в ваших страницах за неделю','What changed across your pages this week'],['news'],['1 нояб.','Nov 1'],false,0,{ tab:'oth', name:['Notion','Notion'], sq:1 }),
];
const mfrom = m => m.name ? T(m.name) : pn(m.p);
const mavatar = (m, s) => m.p.startsWith('x:') ? mono(m.p.slice(2), s, !!m.sq) : av(m.p, s);

/* ---------- chats data ---------- */
const CHATS0 = [
  { id:'launch', type:'ch', name:['запуск','launch'], desc:['4 участника · Запуск Q4','4 members · Q4 Launch'], un:2, msgs:[
    { p:'yulia', time:'10:12', text:['Обновила видеозаставку v2 — сократила интро до 4 секунд и поправила финальный титр.','Updated video intro v2 — trimmed the intro to 4 seconds and fixed the end title.'], replies:[
      { p:'valentina', time:'10:15', text:['Смотрится намного бодрее! Поставила новый хронометраж в план запуска.','Feels way punchier! Updated the timing in the launch plan.'] },
      { p:'yakov', time:'10:17', text:['Отлично, отправляю смету вместе с планом Дане.','Great, sending the estimate with the plan to Dana.'] },
    ]},
    { p:'timofey', time:'10:18', text:['По песочнице Northpeak: сборка готова, жду финальный апрув юристов по NDA и сразу выдам доступы.','On the Northpeak sandbox: build is ready, waiting on final legal NDA sign-off before sending access.'], obj:{ type:'doc', id:'d-sandbox', label:['Документ · Требования к песочнице','Doc · Sandbox requirements'], meta:['Пилот Northpeak','Northpeak Pilot'] } },
    { p:'valentina', time:'10:26', text:['Лендинг с финальным текстом уйдёт на стейджинг сегодня к 19:00. Проверьте заодно план запуска для Даны — она ждёт до пятницы.','The landing page with final copy goes to staging at 19:00 today. Also check the launch plan for Dana — she needs it by Friday.'], obj:{ type:'task', id:'t1', label:['GAR-142 · Отправить Дане план запуска','GAR-142 · Send Dana the launch plan'], meta:['Срочный · Завтра','Urgent · Tomorrow'] }, replies:[
      { p:'timofey', time:'10:31', text:['Бюджет на видеозаставку подтверждён — 280 тыс. ₽.','Video intro budget is confirmed — ₽280k.'] },
    ]},
    { p:'garry', time:'10:27', text:['Связал тред с задачей GAR-142 и утренним стендапом. До пятницы осталось закрыть 2 подзадачи: состав выступающих и отправку плана Дане.','Linked this thread to GAR-142 and the morning standup. Two subtasks remain before Friday: presenters lineup and sending the plan to Dana.'], acts:[{ a:'opentask', d:'t1', label:['Открыть GAR-142','Open GAR-142'] }, { a:'mopen', d:'dana', label:['Письмо Даны','Dana\'s email'] }, { a:'fdoc', d:'d-plan', label:['План запуска Q4','Q4 Launch Plan'] }] },
  ]},
  { id:'design', type:'ch', name:['дизайн','design'], desc:['5 участников · UI и макеты','5 members · UI & mocks'], un:0, msgs:[
    { p:'valentina', time:'09:15', text:['Залила обновлённые экраны онбординга и поправила отступы в карточке тарифов.','Pushed updated onboarding screens and tightened spacing on the pricing card.'], obj:{ type:'doc', id:'d-onb', label:['Документ · Экраны онбординга','Doc · Onboarding screens'], meta:['Дизайн-система','Design System'] } },
    { p:'timofey', time:'09:24', text:['Супер, забираю в ветку release/q4. Скриншоты для доков Юлия уже обновила.','Great, pulling into release/q4. Yulia already refreshed the docs screenshots.'] },
  ]},
  { id:'support', type:'ch', name:['поддержка','support'], desc:['6 участников · Клиенты','6 members · Customers'], un:1, msgs:[
    { p:'ravi', time:'14:11', text:['У нашей команды с утра перестал синкаться календарь — дублирую сюда из почты.','Our team\'s calendar sync stopped this morning — cross-posting here from email.'], obj:{ type:'mail', id:'ravi', label:['Письмо · Синк календаря остановился','Email · Calendar sync stopped'], meta:['Рави Мехта · 14:10','Ravi Mehta · 14:10'] } },
    { p:'chaitanya', time:'14:16', text:['Поднял лимиты на воркерах, проверяю логи. Отпишусь через 15 минут.','Bumped worker limits, checking logs. Will report back in 15 min.'] },
  ]},
  { id:'northpeak', type:'ch', name:['northpeak-пилот','northpeak-pilot'], desc:['3 участника · Пилот','3 members · Pilot'], un:0, msgs:[
    { p:'yakov', time:'11:05', text:['Фиксируем: старт пилота в понедельник, стенд сдаём в четверг.','Locked in: pilot kicks off Monday, sandbox ships Thursday.'], obj:{ type:'call', ts:69, label:['Звонок · Утренний стендап (1:09)','Call · Morning standup (1:09)'], meta:['3 ноября · 4 спикера','Nov 3 · 4 speakers'] } },
  ]},
  { id:'dm-timofey', type:'dm', p:'timofey', status:'on', msgs:[
    { p:'timofey', time:'13:41', text:['Как юристы отпишутся по Northpeak, сразу кину сюда и обновлю задачу.','As soon as legal signs off on Northpeak, I\'ll ping you here and update the task.'] },
  ]},
  { id:'dm-yulia', type:'dm', p:'yulia', status:'on', msgs:[
    { p:'yulia', time:'12:30', text:['Смету на видеозаставку отправила Тимофею, 280 тыс. ₽ укладываемся.','Sent the video intro estimate to Timofey — ₽280k fits the budget.'], obj:{ type:'doc', id:'d-budget', label:['Таблица · Смета Q4.xlsx','Sheet · Q4 Estimate.xlsx'], meta:['510 000 ₽ итого','₽510k total'] } },
  ]},
  { id:'dm-valentina', type:'dm', p:'valentina', status:'away', msgs:[
    { p:'valentina', time:'11:48', text:['Повестка ноябрьского выезда почти готова, глянешь до вечера?','November offsite agenda is almost ready — can you review before tonight?'], obj:{ type:'doc', id:'d-agenda', label:['Документ · Повестка выезда','Doc · Offsite agenda'], meta:['Выезд команды','Team Offsite'] } },
  ]},
  { id:'dm-dana', type:'dm', p:'dana', status:'on', msgs:[
    { p:'dana', time:'14:25', text:['Отправила на почту план запуска Q4 и смету — если всё ок, давай заберём слот у Тимофея завтра.','Emailed the Q4 launch plan and estimate — if it looks good, let\'s grab Timofey\'s slot tomorrow.'], obj:{ type:'mail', id:'dana', label:['Письмо · План запуска Q4','Email · Q4 launch plan'], meta:['Дана Уитфилд · 14:24','Dana Whitfield · 14:24'] } },
  ]},
];

const MOD = window.GARRY_MODS || {};

/* ---------- state ---------- */
const S = {
  section:'home', garryOpen:false, drawer:null, mailOpen:null, mailTab:'imp', mailFolder:'inbox', taskFilter:'all', callFilter:'all',
  homeFilter:'today', chatId:'launch', chatFilter:'all', chatThread:null,
  projOpen:true, projFilter:null, tabs:['home'],
  starred:{ dana:true, ravi:true }, archived:{}, trashed:{},
  drafts:[{ id:'dr1', to:'timofey@northpeak.com', subj:['NDA Northpeak — финальные правки','Northpeak NDA — final edits'], body:['Тимофей, пришли статус от юристов до 16:00, чтобы мы успели сдать песочницу в четверг.','Timofey, send the legal update by 16:00 so we ship the sandbox on Thursday.'], time:['13:15','13:15'] }],
  sentMsgs:[{ id:'s1', to:'Дана Уитфилд', subj:['Re: Слот на презентацию для партнёров','Re: Partner presentation slot'], body:['Дана, держим слот в пятницу 11:00, план и смету дособерём до четверга.','Dana, holding Friday 11:00, we will finish the plan and estimate by Thursday.'], time:['Вчера','Yesterday'] }],
  spotOpen:false, spotQ:'', spotTab:'all', spotIdx:0,
  cur:14, playing:false, picks:[true,true,true], created:false, badge:0,
  tasks:TASKS0.map(x => ({ ...x, sub:x.sub.map(s => ({ ...s })), act:[...x.act] })),
  chats:CHATS0.map(c => ({ ...c, msgs:c.msgs.map(m => ({ ...m, replies:m.replies ? m.replies.map(r => ({ ...r })) : [] })) })),
  fresh:new Set(), collapsed:{}, adding:false, addingSub:false, drPop:null,
  callTab:'transcript', callCreated:{}, callPicks:{}, trSearchOpen:false, trSearch:'',
  chatCall:[{ w:'u', text:['Какие сроки назвали?','What deadlines were mentioned?'] }, { w:'g', text:['Три срока: стенд для Northpeak — к четвергу, пресс-релиз — 18-го, лендинг на стейджинге — сегодня вечером.','Three deadlines: the Northpeak sandbox — by Thursday, the press release — the 18th, the landing page on staging — tonight.'], stamps:[21,38,52] }],
  chatGen:[], replies:{}, events:[], mailTaskDone:{}, sbOpen:window.innerWidth > 1020,
};
if (MOD.ensureState) MOD.ensureState(S);
const isMobileish = () => window.innerWidth <= 1020;
const curCall = () => (MOD.CALLS_LIST && MOD.CALLS_LIST.find(c => c.id === S.callId)) || (MOD.CALLS_LIST && MOD.CALLS_LIST[0]) || { id:'standup', title:['Утренний стендап','Morning standup'], date:['3 ноября 2026','November 3, 2026'], time:'9:48', dur:1080, durLabel:['18 мин','18 min'], speakers:['timofey','yulia','valentina'], summary:[], tasks:CALL_TASKS, utt:UTT };
const modCtx = (extra) => Object.assign({ S, lang, t, T, esc, ic, av, pn, tag, sbHead }, extra || {});

/* history */
const snap = () => JSON.stringify([S.section, S.drawer, S.mailOpen, S.garryOpen, S.taskFilter, S.mailFolder, S.mailTab, S.chatId, S.folderId, S.fileId, S.calEvent, S.callId, S.projFilter]);
const apply = j => { [S.section, S.drawer, S.mailOpen, S.garryOpen, S.taskFilter, S.mailFolder, S.mailTab, S.chatId, S.folderId, S.fileId, S.calEvent, S.callId, S.projFilter] = JSON.parse(j); };
let hist = [snap()], hi = 0;
function nav(patch) {
  Object.assign(S, patch);
  if (S.section === 'tasks') S.badge = 0;
  if (!S.tabs.includes(S.section)) S.tabs = [...S.tabs, S.section].slice(-5);
  const n = snap();
  if (n !== hist[hi]) { hist = hist.slice(0, hi + 1); hist.push(n); hi++; }
  render();
}
function go(d) { const n = hi + d; if (n < 0 || n >= hist.length) return; hi = n; apply(hist[hi]); if (S.section === 'tasks') S.badge = 0; render(); }

/* ---------- helpers ---------- */
const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dueLabel = (d, done) => {
  if (!done) { if (d === 3) return t('Сегодня','Today'); if (d === 4) return t('Завтра','Tomorrow'); }
  return t(d + ' нояб.', 'Nov ' + d);
};
const plural = n => lang === 'en' ? (n === 1 ? 'task' : 'tasks') : (n === 1 ? 'задачу' : (n >= 2 && n <= 4 ? 'задачи' : 'задач'));
const createLabel = n => lang === 'en' ? `Create ${n} ${plural(n)}` : `Создать ${n} ${plural(n)}`;
const taskById = id => S.tasks.find(x => x.id === id);

/* ---------- toast ---------- */
let toastTimer;
function toast(msg, action) {
  const el = $('#toast');
  el.innerHTML = `<span class="ck">${ic('check', 11, 'stroke-width="2.4"')}</span><span>${esc(msg)}</span>${action ? `<button data-a="${action.a}" ${action.d ? `data-d="${esc(action.d)}"` : ''}>${esc(action.label)}</button>` : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

/* ---------- render: titlebar / rail ---------- */
function tabMeta(s) {
  const ch = S.chats.find(c => c.id === S.chatId);
  const chatTitle = ch ? (ch.type === 'ch' ? '#' + T(ch.name) : pn(ch.p)) : t('Чаты','Chats');
  const fdoc = S.fileId && MOD.findNode ? MOD.findNode(S, S.fileId) : null;
  return {
    home:[t('Главная','Home'), 'home'],
    files:[fdoc && fdoc.node ? T(fdoc.node.name) : t('Файлы','Files'), 'folder'],
    chat:[chatTitle, 'chat'],
    calls:[T(curCall().title), 'phone'],
    tasks:[S.projFilter ? T(PROJ[S.projFilter]) : t('Задачи','Tasks'), 'tasks'],
    cal:[t('Календарь','Calendar'), 'cal'],
    mail:[t('Почта','Mail'), 'mail']
  }[s] || [t('Главная','Home'), 'home'];
}
function renderTb() {
  const tabHtml = S.tabs.map(s => {
    const [lbl, icn] = tabMeta(s);
    const on = s === S.section;
    return `<div class="tab ${on ? '' : 'off'}" data-a="sec" data-d="${s}">${ic(icn, 14)}<span>${esc(lbl)}</span>${S.tabs.length > 1 ? `<button class="tx" data-a="tabx" data-d="${s}" aria-label="close tab">${ic('x', 11)}</button>` : ''}</div>`;
  }).join('');
  $('#tb').innerHTML = `
    <div class="lights"><i></i><i></i><i></i></div>
    <button class="ib sm" data-a="back" ${hi === 0 ? 'disabled' : ''} aria-label="back">${ic('chl', 14)}</button>
    <button class="ib sm" data-a="fwd" ${hi >= hist.length - 1 ? 'disabled' : ''} aria-label="forward">${ic('chr', 14)}</button>
    <div class="tabs">${tabHtml}</div>
    <button class="ib sm" data-a="spot" aria-label="new tab" title="${esc(t('Открыть или найти (⌘K)','Open or search (⌘K)'))}">${ic('plus', 14)}</button>
    <div class="sp"></div>
    <button class="gbtn ${S.garryOpen ? 'on' : ''}" data-a="garry" aria-label="Garry">${ic('spark', 14)}<span>Garry</span></button>
    <button class="ib ${S.sbOpen ? 'on' : ''}" data-a="sidebar" aria-label="sidebar">${ic('side', 15)}</button>`;
}
function renderRail() {
  const it = (icn, sec, label, badge) => `<button class="ri ${sec && S.section === sec ? 'on' : ''}" data-a="sec" data-d="${sec}" title="${esc(label)}">${ic(icn, 17)}${badge ? `<span class="bd">${badge}</span>` : ''}</button>`;
  const chatUnread = S.chats.reduce((n, c) => n + (c.un || 0), 0);
  $('#rail').innerHTML =
    `<button class="ri ${S.overlay === 'quick' ? 'on' : ''}" data-a="ov" data-d="quick" title="${esc(t('Создать','Create'))}">${ic('plus', 17)}</button>` +
    `<button class="ri ${S.spotOpen ? 'on' : ''}" data-a="spot" title="${esc(t('Поиск (⌘K)','Search (⌘K)'))}">${ic('search', 17)}</button>` +
    it('home', 'home', t('Главная','Home')) +
    it('folder', 'files', t('Файлы','Files')) +
    it('mail', 'mail', t('Почта','Mail')) +
    it('chat', 'chat', t('Чаты','Chats'), chatUnread || 0) +
    it('tasks', 'tasks', t('Задачи','Tasks'), S.badge || 0) +
    it('cal', 'cal', t('Календарь','Calendar')) +
    it('phone', 'calls', t('Звонки','Calls')) +
    `<div class="gap"></div>` +
    `<button class="ri ${S.overlay === 'downloads' ? 'on' : ''}" data-a="ov" data-d="downloads" title="${esc(t('Загрузки','Downloads'))}">${ic('download', 17)}</button>` +
    `<button class="ri ${S.overlay === 'settings' ? 'on' : ''}" data-a="ov" data-d="settings" title="${esc(t('Настройки','Settings'))}">${ic('settings', 17)}</button>`;
}

/* ---------- sidebar ---------- */
function sbHead(title) { return `<div class="sb-h"><b>${title}</b><button class="ib sm" data-a="spot" title="${esc(t('Поиск (⌘K)','Search (⌘K)'))}">${ic('search', 14)}</button><button class="ib sm" data-a="sidebar">${ic('side', 14)}</button></div><button class="sb-create" data-a="ov" data-d="quick">${ic('plus', 14)}<span>${t('Создать','Create')}</span><span class="sp"></span>${ic('chd', 12)}</button>`; }
const sbItem = (icn, label, key, on, act, cnt) => `<button class="si ${on ? 'on' : ''}" data-a="${act}" data-d="${key}">${ic(icn, 14)}<span>${label}</span>${cnt != null ? `<span class="cnt">${cnt}</span>` : ''}</button>`;
function renderSb() {
  let h = '';
  if (S.section === 'home') {
    const f = S.homeFilter;
    const urgCnt = S.tasks.filter(x => x.prio === 'urgent' && x.st !== 'done').length;
    const starCnt = Object.values(S.starred).filter(Boolean).length;
    h = sbHead(t('Главная','Home')) +
      sbItem('home', t('Сегодня','Today'), 'today', f === 'today', 'hf') +
      sbItem('spark', t('Сводка Garry','Garry brief'), 'brief', f === 'brief', 'hf') +
      sbItem('tasks', t('На контроле','Focus'), 'focus', f === 'focus', 'hf', urgCnt || null) +
      sbItem('star', t('Закладки','Saved'), 'saved', f === 'saved', 'hf', starCnt || null) +
      `<div class="sl">${t('Недавние','Recent')}</div>` +
      `<button class="si" data-a="srccall" data-d="14">${ic('phone', 14)}<span>${t('Утренний стендап','Morning standup')}</span></button>` +
      `<button class="si" data-a="opentask" data-d="t1">${ic('tasks', 14)}<span>GAR-142</span></button>` +
      `<button class="si" data-a="fdoc" data-d="d-plan">${ic('doc', 14)}<span>${t('План запуска Q4','Q4 Launch Plan')}</span></button>` +
      `<button class="si" data-a="mopen" data-d="dana">${ic('mail', 14)}<span>${t('Письмо Даны','Dana\'s email')}</span></button>` +
      `<button class="si" data-a="chatopen" data-d="launch">${ic('hash', 14)}<span>${t('запуск','launch')}</span></button>`;
  } else if (S.section === 'files' && MOD.renderFilesSb) {
    h = MOD.renderFilesSb(modCtx());
  } else if (S.section === 'cal' && MOD.renderCalSb) {
    h = MOD.renderCalSb(modCtx());
  } else if (S.section === 'chat') {
    const chs = S.chats.filter(c => c.type === 'ch' && (S.chatFilter !== 'unread' || c.un));
    const dms = S.chats.filter(c => c.type === 'dm' && (S.chatFilter !== 'unread' || c.un));
    const ur = S.chats.reduce((n, c) => n + (c.un || 0), 0);
    h = sbHead(t('Чаты','Chats')) +
      sbItem('inbox', t('Непрочитанные','Unread'), 'unread', S.chatFilter === 'unread', 'chf', ur || null) +
      sbItem('chat', t('Все треды','All threads'), 'all', S.chatFilter === 'all', 'chf') +
      `<div class="sl">${t('Каналы','Channels')}<button class="ib" data-a="ov" data-d="quick">${ic('plus', 12)}</button></div>` +
      chs.map(c => sbItem('hash', T(c.name), c.id, S.chatId === c.id, 'chatopen', c.un || null)).join('') +
      `<div class="sl">${t('Личные','Direct')}<button class="ib" data-a="ov" data-d="quick">${ic('plus', 12)}</button></div>` +
      dms.map(c => `<button class="si ${S.chatId === c.id ? 'on' : ''}" data-a="chatopen" data-d="${c.id}"><span class="dm-dot ${c.status === 'away' ? 'away' : ''}">${av(c.p, 18)}<i></i></span><span>${esc(pn(c.p))}</span>${c.un ? `<span class="cnt">${c.un}</span>` : ''}</button>`).join('');
  } else if (S.section === 'calls') {
    const f = S.callFilter;
    const calls = MOD.CALLS_LIST || [];
    h = sbHead(t('Звонки','Calls')) +
      sbItem('phone', t('Все','All'), 'all', f === 'all', 'cf', calls.length || null) +
      sbItem('phone', t('Внутренние','Internal'), 'int', f === 'int', 'cf') +
      sbItem('globe', t('Внешние','External'), 'ext', f === 'ext', 'cf') +
      `<div class="sl">${t('Записи','Recordings')}</div>` +
      calls.filter(c => f === 'all' || (f === 'ext' ? c.id === 'client' : c.id !== 'client')).map(c =>
        `<button class="si ${S.callId === c.id ? 'on' : ''}" data-a="callpick" data-d="${c.id}">${ic('phone', 14)}<span>${esc(T(c.title))}</span><span class="cnt">${esc(T(c.durLabel))}</span></button>`
      ).join('') +
      `<div class="sl">${t('Каналы','Channels')}</div>` +
      `<button class="si" data-a="chatopen" data-d="design">${ic('hash', 14)}<span>${t('дизайн','design')}</span></button>` +
      `<button class="si" data-a="chatopen" data-d="launch">${ic('hash', 14)}<span>${t('запуск','launch')}</span></button>` +
      `<button class="si" data-a="chatopen" data-d="support">${ic('hash', 14)}<span>${t('поддержка','support')}</span></button>` +
      `<div class="sl">${t('Теги','Tags')}</div><div class="pills">${['clients','launch','design','support','contracts','urgent','partners','finance'].map(tag).join('')}</div>`;
  } else if (S.section === 'tasks') {
    const f = S.taskFilter;
    const projCounts = k => S.tasks.filter(x => x.proj === k && x.st !== 'done').length;
    h = sbHead(t('Задачи','Tasks')) +
      sbItem('tasks', t('Мои','Mine'), 'mine', !S.projFilter && f === 'mine', 'tf') +
      sbItem('list', t('Все задачи','All tasks'), 'all', !S.projFilter && f === 'all', 'tf', S.tasks.filter(x => x.st !== 'done').length) +
      sbItem('draft', t('Созданные мной','Created by me'), 'created', !S.projFilter && f === 'created', 'tf') +
      `<div class="sl">${t('Проекты','Projects')}<button class="ib" data-a="ptoggle">${ic(S.projOpen ? 'chd' : 'chr', 12)}</button></div>` +
      sbItem('stack', t('Все проекты','All projects'), 'pall', !S.projFilter && f === 'pall', 'tf') +
      (S.projOpen ? `<div class="sb-proj-sub">${Object.entries(PROJ).map(([k, nm]) =>
        `<button class="si ${S.projFilter === k ? 'on' : ''}" data-a="pfilter" data-d="${k}">${ic('box', 13)}<span>${esc(T(nm))}</span><span class="cnt">${projCounts(k)}</span></button>`
      ).join('')}</div>` : '') +
      `<div class="sl">${t('Связанные документы','Linked docs')}</div>` +
      `<button class="si" data-a="fdoc" data-d="d-plan">${ic('doc', 14)}<span>${t('План запуска Q4','Q4 Launch Plan')}</span></button>` +
      `<button class="si" data-a="fdoc" data-d="d-budget">${ic('xls', 14)}<span>${t('Смета Q4.xlsx','Q4 Estimate.xlsx')}</span></button>`;
  } else {
    const f = S.mailFolder;
    const ur = MAILS.filter(m => m.un && m.tab === 'imp' && !S.archived[m.id] && !S.trashed[m.id]).length;
    const starN = Object.values(S.starred).filter(Boolean).length;
    const sentN = S.sentMsgs.length + Object.values(S.replies).flat().length;
    const archN = Object.values(S.archived).filter(Boolean).length;
    const trN = Object.values(S.trashed).filter(Boolean).length;
    h = sbHead(t('Почта','Mail')) +
      sbItem('inbox', t('Входящие','Inbox'), 'inbox', f === 'inbox', 'mf', ur || null) +
      sbItem('star', t('Избранное','Starred'), 'star', f === 'star', 'mf', starN || null) +
      sbItem('draft', t('Черновики','Drafts'), 'drafts', f === 'drafts', 'mf', S.drafts.length || null) +
      sbItem('send', t('Отправленные','Sent'), 'sent', f === 'sent', 'mf', sentN || null) +
      sbItem('clock', t('Запланированные','Scheduled'), 'sched', f === 'sched', 'mf', 1) +
      `<div class="sl">${t('Библиотека','Library')}</div>` +
      sbItem('lib', t('Вся почта','All mail'), 'all', f === 'all', 'mf') +
      sbItem('archive', t('Архив','Archive'), 'arch', f === 'arch', 'mf', archN || null) +
      sbItem('users', t('Общие ящики','Shared inboxes'), 'shared', f === 'shared', 'mf', 2) +
      sbItem('ban', t('Спам','Spam'), 'spam', f === 'spam', 'mf') +
      sbItem('trash', t('Корзина','Trash'), 'trash', f === 'trash', 'mf', trN || null) +
      `<div class="grow"></div><button class="acc" data-a="ov" data-d="settings"><span class="st"><img class="av s20" src="assets/av-acc1.jpg" alt=""><img class="av s20" src="assets/av-yakov.jpg" alt=""></span><span>${t('Аккаунты','Accounts')}</span><span class="sp"></span>${ic('chd', 12)}</button>`;
  }
  $('#sb').innerHTML = h;
}

/* ---------- calls view ---------- */
function callPickArr(c) {
  if (c.id === 'standup') return S.picks;
  if (!S.callPicks[c.id]) S.callPicks[c.id] = (c.tasks || []).map(() => true);
  return S.callPicks[c.id];
}
function isCallCreated(c) {
  return c.id === 'standup' ? S.created : !!S.callCreated[c.id];
}
function renderCallSummary(c) {
  const picks = callPickArr(c), created = isCallCreated(c);
  const tasks = c.tasks || [], files = c.files || [], mentions = c.mentions || [];
  const nPick = picks.filter(Boolean).length;
  const sumItems = (c.summary || []).map(it => {
    const txt = typeof it === 'object' && !Array.isArray(it) ? T(it.text) : T(it);
    const ts = typeof it === 'object' && !Array.isArray(it) ? it.ts : null;
    return `<li><span>${esc(txt)}</span>${ts != null ? `<button class="sum-ts" data-a="sumseek" data-d="${ts}">${playIc(8)}${fmt(ts)}</button>` : ''}</li>`;
  }).join('');
  const mentionMap = m => {
    if (m.k === 'mail') return { icn:'mail', a:'mopen', d:m.id };
    if (m.k === 'chat') return { icn:'hash', a:'chatopen', d:m.id };
    if (m.k === 'task') return { icn:'tasks', a:'opentask', d:m.id };
    return { icn:'cal', a:'calev', d:m.id };
  };
  return `<div class="sum-wrap">
    <div class="sum-card">
      <div class="sum-h">${ic('spark', 14)}<span>${t('Ключевые итоги встречи','Key meeting takeaways')}</span><em>${t('распознал Garry','extracted by Garry')}</em></div>
      <ul class="sum-list">${sumItems}</ul>
    </div>
    ${tasks.length ? `<div class="sum-card">
      <div class="sum-h">${ic('tasks', 14)}<span>${t('Задачи из встречи','Action items · Tasks')}</span><em>${tasks.length} ${t('распознано','detected')}</em></div>
      ${tasks.map((tk, i) => `<div class="tk ${created ? 'lock' : ''}" ${created ? '' : `data-a="cpick" data-d="${c.id}:${i}"`}>
        <span class="cb ${picks[i] || created ? 'on' : ''}">${ic('check', 10, 'stroke-width="2.6"')}</span>
        <span class="tt">${esc(T(tk.n))}</span>
        <button class="sum-ts" data-a="sumseek" data-d="${tk.ts}">${fmt(tk.ts)}</button>
        <span class="dd">${T(tk.due)}</span>${av(tk.p, 18)}
      </div>`).join('')}
      <div class="sum-tk-acts">${created
        ? `<button class="btn done" data-a="sec" data-d="tasks">${ic('check', 13, 'stroke-width="2"')}${t('Создано · Открыть задачи','Created · Open tasks')}${ic('arrow', 13)}</button>`
        : `<button class="btn pri" data-a="cmktasks" data-d="${c.id}" ${nPick ? '' : 'disabled'}>${ic('check', 13, 'stroke-width="2"')}${nPick ? createLabel(nPick) : createLabel(0)}</button><span style="font-size:11.5px;color:var(--t3)">${t('Снимите галочки с лишнего','Uncheck items to skip')}</span>`}</div>
    </div>` : ''}
    ${files.length ? `<div>
      <div class="ai-lbl">${ic('folder', 13)}<span>${t('Распознанные файлы','Recognized files')}</span><em>${files.length}</em></div>
      <div class="ai-grid">${files.map(f => `<button class="ai-card" data-a="fdoc" data-d="${f.id}"><span class="ic">${ic(f.icon || 'doc', 15)}</span><span class="tx"><b>${esc(T(f.label))}</b><span>${esc(T(f.meta))}</span></span><span class="ar">${ic('arrow', 13)}</span></button>`).join('')}</div>
    </div>` : ''}
    ${mentions.length ? `<div>
      <div class="ai-lbl">${ic('spark', 13)}<span>${t('Упоминания: письма, чаты, встречи','Mentions: mail, chats & events')}</span><em>${mentions.length}</em></div>
      <div class="ai-grid">${mentions.map(m => { const mm = mentionMap(m); return `<button class="ai-card" data-a="${mm.a}" data-d="${mm.d}"><span class="ic">${ic(mm.icn, 15)}</span><span class="tx"><b>${esc(T(m.label))}</b><span>${esc(T(m.meta))}</span></span><span class="ar">${ic('arrow', 13)}</span></button>`; }).join('')}</div>
    </div>` : ''}
  </div>`;
}
function renderCalls() {
  const c = curCall();
  const parts = c.speakers.map(p => `<div class="part" data-p="${p}">${av(p, 22)}<span>${pn(p)}</span></div>`).join('');
  const q = S.trSearchOpen ? S.trSearch.trim().toLowerCase() : '';
  const utts = q ? c.utt.filter(u => (T(u.text) + ' ' + pn(u.p)).toLowerCase().includes(q)) : c.utt;
  const tr = utts.length
    ? utts.map((u, i) => `<div class="ut" data-i="${i}">${av(u.p, 24)}<div class="b"><div class="n">${pn(u.p)}<span class="ts" data-a="seek" data-d="${u.ts}">${fmt(u.ts)}</span></div><p>${esc(T(u.text))}</p></div></div>`).join('')
    : `<div class="empty" style="padding:28px 0">${t('По запросу ничего не найдено в транскрипте','No matches in this transcript')}</div>`;
  const isSum = S.callTab === 'summary';
  return `
  <div class="topbar"><div class="crumb"><span>${t('Звонки','Calls')}</span>${ic('chr', 12)}<b>${esc(T(c.title))}</b></div>
    <button class="gbtn ${S.garryOpen ? 'on' : ''}" data-a="garry">${ic('spark', 14)}<span>${t('Спросить Garry','Ask Garry')}</span></button>
    <button class="ib" data-a="ov" data-d="downloads" title="${esc(t('Загрузки','Downloads'))}">${ic('download', 15)}</button>
    <button class="ib" data-a="copylink" data-d="${esc(T(c.title))}" title="${esc(t('Скопировать ссылку','Copy link'))}">${ic('copy', 15)}</button></div>
  <div class="scroll" data-sc="call"><div class="callwrap">
    <h1 class="h1">${esc(T(c.title))}</h1>
    <div class="meta">${esc(T(c.date))}<s>·</s>${esc(c.time)}<s>·</s>${esc(T(c.durLabel))}<s>·</s>${c.speakers.length} ${t(c.speakers.length === 1 ? 'спикер' : 'спикера', 'speakers')}</div>
    <div class="video"><img src="assets/call-cover.jpg" alt=""><div class="parts">${parts}</div>
      <div class="vc"><button class="pp" id="pp" data-a="play">${S.playing ? pauseIc(12) : playIc(12)}</button><span id="tcur">${fmt(S.cur)}</span><div class="track" id="track" data-a="track"><div class="fill" id="fill"></div><div class="knob" id="knob"></div></div><span>${fmt(c.dur)}</span></div></div>
    <div class="th">
      <div class="call-tabs" role="tablist">
        <button class="ctab ${!isSum ? 'on' : ''}" role="tab" aria-selected="${!isSum}" data-a="ctab" data-d="transcript">${t('Транскрипт','Transcript')}</button>
        <button class="ctab ${isSum ? 'on' : ''}" role="tab" aria-selected="${isSum}" data-a="ctab" data-d="summary">${t('Саммари','Summary')}</button>
      </div>
      <span class="sp"></span>
      ${!isSum ? `<button class="ib sm ${S.trSearchOpen ? 'on' : ''}" data-a="trfind" title="${esc(t('Поиск по транскрипту','Search transcript'))}">${ic('search', 14)}</button>` : ''}
      <button class="ib sm" data-a="ov" data-d="downloads" title="${esc(t('Скачать запись и конспект','Download recording & notes'))}">${ic('download', 14)}</button>
    </div>
    ${!isSum && S.trSearchOpen ? `<div class="tr-search">${ic('search', 14)}<input id="trsearch" data-in="trsearch" value="${esc(S.trSearch)}" placeholder="${esc(t('Найти реплику или спикера...','Filter transcript or speaker...'))}" autocomplete="off">${S.trSearch ? `<button class="ib sm" data-a="trclear">${ic('x', 12)}</button>` : ''}</div>` : ''}
    ${isSum ? renderCallSummary(c) : `<div id="tr">${tr}</div>`}
  </div></div>`;
}
function updatePlayer() {
  const c = curCall(), dur = c.dur || DUR;
  const f = $('#fill'); if (!f) return;
  const pc = Math.min(100, S.cur / dur * 100);
  f.style.width = pc + '%'; $('#knob').style.left = pc + '%'; $('#tcur').textContent = fmt(S.cur);
  let act = -1; c.utt.forEach((u, i) => { if (u.ts <= S.cur) act = i; });
  document.querySelectorAll('.ut').forEach((el, i) => el.classList.toggle('act', i === act));
  document.querySelectorAll('.part').forEach(el => el.classList.toggle('sp-on', act >= 0 && c.utt[act].p === el.dataset.p));
  const pp = $('#pp'); if (pp) pp.innerHTML = S.playing ? pauseIc(12) : playIc(12);
}
let timer = null;
function setPlay(on) {
  const dur = curCall().dur || DUR;
  S.playing = on; clearInterval(timer);
  if (on) timer = setInterval(() => { S.cur += .25; if (S.cur >= dur) { S.cur = dur; setPlay(false); } updatePlayer(); }, 250);
  updatePlayer();
}
function seek(s, scrollTo = true) {
  S.cur = s; updatePlayer();
  if (scrollTo) { const a = document.querySelector('.ut.act'); if (a) a.scrollIntoView({ block:'nearest', behavior:'smooth' }); }
}

/* ---------- garry panel ---------- */
function ctxChip() {
  if (S.section === 'home') return t('Сегодня · 3 нояб.','Today · Nov 3');
  if (S.section === 'files') {
    const f = MOD.findNode && (S.fileId ? MOD.findNode(S, S.fileId) : MOD.findNode(S, S.folderId));
    return f && f.node ? T(f.node.name) : t('Файлы','Files');
  }
  if (S.section === 'cal') return t('Неделя 2–6 нояб.','Week Nov 2–6');
  if (S.section === 'chat') {
    const ch = S.chats.find(c => c.id === S.chatId);
    return ch ? (ch.type === 'ch' ? '#' + T(ch.name) : pn(ch.p)) : t('Чаты','Chats');
  }
  if (S.section === 'calls') return `${T(curCall().title)} · ${T(curCall().date).split(' ').slice(0,2).join(' ')}`;
  if (S.section === 'tasks') return S.drawer ? taskById(S.drawer).key : (S.projFilter ? T(PROJ[S.projFilter]) : t('Все задачи','All tasks'));
  const m = MAILS.find(x => x.id === S.mailOpen); return m ? T(m.subj) : t('Входящие','Inbox');
}
function msgHtml(m) {
  if (m.w === 'u') return `<div class="msg-u">${esc(T(m.text))}</div>`;
  if (m.think) return `<div class="msg-g"><span class="think"><i></i><i></i><i></i></span></div>`;
  return `<div class="msg-g">${esc(T(m.text))}${m.stamps ? `<div class="stamps">${m.stamps.map(s => `<button class="stamp" data-a="stamp" data-d="${s}">${playIc(8)}${fmt(s)}</button>`).join('')}</div>` : ''}</div>`;
}
function renderGp() {
  const call = S.section === 'calls';
  const c = curCall();
  const chat = call ? S.chatCall : S.chatGen;
  const picks = callPickArr(c), created = isCallCreated(c);
  const nPick = picks.filter(Boolean).length;
  let body = '';
  if (call) {
    const sumHtml = (c.summary && c.summary.length)
      ? c.summary.map(x => `<li>${esc(typeof x === 'object' && !Array.isArray(x) ? T(x.text) : T(x))}</li>`).join('')
      : '';
    const ctasks = c.tasks || [];
    body = `
    <div class="card"><div class="card-h">${ic('list', 14)}${t('Итоги встречи','Meeting summary')}<em>${t('готово за 1 мин','ready in 1 min')}</em></div><ul>${sumHtml}</ul></div>
    ${ctasks.length ? `<div class="card"><div class="card-h">${ic('tasks', 14)}${t(`Нашёл ${ctasks.length} ${plural(ctasks.length)}`, `Found ${ctasks.length} ${plural(ctasks.length)}`)}<em>${t('из транскрипта','from the transcript')}</em></div>
      ${ctasks.map((it, i) => `<div class="tk ${created ? 'lock' : ''}" ${!created ? `data-a="cpick" data-d="${c.id}:${i}"` : ''}><span class="cb ${(picks[i] || created) ? 'on' : ''}">${ic('check', 10, 'stroke-width="2.6"')}</span><span class="tt">${T(it.n)}</span><span class="dd">${T(it.due)}</span>${av(it.p, 18)}</div>`).join('')}
      <div class="acts">${created
        ? `<button class="btn done" data-a="sec" data-d="tasks">${ic('check', 13, 'stroke-width="2"')}${t('Создано · Открыть задачи','Created · Open tasks')}${ic('arrow', 13)}</button>`
        : `<button class="btn pri" data-a="cmktasks" data-d="${c.id}" ${nPick ? '' : 'disabled'}>${ic('check', 13, 'stroke-width="2"')}${nPick ? createLabel(nPick) : createLabel(0)}</button><button class="btn" data-a="editpick">${t('Изменить','Edit')}</button>`}</div></div>` : ''}`;
  } else {
    const helpTxt = S.section === 'files'
      ? t('Я вижу открытые документы и таблицы. Могу сделать выжимку, сверить смету или создать задачу по документу.','I can see your open documents and sheets. I can summarize, check the budget, or create a task.')
      : S.section === 'cal'
      ? t('Я вижу расписание на неделю и связанные материалы. Могу подготовить повестку встречи или найти свободный слот.','I can see your week schedule and linked items. I can draft a meeting agenda or find a free slot.')
      : S.section === 'chat'
      ? t('Я вижу сообщения канала и связанные задачи. Спросите про итоги треда или попросите создать задачу.','I can see this channel and linked tasks. Ask for a thread recap or create a task.')
      : S.section === 'tasks'
      ? t('Я вижу ваши задачи и их источники. Спросите про сроки, приоритеты или связанные письма.','I can see your tasks and where they came from. Ask about deadlines, priorities or related emails.')
      : t('Я вижу ваш рабочий контекст: звонки, задачи, почту и документы. Спросите про сроки или приоритеты.','I can see your workspace across calls, tasks, mail and docs. Ask about deadlines or priorities.');
    body = `<div class="card"><div class="card-h">${ic('spark', 14)}${t('Чем помочь?','How can I help?')}</div><div class="desc" style="font-size:12.5px;color:var(--t2);line-height:1.5">${helpTxt}</div></div>
    ${chat.length ? '' : `<div class="sugg">${[t('Что срочное на сегодня?','What is urgent today?'), t('Откуда задача GAR-142?','Where does GAR-142 come from?'), t('Сверить бюджет Q4','Check Q4 budget')].map(s => `<button data-a="suggest" data-d="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}`;
  }
  $('#gpin').innerHTML = `
    <div class="gp-h"><b>Garry</b><button class="ib sm" data-a="spot" title="${esc(t('Поиск (⌘K)','Search (⌘K)'))}">${ic('search', 14)}</button><button class="ib sm" data-a="garry" aria-label="close">${ic('x', 14)}</button></div>
    <div class="gp-ctx">${t('Контекст','Context')}<span class="chip">${esc(ctxChip())}</span></div>
    <div class="gp-body" data-sc="gp" id="gpbody">${body}${chat.map(msgHtml).join('')}</div>
    <div class="composer"><input id="gin" data-in="chat" placeholder="${call ? t('Спросить Garry о звонке','Ask Garry about the call') : t('Спросить Garry','Ask Garry')}" autocomplete="off"><div class="r"><span class="ctxpill">${ic('doc', 12)}${call ? t('Транскрипт','Transcript') : esc(ctxChip().slice(0, 22))}</span><span class="sp"></span><button class="send" data-a="chat" aria-label="send">${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
}
function answer(q) {
  const s = q.toLowerCase(); const A = (ru, en, stamps) => ({ w:'g', text:[ru, en], stamps });
  if (S.section !== 'calls') {
    if (/срочн|urgent|сегодня|today/.test(s)) return A('Срочных две задачи: «Отправить Дане план запуска» (завтра) и «Исправить синк календаря». В почте — письма Рави и Лены.','Two urgent tasks: "Send Dana the launch plan" (tomorrow) and "Fix calendar sync". In your inbox: emails from Ravi and Lena.');
    if (/142|дан|dana|откуда|where|письм|email/.test(s)) return A('GAR-142 создана Garry из письма Даны «План запуска Q4»: она просит подтвердить дату анонса, бюджет и выступающих до пятницы.','GAR-142 was created by Garry from Dana\'s email "Q4 launch plan": she asks you to confirm the announcement date, budget and presenters by Friday.');
    return A('Могу найти связанные письма, задачи и звонки. Уточните, что именно интересует.','I can find related emails, tasks and calls. Tell me what you\'re after.');
  }
  if (/northpeak|песочниц|sandbox/.test(s)) return A('Стенд для Northpeak будет готов к четвергу, до старта пилота. Тимофей отправит доступы, как только юристы согласуют.','The Northpeak sandbox will be ready by Thursday, before the pilot starts. Timofey will send access as soon as legal signs off.', [21]);
  if (/срок|когда|дедлайн|deadline|when|date|dates/.test(s)) return A('Три срока: стенд для Northpeak — к четвергу, пресс-релиз — 18-го, лендинг на стейджинге — сегодня вечером. Пилот стартует в понедельник.','Three deadlines: the Northpeak sandbox — by Thursday, the press release — the 18th, the landing page on staging — tonight. The pilot starts on Monday.', [21, 38, 52]);
  if (/задач|task|todo|сделать/.test(s)) return A(S.created ? 'Из звонка выделено 3 задачи: доступы к песочнице (Тимофей), пресс-кит (Юлия), лендинг на стейджинг (Валентина). Они уже в разделе «Задачи».' : 'Из звонка выделено 3 задачи: доступы к песочнице, пресс-кит и лендинг на стейджинг. Нажмите «Создать 3 задачи», чтобы добавить их.', S.created ? 'I found 3 tasks: sandbox access (Timofey), press kit (Yulia), landing page on staging (Valentina). They are already in Tasks.' : 'I found 3 tasks: sandbox access, press kit and landing page on staging. Click "Create 3 tasks" to add them.', [21, 38, 52]);
  if (/дан|dana|письм|email|план/.test(s)) return A('Дана в звонке не участвовала, но её письмо «План запуска Q4» связано со встречей: до пятницы нужно подтвердить дату анонса. Задача GAR-142 уже создана.','Dana wasn\'t on the call, but her email "Q4 launch plan" relates to it: the announcement date must be confirmed by Friday. Task GAR-142 already exists.', [69]);
  if (/пилот|pilot|понедельник|monday/.test(s)) return A('Пилот стартует в понедельник. Яков вернётся к команде с датами.','The pilot starts on Monday. Yakov will get back to the team with dates.', [69]);
  if (/итог|кратко|summary|recap|резюме/.test(s)) return A('Песочница Northpeak готова к четвергу, пресс-релиз переехал на 18-е, лендинг уйдёт на стейджинг сегодня вечером, пилот — в понедельник.','The Northpeak sandbox is ready by Thursday, the press release moves to the 18th, the landing page goes to staging tonight, the pilot is on Monday.', [12, 69]);
  if (/кто|who|юлия|yulia|тимофей|timofey|валентин|valentina/.test(s)) return A('Тимофей отвечает за доступы к песочнице, Юлия — за пресс-релиз и пресс-кит, Валентина — за лендинг на стейджинге.','Timofey owns the sandbox access, Yulia the press release and press kit, Valentina the landing page on staging.', [21, 38, 52]);
  return A('Нашёл несколько релевантных мест в транскрипте. Уточните, что интересует: сроки, задачи, Northpeak или участники?','I found a few relevant moments in the transcript. Is it deadlines, tasks, Northpeak or participants you\'re after?', [12]);
}
function ask(q) {
  q = q.trim(); if (!q) return;
  const chat = S.section === 'calls' ? S.chatCall : S.chatGen;
  chat.push({ w:'u', text:q });
  const th = { w:'g', think:true }; chat.push(th);
  renderGp(); scrollGp();
  setTimeout(() => { const i = chat.indexOf(th); if (i >= 0) chat[i] = answer(q); renderGp(); scrollGp(); }, 750);
}
function scrollGp() { const b = $('#gpbody'); if (b) b.scrollTop = b.scrollHeight; }

/* ---------- tasks ---------- */
function filtered() {
  if (S.projFilter) return S.tasks.filter(x => x.proj === S.projFilter);
  const f = S.taskFilter;
  return S.tasks.filter(x => f === 'mine' ? x.as.includes('yakov') : f === 'created' || f === 'pcreated' ? x.by === 'yakov' : f === 'pmine' ? x.proj !== 'trip' : true);
}
const byProject = () => !S.projFilter && ['pmine','pall','pcreated'].includes(S.taskFilter);
const prioIc = p => p === 'urgent' ? `<span class="pr u">!</span>` : `<span class="pr"><svg width="14" height="14" viewBox="0 0 14 14">${[0,1,2].map(i => `<rect x="${1 + i * 4.5}" y="${[8,5,2][i]}" width="3" height="${[4,7,10][i]}" rx="1" fill="${(p === 'high' ? 3 : p === 'med' ? 2 : 1) > i ? '#c9c9c9' : '#444'}"/>`).join('')}</svg></span>`;
const stIc = s => `<span class="stc ${s}">${s === 'done' ? ic('check', 11, 'stroke-width="2.6"') : s === 'prog' ? `<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25" fill="none" stroke="#f59e0b" stroke-width="1.5"/><path d="M8 4a4 4 0 0 1 0 8z" fill="#f59e0b"/></svg>` : ''}</span>`;
function assigneesCell(x) {
  if (x.as.length > 1) return `<span class="c"><span class="cnt2">${x.as.length}</span>${t(x.as.length + ' исполнителя', x.as.length + ' assignees')}</span>`;
  return `<span class="c">${av(x.as[0], 18)}${pn(x.as[0])}</span>`;
}
function rowHtml(x) {
  const done = x.st === 'done'; const urgentDue = x.day === 4 && !done;
  const tg = x.tags.length <= 2 ? x.tags.map(tag).join('') : tag(x.tags[0]) + `<span class="tag more">${t('+' + (x.tags.length - 1) + ' тега', '+' + (x.tags.length - 1) + ' tags')}</span>`;
  return `<div class="row ${done ? 'done' : ''} ${S.drawer === x.id ? 'sel' : ''} ${S.fresh.has(x.id) ? 'fresh' : ''}" data-a="open" data-d="${x.id}">
    <div class="c1">${prioIc(x.prio)}<button class="stc-w" data-a="tstat" data-d="${x.id}" style="display:grid">${stIc(x.st)}</button><span class="nm">${esc(T(x.n))}</span><span class="tg">${tg}</span></div>
    <span class="c dd ${urgentDue ? 'warn' : ''}">${ic('cal', 13)}${dueLabel(x.day, done)}${urgentDue ? ic('chd', 11) : ''}</span>
    <span class="c pj" data-a="pfilter" data-d="${x.proj}">${ic('box', 13)}${T(PROJ[x.proj])}</span>
    ${assigneesCell(x)}
    <span class="up">${T(x.upd)}</span>${av(x.as[0], 20)}</div>`;
}
function renderTasks() {
  const list = filtered().slice().sort((a, b) => a.day - b.day);
  const title = S.projFilter
    ? `<span style="color:var(--t3);font-weight:500;cursor:pointer" data-a="tf" data-d="all">${t('Проекты','Projects')}</span><span style="color:var(--t4);margin:0 4px">/</span><span>${esc(T(PROJ[S.projFilter]))}</span>`
    : ({ all:t('Все задачи','All tasks'), mine:t('Мои задачи','My tasks'), created:t('Созданные мной','Created by me'), pmine:t('Мои проекты','My projects'), pall:t('Все проекты','All projects'), pcreated:t('Проекты: созданные мной','Projects: created by me') }[S.taskFilter]);
  const groups = byProject()
    ? Object.keys(PROJ).map(k => ({ k, name:T(PROJ[k]), icon:'box', items:list.filter(x => x.proj === k) }))
    : PRIOS.map(([k, ru, en]) => ({ k, name:t(ru, en), icon:k, items:list.filter(x => x.prio === k) }));
  let body = '';
  groups.forEach(g => {
    if (!g.items.length) return;
    const col = S.collapsed[g.k];
    body += `<div class="grp ${col ? 'col' : ''}" data-a="grp" data-d="${g.k}"><span class="chv">${ic('chd', 12)}</span>${g.icon === 'box' ? ic('box', 14) : prioIc(g.icon)}<span>${g.name}</span><em>${g.items.length}</em></div>`;
    if (!col) body += g.items.map(rowHtml).join('');
  });
  if (!list.length) body = `<div class="empty">${t('Нет задач в этом виде','No tasks in this view')}</div>`;
  const add = S.adding
    ? `<div class="addrow">${ic('plus', 14)}<input id="newtask" data-in="newtask" placeholder="${t('Название задачи и Enter','Task name, then Enter')}" autocomplete="off"></div>`
    : `<button class="addrow" data-a="addtask" style="width:calc(100% - 16px)">${ic('plus', 14)}${t('Добавить задачу','Add task')}</button>`;
  return `
  <div class="th-bar"><b>${title}</b>
    ${S.projFilter ? `<button class="btn" data-a="tf" data-d="all" style="height:26px">${ic('x', 12)}${t('Сбросить проект','All projects')}</button>` : ''}
    <button class="ib on" data-a="tf" data-d="all" title="${esc(t('Список','List'))}">${ic('list', 15)}</button>
    <button class="ib" data-a="tf" data-d="pall" title="${esc(t('По проектам','By project'))}">${ic('stack', 15)}</button>
    <button class="gbtn ${S.garryOpen ? 'on' : ''}" data-a="garry">${ic('spark', 14)}<span>Garry</span></button>
    <button class="btn" data-a="addtask">${ic('plus', 13)}${t('Создать','Create')}</button>
    <button class="ib" data-a="spot" title="${esc(t('Поиск (⌘K)','Search (⌘K)'))}">${ic('search', 15)}</button></div>
  <div class="cols"><span>${t('Название','Name')}</span><span>${t('Срок','Due')} ↓</span><span>${t('Проект','Project')}</span><span>${t('Исполнители','Assignees')}</span><span>${t('Обновлено','Updated')}</span><span>${ic('user', 14)}</span></div>
  <div class="scroll" data-sc="tasks" style="padding-bottom:70px">${body}${add}</div>`;
}

/* drawer */
const DR_TEAM = ['yakov','timofey','yulia','valentina','dana','ravi','lena'];
const DR_TAGS = ['clients','q4','launch','design','support','bug','press','team','dev'];
const DR_ESTS = [['1 час','1 hour'],['2 часа','2 hours'],['4 часа','4 hours'],['1 день','1 day'],['2 дня','2 days'],['3 дня','3 days']];
const DR_DAYS = [3, 4, 5, 6, 7, 10, 14];
function drawerPickerHtml(x, kind) {
  if (S.drPop !== kind) return '';
  const ck = on => on ? `<span class="ck">${ic('check', 13, 'stroke-width="2.4"')}</span>` : '';
  let items = '';
  if (kind === 'st') {
    items = ['todo','prog','rev','done'].map(k => `<button class="dr-pi ${x.st === k ? 'on' : ''}" data-a="dset" data-d="st:${k}">${stIc(k)}<span>${stName(k)}</span><span class="sp"></span>${ck(x.st === k)}</button>`).join('');
  } else if (kind === 'proj') {
    items = Object.keys(PROJ).map(k => `<button class="dr-pi ${x.proj === k ? 'on' : ''}" data-a="dset" data-d="proj:${k}">${ic('box', 13)}<span>${T(PROJ[k])}</span><span class="sp"></span>${ck(x.proj === k)}</button>`).join('')
      + `<div class="dr-pop-sep"></div><button class="dr-pi" data-a="pfilter" data-d="${x.proj}">${ic('arrow', 13)}<span>${t('Открыть проект','Open project')}</span></button>`;
  } else if (kind === 'prio') {
    items = ['urgent','high','med','low'].map(k => `<button class="dr-pi ${x.prio === k ? 'on' : ''}" data-a="dset" data-d="prio:${k}">${prioIc(k)}<span>${prioName(k)}</span><span class="sp"></span>${ck(x.prio === k)}</button>`).join('');
  } else if (kind === 'tags') {
    items = `<div class="dr-pop-h">${t('Выберите теги','Toggle tags')}</div>` + DR_TAGS.map(k => {
      const on = x.tags.includes(k);
      return `<button class="dr-pi ${on ? 'on' : ''}" data-a="dset" data-d="tag:${k}">${tag(k)}<span class="sp"></span>${ck(on)}</button>`;
    }).join('');
  } else if (kind === 'as') {
    items = `<div class="dr-pop-h">${t('Исполнители','Assignees')}</div>` + DR_TEAM.map(p => {
      const on = x.as.includes(p);
      return `<button class="dr-pi ${on ? 'on' : ''}" data-a="dset" data-d="as:${p}">${av(p, 18)}<span>${pn(p)}</span><span class="sp"></span>${ck(on)}</button>`;
    }).join('');
  } else if (kind === 'est') {
    items = DR_ESTS.map((e, i) => {
      const on = T(x.est) === T(e);
      return `<button class="dr-pi ${on ? 'on' : ''}" data-a="dset" data-d="est:${i}">${ic('clock', 13)}<span>${T(e)}</span><span class="sp"></span>${ck(on)}</button>`;
    }).join('');
  } else if (kind === 'due') {
    items = DR_DAYS.map(d => {
      const on = x.day === d;
      const extra = d === 3 ? t(' · 3 нояб.',' · Nov 3') : d === 4 ? t(' · 4 нояб.',' · Nov 4') : '';
      return `<button class="dr-pi ${on ? 'on' : ''}" data-a="dset" data-d="day:${d}">${ic('cal', 13)}<span>${dueLabel(d, false)}<small style="color:var(--t3)">${extra}</small></span><span class="sp"></span>${ck(on)}</button>`;
    }).join('');
  } else if (kind === 'watchers') {
    items = `<div class="dr-pop-h">${t('Наблюдатели','Watchers')}</div>` + DR_TEAM.map(p => {
      const on = x.watchers.includes(p);
      return `<button class="dr-pi ${on ? 'on' : ''}" data-a="dset" data-d="watch:${p}">${av(p, 18)}<span>${pn(p)}</span><span class="sp"></span>${ck(on)}</button>`;
    }).join('');
  }
  return `<div class="dr-pop">${items}</div>`;
}
function renderDrawer() {
  const x = S.drawer ? taskById(S.drawer) : null; const el = $('#drawer');
  if (!x) return;
  const done = x.sub.filter(s => s.done).length; const pc = x.sub.length ? done / x.sub.length * 100 : 0;
  const srcMail = x.src && x.src.type === 'mail', srcCall = x.src && x.src.type === 'call';
  const asBtn = x.as.length === 1
    ? `${av(x.as[0], 18)}<span class="vt">${pn(x.as[0])}</span>`
    : `<span class="stack">${x.as.slice(0, 3).map(p => av(p, 18)).join('')}</span><span class="vt">${x.as.length} ${t('исп.','ppl')}</span>`;
  const acts = [];
  if (srcMail) acts.push(`<div class="act sys">${av('dana', 20)}<span>${t('Дана Уитфилд попросила план в письме · вчера, 14:24','Dana Whitfield asked for the plan in an email · yesterday, 14:24')}</span></div>`);
  if (srcCall) acts.push(`<div class="act sys">${ic('spark', 16)}<span>${t('Garry создал задачу из звонка «Утренний стендап» · только что','Garry created this task from the call "Morning standup" · just now')}</span></div>`);
  x.act.forEach(a => acts.push(`<div class="act">${av(a.p, 22)}<div class="tx"><b>${pn(a.p)}<small>${a.time}</small></b><p>${esc(T(a.text))}</p></div></div>`));
  const prov = srcMail ? `<div class="prov" data-a="srcmail"><span class="ic">${ic('mail', 15)}</span><div class="tx"><b>${t('Из письма «План запуска Q4»','From the email "Q4 launch plan"')}</b><span>${t('Дана Уитфилд, вчера в 14:24 · задачу создал Garry','Dana Whitfield, yesterday at 14:24 · task created by Garry')}</span></div><span class="btn">${t('Открыть','Open')}${ic('arrow', 13)}</span></div>`
    : srcCall ? `<div class="prov" data-a="srccall" data-d="${x.src.ts}"><span class="ic">${ic('phone', 15)}</span><div class="tx"><b>${t('Из звонка «Утренний стендап»','From the call "Morning standup"')}</b><span>${esc(x.srcText || '')}</span></div><span class="btn">${t('Открыть','Open')}${ic('arrow', 13)}</span></div>` : '';
  const desc = x.desc ? T(x.desc) : '';
  const subs = x.sub.map((s, i) => `<div class="sub ${s.done ? 'done' : ''}" data-a="sub" data-d="${i}"><span class="cb">${ic('check', 10, 'stroke-width="2.6"')}</span><span class="tt">${esc(T(s.n))}</span><span class="dt">${T(s.d)}</span>${av(s.p, 18)}</div>`).join('');
  const subAdd = S.addingSub ? `<div class="sub"><span class="cb"></span><input id="newsub" data-in="newsub" placeholder="${t('Название подзадачи и Enter','Subtask name, then Enter')}" style="flex:1;font-size:12.5px" autocomplete="off"></div>` : '';
  const dueSoon = (x.day === 3 || x.day === 4) && x.st !== 'done';
  const dueExtra = x.day === 3 ? t(' · 3 нояб.',' · Nov 3') : x.day === 4 ? t(' · 4 нояб.',' · Nov 4') : '';
  el.innerHTML = `
    <div class="dr-h"><div class="crumb" style="cursor:pointer" data-a="pfilter" data-d="${x.proj}">${ic('box', 14)}<span>${T(PROJ[x.proj])}</span>${ic('chr', 11)}<span>${x.key}</span></div>
      <button class="ib sm" data-a="dnav" data-d="-1">${ic('chu', 14)}</button><button class="ib sm" data-a="dnav" data-d="1">${ic('chd', 14)}</button><button class="ib sm" data-a="copylink" data-d="${x.key}">${ic('link', 14)}</button><button class="ib sm" data-a="drawer-close" aria-label="close">${ic('x', 14)}</button></div>
    <div class="dr-body" data-sc="drawer">
      <input class="dr-title-in" data-in="drtitle" value="${esc(T(x.n))}" aria-label="${esc(t('Название задачи','Task title'))}">
      <div class="mg">
        <div class="mr"><span class="k">${ic('timer', 14)}${t('Статус','Status')}</span><button class="v ${S.drPop === 'st' ? 'open' : ''}" data-a="dpick" data-d="st">${stIc(x.st)}<span class="vt">${stName(x.st)}</span></button>${drawerPickerHtml(x, 'st')}</div>
        <div class="mr col-r"><span class="k">${ic('box', 14)}${t('Проект','Project')}</span><button class="v ${S.drPop === 'proj' ? 'open' : ''}" data-a="dpick" data-d="proj"><span class="vt">${T(PROJ[x.proj])}</span></button>${drawerPickerHtml(x, 'proj')}</div>
        <div class="mr"><span class="k">${ic('flag', 14)}${t('Приоритет','Priority')}</span><button class="v ${S.drPop === 'prio' ? 'open' : ''}" data-a="dpick" data-d="prio">${prioIc(x.prio)}<span class="vt">${prioName(x.prio)}</span></button>${drawerPickerHtml(x, 'prio')}</div>
        <div class="mr col-r"><span class="k">${ic('tag', 14)}${t('Теги','Tags')}</span><button class="v ${S.drPop === 'tags' ? 'open' : ''}" data-a="dpick" data-d="tags">${x.tags.length ? x.tags.slice(0, 2).map(tag).join('') + (x.tags.length > 2 ? `<span class="tag more">+${x.tags.length - 2}</span>` : '') : `<span style="color:var(--t3)">${t('Добавить','Add')}</span>`}<span class="v-add">+</span></button>${drawerPickerHtml(x, 'tags')}</div>
        <div class="mr"><span class="k">${ic('user', 14)}${t('Исполнитель','Assignee')}</span><button class="v ${S.drPop === 'as' ? 'open' : ''}" data-a="dpick" data-d="as">${asBtn}</button>${drawerPickerHtml(x, 'as')}</div>
        <div class="mr col-r"><span class="k">${ic('clock', 14)}${t('Оценка','Estimate')}</span><button class="v ${S.drPop === 'est' ? 'open' : ''}" data-a="dpick" data-d="est"><span class="vt">${T(x.est)}</span></button>${drawerPickerHtml(x, 'est')}</div>
        <div class="mr"><span class="k">${ic('cal', 14)}${t('Срок','Due')}</span><button class="v ${S.drPop === 'due' ? 'open' : ''}" data-a="dpick" data-d="due"><span class="vt ${dueSoon ? 'warn' : ''}">${dueLabel(x.day, x.st === 'done')}</span>${dueExtra ? `<span style="color:var(--t3)">${dueExtra}</span>` : ''}</button>${drawerPickerHtml(x, 'due')}</div>
        <div class="mr col-r"><span class="k">${ic('eye', 14)}${t('Наблюдатели','Watchers')}</span><button class="v ${S.drPop === 'watchers' ? 'open' : ''}" data-a="dpick" data-d="watchers">${x.watchers.length ? `<span class="stack">${x.watchers.slice(0, 4).map(p => av(p, 20)).join('')}</span>` : `<span style="color:var(--t3)">${t('Нет','None')}</span>`}<span class="v-add">+</span></button>${drawerPickerHtml(x, 'watchers')}</div>
      </div>
      ${prov}
      <div class="sec-t">${t('Описание','Description')}</div><textarea class="dr-desc" data-in="drdesc" rows="3" placeholder="${esc(t('Добавьте описание задачи...','Add task description...'))}">${esc(desc)}</textarea>
      <div class="sec-t">${t('Подзадачи','Subtasks')}${x.sub.length ? `<span>${t(done + ' из ' + x.sub.length, done + ' of ' + x.sub.length)}</span><span class="pbar"><i style="width:${pc}%"></i></span>` : ''}<span class="sp"></span><button class="btn" style="background:none;color:var(--t3);height:24px;padding:0 6px" data-a="addsub">${ic('plus', 13)}${t('Добавить','Add')}</button></div>
      ${subs}${subAdd}
      <div class="sec-t">${t('Активность','Activity')}</div>${acts.join('')}
    </div>
    <div class="dr-f"><div class="cin"><input id="cmt" data-in="cmt" placeholder="${t('Написать комментарий...','Write a comment...')}" autocomplete="off"><button class="send" data-a="cmt" aria-label="send">${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
}

/* ---------- mail ---------- */
function mailList() {
  const open = !!S.mailOpen;
  if (S.mailFolder === 'sent') {
    const items = [
      ...(S.sentMsgs || []).map(x => ({ synthetic:true, to:x.to, subj:x.subj, body:x.body, time:x.time })),
      ...Object.entries(S.replies).flatMap(([id, arr]) => arr.map(r => ({ id, r, m:MAILS.find(m => m.id === id) })))
    ];
    if (!items.length) return `<div class="empty">${t('Отправленных писем пока нет — напишите письмо через «Создать»','No sent emails yet — click Compose to send one')}</div>`;
    return items.map(it => it.synthetic
      ? `<div class="mrow"><span class="ud"></span><span class="fr">${t('Кому: ','To: ')}${esc(it.to)}</span>${av('yakov', 20)}<span class="tx"><span class="sj">${esc(it.subj)}</span>${esc(it.body.slice(0, 80))}</span><span></span><span class="tm">${esc(it.time)}</span></div>`
      : `<div class="mrow" data-a="mopen" data-d="${it.id}"><span class="ud"></span><span class="fr">${t('Кому: ','To: ')}${mfrom(it.m)}</span>${mavatar(it.m, 20)}<span class="tx"><span class="sj">${esc(T(it.m.subj))}</span>${esc(it.r.text.slice(0, 80))}</span><span></span><span class="tm">${t('сейчас','now')}</span></div>`).join('');
  }
  if (S.mailFolder === 'drafts') {
    if (!S.drafts.length) return `<div class="empty">${t('Черновиков нет','No drafts yet')}</div>`;
    return S.drafts.map(dr => `<div class="mrow" data-a="ov" data-d="compose"><span class="ud"></span><span class="fr" style="color:var(--amb)">${t('Черновик','Draft')}</span>${av('yakov', 20)}<span class="tx"><span class="sj">${esc(T(dr.subj) || t('(без темы)','(no subject)'))}</span>${esc((dr.to || '') + ' — ' + T(dr.body).slice(0, 70))}</span><span></span><span class="tm">${esc(T(dr.time))}</span></div>`).join('');
  }
  if (S.mailFolder === 'sched') {
    return `<div class="mrow" data-a="mopen" data-d="dana"><span class="ud"></span><span class="fr">${t('Дане Уитфилд','To Dana Whitfield')}</span>${av('dana', 20)}<span class="tx"><span class="sj">${t('Подтверждение: анонс Q4 18 ноября','Confirmed: Q4 announcement Nov 18')}</span>${t('Запланировано на завтра, 09:00 · можно открыть оригинал переписки','Scheduled for tomorrow, 09:00 · open original thread')}</span><span></span><span class="tm">${t('Завтра 9:00','Tom 9:00')}</span></div>`;
  }
  if (S.mailFolder === 'spam') {
    return `<div class="empty">${t('В спаме чисто — Garry отфильтровал 14 рассылок за неделю','Spam is clean — Garry filtered 14 promos this week')}</div>`;
  }
  let items = MAILS.filter(m => !S.trashed[m.id]);
  if (S.mailFolder === 'inbox') items = items.filter(m => !S.archived[m.id] && m.tab === S.mailTab);
  else if (S.mailFolder === 'star') items = items.filter(m => !!S.starred[m.id]);
  else if (S.mailFolder === 'arch') items = items.filter(m => !!S.archived[m.id]);
  else if (S.mailFolder === 'trash') items = MAILS.filter(m => !!S.trashed[m.id]);
  else if (S.mailFolder === 'shared') items = items.filter(m => ['dana','ravi','marcus'].includes(m.id));
  if (!items.length) return `<div class="empty">${t('Здесь пока пусто','Nothing here yet')}</div>`;
  if (open) return items.map(m => `<div class="mcard ${m.un ? 'un' : ''} ${S.mailOpen === m.id ? 'sel' : ''}" data-a="mopen" data-d="${m.id}">${m.un ? '<span class="ud"></span>' : ''}${mavatar(m, 32)}<div style="min-width:0"><div class="l1"><b>${mfrom(m)}</b><span>${T(m.time)}</span></div><div class="l2">${esc(T(m.subj))}</div><div class="l3">${esc(T(m.prev))}</div></div></div>`).join('');
  return items.map(m => {
    const tg = m.tags.map(tag).join('') + (m.more ? `<span class="tag more">${t('+' + m.more + ' тег', '+' + m.more + ' tag')}</span>` : '');
    const st = S.starred[m.id] ? `<span style="color:var(--amb);margin-right:4px">★</span>` : '';
    return `<div class="mrow ${m.un ? 'un' : ''}" data-a="mopen" data-d="${m.id}"><span class="ud"></span><span class="fr">${st}${mfrom(m)}</span>${mavatar(m, 20)}<span class="tx"><span class="sj">${esc(T(m.subj))}</span>${esc(T(m.prev))}</span><span class="tg-w"><span class="tgs">${tg}</span></span><span class="tm">${T(m.time)}</span></div>`;
  }).join('');
}
function mailDetail() {
  const m = MAILS.find(x => x.id === S.mailOpen); if (!m) return '';
  const dana = m.id === 'dana';
  const body = dana ? T(DANA_BODY) : (t('Привет!\n\n', 'Hi!\n\n') + T(m.prev) + t('\n\nДайте знать, если нужно что-то уточнить.\n\n', '\n\nLet me know if you need anything clarified.\n\n') + mfrom(m).split(' ')[0]);
  const summary = dana ? t('Дана просит до пятницы выбрать дату анонса, утвердить бюджет на видеозаставку и определить выступающих. План и смета — во вложении.','Dana asks you to pick the announcement date, approve the video intro budget and decide on presenters by Friday. The plan and estimate are attached.') : T(m.prev) + '.';
  const hasTask = S.tasks.some(x => x.src && x.src.type === 'mail' && x.src.id === m.id);
  const ev = S.events.includes(m.id);
  const rp = S.replies[m.id] || [];
  const starred = !!S.starred[m.id];
  const toLine = dana ? t('кому: мне, Тимофей, Валентина','to: me, Timofey, Valentina') : t('кому: мне','to: me');
  const email = dana ? 'dana@northpeak.com' : m.name ? '' : `${m.p}@northpeak.com`;
  return `
  <div class="mdt">
    <button class="ib sm" data-a="march" data-d="${m.id}" title="${esc(t('В архив','Archive'))}">${ic('archive', 14)}</button>
    <button class="ib sm" data-a="mtrash" data-d="${m.id}" title="${esc(t('В корзину','Trash'))}">${ic('trash', 14)}</button>
    <button class="ib sm ${starred ? 'on' : ''}" data-a="mstar" data-d="${m.id}" title="${esc(t('В избранное','Star'))}" style="${starred ? 'color:var(--amb)' : ''}">${ic('star', 14)}</button>
    <span class="sp" style="flex:1"></span>
    <button class="btn" data-a="replyfocus">${ic('reply', 14)}${t('Ответить','Reply')}</button>
    <button class="btn" data-a="ov" data-d="compose">${ic('fwd', 14)}${t('Переслать','Forward')}</button>
    <button class="ib sm" data-a="mclose" aria-label="close">${ic('x', 14)}</button>
  </div>
  <div class="mdb" data-sc="mdb"><div class="in">
    <h2 class="mh1">${esc(T(m.subj))}</h2>
    <div class="mtg">${m.tags.map(tag).join('')}</div>
    <div class="who">${mavatar(m, 32)}<div class="i"><b>${mfrom(m)}${email ? `<span>${email}</span>` : ''}</b><small>${toLine}${ic('chd', 11)}</small></div><span class="dt">${typeof m.time === 'string' ? t('Сегодня, ', 'Today, ') + m.time : T(m.time)}</span></div>
    <div class="gcard"><div class="card-h">${ic('spark', 14)}${t('Кратко от Garry','Garry\'s summary')}</div><p>${esc(summary)}</p>
      <div class="acts">
        <button class="btn ${hasTask ? 'ok' : ''}" data-a="mtask">${hasTask ? ic('check', 13, 'stroke-width="2"') : ic('tasks', 13)}${hasTask ? t('Задача создана','Task created') : t('Создать задачу','Create task')}</button>
        <button class="btn ${rp.length ? 'ok' : ''}" data-a="mconfirm">${rp.length ? ic('check', 13, 'stroke-width="2"') : ic('reply', 13)}${t('Ответить: Подтверждаю','Reply: Confirmed')}</button>
        <button class="btn ${ev ? 'ok' : ''}" data-a="mcal">${ev ? ic('check', 13, 'stroke-width="2"') : ic('cal', 13)}${ev ? t('В календаре · Пт 11:00','In calendar · Fri 11:00') : t('В календарь','Add to calendar')}</button></div></div>
    <div class="body-t">${esc(body)}</div>
    ${dana ? `<div class="atts"><div class="att" data-a="fdoc" data-d="d-plan"><span class="ic">${ic('doc', 16)}</span><div><b>${t('План запуска Q4.pdf','Q4 launch plan.pdf')}</b><span>${t('Открыть в Файлах · 1,2 МБ','Open in Files · 1.2 MB')}</span></div></div><div class="att" data-a="fdoc" data-d="d-budget"><span class="ic">${ic('xls', 16)}</span><div><b>${t('Смета Q4.xlsx','Q4 estimate.xlsx')}</b><span>${t('Открыть в Файлах · 84 КБ','Open in Files · 84 KB')}</span></div></div></div>` : ''}
    ${rp.length ? `<div class="thread">${rp.map(r => `<div class="bub"><div class="m">${av('yakov', 18)}<b>${t('Вы','You')}</b><span>${t('только что','just now')}</span></div><p>${esc(r.text)}</p></div>`).join('')}</div>` : ''}
  </div></div>
  <div class="mdf"><div class="cin"><input id="rep" data-in="reply" placeholder="${dana ? t('Ответить Дане...','Reply to Dana...') : t('Ответить ' + mfrom(m) + '...', 'Reply to ' + mfrom(m) + '...')}" autocomplete="off"><button class="ib sm" data-a="mconfirm" title="${esc(t('Подставить быстрый ответ','Insert quick reply'))}">${ic('spark', 14)}</button><button class="send" data-a="reply" aria-label="send">${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
}
function renderMail() {
  const folderTitles = { inbox:t('Входящие','Inbox'), star:t('Избранное','Starred'), drafts:t('Черновики','Drafts'), sent:t('Отправленные','Sent'), sched:t('Запланированные','Scheduled'), all:t('Вся почта','All mail'), arch:t('Архив','Archive'), shared:t('Общий доступ','Shared'), spam:t('Спам','Spam'), trash:t('Корзина','Trash') };
  return `
  <div class="mtop">
    ${S.mailFolder === 'inbox'
      ? `<div class="seg"><button class="${S.mailTab === 'imp' ? 'on' : ''}" data-a="mtab" data-d="imp">${t('Важные','Important')}</button><button class="${S.mailTab === 'oth' ? 'on' : ''}" data-a="mtab" data-d="oth">${t('Прочие','Other')}</button></div>`
      : `<b style="font-size:15px;font-weight:600;padding-left:4px">${folderTitles[S.mailFolder] || ''}</b>`}
    <span style="flex:1"></span><span class="stack" style="margin-right:8px"><img class="av s20" src="assets/av-acc1.jpg" alt=""><img class="av s20" src="assets/av-yakov.jpg" alt=""></span>
    <button class="gbtn ${S.garryOpen ? 'on' : ''}" data-a="garry">${ic('spark', 14)}<span>Garry</span></button>
    <button class="btn" data-a="ov" data-d="compose" style="background:var(--s3)">${ic('plus', 13)}${t('Создать','Compose')}</button>
    <button class="ib" data-a="spot" title="${esc(t('Поиск (⌘K)','Search (⌘K)'))}">${ic('search', 15)}</button></div>
  <div class="mail-main"><div class="mlist"><div class="scroll" data-sc="mlist" style="padding-bottom:70px">${mailList()}</div></div><div class="mdet" id="mdet">${mailDetail()}</div></div>`;
}

/* ---------- home view (stacked 2-column narrative) ---------- */
function renderHome() {
  const focusTasks = S.tasks.filter(x => x.st !== 'done' && x.id !== 't1' && (x.prio === 'urgent' || x.prio === 'high')).slice(0, 3);
  const urgCount = S.tasks.filter(x => x.prio === 'urgent' && x.st !== 'done').length;
  const unreadCnt = MAILS.filter(m => m.un && m.tab === 'imp').length;
  const t1 = taskById('t1');
  const mDana = MAILS.find(m => m.id === 'dana');
  const mRavi = MAILS.find(m => m.id === 'ravi');
  const hf = S.homeFilter || 'today';
  const subTitle = { today:t('Сегодня','Today'), brief:t('Сводка Garry','Garry brief'), focus:t('На контроле','In focus'), saved:t('Закладки','Saved') }[hf];
  const taskRow = x => `
    <div class="hrow" data-a="opentask" data-d="${x.id}">
      <span class="hrow-st" data-a="tstat" data-d="${x.id}">${stIc(x.st)}</span>
      <div class="ht"><b>${esc(T(x.n))}</b><span>${x.key} · ${T(PROJ[x.proj])}</span></div>
      <span class="hm ${x.day <= 4 && x.st !== 'done' ? 'soon' : ''}">${dueLabel(x.day, x.st === 'done')}</span>
    </div>`;
  let inner = '';
  if (hf === 'brief') {
    inner = `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t('Сводка Garry · обновлено 2 мин назад','Garry brief · updated 2m ago')}</span></div>
          <h1>${t('Три решения до вечера','Three decisions before tonight')}</h1>
        </div>
        <div class="sub">${t('Сжатая выжимка по 3 звонкам, 11 задачам, почте, чатам и документам запуска Q4 — без переключения между разделами.','A tight synthesis across 3 calls, 11 tasks, mail, chats, and Q4 launch docs — without switching views.')}</div>
      </div>
      <div class="home-stack">
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('spark', 13)}<span>${t('Главное за день','Today in short')}</span></div>
            <h2>${t('Запуск Q4, песочница и лендинг','Q4 launch, sandbox & landing')}</h2>
            <p>${t('1. Подтвердить Дане дату анонса (<b>18 ноября</b>) и смету видеозаставки (<b>280 тыс. ₽</b>).\n2. Сверить с Тимофеем песочницу Northpeak до четверга и закрыть два пункта NDA.\n3. Посмотреть стейджинг лендинга с Валентиной сегодня в 19:00.', '1. Confirm announcement date (<b>Nov 18</b>) and video intro budget (<b>₽280k</b>) with Dana.\n2. Check Northpeak sandbox with Timofey before Thursday and close two NDA clauses.\n3. Review landing staging with Valentina tonight at 19:00.')}</p>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Материалы к решениям','Linked materials')}</b><span>3</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-plan"><span class="hrow-ic">${ic('doc', 14)}</span><div class="ht"><b>${t('План запуска Q4','Q4 Launch Plan')}</b><span>${t('Запуск Q4 / Презентация и PR','Q4 Launch / Launch & PR')}</span></div><span class="hm">${t('Файлы','Files')}</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-budget"><span class="hrow-ic">${ic('xls', 14)}</span><div class="ht"><b>${t('Смета Q4.xlsx','Q4 Estimate.xlsx')}</b><span>${t('Итого 510 000 ₽','Total ₽510,000')}</span></div><span class="hm">${t('Таблица','Sheet')}</span></div>
            <div class="hrow" data-a="calev" data-d="ev-dana"><span class="hrow-dot" style="background:#22c55e"></span><div class="ht"><b>${t('Ревью плана запуска Q4','Q4 launch plan review')}</b><span>${t('Дана, Яков, Тимофей','Dana, Yakov, Timofey')}</span></div><span class="hm soon">${t('Пт 11:00','Fri 11:00')}</span></div>
          </div>
        </section>
      </div>`;
  } else if (hf === 'focus') {
    const allUrg = S.tasks.filter(x => x.st !== 'done');
    inner = `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t('На контроле','In focus')}</span></div>
          <h1>${t(`${allUrg.length} активных задач`,`${allUrg.length} active tasks`)}</h1>
        </div>
        <div class="sub">${t('Любую задачу можно закрыть прямо на главной или открыть её половинный дровер, не теряя списка.','Check off any task right here or open its half-screen drawer without losing the list.')}</div>
      </div>
      <div class="home-stack">
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('tasks', 13)}<span>${t('Приоритетная очередь','Priority queue')}</span></div>
            <h2>${t('Что сейчас в работе','Currently active')}</h2>
            <p>${t('Сверху — срочные задачи по запуску Q4 и инциденту синка календаря. Нажмите на иконку статуса, чтобы отметить готовность, или на строку, чтобы открыть дровер с источником.', 'Urgent Q4 launch items and the calendar-sync fix sit on top. Tap a status circle to toggle it, or click a row to inspect details and provenance.')}</p>
            <div class="hb-acts"><button class="btn" data-a="sec" data-d="tasks">${t('Открыть все задачи','Open all tasks')} →</button></div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Задачи в работе','Active tasks')}</b><span>${allUrg.length}</span></div>
            ${allUrg.map(taskRow).join('')}
          </div>
        </section>
      </div>`;
  } else if (hf === 'saved') {
    const stMails = MAILS.filter(m => !!S.starred[m.id]);
    inner = `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t('Закладки','Saved')}</span></div>
          <h1>${t('Закреплённые материалы','Pinned materials')}</h1>
        </div>
        <div class="sub">${t('Документы, таблицы и отмеченные письма, к которым вы возвращаетесь чаще всего.','Documents, sheets, and starred emails you return to most often.')}</div>
      </div>
      <div class="home-stack">
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('doc', 13)}<span>${t('Рабочие документы','Working docs')}</span></div>
            <h2>${t('Ключевые файлы запуска Q4','Key Q4 launch files')}</h2>
            <p>${t('План запуска с интерактивным чеклистом, смета на 510 000 ₽ и требования к песочнице Northpeak — всё открывается в трёхуровневом дереве Файлов.', 'The launch plan with live milestones, the ₽510k estimate, and Northpeak sandbox requirements — all linked directly into Files.')}</p>
            <div class="hb-acts"><button class="btn" data-a="sec" data-d="files">${t('Открыть Файлы','Open Files')} →</button></div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Документы','Documents')}</b><span>3</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-plan"><span class="hrow-ic">${ic('doc', 14)}</span><div class="ht"><b>${t('План запуска Q4','Q4 Launch Plan')}</b><span>${t('Запуск Q4 / Презентация и PR','Q4 Launch / Launch & PR')}</span></div><span class="hm">14:24</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-budget"><span class="hrow-ic">${ic('xls', 14)}</span><div class="ht"><b>${t('Смета Q4.xlsx','Q4 Estimate.xlsx')}</b><span>${t('Итого 510 000 ₽ · видеозаставка 280 тыс. ₽','Total ₽510k · video intro ₽280k')}</span></div><span class="hm">11:40</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-sandbox"><span class="hrow-ic">${ic('doc', 14)}</span><div class="ht"><b>${t('Требования к песочнице','Sandbox requirements')}</b><span>${t('Запуск Q4 / Пилот Northpeak','Q4 Launch / Northpeak Pilot')}</span></div><span class="hm">${t('вчера','yesterday')}</span></div>
          </div>
        </section>
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('star', 13)}<span>${t('Почта','Mail')}</span></div>
            <h2>${t('Избранные письма','Starred emails')}</h2>
            <p>${t('Письма, отмеченные звёздочкой во входящих: вопросы Даны по запуску и инцидент с календарём от Рави.', 'Messages starred in your inbox: Dana’s launch questions and Ravi’s calendar sync report.')}</p>
            <div class="hb-acts"><button class="btn" data-a="mf" data-d="star">${t('Открыть Избранное','Open Starred')} →</button></div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Избранное','Starred')}</b><span>${stMails.length}</span></div>
            ${stMails.map(m => `<div class="hrow" data-a="mopen" data-d="${m.id}">${mavatar(m, 26)}<div class="ht"><b>${esc(T(m.subj))}</b><span>${esc(mfrom(m))}</span></div><span class="hm">${typeof m.time === 'string' ? m.time : T(m.time)}</span></div>`).join('')}
          </div>
        </section>
      </div>`;
  } else {
    const standupDone = !!S.created;
    inner = `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t('Вторник, 3 ноября · 14:25','Tuesday, November 3 · 14:25')}</span></div>
          <h1>${t('Вот что происходит сегодня, Яков','Here is what is happening today, Yakov')}</h1>
        </div>
        <div class="home-stats">
          <button class="hstat" data-a="sec" data-d="tasks">${ic('tasks', 13)}<b>${urgCount}</b><span>${t('срочные задачи','urgent tasks')}</span></button>
          <button class="hstat" data-a="sec" data-d="mail">${ic('mail', 13)}<b>${unreadCnt}</b><span>${t('непрочитанных','unread')}</span></button>
          <button class="hstat" data-a="sec" data-d="cal">${ic('cal', 13)}<b>15:00</b><span>${t('ближайшая встреча','next meeting')}</span></button>
        </div>
      </div>

      <div class="home-stack">
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('spark', 13)}<span>${t('01 · Сейчас ждёт ответа','01 · Needs your reply')}</span></div>
            <h2>${t('Дана ждёт финальный план запуска Q4','Dana needs the final Q4 launch plan')}</h2>
            <p>${t('Пять минут назад <b>Дана Уитфилд</b> написала из Northpeak: до пятничного ревью нужно подтвердить дату публичного анонса (<b>18 ноября</b>), смету видеозаставки (<b>280 тыс. ₽</b>) и состав выступающих. Garry уже связал письмо с задачей <b>GAR-142</b> и подтянул оба документа из папки запуска.', 'Five minutes ago <b>Dana Whitfield</b> emailed from Northpeak: before Friday’s review she needs confirmation on the announcement date (<b>Nov 18</b>), video intro budget (<b>₽280k</b>), and presenters. Garry already linked her email to <b>GAR-142</b> and pulled both docs from the launch folder.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="mopen" data-d="dana">${ic('mail', 13)}${t('Открыть письмо Даны','Open Dana’s email')}</button>
              <button class="btn" data-a="opentask" data-d="t1">${ic('tasks', 13)}${t('Дровер GAR-142','GAR-142 drawer')}</button>
            </div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Связанная цепочка · Запуск Q4','Connected chain · Q4 Launch')}</b><span>${t('письмо · задача · 2 файла','email · task · 2 files')}</span></div>
            ${mDana ? `<div class="hrow" data-a="mopen" data-d="dana">${mavatar(mDana, 26)}<div class="ht"><b>${esc(T(mDana.subj))}</b><span>${esc(mfrom(mDana))} — ${esc(T(mDana.prev))}</span></div><span class="hm soon">14:24</span></div>` : ''}
            ${t1 ? taskRow(t1) : ''}
            <div class="hrow" data-a="fdoc" data-d="d-plan"><span class="hrow-ic">${ic('doc', 14)}</span><div class="ht"><b>${t('План запуска Q4','Q4 Launch Plan')}</b><span>${t('Запуск Q4 / Презентация и PR · 2 из 3 этапов готовы','Q4 Launch / Launch & PR · 2 of 3 milestones done')}</span></div><span class="hm">${t('Файлы','Files')}</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-budget"><span class="hrow-ic">${ic('xls', 14)}</span><div class="ht"><b>${t('Смета Q4.xlsx','Q4 Estimate.xlsx')}</b><span>${t('Итого 510 000 ₽ · видеозаставка 280 000 ₽','Total ₽510,000 · video intro ₽280,000')}</span></div><span class="hm">${t('Таблица','Sheet')}</span></div>
          </div>
        </section>

        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('phone', 13)}<span>${t('02 · Утро · 9:48','02 · Morning · 9:48')}</span></div>
            <h2>${t('О чём договорились на стендапе','What the team agreed on standup')}</h2>
            <p>${standupDone
              ? t('Команда сверила три трека: <b>Тимофей</b> сдаёт песочницу Northpeak к четвергу, <b>Юлия</b> переносит пресс-релиз на 18-е и обновляет пресс-кит, а <b>Валентина</b> выкладывает лендинг на стейджинг сегодня в 19:00. Все три задачи со стендапа уже перенесены в трекер.', 'The team aligned on three tracks: <b>Timofey</b> ships the Northpeak sandbox by Thursday, <b>Yulia</b> moves the press release to the 18th, and <b>Valentina</b> pushes the landing page to staging tonight at 19:00. All three call tasks are already in your tracker.')
              : t('Команда сверила три трека: <b>Тимофей</b> сдаёт песочницу Northpeak к четвергу, <b>Юлия</b> переносит пресс-релиз на 18-е и обновляет пресс-кит, а <b>Валентина</b> выкладывает лендинг на стейджинг сегодня в 19:00. Garry разобрал запись на транскрипт, саммари и <b>3 задачи</b> — их можно подтвердить в один клик.', 'The team aligned on three tracks: <b>Timofey</b> ships the Northpeak sandbox by Thursday, <b>Yulia</b> moves the press release to the 18th, and <b>Valentina</b> pushes the landing page to staging tonight at 19:00. Garry extracted a transcript, summary, and <b>3 tasks</b> ready to create in one click.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="callsum" data-d="standup">${ic('spark', 13)}${t('Открыть саммари','Open summary')}</button>
              <button class="btn" data-a="srccall" data-d="14">${ic('phone', 13)}${t('Транскрипт','Transcript')}</button>
            </div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Запись и задачи в фокусе','Recording & focus tasks')}</b><span>${t('4 спикера','4 speakers')}</span></div>
            <div class="hb-call-mini" data-a="callsum" data-d="standup">
              <span class="play"><svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3.2 2.2v7.6L9.8 6z"/></svg></span>
              <div class="meta"><b>${t('Утренний стендап','Morning standup')}</b><span>${t('9:48 · 18 мин · Транскрипт, саммари и 3 задачи','9:48 · 18 min · Transcript, summary & 3 tasks')}</span></div>
              <span class="stack">${['yakov','timofey','yulia','valentina'].map(p => av(p, 22)).join('')}</span>
            </div>
            ${focusTasks.map(taskRow).join('')}
          </div>
        </section>

        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('chat', 13)}<span>${t('03 · Параллельно в команде','03 · Happening in parallel')}</span></div>
            <h2>${t('Сбой синка, обсуждения и NDA','Calendar sync, team chats & NDA')}</h2>
            <p>${t('У команды <b>Рави Мехты</b> с утра остановился синк календаря — Чайтанья уже поднял лимиты воркеров, а в <b>15:00</b> у вас короткий разбор логов. По пилоту Northpeak <b>Сэм Окафор</b> ждёт ответ юристов по двум пунктам NDA, без них доступы к песочнице не выдаём.', '<b>Ravi Mehta’s</b> team hit a calendar-sync stall this morning — Chaitanya bumped worker limits and you have a quick review at <b>15:00</b>. On the Northpeak pilot <b>Sam Okafor</b> is waiting on two open NDA clauses before sandbox credentials go out.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="chatopen" data-d="launch">${ic('hash', 13)}${t('Открыть #запуск','Open #launch')}</button>
              <button class="btn" data-a="fdoc" data-d="d-nda">${ic('doc', 13)}${t('Документ NDA','NDA doc')}</button>
            </div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('События и сигналы','Live signals')}</b><span>4</span></div>
            <div class="hrow" data-a="calev" data-d="ev-sync"><span class="hrow-dot" style="background:#4c8df6"></span><div class="ht"><b>${t('Разбор синка календаря','Calendar sync review')}</b><span>${t('Рави, Чайтанья, Яков · связано с GAR-139','Ravi, Chaitanya, Yakov · linked to GAR-139')}</span></div><span class="hm soon">${t('Сегодня 15:00','Today 15:00')}</span></div>
            ${mRavi ? `<div class="hrow" data-a="mopen" data-d="ravi">${mavatar(mRavi, 26)}<div class="ht"><b>${esc(T(mRavi.subj))}</b><span>${esc(mfrom(mRavi))} — ${esc(T(mRavi.prev))}</span></div><span class="hm">14:10</span></div>` : ''}
            <div class="hrow" data-a="chatopen" data-d="launch">${av('valentina', 26)}<div class="ht"><b>#${t('запуск','launch')} · ${pn('valentina')}</b><span>${t('Лендинг с финальным текстом уйдёт на стейджинг сегодня к 19:00.','Landing page with final copy goes to staging at 19:00 today.')}</span></div><span class="hm">10:26</span></div>
            <div class="hrow" data-a="fdoc" data-d="d-nda"><span class="hrow-ic">${ic('doc', 14)}</span><div class="ht"><b>${t('NDA и согласование юристов','NDA & legal sign-off')}</b><span>${t('Открыты п. 7.2 и п. 9.1 · без них доступы не выдаём','Clauses 7.2 & 9.1 open · holding sandbox access')}</span></div><span class="hm">${t('На согласовании','In review')}</span></div>
          </div>
        </section>

        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('cal', 13)}<span>${t('04 · Дальше на неделе','04 · Later this week')}</span></div>
            <h2>${t('Ключевые вехи до пятницы','Milestones through Friday')}</h2>
            <p>${t('Завтра в среду закрываете дизайн-ревью онбординга и юридический синк по NDA. В четверг сдаёте песочницу Northpeak и финально вычитываете пресс-кит, а в пятницу в <b>11:00</b> — ревью плана запуска Q4 с Даной.', 'Tomorrow brings onboarding design review and the legal NDA sync. Thursday is Northpeak sandbox handoff and final press kit proofread, and Friday at <b>11:00</b> closes the Q4 launch plan with Dana.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="sec" data-d="cal">${ic('cal', 13)}${t('Открыть календарь','Open calendar')} →</button>
            </div>
          </div>
          <div class="hb-info">
            <div class="hb-info-h"><b>${t('Расписание · 4–6 ноября','Schedule · Nov 4–6')}</b><span>${t('4 встречи','4 meetings')}</span></div>
            <div class="hrow" data-a="calev" data-d="ev-design"><span class="hrow-dot" style="background:#f59e0b"></span><div class="ht"><b>${t('Дизайн-ревью онбординга','Onboarding design review')}</b><span>${t('Валентина, Тимофей, Яков · 4 экрана онбординга','Valentina, Timofey, Yakov · 4 onboarding screens')}</span></div><span class="hm">${t('Ср 11:00','Wed 11:00')}</span></div>
            <div class="hrow" data-a="calev" data-d="ev-legal"><span class="hrow-dot" style="background:#8b5cf6"></span><div class="ht"><b>${t('Юристы: NDA Northpeak','Legal: Northpeak NDA')}</b><span>${t('Сэм Окафор, Тимофей, Яков · закрыть п. 7.2 и 9.1','Sam Okafor, Timofey, Yakov · close clauses 7.2 & 9.1')}</span></div><span class="hm">${t('Ср 16:00','Wed 16:00')}</span></div>
            <div class="hrow" data-a="calev" data-d="ev-sandbox"><span class="hrow-dot" style="background:#8b5cf6"></span><div class="ht"><b>${t('Сдача песочницы Northpeak','Northpeak sandbox handoff')}</b><span>${t('Тимофей, Яков · тенант, SSO и доступы','Timofey, Yakov · tenant, SSO & credentials')}</span></div><span class="hm">${t('Чт 14:00','Thu 14:00')}</span></div>
            <div class="hrow" data-a="calev" data-d="ev-dana"><span class="hrow-dot" style="background:#22c55e"></span><div class="ht"><b>${t('Ревью плана запуска Q4','Q4 launch plan review')}</b><span>${t('Дана, Яков, Тимофей · дата анонса, смета и спикеры','Dana, Yakov, Timofey · announcement date, budget & speakers')}</span></div><span class="hm soon">${t('Пт 11:00','Fri 11:00')}</span></div>
          </div>
        </section>
      </div>`;
  }
  return `
  <div class="topbar">
    <div class="crumb"><b>${t('Главная','Home')}</b>${hf !== 'today' ? `<span style="color:var(--t4)">/</span><span style="color:var(--t2)">${subTitle}</span>` : ''}</div>
    <button class="btn" data-a="spot" style="background:var(--s3);height:28px;color:var(--t2)">${ic('search', 13)}<span>${t('Поиск','Search')}</span><span class="spot-kbd" style="margin-left:6px;height:18px;font-size:10px">⌘K</span></button>
  </div>
  <div class="scroll" data-sc="home"><div class="homewrap">${inner}</div></div>`;
}

/* ---------- chats view ---------- */
function renderChats() {
  const ch = S.chats.find(c => c.id === S.chatId) || S.chats[0];
  const title = ch.type === 'ch' ? `# ${T(ch.name)}` : pn(ch.p);
  const sub = ch.type === 'ch' ? T(ch.desc) : t('Личные сообщения','Direct message');
  const renderObj = o => {
    if (!o) return '';
    if (o.type === 'task') return `<button class="c-obj" data-a="opentask" data-d="${o.id}">${ic('tasks', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
    if (o.type === 'mail') return `<button class="c-obj" data-a="mopen" data-d="${o.id}">${ic('mail', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
    if (o.type === 'call') return `<button class="c-obj" data-a="srccall" data-d="${o.ts}">${ic('phone', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
    if (o.type === 'doc') return `<button class="c-obj" data-a="fdoc" data-d="${o.id}">${ic('doc', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
    return '';
  };
  const thIdx = S.chatThread && S.chatThread.chatId === ch.id ? S.chatThread.idx : -1;
  const thMsg = thIdx >= 0 ? ch.msgs[thIdx] : null;
  const threadHtml = thMsg ? `
    <div class="chat-thread">
      <div class="ct-head"><b>${t('Тред','Thread')}</b><span style="color:var(--t3);font-size:11.5px;margin-left:6px">${(thMsg.replies || []).length} ${t('отв.','repl.')}</span><span class="sp" style="flex:1"></span><button class="ib sm" data-a="thclose" aria-label="close">${ic('x', 14)}</button></div>
      <div class="ct-msgs" id="thmsgs">
        <div class="cmsg">
          ${thMsg.p === 'garry' ? `<span class="av mono s26" style="background:var(--s5);color:var(--t1)">${ic('spark', 13)}</span>` : av(thMsg.p, 26)}
          <div class="cbod"><div class="ch"><b>${thMsg.p === 'garry' ? 'Garry' : esc(pn(thMsg.p))}</b><span>${esc(thMsg.time)}</span></div><p>${esc(T(thMsg.text))}</p></div>
        </div>
        <div class="ct-div">${t('Ответы в треде','Thread replies')}</div>
        ${(thMsg.replies || []).map(r => `
          <div class="cmsg">
            ${av(r.p, 24)}
            <div class="cbod"><div class="ch"><b>${esc(pn(r.p))}</b><span>${esc(r.time)}</span></div><p>${esc(T(r.text))}</p></div>
          </div>`).join('')}
        ${!(thMsg.replies || []).length ? `<div class="empty" style="padding:24px 0;font-size:12px">${t('Пока нет ответов — начните обсуждение','No replies yet — start the thread')}</div>` : ''}
      </div>
      <div class="ct-foot">
        <div class="cin">
          <input id="thin" data-in="threadreply" placeholder="${t('Ответить в тред...','Reply in thread...')}" autocomplete="off">
          <button class="send" data-a="thsend" aria-label="send">${ic('up', 14, 'stroke-width="2"')}</button>
        </div>
      </div>
    </div>` : '';
  return `
  <div class="chat-wrap">
    <div class="chat-head">
      <b>${ch.type === 'ch' ? ic('hash', 15) : av(ch.p, 22)}<span>${esc(ch.type === 'ch' ? T(ch.name) : pn(ch.p))}</span></b>
      <span class="ch-meta">${esc(sub)}</span>
      <span class="sp"></span>
      <button class="gbtn ${S.garryOpen ? 'on' : ''}" data-a="garry">${ic('spark', 14)}<span>${t('Выжимка треда','Thread recap')}</span></button>
      <button class="ib" data-a="spot" title="${esc(t('Поиск (⌘K)','Search (⌘K)'))}">${ic('search', 15)}</button>
    </div>
    <div class="chat-body ${thMsg ? 'th-open' : ''}">
      <div class="chat-main">
        <div class="chat-msgs" data-sc="chat" id="chatmsgs">
          <div class="chat-day">${t('Сегодня, 3 ноября','Today, November 3')}</div>
          ${ch.msgs.map((m, idx) => {
            const isG = m.p === 'garry';
            const ava = isG ? `<span class="av mono s26" style="background:var(--s5);color:var(--t1)">${ic('spark', 13)}</span>` : av(m.p, 26);
            const rcnt = (m.replies || []).length;
            return `
            <div class="cmsg ${isG ? 'is-garry' : ''} ${thIdx === idx ? 'th-sel' : ''}">
              ${ava}
              <div class="cbod">
                <div class="ch"><b>${isG ? 'Garry' : esc(pn(m.p))}</b>${isG ? `<span class="gbadge">${t('ассистент','assistant')}</span>` : ''}<span>${esc(m.time)}</span></div>
                <p>${esc(T(m.text))}</p>
                ${renderObj(m.obj)}
                ${m.acts ? `<div class="c-acts">${m.acts.map(a => `<button class="btn" data-a="${a.a}" data-d="${a.d}">${esc(T(a.label))}</button>`).join('')}</div>` : ''}
                <div class="c-th-row">
                  <button class="c-th-btn ${rcnt ? 'has' : ''}" data-a="thopen" data-d="${idx}">${ic('chat', 12)}<span>${rcnt ? t(`${rcnt} ${rcnt === 1 ? 'ответ в треде' : 'ответа в треде'}`, `${rcnt} ${rcnt === 1 ? 'reply' : 'replies'}`) : t('Ответить в треде','Reply in thread')}</span></button>
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
        <div class="chat-foot">
          <div class="cin">
            <input id="chatin" data-in="chatmsg" placeholder="${t(`Написать в ${title} (или @Garry)...`, `Message ${title} (or @Garry)...`)}" autocomplete="off">
            <button class="ib sm" data-a="chatgarry" title="${esc(t('Спросить Garry в чате','Ask Garry in chat'))}">${ic('spark', 14)}</button>
            <button class="send" data-a="chatsend" aria-label="send">${ic('up', 14, 'stroke-width="2"')}</button>
          </div>
        </div>
      </div>
      ${threadHtml}
    </div>
  </div>`;
}
function sendChatMsg(v) {
  v = v.trim(); if (!v) return;
  const ch = S.chats.find(c => c.id === S.chatId); if (!ch) return;
  const now = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
  ch.msgs.push({ p:'yakov', time:now, text:[v, v] });
  if (/@garry|garry|гарри|итог|задач|срок/i.test(v)) {
    ch.msgs.push({
      p:'garry', time:now,
      text:['Зафиксировал в контексте канала. Если нужно, могу сразу создать задачу в «Запуск Q4» или подтянуть детали из письма Даны.', 'Noted in channel context. I can create a task in Q4 Launch or pull details from Dana\'s email if you\'d like.'],
      acts:[{ a:'opentask', d:'t1', label:['Открыть GAR-142','Open GAR-142'] }, { a:'fdoc', d:'d-plan', label:['План запуска Q4','Q4 Launch Plan'] }]
    });
  }
  render();
  const box = $('#chatmsgs'); if (box) box.scrollTop = box.scrollHeight;
}
function sendThreadMsg(v) {
  v = v.trim(); if (!v || !S.chatThread) return;
  const ch = S.chats.find(c => c.id === S.chatThread.chatId); if (!ch) return;
  const m = ch.msgs[S.chatThread.idx]; if (!m) return;
  const now = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
  (m.replies = m.replies || []).push({ p:'yakov', time:now, text:[v, v] });
  render();
  const box = $('#thmsgs'); if (box) box.scrollTop = box.scrollHeight;
}

/* ---------- macOS Spotlight Search ---------- */
function spotItems() {
  const q = S.spotQ.trim().toLowerCase();
  const tab = S.spotTab;
  const items = [];
  if (tab === 'all' || tab === 'tasks') {
    S.tasks.forEach(x => {
      const title = T(x.n), sub = `${x.key} · ${T(PROJ[x.proj])} · ${dueLabel(x.day, x.st === 'done')}`;
      if (!q || (title + ' ' + sub + ' ' + x.tags.join(' ')).toLowerCase().includes(q)) {
        items.push({ grp:t('Задачи','Tasks'), icn:'tasks', title, sub, meta:x.key, run:() => { S.spotOpen = false; nav({ section:'tasks', drawer:x.id, taskFilter:'all', projFilter:null, garryOpen:false }); } });
      }
    });
  }
  if ((tab === 'all' || tab === 'files') && MOD.fullTree) {
    const walkDocs = (nodes, path) => nodes.forEach(n => {
      if (n.type === 'folder') walkDocs(n.children || [], path.concat(T(n.name)));
      else {
        const title = T(n.name), sub = path.join(' / ');
        if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
          items.push({ grp:t('Файлы','Files'), icn:n.kind === 'sheet' ? 'xls' : 'doc', title, sub, meta:T(n.upd || ['','']), run:() => { S.spotOpen = false; openDoc(n.id); } });
        }
      }
    });
    walkDocs(MOD.fullTree(S), []);
  }
  if ((tab === 'all' || tab === 'cal') && MOD.EVENTS0) {
    MOD.EVENTS0.concat(S.userEvents || []).forEach(ev => {
      const title = T(ev.title), sub = `${t(ev.d + ' нояб.', 'Nov ' + ev.d)} · ${T(ev.agenda || ['',''])}`;
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Календарь','Calendar'), icn:'cal', title, sub, meta:t(ev.d + ' нояб.', 'Nov ' + ev.d), run:() => { S.spotOpen = false; openEvent(ev.id); } });
      }
    });
  }
  if (tab === 'all' || tab === 'mail') {
    MAILS.filter(m => m.tab === 'imp').forEach(m => {
      const title = T(m.subj), sub = `${mfrom(m)} — ${T(m.prev)}`;
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Почта','Mail'), icn:'mail', title, sub, meta:typeof m.time === 'string' ? m.time : T(m.time), run:() => { S.spotOpen = false; openMail(m.id); } });
      }
    });
  }
  if (tab === 'all' || tab === 'chat') {
    S.chats.forEach(c => {
      const title = c.type === 'ch' ? '#' + T(c.name) : pn(c.p);
      const last = c.msgs[c.msgs.length - 1];
      const sub = last ? T(last.text) : '';
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Чаты','Chats'), icn:c.type === 'ch' ? 'hash' : 'chat', title, sub, meta:last ? last.time : '', run:() => { S.spotOpen = false; openChat(c.id); } });
      }
    });
  }
  if (tab === 'all' || tab === 'calls') {
    (MOD.CALLS_LIST || []).forEach(c => {
      const title = T(c.title), sub = `${T(c.date)} · ${T(c.durLabel)} · ${t('Транскрипт и итоги','Transcript & summary')}`;
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Звонки','Calls'), icn:'phone', title, sub, meta:c.time, run:() => { S.spotOpen = false; openCall(c.id); } });
      }
    });
    UTT.forEach(u => {
      const txt = T(u.text);
      if (q && (txt + ' ' + pn(u.p)).toLowerCase().includes(q)) {
        items.push({ grp:t('Звонки и транскрипт','Calls & transcript'), icn:'phone', title:`${pn(u.p)} · ${fmt(u.ts)}`, sub:txt, meta:fmt(u.ts), run:() => { S.spotOpen = false; nav({ section:'calls', callId:'standup', drawer:null, mailOpen:null }); seek(u.ts); } });
      }
    });
  }
  if (q) {
    items.unshift({
      grp:'Garry', icn:'spark',
      title:t(`Спросить Garry: «${S.spotQ.trim()}»`, `Ask Garry: "${S.spotQ.trim()}"`),
      sub:t('Ответит с учётом звонков, задач, почты, файлов и чатов','Answers across calls, tasks, mail, files and chats'),
      meta:'↵',
      run:() => { const qv = S.spotQ.trim(); S.spotOpen = false; nav({ garryOpen:true }); ask(qv); }
    });
  }
  return items.slice(0, 14);
}
function renderSpot() {
  const wrap = $('#spot'); if (!wrap) return;
  wrap.classList.toggle('open', S.spotOpen);
  wrap.setAttribute('aria-hidden', String(!S.spotOpen));
  if (!S.spotOpen) { wrap.innerHTML = ''; return; }
  const items = spotItems();
  S.spotIdx = Math.max(0, Math.min(S.spotIdx, Math.max(0, items.length - 1)));
  const tabs = [['all', t('Всё','All')], ['tasks', t('Задачи','Tasks')], ['files', t('Файлы','Files')], ['cal', t('Календарь','Calendar')], ['mail', t('Почта','Mail')], ['chat', t('Чаты','Chats')], ['calls', t('Звонки','Calls')]];
  let lastGrp = '', listHtml = '';
  items.forEach((it, idx) => {
    if (it.grp !== lastGrp) { lastGrp = it.grp; listHtml += `<div class="spot-grp">${esc(it.grp)}</div>`; }
    listHtml += `<button class="spot-item ${idx === S.spotIdx ? 'sel' : ''}" data-a="spotpick" data-d="${idx}"><span class="sic">${ic(it.icn, 14)}</span><span class="stxt"><b>${esc(it.title)}</b><span>${esc(it.sub)}</span></span><span class="sm">${esc(it.meta)}</span></button>`;
  });
  if (!items.length) listHtml = `<div class="spot-empty">${t('Ничего не найдено — попробуйте «Northpeak», «Дана», «Смета» или «GAR-142»','Nothing found — try "Northpeak", "Dana", "Estimate", or "GAR-142"')}</div>`;
  wrap.innerHTML = `
    <div class="spot" role="dialog" aria-label="${esc(t('Поиск','Search'))}">
      <div class="spot-in">
        ${ic('search', 18)}
        <input id="spotin" value="${esc(S.spotQ)}" placeholder="${esc(t('Поиск по звонкам, задачам, файлам, календарю, почте и чатам...','Search calls, tasks, files, calendar, mail, chats...'))}" autocomplete="off">
        <span class="spot-kbd">ESC</span>
      </div>
      <div class="spot-tabs">${tabs.map(([k, l]) => `<button class="${S.spotTab === k ? 'on' : ''}" data-a="spottab" data-d="${k}">${l}</button>`).join('')}</div>
      <div class="spot-list" id="spotlist">${listHtml}</div>
      <div class="spot-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> ${t('навигация','navigate')}</span>
        <span><kbd>↵</kbd> ${t('открыть','open')} · <kbd>⌘K</kbd> ${t('поиск','search')}</span>
      </div>
    </div>`;
  const inp = $('#spotin');
  if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
function openSpot(open) {
  S.spotOpen = open;
  if (open) { S.spotIdx = 0; S.overlay = null; }
  renderRail();
  renderSpot();
  renderOverlay();
}
function openChat(id) {
  const ch = S.chats.find(c => c.id === id);
  if (ch) ch.un = 0;
  S.chatThread = null;
  nav({ section:'chat', chatId:id, drawer:null, mailOpen:null, calEvent:null, garryOpen:false });
  setTimeout(() => { const b = $('#chatmsgs'); if (b) b.scrollTop = b.scrollHeight; }, 0);
}
function openDoc(id) {
  const f = MOD.findNode && MOD.findNode(S, id);
  const patch = { section:'files', fileId:id, drawer:null, mailOpen:null, calEvent:null, overlay:null };
  if (f && f.parent) { patch.folderId = f.parent.id; S.openFolders[f.parent.id] = true; }
  nav(patch);
}
function openEvent(id) {
  const ev = MOD.EVENTS0 && MOD.EVENTS0.concat(S.userEvents || []).find(e => e.id === id);
  nav({ section:'cal', calEvent:id, calDay:ev ? ev.d : S.calDay, drawer:null, mailOpen:null, garryOpen:false, overlay:null });
}
function openCall(id) {
  setPlay(false);
  nav({ section:'calls', callId:id, cur:0, drawer:null, mailOpen:null, calEvent:null, garryOpen:S.settings.auto !== false, overlay:null });
}

/* ---------- overlays ---------- */
function renderOverlay() {
  const el = $('#poplayer'); if (!el) return;
  el.classList.toggle('open', !!S.overlay);
  if (!S.overlay) { el.innerHTML = ''; return; }
  const ctx = modCtx();
  if (S.overlay === 'quick' && MOD.renderQuickMenu) el.innerHTML = MOD.renderQuickMenu(ctx);
  else if (S.overlay === 'downloads' && MOD.renderDownloadsPop) el.innerHTML = MOD.renderDownloadsPop(ctx);
  else if (S.overlay === 'settings' && MOD.renderSettingsModal) el.innerHTML = MOD.renderSettingsModal(ctx);
  else if (S.overlay === 'compose' && MOD.renderComposeModal) el.innerHTML = MOD.renderComposeModal(ctx);
  else el.innerHTML = '';
}

/* ---------- main render ---------- */
function saveScroll() { const o = {}; document.querySelectorAll('[data-sc]').forEach(e => o[e.dataset.sc] = e.scrollTop); return o; }
function restoreScroll(o) { document.querySelectorAll('[data-sc]').forEach(e => { if (o[e.dataset.sc]) e.scrollTop = o[e.dataset.sc]; }); }
let lastSec = null;
function render() {
  const sc = lastSec === S.section ? saveScroll() : {};
  const win = $('#win');
  win.classList.toggle('gp-open', S.garryOpen);
  win.classList.toggle('sb-open', S.sbOpen);
  win.classList.toggle('compact', S.settings && S.settings.density === 'compact');
  const hasDrawer = (S.drawer && S.section === 'tasks') || (S.calEvent && S.section === 'cal');
  const stage = $('#stage');
  stage.className = 'stage sec-' + S.section + (hasDrawer ? ' dr' : '') + (S.mailOpen && S.section === 'mail' ? ' mo' : '');
  renderTb(); renderRail(); renderSb();
  $('#view').innerHTML =
    S.section === 'home' ? renderHome() :
    S.section === 'files' && MOD.renderFilesView ? MOD.renderFilesView(modCtx()) :
    S.section === 'cal' && MOD.renderCalView ? MOD.renderCalView(modCtx()) :
    S.section === 'chat' ? renderChats() :
    S.section === 'calls' ? renderCalls() :
    S.section === 'tasks' ? renderTasks() :
    renderMail();
  if (S.drawer && S.section === 'tasks') renderDrawer();
  else if (S.calEvent && S.section === 'cal' && MOD.renderEventDrawer) MOD.renderEventDrawer(modCtx({ el:$('#drawer') }));
  renderGp(); renderSpot(); renderOverlay();
  if (S.section === 'calls') updatePlayer();
  restoreScroll(sc); lastSec = S.section;
  if (S.garryOpen) scrollGp();
  if (S.adding) { const i = $('#newtask'); if (i) i.focus(); }
  if (S.addingSub) { const i = $('#newsub'); if (i) i.focus(); }
}

/* ---------- actions ---------- */
function createCallTasks(silent, callId) {
  const c = (callId && MOD.CALLS_LIST && MOD.CALLS_LIST.find(x => x.id === callId)) || curCall();
  if (isCallCreated(c)) return;
  const picks = callPickArr(c);
  const picked = (c.tasks || []).map((tk, i) => [tk, i]).filter(([, i]) => picks[i]);
  if (!picked.length) return;
  picked.forEach(([tk]) => {
    const x = mk(tk.n, { prio:'high', st:'todo', day:tk.day, proj:c.proj || 'q4', as:[tk.p], tags:[c.proj === 'plat' ? 'design' : 'q4'], upd:['сейчас','now'], by:'yakov', src:{ type:'call', ts:tk.ts }, srcText:T(tk.q), desc:[`Задача выделена Garry из звонка «${T(c.title)}». ${T(tk.q)}`, `Task extracted by Garry from "${T(c.title)}". ${T(tk.q)}`] });
    S.tasks.push(x); S.fresh.add(x.id);
  });
  if (c.id === 'standup') S.created = true;
  else S.callCreated[c.id] = true;
  S.badge += picked.length; render();
  if (!silent) toast(t(`Создано ${picked.length} ${plural(picked.length)} в «Задачах»`, `Created ${picked.length} ${plural(picked.length)} in Tasks`), { a:'sec', d:'tasks', label:t('Открыть задачи','Open tasks') });
}
function mailAction(kind) {
  const m = MAILS.find(x => x.id === S.mailOpen); if (!m) return;
  if (kind === 'task') {
    const ex = S.tasks.find(x => x.src && x.src.type === 'mail' && x.src.id === m.id);
    if (ex) { toast(t('Задача уже создана — ' + ex.key, 'Task already exists — ' + ex.key), { a:'opentask', d:ex.id, label:t('Открыть задачу','Open task') }); return; }
    const x = mk([`Ответить: ${T(m.subj)}`, `Follow up: ${T(m.subj)}`], { prio:'high', day:4, proj:'q4', as:['yakov'], tags:m.tags.slice(0, 2), upd:['сейчас','now'], by:'yakov', src:{ type:'mail', id:m.id }, desc:[`Задача создана Garry из письма. ${T(m.prev)}`, `Task created by Garry from an email. ${T(m.prev)}`] });
    S.tasks.push(x); S.fresh.add(x.id); S.badge++; render();
    toast(t('Задача создана: ' + x.key, 'Task created: ' + x.key), { a:'opentask', d:x.id, label:t('Открыть задачу','Open task') });
  } else if (kind === 'confirm') {
    if ((S.replies[m.id] || []).length) { toast(t('Ответ уже отправлен','Reply already sent')); return; }
    const txt = m.id === 'dana' ? t('Привет, Дана! Подтверждаю: анонс 18 ноября, бюджет на видеозаставку — 280 тыс. ₽. Состав выступающих пришлю до пятницы. Яков', 'Hi Dana! Confirmed: announcement on November 18, video intro budget ₽280k. I\'ll send the list of presenters by Friday. Yakov') : t('Подтверждаю, спасибо! Вернусь с деталями до конца недели. Яков', 'Confirmed, thanks! I\'ll get back with details by the end of the week. Yakov');
    (S.replies[m.id] = S.replies[m.id] || []).push({ text:txt }); render();
    toast(t('Ответ отправлен · ' + mfrom(m), 'Reply sent · ' + mfrom(m)));
    const b = $('.thread'); if (b) b.scrollIntoView({ block:'nearest', behavior:'smooth' });
  } else if (kind === 'cal') {
    if (!S.events.includes(m.id)) S.events.push(m.id); render();
    toast(t('Ревью плана запуска Q4 · Пт 11:00 добавлено в календарь', 'Q4 launch plan review · Fri 11:00 added to calendar'), { a:'calev', d:'ev-dana', label:t('Открыть в календаре','Open in calendar') });
  }
}
function openMail(id) { const m = MAILS.find(x => x.id === id); if (m) m.un = false; nav({ section:'mail', mailOpen:id, drawer:null, calEvent:null, garryOpen:false }); }
function sec(s) {
  S.overlay = null;
  nav({ section:s, drawer:null, calEvent:null, mailOpen:s === 'mail' ? S.mailOpen : null, garryOpen:s === 'calls' ? (S.garryOpen || (S.settings && S.settings.auto)) : false });
  if (isMobileish()) S.sbOpen = false;
  render();
}
function submitNewTask(v) {
  v = v.trim(); S.adding = false;
  if (v) { const x = mk([v, v], { prio:'low', day:7, proj:S.projFilter || 'q4', by:'yakov', as:['yakov'], upd:['сейчас','now'] }); S.tasks.push(x); S.fresh.add(x.id); toast(t('Задача добавлена: ' + x.key, 'Task added: ' + x.key)); }
  render();
}
function sendReply(v) {
  v = v.trim(); if (!v || !S.mailOpen) return;
  (S.replies[S.mailOpen] = S.replies[S.mailOpen] || []).push({ text:v }); render(); toast(t('Ответ отправлен','Reply sent'));
}
function sendComment(v) {
  v = v.trim(); const x = taskById(S.drawer); if (!v || !x) return;
  x.act.push({ p:'yakov', time:new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }), text:[v, v] }); render();
  const b = document.querySelector('.dr-body'); if (b) b.scrollTop = b.scrollHeight;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, d = el.dataset.d;
  switch (a) {
    case 'back': go(-1); break;
    case 'fwd': go(1); break;
    case 'stub': toast(t('Готово','Done')); break;
    case 'sec': sec(d); break;
    case 'tabx': {
      e.stopPropagation();
      if (S.tabs.length <= 1) break;
      S.tabs = S.tabs.filter(x => x !== d);
      if (S.section === d) sec(S.tabs[S.tabs.length - 1]); else renderTb();
      break;
    }
    case 'garry': nav({ garryOpen:!S.garryOpen }); if (S.garryOpen) setTimeout(() => { const i = $('#gin'); if (i) i.focus(); }, 340); break;
    case 'sidebar': S.sbOpen = !S.sbOpen; render(); break;
    case 'cf': S.callFilter = d; renderSb(); break;
    case 'callpick': S.trSearch = ''; S.trSearchOpen = false; openCall(d); break;
    case 'ctab': S.callTab = d; render(); break;
    case 'trfind': S.trSearchOpen = !S.trSearchOpen; if (!S.trSearchOpen) S.trSearch = ''; render(); if (S.trSearchOpen) { const i = $('#trsearch'); if (i) i.focus(); } break;
    case 'trclear': S.trSearch = ''; render(); { const i = $('#trsearch'); if (i) i.focus(); } break;
    case 'sumseek': S.callTab = 'transcript'; render(); seek(+d); break;
    case 'cpick': {
      const [cid, idx] = (d || '').split(':');
      const c = (MOD.CALLS_LIST && MOD.CALLS_LIST.find(x => x.id === cid)) || curCall();
      const arr = callPickArr(c); arr[+idx] = !arr[+idx]; render(); break;
    }
    case 'cmktasks': createCallTasks(false, d); break;
    case 'play': { const dur = curCall().dur || DUR; if (S.cur >= dur) S.cur = 0; setPlay(!S.playing); break; }
    case 'track': { const dur = curCall().dur || DUR; const r = $('#track').getBoundingClientRect(); S.cur = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur; updatePlayer(); break; }
    case 'seek': case 'stamp': seek(+d); break;
    case 'pick': S.picks[+d] = !S.picks[+d]; renderGp(); break;
    case 'editpick': toast(t('Нажмите на задачу, чтобы исключить её','Click a task to exclude it')); break;
    case 'mktasks': createCallTasks(false); break;
    case 'chat': { const i = $('#gin'); const v = i.value; i.value = ''; ask(v); break; }
    case 'suggest': ask(d); break;
    case 'tf': nav({ taskFilter:d, projFilter:null, drawer:null }); break;
    case 'ptoggle': S.projOpen = !S.projOpen; renderSb(); break;
    case 'pfilter': e.stopPropagation(); nav({ section:'tasks', projFilter:d, drawer:null, garryOpen:false }); break;
    case 'grp': S.collapsed[d] = !S.collapsed[d]; render(); break;
    case 'tstat': { e.stopPropagation(); const x = taskById(d); x.st = x.st === 'done' ? 'todo' : 'done'; S.fresh.delete(d); render(); if (x.st === 'done') toast(t('Готово: ' + T(x.n), 'Done: ' + T(x.n))); break; }
    case 'open': S.addingSub = false; S.drPop = null; nav({ drawer:d, garryOpen:false }); break;
    case 'drawer-close': S.addingSub = false; S.drPop = null; nav({ drawer:null, calEvent:null }); break;
    case 'dnav': { S.drPop = null; const l = filtered().slice().sort((p, q) => p.day - q.day); const i = l.findIndex(x => x.id === S.drawer) + (+d); if (l[i]) nav({ drawer:l[i].id }); break; }
    case 'dpick': S.drPop = S.drPop === d ? null : d; renderDrawer(); break;
    case 'dset': {
      const x = taskById(S.drawer); if (!x) break;
      const [k, v] = (d || '').split(':');
      if (k === 'st') { x.st = v; S.drPop = null; }
      else if (k === 'proj') { x.proj = v; S.drPop = null; }
      else if (k === 'prio') { x.prio = v; S.drPop = null; }
      else if (k === 'est') { x.est = DR_ESTS[+v]; S.drPop = null; }
      else if (k === 'day') { x.day = +v; S.drPop = null; }
      else if (k === 'tag') {
        if (x.tags.includes(v)) x.tags = x.tags.filter(t0 => t0 !== v);
        else x.tags = [...x.tags, v];
      } else if (k === 'as') {
        if (x.as.includes(v)) { if (x.as.length > 1) x.as = x.as.filter(p => p !== v); }
        else x.as = [...x.as, v];
      } else if (k === 'watch') {
        if (x.watchers.includes(v)) x.watchers = x.watchers.filter(p => p !== v);
        else x.watchers = [...x.watchers, v];
      }
      render();
      break;
    }
    case 'dstat': { const x = taskById(S.drawer); const o = ['todo','prog','rev','done']; x.st = o[(o.indexOf(x.st) + 1) % 4]; render(); break; }
    case 'dprio': { const x = taskById(S.drawer); const o = ['urgent','high','med','low']; x.prio = o[(o.indexOf(x.prio) + 1) % 4]; render(); break; }
    case 'sub': { const x = taskById(S.drawer); x.sub[+d].done = !x.sub[+d].done; render(); break; }
    case 'addsub': S.addingSub = true; render(); break;
    case 'cmt': { const i = $('#cmt'); const v = i.value; sendComment(v); break; }
    case 'addtask': S.adding = true; if (S.taskFilter !== 'all' && !S.projFilter) S.taskFilter = 'all'; render(); break;
    case 'copylink': toast(t(`Ссылка на ${d} скопирована`, `Link to ${d} copied`)); break;
    case 'srcmail': openMail('dana'); break;
    case 'srccall': nav({ section:'calls', callId:'standup', drawer:null, calEvent:null, garryOpen:true }); seek(+d || 21); break;
    case 'opentask': nav({ section:'tasks', drawer:d, taskFilter:'all', projFilter:null, calEvent:null, garryOpen:false }); break;
    case 'mtab': nav({ mailTab:d, mailOpen:null }); break;
    case 'mf': nav({ section:'mail', mailFolder:d, mailOpen:null, drawer:null, calEvent:null }); break;
    case 'mopen': openMail(d); break;
    case 'mclose': nav({ mailOpen:null }); break;
    case 'mstar': S.starred[d] = !S.starred[d]; render(); toast(S.starred[d] ? t('Добавлено в избранное','Starred') : t('Убрано из избранного','Unstarred')); break;
    case 'march': S.archived[d] = !S.archived[d]; if (S.archived[d]) S.mailOpen = null; render(); toast(S.archived[d] ? t('Перенесено в архив','Moved to archive') : t('Возвращено во входящие','Restored to inbox')); break;
    case 'mtrash': S.trashed[d] = !S.trashed[d]; if (S.trashed[d]) S.mailOpen = null; render(); toast(S.trashed[d] ? t('Перенесено в корзину','Moved to trash') : t('Восстановлено','Restored')); break;
    case 'mtask': mailAction('task'); break;
    case 'mconfirm': mailAction('confirm'); break;
    case 'mcal': mailAction('cal'); break;
    case 'replyfocus': { const i = $('#rep'); if (i) i.focus(); break; }
    case 'reply': { const i = $('#rep'); sendReply(i.value); break; }
    /* files */
    case 'ftoggle': e.stopPropagation(); S.openFolders[d] = !S.openFolders[d]; renderSb(); break;
    case 'fopen': S.openFolders[d] = true; nav({ section:'files', folderId:d, fileId:null, drawer:null, calEvent:null, overlay:null }); break;
    case 'fdoc': openDoc(d); break;
    case 'fhome': nav({ section:'files', folderId:'f-q4', fileId:null }); break;
    case 'fback': nav({ section:'files', fileId:null }); break;
    case 'fnew': {
      S.overlay = null;
      if (MOD.createDoc) {
        const docId = MOD.createDoc(S, S.folderId || 'f-pr');
        const found = MOD.findNode && MOD.findNode(S, docId);
        nav({ section:'files', fileId:docId, drawer:null, calEvent:null });
        toast(t('Создана заметка: ' + (found ? T(found.node.name) : ''), 'Created note: ' + (found ? T(found.node.name) : '')));
      }
      break;
    }
    case 'fcheck': S.docChecks[d] = !S.docChecks[d]; render(); break;
    /* calendar */
    case 'calday': nav({ section:'cal', calDay:+d }); break;
    case 'callayer': S.calLayers[d] = !S.calLayers[d]; render(); break;
    case 'calev': openEvent(d); break;
    case 'calnew': {
      S.overlay = null;
      const day = Math.max(2, Math.min(6, S.calDay || 3));
      const id = 'ev-u' + (S.userEvents.length + 1);
      S.userEvents.push({
        id, d:day, s:16, e:17, cal:'q4',
        title:['Синк по запуску Q4','Q4 launch sync'],
        who:['yakov','timofey','valentina'],
        agenda:['Короткая сверка статусов перед отправкой финального плана Дане.','Quick status check before sending the final plan to Dana.'],
        links:[{ k:'task', id:'t1', l:['GAR-142 · Отправить Дане план запуска','GAR-142 · Send Dana the launch plan'] }]
      });
      nav({ section:'cal', calDay:day, calEvent:id, drawer:null, mailOpen:null });
      toast(t('Встреча добавлена в календарь · 16:00','Meeting added to calendar · 16:00'));
      break;
    }
    case 'rsvp': if (S.calEvent) { S.rsvp[S.calEvent] = d; render(); toast(d === 'yes' ? t('Ответ: Пойду','RSVP: Going') : d === 'maybe' ? t('Ответ: Возможно','RSVP: Maybe') : t('Ответ: Не смогу','RSVP: Declined')); } break;
    /* overlays & settings & compose */
    case 'ov': S.overlay = S.overlay === d ? null : d; renderOverlay(); renderRail(); break;
    case 'ovclose': if (el.tagName === 'BUTTON' || e.target === el) { S.overlay = null; renderOverlay(); renderRail(); } break;
    case 'cmpclose': S.overlay = null; renderOverlay(); renderRail(); break;
    case 'setopt': {
      const [k, v] = (d || '').split(':');
      if (k === 'lang') { lang = v; document.documentElement.lang = lang; render(); toast(lang === 'en' ? 'Language switched to English' : 'Язык переключён на русский'); }
      else if (k === 'density') { S.settings.density = v; render(); }
      else if (k === 'auto') { S.settings.auto = (v === 'on' || v === '1'); render(); }
      break;
    }
    case 'qm-task': S.overlay = null; S.adding = true; nav({ section:'tasks', taskFilter:'all', projFilter:null, drawer:null }); break;
    case 'qm-mail': S.overlay = 'compose'; renderOverlay(); break;
    case 'cmpsend': {
      const to = (S.compose.to || '').trim() || 'dana@northpeak.com';
      const subj = (S.compose.subj || '').trim() || t('Без темы','No subject');
      const body = (S.compose.body || '').trim();
      const now = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
      S.sentMsgs.unshift({ to, subj, body, time:now });
      S.compose = { to:'', subj:'', body:'' };
      S.overlay = null;
      nav({ section:'mail', mailFolder:'sent', mailOpen:null });
      toast(t('Письмо отправлено · ' + to, 'Email sent · ' + to));
      break;
    }
    case 'cmpdraft': {
      const now = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
      S.drafts.unshift({ id:'dr' + Date.now(), to:S.compose.to || '', subj:[S.compose.subj || 'Без темы', S.compose.subj || 'No subject'], body:[S.compose.body || '', S.compose.body || ''], time:[now, now] });
      S.compose = { to:'', subj:'', body:'' };
      S.overlay = null;
      nav({ section:'mail', mailFolder:'drafts', mailOpen:null });
      toast(t('Сохранено в черновиках','Saved to drafts'));
      break;
    }
    /* spotlight, home, chats & threads */
    case 'spot': openSpot(!S.spotOpen); break;
    case 'spottab': S.spotTab = d; S.spotIdx = 0; renderSpot(); break;
    case 'spotpick': { const it = spotItems()[+d]; if (it) it.run(); break; }
    case 'hf': S.homeFilter = d; render(); break;
    case 'chf': S.chatFilter = d; renderSb(); break;
    case 'chatopen': openChat(d); break;
    case 'chatsend': { const i = $('#chatin'); if (i) sendChatMsg(i.value); break; }
    case 'chatgarry': { const i = $('#chatin'); if (i) { i.value = '@Garry '; i.focus(); } break; }
    case 'thopen': S.chatThread = { chatId:S.chatId, idx:+d }; render(); setTimeout(() => { const i = $('#thin'); if (i) i.focus(); }, 0); break;
    case 'thclose': S.chatThread = null; render(); break;
    case 'thsend': { const i = $('#thin'); if (i) sendThreadMsg(i.value); break; }
    case 'callsum': S.callTab = 'summary'; nav({ section:'calls', callId:d || 'standup', drawer:null, mailOpen:null, calEvent:null }); break;
  }
});
document.addEventListener('click', e => {
  if (S.spotOpen && e.target.id === 'spot') openSpot(false);
  if (S.drPop && !e.target.closest('.mr')) { S.drPop = null; renderDrawer(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'spotin') { S.spotQ = e.target.value; S.spotIdx = 0; renderSpot(); return; }
  const k = e.target.dataset && e.target.dataset.in;
  if (k === 'docnote') S.docNotes[e.target.dataset.d] = e.target.value;
  else if (k === 'cmpto') S.compose.to = e.target.value;
  else if (k === 'cmpsubj') S.compose.subj = e.target.value;
  else if (k === 'cmpbody') S.compose.body = e.target.value;
  else if (k === 'drtitle') { const x = taskById(S.drawer); if (x) { x.n = [e.target.value, e.target.value]; const row = document.querySelector(`.row[data-d="${x.id}"] .nm`); if (row) row.textContent = e.target.value; } }
  else if (k === 'drdesc') { const x = taskById(S.drawer); if (x) x.desc = [e.target.value, e.target.value]; }
  else if (k === 'trsearch') {
    S.trSearch = e.target.value;
    const c = curCall(), q = S.trSearch.trim().toLowerCase();
    const utts = q ? c.utt.filter(u => (T(u.text) + ' ' + pn(u.p)).toLowerCase().includes(q)) : c.utt;
    const el = $('#tr');
    if (el) el.innerHTML = utts.length
      ? utts.map((u, i) => `<div class="ut" data-i="${i}">${av(u.p, 24)}<div class="b"><div class="n">${pn(u.p)}<span class="ts" data-a="seek" data-d="${u.ts}">${fmt(u.ts)}</span></div><p>${esc(T(u.text))}</p></div></div>`).join('')
      : `<div class="empty" style="padding:28px 0">${t('По запросу ничего не найдено в транскрипте','No matches in this transcript')}</div>`;
  }
});
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSpot(!S.spotOpen);
    return;
  }
  if (S.spotOpen) {
    const items = spotItems();
    if (e.key === 'Escape') { e.preventDefault(); openSpot(false); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { S.spotIdx = (S.spotIdx + 1) % items.length; renderSpot(); } return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { S.spotIdx = (S.spotIdx - 1 + items.length) % items.length; renderSpot(); } return; }
    if (e.key === 'Enter') { e.preventDefault(); if (items[S.spotIdx]) items[S.spotIdx].run(); return; }
    return;
  }
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in) {
    const v = e.target.value, k = e.target.dataset.in;
    if (k === 'chat') { e.target.value = ''; ask(v); }
    else if (k === 'chatmsg') { e.target.value = ''; sendChatMsg(v); }
    else if (k === 'threadreply') { e.target.value = ''; sendThreadMsg(v); }
    else if (k === 'newtask') submitNewTask(v);
    else if (k === 'newsub') { v.trim() && taskById(S.drawer).sub.push({ n:[v.trim(), v.trim()], d:['сегодня','today'], p:'yakov', done:false }); S.addingSub = false; render(); }
    else if (k === 'cmt') sendComment(v);
    else if (k === 'reply') sendReply(v);
  } else if (e.key === 'Escape') {
    if (S.overlay) { S.overlay = null; renderOverlay(); renderRail(); }
    else if (S.drPop) { S.drPop = null; renderDrawer(); }
    else if (S.adding) { S.adding = false; render(); }
    else if (S.chatThread) { S.chatThread = null; render(); }
    else if (S.drawer || S.calEvent) nav({ drawer:null, calEvent:null });
    else if (S.mailOpen) nav({ mailOpen:null });
  }
});
document.addEventListener('focusout', e => { if (e.target.id === 'newtask' && S.adding && !e.target.value.trim()) { S.adding = false; setTimeout(render, 0); } });
window.addEventListener('resize', () => { const m = isMobileish(); if (m !== S._m) { S._m = m; S.sbOpen = !m; render(); } });
S._m = isMobileish();

/* ---------- boot ---------- */
(function boot() {
  const v = Q.get('view');
  if (v === 'home') { S.section = 'home'; }
  else if (v === 'files') { S.section = 'files'; }
  else if (v === 'cal' || v === 'calendar') { S.section = 'cal'; }
  else if (v === 'chat' || v === 'chats') { S.section = 'chat'; }
  else if (v === 'search' || v === 'spotlight') { S.section = 'home'; S.spotOpen = true; }
  else if (v === 'calls') { S.section = 'calls'; }
  else if (v === 'call-summary') { S.section = 'calls'; S.callTab = 'summary'; }
  else if (v === 'call-garry') { S.section = 'calls'; S.garryOpen = true; }
  else if (v === 'tasks') { S.section = 'tasks'; S.created = false; }
  else if (v === 'drawer' || v === 'task-drawer') { S.section = 'tasks'; S.drawer = 't1'; }
  else if (v === 'mail') { S.section = 'mail'; }
  else if (v === 'mail-open') { S.section = 'mail'; S.mailOpen = 'dana'; }
  S.tabs = [S.section];
  hist = [snap()]; hi = 0;
  render();
})();
})();
