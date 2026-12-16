(() => {
'use strict';
const Q = new URLSearchParams(location.search);
/* Language: Russian by default (never follows the browser language). Order: ?lang= → saved choice → ru. */
const LANG_KEY = 'garry.lang';
const saveLang = v => { try { localStorage.setItem(LANG_KEY, v); } catch (e) {} };
const readLang = () => { try { const v = localStorage.getItem(LANG_KEY); return v === 'en' || v === 'ru' ? v : null; } catch (e) { return null; } };
const qLang = Q.get('lang');
let lang = qLang === 'en' || qLang === 'ru' ? qLang : (readLang() || 'ru');
if (qLang === 'en' || qLang === 'ru') saveLang(lang);
document.documentElement.lang = lang;
const t = (ru, en) => lang === 'en' ? en : ru;
const T = x => Array.isArray(x) ? (lang === 'en' ? x[1] : x[0]) : x;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
/* tooltip attributes (tip.js): the label, optional keycaps ("⌘ K"), and the same label as aria-label */
const tipA = (ru, en, kbd) => { const s = esc(t(ru, en)); return `data-tip="${s}"${kbd ? ` data-tip-kbd="${kbd}"` : ''} aria-label="${s}"`; };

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
  arrowur:'<path d="M7 17L17 7M9 7h8v8"/>',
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
const av = (id, s = 20) => `<img class="av s${s}" src="assets/${PEOPLE[id][2]}.jpg" alt="" loading="lazy" data-tip="${esc(pn(id))}">`;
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
  { id:'t1', key:'GAR-142', n:['Отправить Дане план запуска','Send Dana the launch plan'], prio:'urgent', st:'todo', day:4, proj:'q4', as:['yakov'], tags:['clients','q4'], upd:'14:24', by:'yakov', est:['4 часа','4 hours'], watchers:['timofey','yulia','valentina'], src:{ type:'mail', id:'dana' },
    desc:['Дана просит прислать итоговый план запуска Q4 до встречи в пятницу. Нужно собрать в одном документе даты анонса, бюджет на видеозаставку и список выступающих на презентации для партнёров.','Dana asks for the final Q4 launch plan before Friday\'s meeting. Put the announcement dates, the video intro budget and the list of presenters for the partner presentation in a single document.'],
    sub:[{ n:['Собрать даты анонса и дедлайны','Collect announcement dates and deadlines'], d:['3 нояб.','Nov 3'], p:'timofey', done:true },{ n:['Свести бюджет на видеозаставку','Reconcile video intro budget'], d:['3 нояб.','Nov 3'], p:'yulia', done:true },{ n:['Согласовать состав выступающих','Confirm the list of presenters'], d:['4 нояб.','Nov 4'], p:'valentina', done:false },{ n:['Отправить план Дане','Send the plan to Dana'], d:['4 нояб.','Nov 4'], p:'yakov', done:false }],
    act:[{ p:'timofey', time:'13:40', text:['Юлия обещала прислать смету до обеда — вставлю в бюджет, как придёт.','Yulia promised to send the estimate before lunch — I\'ll drop it into the budget once it arrives.'] },{ p:'yakov', time:'13:52', text:['Принято. Дана ждёт до пятницы, так что смета нужна сегодня.','Got it. Dana needs it by Friday, so we need the estimate today.'] }] },
  { id:'t2', key:'GAR-139', n:['Исправить синк календаря','Fix calendar sync'], prio:'urgent', st:'rev', day:5, proj:'plat', as:['chaitanya','timofey'], tags:['bug','clients'], upd:'14:00', by:'other' },
  { id:'t3', key:'GAR-131', n:['Исправить оплату на тарифах','Fix billing on the pricing page'], prio:'high', st:'prog', day:6, proj:'q4', as:['timofey'], tags:['bug','finance','product'], upd:'14:00', by:'yakov', watch:true },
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
  M('valentina3','valentina',['Опрос пользователей: итоги','User survey: results'],['Собрала 42 ответа, главное во вложении','Collected 42 responses, the highlights are attached'],['design','product'],['28 окт.','Oct 28'],false),
  M('gh','x:GH',['[folio] Pull request #482 merged','[folio] Pull request #482 merged'],['Тимофей влил «Fix pricing webhook retries» в main','Timofey merged "Fix pricing webhook retries" into main'],['news'],'13:40',true,0,{ tab:'oth', name:['GitHub','GitHub'], sq:1 }),
  M('figma','x:F',['Новый комментарий в «Тарифы v3»','New comment on "Pricing v3"'],['Юлия: «Можно сделать кнопку чуть заметнее?»','Yulia: "Could we make the button a bit more prominent?"'],['news'],'12:15',true,0,{ tab:'oth', name:['Figma','Figma'], sq:1 }),
  M('stripe','x:S',['Выплата 4 820 $ отправлена','Payout of $4,820 sent'],['Деньги поступят на счёт в течение 2 рабочих дней','The funds will arrive within 2 business days'],['news','finance'],'11:02',false,0,{ tab:'oth', name:['Stripe','Stripe'], sq:1 }),
  M('linear','x:L',['GAR-142 обновлена','GAR-142 was updated'],['Яков изменил приоритет на «Срочный»','Yakov changed the priority to "Urgent"'],['news'],['Вчера','Yesterday'],false,0,{ tab:'oth', name:['Linear','Linear'], sq:1 }),
  M('vercel','x:V',['Деплой staging готов','Staging deployment is ready'],['northpeak-landing · ветка main · 42 сек.','northpeak-landing · main branch · 42s'],['news'],['Вчера','Yesterday'],false,0,{ tab:'oth', name:['Vercel','Vercel'], sq:1 }),
  M('notion','x:N',['Недельный дайджест','Weekly digest'],['Что изменилось в ваших страницах за неделю','What changed across your pages this week'],['news'],['1 нояб.','Nov 1'],false,0,{ tab:'oth', name:['Notion','Notion'], sq:1 }),
];
const mfrom = m => m.name ? T(m.name) : pn(m.p);
const mavatar = (m, s) => m.p.startsWith('x:') ? mono(m.name ? T(m.name).charAt(0) : m.p.slice(2), s, !!m.sq) : av(m.p, s);

/* ---------- chats data ---------- */
const cm = (p, time, ru, en, o) => Object.assign({ p, time, text:[ru, en] }, o || {});
const cr = (p, time, ru, en, o) => Object.assign({ p, time, text:[ru, en] }, o || {});
/* d = days ago (0 today, -1 yesterday); nw = unread; agent = one-line Agent note shown in the threads overview */
const CHATS0 = [
  { id:'launch', type:'ch', name:['запуск','launch'], desc:['4 участника · Запуск Q4','4 members · Q4 Launch'], un:2, msgs:[
    cm('yakov','12:00',"Фиксируем структуру плана запуска для Даны: даты, бюджет, спикеры, риски. Возражения есть?","Locking the launch plan structure for Dana: dates, budget, speakers, risks. Any objections?",{ d:-1, agent:["Структура согласована, раздел рисков добавила Юлия.","Structure agreed, Yulia added the risks section."], replies:[
      cr('valentina','12:10',"Структура ок. Спикеров лучше вынести отдельным блоком.","Structure is fine. Speakers are better as a separate block."),
      cr('yulia','12:14',"Добавлю раздел про риски — три пункта, не больше.","I'll add a risks section — three points, no more."),
      cr('timofey','12:30',"Цифры по стенду для бюджета пришлю до вечера.","I'll send the sandbox numbers for the budget by tonight."),
      cr('yulia','09:40',"Раздел про риски добавила, смотрите в плане.","Risks section added, see the plan.",{ d:0 }),
    ]}),
    cm('yulia','10:12',"Обновила видеозаставку v2 — сократила интро до 4 секунд и поправила финальный титр.","Updated video intro v2 — trimmed the intro to 4 seconds and fixed the end title.",{ replies:[
      cr('valentina','10:15',"Смотрится намного бодрее! Поставила новый хронометраж в план запуска.","Feels way punchier! Updated the timing in the launch plan."),
      cr('yulia','10:16',"Ура, а то боялась, что 4 секунды — слишком резко 😅","Phew, I was worried 4 seconds was too abrupt 😅"),
      cr('yakov','10:17',"Отлично, отправляю смету вместе с планом Дане.","Great, sending the estimate with the plan to Dana."),
      cr('timofey','10:19',"В самый раз. Только финальный титр опусти чуть ниже — на мобиле его обрезает.","Just right. Move the end title a bit lower though — it gets cropped on mobile."),
      cr('yulia','10:22',"Поняла, сейчас поправлю. v2.1 будет минут через десять.","Got it, fixing now. v2.1 in about ten minutes."),
    ]}),
    cm('timofey','10:18',"По песочнице Northpeak: сборка готова, жду финальный апрув юристов по NDA и сразу выдам доступы.","On the Northpeak sandbox: build is ready, waiting on final legal NDA sign-off before sending access.",{ obj:{ type:'doc', id:'d-sandbox', label:['Документ · Требования к песочнице','Doc · Sandbox requirements'], meta:['Пилот Northpeak','Northpeak Pilot'] }, replies:[
      cr('yakov','10:20',"Юристы обещали до обеда. Если к 14:00 тишина — пингану Сэма сам.","Legal promised before lunch. If it's still quiet by 2pm I'll ping Sam myself."),
      cr('timofey','10:21',"Ок. Тогда пока докручу SSO, чтобы после апрува ничего не ждать.","OK. I'll finish SSO in the meantime so nothing waits after sign-off."),
      cr('valentina','10:34',"А тенант под демо отдельный или на общем?","Is the demo tenant separate or on the shared one?"),
      cr('timofey','10:36',"Отдельный, чтобы данные пилота не мешались с нашими. Уже создал.","Separate, so pilot data doesn't mix with ours. Already created."),
      cr('timofey','14:20',"@Яков, юристы вернули NDA, пункт 7.2 закрыт. Выдаю доступы после твоего «ок».","@Yakov, legal sent the NDA back, clause 7.2 is closed. I'll grant access after your “ok”.",{ nw:true }),
    ]}),
    cm('valentina','10:26',"Лендинг с финальным текстом уйдёт на стейджинг сегодня к 19:00. Проверьте заодно план запуска для Даны — она ждёт до пятницы.","The landing page with final copy goes to staging at 19:00 today. Also check the launch plan for Dana — she needs it by Friday.",{ obj:{ type:'task', id:'t1', label:['GAR-142 · Отправить Дане план запуска','GAR-142 · Send Dana the launch plan'], meta:['Срочный · Завтра','Urgent · Tomorrow'] }, replies:[
      cr('timofey','10:31',"Бюджет на видеозаставку подтверждён — 280 тыс. ₽.","Video intro budget is confirmed — ₽280k."),
      cr('yakov','10:33',"Супер. Валь, текст финальный или ещё ждём правки от Даны?","Great. Val, is the copy final or are we waiting on Dana's edits?"),
      cr('valentina','10:35',"Финальный. Дана просила добавить имена спикеров, но список ещё не закрыт.","Final. Dana asked to add speaker names, but the list isn't closed yet."),
      cr('yakov','10:36',"Тогда оставь плейсхолдер, стейджинг не блокируем.","Then leave a placeholder, we won't block staging."),
    ]}),
    { p:'garry', time:'10:27', text:['Связал тред с задачей GAR-142 и утренним стендапом. До пятницы осталось закрыть 2 подзадачи: состав выступающих и отправку плана Дане.','Linked this thread to GAR-142 and the morning standup. Two subtasks remain before Friday: presenters lineup and sending the plan to Dana.'], acts:[{ a:'opentask', d:'t1', label:['Открыть GAR-142','Open GAR-142'] }, { a:'mopen', d:'dana', label:['Письмо Даны','Dana\'s email'] }, { a:'fdoc', d:'d-plan', label:['План запуска Q4','Q4 Launch Plan'] }] },
    cm('yakov','11:40',"Коллеги, напоминаю: ответ Дане сегодня до 17:00. Нужны подтверждения по трём пунктам — дата, смета, спикеры.","Reminder: we reply to Dana today by 5pm. Three things to confirm — date, estimate, speakers.",{ obj:{ type:'task', id:'t1', label:['GAR-142 · Отправить Дане план запуска','GAR-142 · Send Dana the launch plan'], meta:['Срочный · Завтра','Urgent · Tomorrow'] }, agent:["Дата и смета подтверждены, ждём список спикеров до 17:00.","Date and estimate confirmed, waiting for the speaker list by 5pm."], replies:[
      cr('yulia','11:42',"Смета у меня: 280 за заставку, итого 510. Закину Тимофею и в общую папку.","I have the estimate: 280 for the intro, 510 total. Sending to Timofey and the shared folder."),
      cr('valentina','11:50',"По спикерам жду ответа от двоих, к 15:00 будет ясно.","Waiting on two speakers, we'll know by 3pm."),
      cr('timofey','11:55',"Дату 18-го подтверждаю с нашей стороны, стенд к этому времени точно будет.","I confirm the 18th from our side, the sandbox will definitely be ready by then."),
      cr('valentina','14:08',"@Яков, один спикер подтвердил, второй ответит до 16:00. Отправляем Дане с плейсхолдером?","@Yakov, one speaker confirmed, the second replies by 4pm. Do we send it to Dana with a placeholder?",{ nw:true }),
    ]}),
    cm('yulia','12:15',"Пресс-кит v3 залила в папку запуска. Глянете абзац про Northpeak? Не уверена в формулировке.","Uploaded press kit v3 to the launch folder. Can you check the Northpeak paragraph? Not sure about the wording.",{ obj:{ type:'doc', id:'d-press', label:['Документ · Пресс-кит v3','Doc · Press kit v3'], meta:['Запуск Q4','Q4 Launch'] }, replies:[
      cr('yakov','12:40',"Прочитал. «Стратегический партнёр» — громковато для пилота, давай «пилотный партнёр».","Read it. “Strategic partner” is a bit much for a pilot, let's say “pilot partner”."),
      cr('yulia','12:43',"Согласна, заменю. Больше ничего не цепляет?","Agreed, will change. Anything else catching your eye?"),
      cr('yakov','12:45',"Нет, остальное ок. Вычитку отдай Валентине, у неё глаз свежий.","No, the rest is fine. Give proofreading to Valentina, she has fresh eyes."),
    ]}),
    cm('valentina','14:02',"Кто-нибудь видел финальный логотип Northpeak? В папке два файла, оба старые.","Has anyone seen the final Northpeak logo? There are two files in the folder, both old.",{ replies:[
      cr('yulia','14:04',"Новый у Даны в письме, во вложении. Сейчас вытащу.","The new one is attached to Dana's email. Pulling it out now."),
      cr('yulia','14:06',"Положила в «Материалы» — SVG и PNG.","Put it in “Materials” — SVG and PNG."),
    ]}),
  ]},
  { id:'design', type:'ch', name:['дизайн','design'], desc:['5 участников · UI и макеты','5 members · UI & mocks'], un:0, msgs:[
    cm('yulia','16:10',"@Яков, какую иллюстрацию берём для лендинга — вариант А или Б?","@Yakov, which illustration do we take for the landing page — option A or B?",{ d:-1, replies:[
      cr('valentina','16:15',"Мне ближе Б — спокойнее и легче по весу.","B feels closer to me — calmer and lighter in weight."),
      cr('timofey','16:20',"Б, +1. На мобиле меньше килобайт.","B, +1. Fewer kilobytes on mobile."),
    ]}),
    cm('valentina','09:15',"Залила обновлённые экраны онбординга и поправила отступы в карточке тарифов.","Pushed updated onboarding screens and tightened spacing on the pricing card.",{ obj:{ type:'doc', id:'d-onb', label:['Документ · Экраны онбординга','Doc · Onboarding screens'], meta:['Дизайн-система','Design System'] }, replies:[
      cr('yulia','09:20',"Шаг 3 с выбором роли очень удачный. Подпись под радиокнопками только мелковата.","Step 3 with role selection works really well. The caption under the radios is a bit small though."),
      cr('valentina','09:22',"Подниму до 13, спасибо!","I'll bump it to 13, thanks!"),
      cr('yakov','09:31',"А тёмная версия онбординга есть или это на следующий спринт?","Is there a dark version of onboarding or is that next sprint?"),
      cr('valentina','09:33',"Тёмная в следующем. Сначала закрываем светлую, потом прогоним оба варианта.","Dark is next sprint. Let's close light first, then run both variants."),
    ]}),
    cm('timofey','09:24',"Супер, забираю в ветку release/q4. Скриншоты для доков Юлия уже обновила.","Great, pulling into release/q4. Yulia already refreshed the docs screenshots."),
    cm('yulia','10:50',"Народ, кто-то менял цвет кнопок в карточке тарифов? У меня на скринах уже другой оттенок.","Folks, did anyone change the button colour on the pricing card? My screenshots now show a different shade.",{ replies:[
      cr('valentina','10:52',"Я. Подогнала под токен primary-500, в Figma он теперь везде одинаковый.","Me. Aligned it with the primary-500 token, it's now the same everywhere in Figma."),
      cr('yulia','10:53',"Ага, значит скрины надо переснять. Займусь после обеда.","Got it, so I need to retake the screens. Will do after lunch."),
      cr('timofey','10:58',"Токен в коде тоже обновил, в release/q4 уже есть.","Updated the token in code too, it's already in release/q4."),
    ]}),
    cm('valentina','13:20',"Хочу показать вариант карточки тарифов с годовой скидкой. Что лучше — бейдж «−20%» или перечёркнутая цена?","Want to show a pricing card variant with an annual discount. Which is better — a “−20%” badge or a struck-through price?",{ obj:{ type:'doc', id:'d-price', label:['Документ · Страница тарифов · спека','Doc · Pricing page · spec'], meta:['Дизайн-система','Design System'] }, replies:[
      cr('yakov','13:24',"Бейдж. Перечёркнутая цена на мобиле съедает полстроки.","Badge. A struck-through price eats half a line on mobile."),
      cr('timofey','13:26',"+1 за бейдж. И покажи итоговую сумму за год, не только за месяц.","+1 for the badge. And show the yearly total, not just monthly."),
      cr('yulia','13:31',"В рассылке напишу «экономия 20%», чтобы совпадало.","I'll write “save 20%” in the newsletter so it matches."),
      cr('valentina','13:40',"Окей, бейдж и сумма за год. К вечеру выложу макет.","OK, badge and yearly total. I'll post the mock by tonight."),
    ]}),
  ]},
  { id:'general', type:'ch', name:['общее','general'], desc:['12 участников · Вся команда','12 members · Whole team'], un:0, msgs:[
    cm('lena','15:00',"Квартальный созвон в пятницу в 16:00. Кто не сможет — напишите мне.","Quarter review call on Friday at 4pm. If you can't make it, message me.",{ d:-1, replies:[
      cr('yakov','15:05',"Буду. Подготовлю слайды по запуску.","I'll be there. I'll prepare the launch slides."),
      cr('lena','15:07',"Отлично, спасибо!","Great, thanks!"),
    ]}),
    cm('lena','09:00',"Доброе утро! В пятницу общий созвон по итогам квартала в 16:00. Подготовьте по паре слайдов от команды.","Good morning! Friday we have the quarter review call at 4pm. Please prepare a couple of slides per team.",{ replies:[
      cr('valentina','09:05',"Слайды от дизайна будут в четверг вечером.","Design slides will be ready Thursday evening."),
      cr('timofey','09:12',"Инженеры — тоже в четверг.","Engineering too — Thursday."),
      cr('lena','09:14',"Идеально, спасибо!","Perfect, thanks!"),
    ]}),
    cm('owen','10:40',"Кофемашина на втором этаже снова работает 🎉","The coffee machine on the second floor works again 🎉",{ replies:[
      cr('yulia','10:41',"Наконец-то!","Finally!"),
      cr('timofey','10:43',"Спасибо, спас утро.","Thanks, you saved my morning."),
    ]}),
    cm('lena','12:10',"Про выезд: Валентина сегодня закрывает повестку, пожелания пишите в тред.","About the offsite: Valentina is closing the agenda today, drop your wishes in the thread.",{ replies:[
      cr('yulia','12:14',"Можно в этот раз без квеста? Лучше больше времени на разбор Q4.","Can we skip the quest this time? More time for the Q4 review would be better."),
      cr('timofey','12:16',"+1. И хорошо бы свободный вечер.","+1. And a free evening would be great."),
      cr('valentina','12:20',"Записала: меньше активностей, больше разбора Q4. Повестку выложу до вечера.","Noted: fewer activities, more Q4 review. I'll post the agenda by tonight."),
    ]}),
  ]},
  { id:'dev', type:'ch', name:['разработка','dev'], desc:['8 участников · Код и релизы','8 members · Code & releases'], un:0, msgs:[
    cm('chaitanya','17:30',"@Яков, текст уведомления про лимиты синка нужно согласовать до релиза 4.13. Вариант лежит в документе.","@Yakov, the sync limits notification text needs sign-off before release 4.13. The draft is in the doc.",{ d:-1, agent:["Ждут твоего апрува на текст уведомления.","Waiting for your approval of the notification text."], replies:[
      cr('timofey','17:34',"Текст нормальный, заменил «ошибка» на «задержка».","The text is fine, I replaced “error” with “delay”."),
      cr('chaitanya','17:40',"Яков, дай знать, если правим — выкатываем завтра утром.","Yakov, let me know if we edit — we ship tomorrow morning."),
    ]}),
    cm('chaitanya','09:50',"Релиз 4.12 вышел на прод, откатов нет. Следим за очередью воркеров.","Release 4.12 is live, no rollbacks. Keeping an eye on the worker queue.",{ replies:[
      cr('timofey','09:52',"Метрики в норме, p95 по синку 380 мс.","Metrics look fine, sync p95 is 380 ms."),
      cr('chaitanya','09:55',"Отлично. Посмотрим ещё раз после ночного импорта.","Great. We'll check again after the nightly import."),
    ]}),
    cm('timofey','11:15',"PR #482 влил: ретраи для вебхука тарифов. Кто посмотрит #487?","Merged PR #482: retries for the pricing webhook. Who can review #487?",{ replies:[
      cr('chaitanya','11:22',"Беру #487 после обеда.","I'll take #487 after lunch."),
      cr('timofey','11:23',"Спасибо. Основная логика в billing/retry.ts, остальное тесты.","Thanks. Main logic is in billing/retry.ts, the rest is tests."),
      cr('chaitanya','13:40',"Посмотрел: два комментария по таймаутам, остальное ок.","Reviewed: two comments on timeouts, the rest is fine."),
    ]}),
    cm('chaitanya','14:05',"Лимиты воркеров подняли до 24. Если синк снова просядет — пишите сюда.","Worker limits are now 24. If sync dips again, post here.",{ obj:{ type:'task', id:'t6', label:['GAR-128 · Лимиты на воркеры синхронизации','GAR-128 · Sync worker limits'], meta:['В ревью','In review'] } }),
  ]},
  { id:'support', type:'ch', name:['поддержка','support'], desc:['6 участников · Клиенты','6 members · Customers'], un:1, msgs:[
    cm('yulia','11:30',"Клиент Fieldnote просит скидку на годовой тариф. Что отвечаем?","The Fieldnote customer asks for a discount on the annual plan. What do we reply?",{ d:-1, replies:[
      cr('yakov','11:40',"До 10% можно сразу, больше — через Лену.","Up to 10% right away, more goes through Lena."),
      cr('lena','11:50',"Подтверждаю, 10% без согласования.","Confirmed, 10% without approval."),
      cr('yulia','11:55',"Ответила клиенту, ждём подтверждения от них.","Replied to the customer, waiting for their confirmation."),
    ]}),
    cm('yulia','10:05',"Клиент спрашивает про экспорт отчётов в CSV — он уже выкатился?","A customer is asking about CSV report export — has it shipped yet?",{ replies:[
      cr('timofey','10:09',"Нет, в этом релизе его нет, в бэклоге на декабрь.","No, it's not in this release, it's in the December backlog."),
      cr('yulia','10:10',"Поняла, отвечу, что в планах.","Got it, I'll tell them it's planned."),
    ]}),
    cm('ravi','14:11',"У нашей команды с утра перестал синкаться календарь — дублирую сюда из почты.","Our team's calendar sync stopped this morning — cross-posting here from email.",{ obj:{ type:'mail', id:'ravi', label:['Письмо · Синк календаря остановился','Email · Calendar sync stopped'], meta:['Рави Мехта · 14:10','Ravi Mehta · 14:10'] }, replies:[
      cr('yakov','14:13',"Рави, привет! У скольких пользователей воспроизводится?","Hi Ravi! How many users does it affect?"),
      cr('ravi','14:14',"У всех шестерых из нашей команды. Последняя успешная синхронизация — вчера в 22:40.","All six on our team. Last successful sync was yesterday at 10:40pm."),
      cr('chaitanya','14:15',"Вижу в логах очередь на воркерах — забилась после ночного импорта. Разбираю.","I see a queue backlog on the workers in the logs — it clogged after the nightly import. On it."),
    ]}),
    cm('chaitanya','14:16',"Поднял лимиты на воркерах, проверяю логи. Отпишусь через 15 минут.","Bumped worker limits, checking logs. Will report back in 15 min.",{ replies:[
      cr('yakov','14:17',"Стоит ли написать клиенту, что мы в курсе?","Should we tell the customer we're aware?"),
      cr('chaitanya','14:18',"Да, лучше сейчас. Коротко: знаем, чиним, вернёмся до 15:00.","Yes, do it now. Short: we know, we're fixing it, back by 3pm."),
      cr('yakov','14:19',"Напишу сам.","I'll write it myself."),
      cr('chaitanya','14:24',"Воркеры разобрали очередь, синк возвращается. Рави можно писать.","Workers cleared the queue, sync is coming back. You can tell Ravi.",{ nw:true }),
    ]}),
    cm('yakov','14:20',"Ответил Рави, пообещал апдейт до 15:00. Задача GAR-139 в ревью.","Replied to Ravi, promised an update by 3pm. GAR-139 is in review.",{ obj:{ type:'task', id:'t2', label:['GAR-139 · Исправить синк календаря','GAR-139 · Fix calendar sync'], meta:['Срочный · В ревью','Urgent · In review'] } }),
  ]},
  { id:'northpeak', type:'ch', name:['northpeak-пилот','northpeak-pilot'], desc:['3 участника · Пилот','3 members · Pilot'], un:0, msgs:[
    cm('yakov','11:05',"Фиксируем: старт пилота в понедельник, стенд сдаём в четверг.","Locked in: pilot kicks off Monday, sandbox ships Thursday.",{ obj:{ type:'call', ts:69, label:['Звонок · Утренний стендап (1:09)','Call · Morning standup (1:09)'], meta:['3 ноября · 4 спикера','Nov 3 · 4 speakers'] }, replies:[
      cr('timofey','11:07',"Подтверждаю. Доступы отправлю в четверг утром, как только юристы дадут добро.","Confirmed. I'll send access Thursday morning as soon as legal gives the go-ahead."),
      cr('yakov','11:09',"Если юристы затянут — сдвинем сдачу на пятницу, но старт в понедельник держим.","If legal drags, we move handoff to Friday, but keep the Monday start."),
      cr('timofey','11:12',"Окей, это реально.","OK, that's doable."),
    ]}),
    cm('timofey','11:40',"Выложил список, что войдёт в пилот: SSO, импорт календаря, общие папки. Отчёты — позже.","Posted what's in the pilot: SSO, calendar import, shared folders. Reports come later.",{ replies:[
      cr('yakov','11:44',"Для Даны ключевое — календарь и папки, отчётов она не просила.","For Dana the key parts are calendar and folders, she didn't ask for reports."),
      cr('timofey','11:45',"Тогда всё совпадает.","Then it all matches."),
    ]}),
    cm('dana','12:20',"Коллеги, спасибо за быстрые ответы! До пятницы нужны подтверждения по дате анонса, смете и спикерам — детали пришлю на почту.","Thanks for the quick replies! By Friday I need confirmation on the announcement date, estimate and speakers — details coming by email.",{ replies:[
      cr('yakov','12:25',"Принято, Дана. Дату и смету подтвердим сегодня, по спикерам — после ответа Валентины.","Got it, Dana. We'll confirm date and estimate today, speakers after Valentina replies."),
      cr('dana','12:27',"Отлично, этого достаточно.","Great, that's enough."),
    ]}),
    cm('yakov','13:30',"Дана подтвердила слот на пятницу 11:00 — презентуем план и смету.","Dana confirmed the Friday 11:00 slot — we present the plan and estimate.",{ replies:[
      cr('timofey','13:33',"Я подключусь на техническую часть, минут 10 про стенд расскажу.","I'll join for the technical part, ten minutes on the sandbox."),
    ]}),
  ]},
  { id:'legal', type:'ch', name:['юристы','legal'], desc:['4 участника · NDA и договоры','4 members · NDAs & contracts'], un:0, msgs:[
    cm('yakov','16:20',"Сэм, пришли, пожалуйста, чек-лист по NDA — хочу закрыть вопросы до среды.","Sam, please send the NDA checklist — I want to close the questions by Wednesday.",{ d:-4, replies:[
      cr('sam','16:40',"Чек-лист в документе: открыты пункты 7.2 и 9.1.","The checklist is in the doc: clauses 7.2 and 9.1 are open."),
      cr('yakov','16:45',"Спасибо, разберём в понедельник.","Thanks, we'll go through it on Monday."),
    ]}),
    cm('sam','10:05',"Коллеги, пришлю правки по NDA сегодня до 15:00. Остаются два пункта — 7.2 и 9.1.","Colleagues, I'll send NDA edits today by 3pm. Two clauses remain — 7.2 and 9.1.",{ obj:{ type:'doc', id:'d-nda', label:['Документ · NDA и согласование юристов','Doc · NDA & legal sign-off'], meta:['Northpeak','Northpeak'] }, replies:[
      cr('yakov','10:10',"Что именно по 7.2?","What exactly is in 7.2?"),
      cr('sam','10:14',"Срок хранения данных после пилота. Предлагаем 12 месяцев вместо бессрочно.","Data retention after the pilot. We propose 12 months instead of indefinite."),
      cr('yakov','10:17',"Для Northpeak нормально, они сами просили ограничить.","Fine for Northpeak, they asked to limit it themselves."),
      cr('sam','10:20',"Тогда закрываем, оформлю в правках.","Then we close it, I'll put it in the edits."),
      cr('timofey','10:22',"А 9.1 — про подрядчиков? Мне надо знать, можно ли подключать внешнего инженера.","And 9.1 is about contractors? I need to know if I can bring in an external engineer."),
      cr('sam','10:25',"Да. Можно с письменного согласия, без отдельного апрува каждый раз.","Yes. Allowed with written consent, no separate approval each time."),
    ]}),
    cm('yakov','12:30',"Сэм, как продвигаемся? Апрув нужен до пятницы, иначе пилот не стартует.","Sam, how are we doing? We need sign-off by Friday or the pilot won't start.",{ replies:[
      cr('sam','12:40',"Понял, приоритет. До конца дня отправлю финальную версию.","Understood, it's a priority. I'll send the final version by end of day."),
    ]}),
  ]},
  { id:'marketing', type:'ch', name:['маркетинг','marketing'], desc:['5 участников · Анонс и PR','5 members · Announcement & PR'], un:0, msgs:[
    cm('yulia','10:30',"@Яков, три варианта заголовка пресс-релиза — выбери один до понедельника.","@Yakov, three headline options for the press release — please pick one by Monday.",{ d:-2, replies:[
      cr('valentina','10:40',"Мне нравится второй — короткий и понятный.","I like the second one — short and clear."),
      cr('yulia','10:45',"Тогда жду Якова, чтобы зафиксировать.","Then I'll wait for Yakov to lock it in."),
    ]}),
    cm('yulia','10:00',"Утверждаем заголовок пресс-релиза: «Garry — рабочее пространство, которое всё понимает»?","Do we approve the press release headline: “Garry — the workspace that understands everything”?",{ replies:[
      cr('yakov','10:05',"Нравится, но «всё понимает» звучит громко. Может, «понимает контекст»?","I like it, but “understands everything” is a bold claim. Maybe “understands context”?"),
      cr('yulia','10:08',"Ок, оставлю «контекст», а «всё» уберу.","OK, I'll go with “context” and drop “everything”."),
      cr('valentina','10:15',"Мне вариант с «контекстом» тоже ближе.","I like the “context” version better too."),
    ]}),
    cm('yulia','13:50',"Пресс-релиз выходит 18-го в 10:00. Тексты пойдут на вычитку в четверг.","The press release goes out on the 18th at 10:00. Texts go to proofreading on Thursday.",{ obj:{ type:'task', id:'t5', label:['GAR-136 · Финальная вычитка пресс-кита','GAR-136 · Final proofread of the press kit'], meta:['Высокий · 7 ноя','High · Nov 7'] } }),
  ]},
  { id:'offsite', type:'ch', name:['выезд','offsite'], desc:['6 участников · Ноябрьский выезд','6 members · November offsite'], un:0, msgs:[
    cm('valentina','10:30',"Выезд 21–22 ноября, база «Сосновка». Кто едет — ставьте + в треде, для брони нужно знать до пятницы.","Offsite is Nov 21–22 at “Sosnovka”. If you're coming, add a + in the thread, I need the headcount by Friday.",{ replies:[
      cr('yulia','10:32',"Я еду!","I'm in!"),
      cr('timofey','10:40',"Я тоже, но смогу только в субботу утром — в пятницу сдача.","Me too, but only Saturday morning — Friday is a handoff."),
      cr('valentina','10:42',"Тогда отмечу, подберём трансфер.","Noted, we'll sort out a transfer."),
      cr('lena','11:00',"Еду, с двумя клиентами.","I'm coming, with two clients."),
    ]}),
    cm('lena','14:00',"Сколько комнат бронировать? Список нужен до завтра.","How many rooms to book? We need the list by tomorrow.",{ replies:[
      cr('valentina','14:05',"Пока 9 человек, скорее 10. Бронирую 5 двухместных.","9 people so far, probably 10. Booking 5 doubles."),
      cr('lena','14:08',"Окей, плюс одну одноместную для клиента.","OK, plus one single for the client."),
    ]}),
  ]},
  { id:'dm-timofey', type:'dm', p:'timofey', status:'on', msgs:[
    cm('timofey','18:10',"Яков, SSO для пилота делаем сейчас или после запуска? Решить нужно до завтра.","Yakov, do we do SSO for the pilot now or after launch? We need to decide by tomorrow.",{ d:-1, replies:[
      cr('yakov','18:15',"Делаем сейчас, это ключевое для Northpeak.","Now, it's key for Northpeak."),
      cr('timofey','18:20',"Понял, беру с утра.","Got it, starting first thing in the morning."),
    ]}),
    cm('timofey','13:41',"Как юристы отпишутся по Northpeak, сразу кину сюда и обновлю задачу.","As soon as legal signs off on Northpeak, I'll ping you here and update the task."),
    cm('yakov','13:44',"Договорились. Кстати, по SSO для пилота что-то осталось?","Deal. By the way, anything left on SSO for the pilot?"),
    cm('timofey','13:46',"Только тест на их тенанте, это минут 20 после доступов.","Only a test on their tenant, about 20 minutes after access."),
    cm('yakov','13:47',"Супер, жду.","Great, waiting."),
  ]},
  { id:'dm-yulia', type:'dm', p:'yulia', status:'on', msgs:[
    cm('yulia','12:30',"Смету на видеозаставку отправила Тимофею, 280 тыс. ₽ укладываемся.","Sent the video intro estimate to Timofey — ₽280k fits the budget.",{ obj:{ type:'doc', id:'d-budget', label:['Таблица · Смета Q4.xlsx','Sheet · Q4 Estimate.xlsx'], meta:['510 000 ₽ итого','₽510k total'] } }),
    cm('yakov','12:34',"Спасибо! Значит, в плане оставляем 510 итого?","Thanks! So we keep 510 total in the plan?"),
    cm('yulia','12:35',"Да, 510. Если Дана попросит скидку — запас около 20 тысяч.","Yes, 510. If Dana asks for a discount, there's about ₽20k of room."),
  ]},
  { id:'dm-valentina', type:'dm', p:'valentina', status:'away', msgs:[
    cm('valentina','11:48',"Повестка ноябрьского выезда почти готова, глянешь до вечера?","November offsite agenda is almost ready — can you review before tonight?",{ obj:{ type:'doc', id:'d-agenda', label:['Документ · Повестка выезда','Doc · Offsite agenda'], meta:['Выезд команды','Team Offsite'] } }),
    cm('yakov','12:02',"Посмотрел — второй день перегружен, давай перенесём разбор Q4 на утро.","Looked — day two is overloaded, let's move the Q4 review to the morning."),
    cm('valentina','12:06',"Да, согласна. Передвину и обновлю документ.","Agreed. I'll shift it and update the doc."),
  ]},
  { id:'dm-dana', type:'dm', p:'dana', status:'on', msgs:[
    cm('dana','17:00',"Яков, пришли, пожалуйста, итоговую смету до среды.","Yakov, please send the final estimate by Wednesday.",{ d:-2, replies:[
      cr('yakov','17:20',"Отправлю во вторник вечером.","I'll send it on Tuesday evening."),
      cr('dana','17:25',"Спасибо!","Thank you!"),
    ]}),
    cm('dana','13:50',"Яков, привет! Уточню: смета на заставку — это включая озвучку?","Hi Yakov! Quick check: does the intro estimate include voice-over?"),
    cm('yakov','13:55',"Привет, Дана! Да, 280 тыс. включает озвучку и два раунда правок.","Hi Dana! Yes, ₽280k covers voice-over and two rounds of edits."),
    cm('dana','14:25',"Отправила на почту план запуска Q4 и смету — если всё ок, давай заберём слот у Тимофея завтра.","Emailed the Q4 launch plan and estimate — if it looks good, let's grab Timofey's slot tomorrow.",{ obj:{ type:'mail', id:'dana', label:['Письмо · План запуска Q4','Email · Q4 launch plan'], meta:['Дана Уитфилд · 14:24','Dana Whitfield · 14:24'] } }),
  ]},
  { id:'dm-sam', type:'dm', p:'sam', status:'on', msgs:[
    cm('sam','11:20',"Яков, держи в голове: без п. 9.1 доступы пилоту выдавать нельзя.","Yakov, keep in mind: no access for the pilot until clause 9.1 is closed."),
    cm('yakov','11:22',"Понял, передам Тимофею.","Got it, I'll tell Timofey."),
  ]},
  { id:'dm-ravi', type:'dm', p:'ravi', status:'away', msgs:[
    cm('ravi','14:22',"Яков, спасибо, что быстро ответили. Синк пока не вернулся — жду апдейт.","Yakov, thanks for the quick reply. Sync hasn't come back yet — waiting for an update."),
    cm('yakov','14:23',"Ребята правят, обещали до 15:00.","The team is on it, promised by 3pm."),
  ]},
  { id:'dm-chaitanya', type:'dm', p:'chaitanya', status:'on', msgs:[
    cm('chaitanya','14:12',"По синку: причина — очередь забилась после ночного импорта. Добавил воркеров, пересчитываем.","On sync: the cause is a queue clog after the nightly import. Added workers, recomputing."),
    cm('yakov','14:13',"Спасибо! Клиенту сообщил.","Thanks! Told the customer."),
    cm('chaitanya','14:18',"Через 15 минут подтвержу, что всё ожило.","I'll confirm it's back in 15 minutes."),
  ]},
  { id:'dm-lena', type:'dm', p:'lena', status:'away', msgs:[
    cm('lena','09:30',"Яков, по выезду — подтвердишь двух клиентов от нас до пятницы?","Yakov, about the offsite — can you confirm two clients from us by Friday?"),
    cm('yakov','09:35',"Да, Дана и ещё один, согласую сегодня.","Yes, Dana and one more, I'll confirm today."),
    cm('lena','09:36',"Супер.","Great."),
  ]},
];

const MOD = window.GARRY_MODS || {};

/* ---------- state ---------- */
const S = {
  section:'home', garryOpen:false, drawer:null, mailOpen:null, mailTab:'imp', mailFolder:'inbox', taskFilter:'all', callFilter:'all',
  homeFilter:'today', chatId:'launch', chatFilter:'all', chatThread:null, chatView:null, thFilter:'all', thQ:'', thCur:null, thOpen:null, thNewFrom:-1, chatHl:null,
  projOpen:true, projFilter:null, tabs:['home'],
  starred:{ dana:true, ravi:true }, archived:{}, trashed:{},
  drafts:[{ id:'dr1', to:'timofey@northpeak.com', subj:['NDA Northpeak — финальные правки','Northpeak NDA — final edits'], body:['Тимофей, пришли статус от юристов до 16:00, чтобы мы успели сдать песочницу в четверг.','Timofey, send the legal update by 16:00 so we ship the sandbox on Thursday.'], time:['13:15','13:15'] }],
  sentMsgs:[{ id:'s1', to:['Дана Уитфилд','Dana Whitfield'], subj:['Re: Слот на презентацию для партнёров','Re: Partner presentation slot'], body:['Дана, держим слот в пятницу 11:00, план и смету дособерём до четверга.','Dana, holding Friday 11:00, we will finish the plan and estimate by Thursday.'], time:['Вчера','Yesterday'] }],
  spotOpen:false, spotQ:'', spotTab:'all', spotIdx:0,
  cur:14, playing:false, picks:[true,true,true], created:false, badge:0,
  tasks:TASKS0.map(x => ({ ...x, sub:x.sub.map(s => ({ ...s })), act:[...x.act] })),
  chats:CHATS0.map(c => ({ ...c, msgs:c.msgs.map(m => ({ ...m, replies:m.replies ? m.replies.map(r => ({ ...r })) : [] })) })),
  fresh:new Set(), collapsed:{}, adding:false, addingSub:false, drPop:null, drMore:false,
  callTab:'transcript', callCreated:{}, callPicks:{}, trSearchOpen:false, trSearch:'',
  chatCall:[{ w:'u', call:'standup', text:['Какие сроки назвали?','What deadlines were mentioned?'] }, { w:'g', call:'standup', text:['Три срока: стенд для Northpeak — к четвергу, пресс-релиз — 18-го, лендинг на стейджинге — сегодня вечером.','Three deadlines: the Northpeak sandbox — by Thursday, the press release — the 18th, the landing page on staging — tonight.'], stamps:[21,38,52] }],
  chatGen:[], replies:{}, events:[], mailTaskDone:{}, sbOpen:window.innerWidth > 1020,
  sbFind:false, sbQ:'', mailFind:false, mailQ:'',
  taskView:'list', taskFind:false, taskQ:'', taskSort:{ k:'due', dir:1 },
  profileOpen:false, homeBrief:'idle', phIdx:0,
};
if (MOD.ensureState) MOD.ensureState(S);
const isMobileish = () => window.innerWidth <= 1020;
const curCall = () => (MOD.CALLS_LIST && MOD.CALLS_LIST.find(c => c.id === S.callId)) || (MOD.CALLS_LIST && MOD.CALLS_LIST[0]) || { id:'standup', title:['Утренний стендап','Morning standup'], date:['3 ноября 2026','November 3, 2026'], time:'9:48', dur:1080, durLabel:['18 мин','18 min'], speakers:['timofey','yulia','valentina'], summary:[], tasks:CALL_TASKS, utt:UTT };
function agentBtn() {
  return `<button class="agent ${S.garryOpen ? 'on' : ''}" data-a="garry" data-tip-pos="bottom" aria-pressed="${!!S.garryOpen}" ${tipA('Спросить Agent','Ask Agent')}><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 2.7 2.8 10.2c-.8.3-.7 1.4.1 1.6l6.7 1.6 1.6 6.7c.2.8 1.3.9 1.6.1l7.5-17.6c.3-.7-.4-1.4-1.1-1.1z"/></svg><span>Agent</span></button>`;
}
const modCtx = (extra) => Object.assign({ S, lang, t, T, esc, ic, av, pn, tag, sbHead, agentBtn, bmBtn }, extra || {});
/* editor.js (Files menu + page editor) pulls the live helpers through this factory */
if (MOD.ED_init) MOD.ED_init(() => modCtx({ render, renderOverlay, toast, nav, ask, renderSb, renderTb, renderGp }));

/* history */
const snap = () => JSON.stringify([S.section, S.drawer, S.mailOpen, S.garryOpen, S.taskFilter, S.mailFolder, S.mailTab, S.chatId, S.folderId, S.fileId, S.calEvent, S.callId, S.projFilter, S.chatView, S.peek || null]);
const apply = j => { [S.section, S.drawer, S.mailOpen, S.garryOpen, S.taskFilter, S.mailFolder, S.mailTab, S.chatId, S.folderId, S.fileId, S.calEvent, S.callId, S.projFilter, S.chatView, S.peek] = JSON.parse(j); S.peek = S.peek || null; S.pkStack = []; S.pkScope = null; };
let hist = [snap()], hi = 0;
function nav(patch) {
  const prevSec = S.section;
  S.profileOpen = false;
  /* an in-place drawer belongs to the view it was opened over: moving anywhere else closes it (the patch can set it explicitly) */
  const moved = ['section', 'mailFolder', 'mailOpen', 'chatId', 'chatView', 'folderId', 'fileId', 'callId', 'projFilter', 'taskFilter'].some(k => k in patch);
  if (moved && !('peek' in patch)) { S.peek = null; S.pkStack = []; S.pkScope = null; }
  if (patch.section && patch.section !== prevSec) ['drawer', 'calEvent'].forEach(k => { if (!(k in patch)) S[k] = null; });
  Object.assign(S, patch);
  if (S.section === 'chat') ensureChatView();
  if (S.section !== prevSec) { S.sbFind = false; S.sbQ = ''; S.mailFind = false; S.mailQ = ''; S.taskFind = false; S.taskQ = ''; }
  if (S.section === 'tasks') S.badge = 0;
  if (!S.tabs.includes(S.section)) S.tabs = [...S.tabs, S.section].slice(-5);
  const n = snap();
  if (n !== hist[hi]) { hist = hist.slice(0, hi + 1); hist.push(n); hi++; }
  render();
}
function go(d) { const n = hi + d; if (n < 0 || n >= hist.length) return; const prevSec = S.section; hi = n; apply(hist[hi]); if (S.section !== prevSec) { S.sbFind = false; S.sbQ = ''; S.mailFind = false; S.mailQ = ''; S.taskFind = false; S.taskQ = ''; } if (S.section === 'tasks') S.badge = 0; render(); }

/* ---------- helpers ---------- */
const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dueLabel = (d, done) => {
  if (!done) { if (d === 3) return t('Сегодня','Today'); if (d === 4) return t('Завтра','Tomorrow'); }
  return t(d + ' нояб.', 'Nov ' + d);
};
const asN = n => lang === 'en' ? n + ' assignees' : n + (n >= 5 ? ' исполнителей' : ' исполнителя');
const plural = n => lang === 'en' ? (n === 1 ? 'task' : 'tasks') : (n === 1 ? 'задачу' : (n >= 2 && n <= 4 ? 'задачи' : 'задач'));
const createLabel = n => lang === 'en' ? `Create ${n} ${plural(n)}` : `Создать ${n} ${plural(n)}`;
const taskById = id => S.tasks.find(x => x.id === id);

/* ---------- toast ---------- */
function copyText(s) {
  try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(s).catch(() => {}); return; } } catch (_) {}
  const ta = document.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
  document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove();
}
let toastTimer;
function toast(msg, action) {
  const el = $('#toast');
  el.innerHTML = `<span class="ck">${ic('check', 11, 'stroke-width="2.4"')}</span><span>${esc(msg)}</span>${action ? `<button data-a="${action.a}" ${action.d ? `data-d="${esc(action.d)}"` : ''}>${esc(action.label)}</button>` : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), (action && action.ms) || 4200);
}

/* ---------- render: titlebar / rail ---------- */
function tabMeta(s) {
  const ch = S.chats.find(c => c.id === S.chatId);
  const chatTitle = S.chatView === 'threads' ? t('Все треды','All threads') : S.chatView === 'unread' ? t('Непрочитанные','Unread') : S.chatView === 'rem' ? t('Напоминания','Reminders') : ch ? (ch.type === 'ch' ? '#' + T(ch.name) : pn(ch.p)) : t('Чаты','Chats');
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
    return `<div class="tab ${on ? '' : 'off'}" data-a="sec" data-d="${s}">${ic(icn, 14)}<span>${esc(lbl)}</span>${S.tabs.length > 1 ? `<button class="tx" data-a="tabx" data-d="${s}" ${tipA('Закрыть вкладку','Close tab')}>${ic('x', 11)}</button>` : ''}</div>`;
  }).join('');
  $('#tb').innerHTML = `
    <img class="brand" src="logo.png" alt="garry">
    <button class="ib sm" data-a="back" ${hi === 0 ? 'disabled' : ''} ${tipA('Назад','Back')}>${ic('chl', 14)}</button>
    <button class="ib sm" data-a="fwd" ${hi >= hist.length - 1 ? 'disabled' : ''} ${tipA('Вперёд','Forward')}>${ic('chr', 14)}</button>
    <div class="tabs">${tabHtml}</div>
    <button class="ib sm" data-a="spot" ${tipA('Открыть или найти','Open or search','⌘ K')}>${ic('plus', 14)}</button>
    <div class="sp"></div>
    ${agentBtn()}
    <button class="me ${S.profileOpen ? 'on' : ''}" data-a="profile" aria-label="${esc(t('Профиль','Profile'))}" data-tip="${esc(t('Профиль','Profile') + ': ' + pn('yakov'))}" data-tip-pos="bottom">${av('yakov', 26)}</button>`;
}
function renderProfile() {
  const win = $('#win');
  const el = $('#prof');
  if (!el) return;
  if (S.profileOpen) {
    const open = S.tasks.filter(x => x.st !== 'done');
    const urgent = open.filter(x => x.prio === 'urgent').length;
    const row = (icon, k, v) => `<div class="prof-row"><span class="k">${ic(icon, 15)}${k}</span><span class="v">${v}</span></div>`;
    const dept = (abbr, color, name, count, a, d) => `<button class="prof-dept" data-a="${a}" data-d="${d}"><span class="ab" style="--c:${color}">${abbr}</span><span class="nm">${name}</span><span class="ct">${count}</span>${ic('chr', 13)}</button>`;
    const act = (icon, label, a, d) => `<button class="prof-act" data-a="${a}" data-d="${d}" title="${esc(label)}" aria-label="${esc(label)}">${ic(icon, 17)}</button>`;
    el.innerHTML = `
      <div class="prof-h"><span>${t('Профиль','Profile')}</span><button class="ib sm" data-a="profile-close" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button></div>
      <div class="prof-body" data-sc="prof">
        <div class="prof-hero">
          <span class="ph">${av('yakov', 72)}<i>${ic('check', 10, 'stroke-width="3"')}</i></span>
          <b>${esc(pn('yakov'))}</b>
          <div class="role"><span>${t('Руководитель продукта','Product lead')}</span><em>${t('На месте','Available')}</em></div>
          <div class="prof-acts">
            ${act('mail', t('Почта','Mail'), 'sec', 'mail')}
            ${act('cal', t('Календарь','Calendar'), 'sec', 'cal')}
            ${act('settings', t('Настройки','Settings'), 'ov', 'settings')}
          </div>
        </div>
        <div class="prof-sec">${t('О себе','Bio')}</div>
        <p class="prof-bio">${t('Веду запуск Q4: почта, звонки и задачи сходятся здесь. Сегодня на столе план для Даны и синк календаря.','I run the Q4 launch: mail, calls and tasks land here. Today that is Dana’s plan and the calendar sync.')}</p>
        <div class="prof-facts">
          ${row('globe', t('Язык','Language'), t('Русский, English','Russian, English'))}
          ${row('mail', t('Почта','Email'), 'yakov@northpeak.com')}
          ${row('clock', t('Часовой пояс','Timezone'), t('Москва, UTC+3','Moscow, UTC+3'))}
          ${row('tasks', t('Задачи','Tasks'), `${urgent ? `<i class="bd">${urgent} ${t('срочных','urgent')}</i>` : ''}${open.length}`)}
          ${row('box', t('Проекты','Projects'), Object.keys(PROJ).length)}
        </div>
        <div class="prof-sec">${t('Отдел','Department')}</div>
        ${dept('ПР', '#4c8df6', t('Продукт','Product'), t('6 человек','6 members'), 'sec', 'tasks')}
        ${dept('Q4', '#22c55e', t('Запуск Q4','Launch Q4'), t('9 человек','9 members'), 'chatopen', 'launch')}
        <div class="prof-sec">${t('Подчиняется','Reports to')}</div>
        <button class="prof-boss" data-a="mopen" data-d="lena">${av('lena', 32)}<span class="tx"><b>${esc(pn('lena'))}</b><span>${t('Операционный директор','Chief operating officer')}</span></span>${ic('chr', 13)}</button>
      </div>
      <div class="prof-f"><button class="prof-cta" data-a="ov" data-d="settings">${t('Редактировать профиль','Edit profile')}</button></div>`;
  }
  win.classList.toggle('prof-open', !!S.profileOpen);
}
function renderRail() {
  const it = (icn, sec, label, badge, tipTxt) => `<button class="ri ${sec && S.section === sec ? 'on' : ''}" data-a="sec" data-d="${sec}" data-tip="${esc(tipTxt || label)}" aria-label="${esc(tipTxt || label)}">${ic(icn, 17)}${badge ? `<span class="bd">${badge}</span>` : ''}</button>`;
  const chatUnread = S.chats.reduce((n, c) => n + (c.un || 0), 0);
  $('#rail').innerHTML =
    `<button class="ri ${S.overlay === 'quick' ? 'on' : ''}" data-a="ov" data-d="quick" ${tipA('Создать','Create')}>${ic('plus', 17)}</button>` +
    `<button class="ri ${S.spotOpen ? 'on' : ''}" data-a="spot" ${tipA('Поиск','Search','⌘ K')}>${ic('search', 17)}</button>` +
    it('home', 'home', t('Главная','Home')) +
    it('folder', 'files', t('Файлы','Files')) +
    it('mail', 'mail', t('Почта','Mail')) +
    it('chat', 'chat', t('Чаты','Chats'), chatUnread || 0, chatUnread ? t('Чаты · непрочитанных: ' + chatUnread, 'Chats · ' + chatUnread + ' unread') : '') +
    it('tasks', 'tasks', t('Задачи','Tasks'), S.badge || 0, S.badge ? t('Задачи · новых: ' + S.badge, 'Tasks · ' + S.badge + ' new') : '') +
    it('cal', 'cal', t('Календарь','Calendar')) +
    it('phone', 'calls', t('Звонки','Calls')) +
    `<div class="gap"></div>` +
    `<button class="ri ${S.overlay === 'downloads' ? 'on' : ''}" data-a="ov" data-d="downloads" ${tipA('Загрузки','Downloads')}>${ic('download', 17)}</button>` +
    `<button class="ri ${S.overlay === 'settings' ? 'on' : ''}" data-a="ov" data-d="settings" ${tipA('Настройки','Settings')}>${ic('settings', 17)}</button>`;
}

/* ---------- sidebar ---------- */
function sbCreate() {
  const spec = {
    home: ['ov', t('Создать','Create')],
    files: ['fcreate', t('Создать','Create')],
    mail: ['qm-mail', t('Написать письмо','Write email')],
    chat: ['newchat', t('Создать чат','New chat')],
    tasks: ['addtask', t('Создать задачу','New task')],
    cal: ['calnew', t('Создать встречу','New meeting')],
    calls: ['newcall', t('Начать звонок','Start a call')],
  }[S.section];
  if (!spec) return '';
  return `<button class="sb-create" data-a="${spec[0]}"${spec[0] === 'ov' ? ' data-d="quick"' : ''}${spec[0] === 'fcreate' || spec[0] === 'ov' ? ' aria-haspopup="menu"' : ''}>${ic('plus', 14)}<span>${spec[1]}</span></button>`;
}
function sbHead(title) {
  const q = S.sbQ || '';
  return `<div class="sb-h"><b>${title}</b><button class="ib sm ${S.sbFind ? 'on' : ''}" data-a="sbfind" ${tipA('Поиск в разделе','Search in section', S.section === 'files' ? '/' : '')}>${ic('search', 14)}</button></div>` +
    (S.sbFind ? `<div class="sb-find">${ic('search', 14)}<input id="sbq" data-in="sbq" value="${esc(q)}" placeholder="${esc(t('Поиск','Search'))}" autocomplete="off"><button class="ib sm sb-find-x" data-a="sbclear" ${q ? '' : 'hidden'} aria-label="${esc(t('Очистить','Clear'))}">${ic('x', 12)}</button></div>` : '') +
    sbCreate();
}
const sbItem = (icn, label, key, on, act, cnt, cntTip) => `<button class="si ${on ? 'on' : ''}" data-a="${act}" data-d="${key}">${ic(icn, 14)}<span>${label}</span>${cnt != null ? `<span class="cnt"${cntTip ? ` data-tip="${esc(cntTip)}"` : ''}>${cnt}</span>` : ''}</button>`;
function renderSb() {
  let h = '';
  if (S.section === 'home') {
    const f = S.homeFilter;
    const focusCnt = homeFocus().length;
    const savedCnt = homeSaved().length;
    h = sbHead(t('Главная','Home')) +
      sbItem('home', t('Сегодня','Today'), 'today', f === 'today', 'hf') +
      sbItem('tasks', t('На контроле','Focus'), 'focus', f === 'focus', 'hf', focusCnt || null, t('Задач на контроле: ' + focusCnt, 'Tasks in focus: ' + focusCnt)) +
      sbItem('star', t('Избранное','Favorites'), 'saved', f === 'saved', 'hf', savedCnt || null, t('В избранном: ' + savedCnt, 'Favorites: ' + savedCnt)) +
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
    const chs = S.chats.filter(c => c.type === 'ch');
    const dms = S.chats.filter(c => c.type === 'dm');
    const ur = S.chats.reduce((n, c) => n + (c.un || 0), 0);
    const inCh = S.chatView === 'chan';
    h = sbHead(t('Чаты','Chats')) +
      sbItem('inbox', t('Непрочитанные','Unread'), 'unread', S.chatView === 'unread', 'chf', ur || null, t('Непрочитанных сообщений: ' + ur, 'Unread messages: ' + ur)) +
      sbItem('chat', t('Все треды','All threads'), 'threads', S.chatView === 'threads', 'chf') +
      (dueN => sbItem('clock', t('Напоминания','Reminders'), 'rem', S.chatView === 'rem', 'chf', dueN || null, t('Пора: ' + dueN, 'Due: ' + dueN)))(remDueN()) +
      `<div class="sl">${t('Каналы','Channels')}<button class="ib" data-a="newchat" ${tipA('Создать канал','New channel')}>${ic('plus', 12)}</button></div>` +
      chs.map(c => sbItem('hash', T(c.name), c.id, inCh && S.chatId === c.id, 'chatopen', c.un || null, t('Непрочитанных: ' + c.un, 'Unread: ' + c.un))).join('') +
      `<div class="sl">${t('Личные','Direct')}<button class="ib" data-a="newchat" ${tipA('Начать личный чат','New direct message')}>${ic('plus', 12)}</button></div>` +
      dms.map(c => `<button class="si ${inCh && S.chatId === c.id ? 'on' : ''}" data-a="chatopen" data-d="${c.id}"><span class="dm-dot ${c.status === 'away' ? 'away' : ''}">${av(c.p, 18).replace(/data-tip="([^"]*)"/, (m, n) => `data-tip="${n} · ${c.status === 'away' ? t('нет на месте', 'away') : t('в сети', 'online')}"`)}<i></i></span><span>${esc(pn(c.p))}</span>${c.un ? `<span class="cnt" data-tip="${esc(t('Непрочитанных: ' + c.un, 'Unread: ' + c.un))}">${c.un}</span>` : ''}</button>`).join('');
  } else if (S.section === 'calls') {
    const f = S.callFilter;
    const calls = MOD.CALLS_LIST || [];
    h = sbHead(t('Звонки','Calls')) +
      sbItem('phone', t('Все','All'), 'all', f === 'all', 'cf', calls.length || null, t('Записей: ' + calls.length, 'Recordings: ' + calls.length)) +
      sbItem('phone', t('Внутренние','Internal'), 'int', f === 'int', 'cf') +
      sbItem('globe', t('Внешние','External'), 'ext', f === 'ext', 'cf') +
      `<div class="sl">${t('Записи','Recordings')}</div>` +
      calls.filter(c => f === 'all' || (f === 'ext' ? c.id === 'client' : c.id !== 'client')).map(c =>
        `<button class="si ${S.callId === c.id ? 'on' : ''}" data-a="callpick" data-d="${c.id}">${ic('phone', 14)}<span>${esc(T(c.title))}</span><span class="cnt" data-tip="${esc(t('Длительность записи','Recording length'))}">${esc(T(c.durLabel))}</span></button>`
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
      sbItem('list', t('Все задачи','All tasks'), 'all', !S.projFilter && f === 'all', 'tf', S.tasks.filter(x => x.st !== 'done').length, t('Открытых задач: ' + S.tasks.filter(x => x.st !== 'done').length, 'Open tasks: ' + S.tasks.filter(x => x.st !== 'done').length)) +
      sbItem('draft', t('Созданные мной','Created by me'), 'created', !S.projFilter && f === 'created', 'tf') +
      `<div class="sl">${t('Проекты','Projects')}<button class="ib" data-a="ptoggle" ${tipA(S.projOpen ? 'Свернуть проекты' : 'Показать проекты', S.projOpen ? 'Hide projects' : 'Show projects')} aria-expanded="${!!S.projOpen}">${ic(S.projOpen ? 'chd' : 'chr', 12)}</button></div>` +
      sbItem('stack', t('Все проекты','All projects'), 'pall', !S.projFilter && f === 'pall', 'tf') +
      (S.projOpen ? `<div class="sb-proj-sub">${Object.entries(PROJ).map(([k, nm]) =>
        `<button class="si ${S.projFilter === k ? 'on' : ''}" data-a="pfilter" data-d="${k}">${ic('box', 13)}<span>${esc(T(nm))}</span><span class="cnt" data-tip="${esc(t('Открытых задач: ' + projCounts(k), 'Open tasks: ' + projCounts(k)))}">${projCounts(k)}</span></button>`
      ).join('')}</div>` : '') +
      `<div class="sl">${t('Связанные документы','Linked docs')}</div>` +
      `<button class="si" data-a="fdoc" data-d="d-plan">${ic('doc', 14)}<span>${t('План запуска Q4','Q4 Launch Plan')}</span></button>` +
      `<button class="si" data-a="fdoc" data-d="d-budget">${ic('xls', 14)}<span>${t('Смета Q4.xlsx','Q4 Estimate.xlsx')}</span></button>`;
  } else {
    const f = S.mailFolder;
    const ur = MAILS.filter(m => m.un && m.tab === 'imp' && !S.archived[m.id] && !S.trashed[m.id]).length;
    const starN = starredMails().length;
    const sentN = S.sentMsgs.length + Object.values(S.replies).flat().length;
    const archN = Object.values(S.archived).filter(Boolean).length;
    const trN = Object.values(S.trashed).filter(Boolean).length;
    h = sbHead(t('Почта','Mail')) +
      sbItem('inbox', t('Входящие','Inbox'), 'inbox', f === 'inbox', 'mf', ur || null, t('Непрочитанных: ' + ur, 'Unread: ' + ur)) +
      sbItem('star', t('Избранное','Starred'), 'star', f === 'star', 'mf', starN || null, t('С отметкой: ' + starN, 'Starred: ' + starN)) +
      sbItem('draft', t('Черновики','Drafts'), 'drafts', f === 'drafts', 'mf', S.drafts.length || null, t('Черновиков: ' + S.drafts.length, 'Drafts: ' + S.drafts.length)) +
      sbItem('send', t('Отправленные','Sent'), 'sent', f === 'sent', 'mf', sentN || null, t('Отправлено: ' + sentN, 'Sent: ' + sentN)) +
      sbItem('clock', t('Запланированные','Scheduled'), 'sched', f === 'sched', 'mf', 1, t('Запланировано: 1', 'Scheduled: 1')) +
      `<div class="sl">${t('Библиотека','Library')}</div>` +
      sbItem('lib', t('Вся почта','All mail'), 'all', f === 'all', 'mf') +
      sbItem('archive', t('Архив','Archive'), 'arch', f === 'arch', 'mf', archN || null, t('В архиве: ' + archN, 'Archived: ' + archN)) +
      sbItem('users', t('Общие ящики','Shared inboxes'), 'shared', f === 'shared', 'mf', 2, t('Общих ящиков: 2', 'Shared inboxes: 2')) +
      sbItem('ban', t('Спам','Spam'), 'spam', f === 'spam', 'mf') +
      sbItem('trash', t('Корзина','Trash'), 'trash', f === 'trash', 'mf', trN || null, t('В корзине: ' + trN, 'In trash: ' + trN)) +
      `<div class="grow"></div><button class="acc" data-a="ov" data-d="settings"><span class="st"><img class="av s20" src="assets/av-acc1.jpg" alt="" data-tip="${esc(t('Общий ящик','Shared inbox'))}"><img class="av s20" src="assets/av-yakov.jpg" alt="" data-tip="yakov@northpeak.com"></span><span>${t('Аккаунты','Accounts')}</span><span class="sp"></span>${ic('chd', 12)}</button>`;
  }
  $('#sb').innerHTML = h;
  filterSb();
}
function filterSb() {
  const sb = $('#sb'); if (!sb) return;
  const q = (S.sbQ || '').trim().toLowerCase();
  const hit = el => (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().includes(q);
  sb.querySelectorAll('.si,.gm-lay,.tag,.acc,.gm-node,.sl,.pills,.gm-tree,.sb-proj-sub,.gm-mini').forEach(el => { el.hidden = false; });
  const empty = sb.querySelector('.sb-empty');
  if (empty) empty.hidden = true;
  const clr = sb.querySelector('.sb-find-x');
  if (clr) clr.hidden = !q;
  if (!S.sbFind || !q) return;
  sb.querySelectorAll('.si').forEach(el => { if (!el.closest('.gm-tree')) el.hidden = !hit(el); });
  sb.querySelectorAll('.gm-lay,.tag,.acc').forEach(el => { el.hidden = !hit(el); });
  sb.querySelectorAll('.gm-tree').forEach(tree => {
    const nodes = [...tree.querySelectorAll(':scope > .gm-node')];
    const depth = nodes.map(n => parseInt(n.style.paddingLeft, 10) || 0);
    const self = nodes.map(n => { const si = n.querySelector('.si'); return !!(si && hit(si)); });
    const keep = self.slice();
    self.forEach((ok, i) => {
      if (!ok) return;
      let d = depth[i];
      for (let j = i - 1; j >= 0 && d > 0; j--) if (depth[j] < d) { keep[j] = true; d = depth[j]; }
    });
    nodes.forEach((n, i) => { n.hidden = !keep[i]; });
  });
  sb.querySelectorAll('.gm-mini').forEach(el => {
    const head = el.querySelector('.gm-mini-h');
    el.hidden = !(head && hit(head));
  });
  const kids = [...sb.children];
  const visible = el => el && !el.hidden && !(el.parentElement && el.parentElement.closest('[hidden]'));
  kids.forEach((el, i) => {
    if (!el.classList.contains('sl') || !hit(el)) return;
    for (let j = i + 1; j < kids.length && !kids[j].classList.contains('sl'); j++) {
      if (kids[j].classList.contains('grow')) break;
      const block = kids[j];
      block.hidden = false;
      block.querySelectorAll('.si,.gm-lay,.tag,.gm-node,.acc').forEach(c => { c.hidden = false; });
    }
  });
  kids.forEach((el, i) => {
    if (!el.classList.contains('sl')) return;
    let any = false;
    for (let j = i + 1; j < kids.length && !kids[j].classList.contains('sl'); j++) {
      const block = kids[j];
      if (block.classList.contains('grow')) break;
      if (block.classList.contains('pills')) any = any || [...block.children].some(visible);
      else if (block.classList.contains('gm-tree')) any = any || [...block.querySelectorAll('.gm-node')].some(visible);
      else if (block.classList.contains('sb-proj-sub')) any = any || [...block.querySelectorAll('.si')].some(visible);
      else any = any || visible(block);
    }
    el.hidden = !any;
  });
  sb.querySelectorAll('.pills').forEach(el => { el.hidden = ![...el.children].some(visible); });
  sb.querySelectorAll('.gm-tree').forEach(el => { el.hidden = ![...el.querySelectorAll('.gm-node')].some(visible); });
  sb.querySelectorAll('.sb-proj-sub').forEach(el => { el.hidden = ![...el.querySelectorAll('.si')].some(visible); });
  const any = [...sb.querySelectorAll('.si,.gm-lay,.tag,.acc,.gm-mini')].some(visible);
  let note = sb.querySelector('.sb-empty');
  if (!any) {
    if (!note) {
      note = document.createElement('div');
      note.className = 'sb-empty';
      const anchor = sb.querySelector('.sb-create') || sb.querySelector('.sb-find');
      if (anchor) anchor.insertAdjacentElement('afterend', note);
      else sb.appendChild(note);
    }
    note.textContent = t('Ничего не найдено', 'Nothing found');
    note.hidden = false;
  }
}
function filterMail() {
  const list = document.querySelector('.mlist .scroll');
  if (!list) return;
  const q = (S.mailQ || '').trim().toLowerCase();
  const rows = list.querySelectorAll('.mrow,.mcard');
  rows.forEach(el => { el.hidden = false; });
  const clr = document.querySelector('.stage-find .sb-find-x');
  if (clr) clr.hidden = !q;
  let note = list.querySelector('.mail-empty');
  if (note) note.hidden = true;
  if (!S.mailFind || !q) return;
  let any = false;
  rows.forEach(el => {
    const hit = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().includes(q);
    el.hidden = !hit;
    if (hit) any = true;
  });
  if (!any && rows.length) {
    if (!note) {
      note = document.createElement('div');
      note.className = 'empty mail-empty';
      list.appendChild(note);
    }
    note.textContent = t('Ничего не найдено', 'Nothing found');
    note.hidden = false;
  }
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
      <div class="sum-h">${ic('spark', 14)}<span>${t('Ключевые итоги встречи','Key meeting takeaways')}</span><em>${t('выделил Agent','extracted by Agent')}</em></div>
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
    ${bmBtn('call', c.id, 'ib', 15)}
    <button class="ib" data-a="ov" data-d="downloads" ${tipA('Загрузки','Downloads')}>${ic('download', 15)}</button>
    <button class="ib" data-a="copylink" data-d="${esc(T(c.title))}" ${tipA('Скопировать ссылку','Copy link')}>${ic('copy', 15)}</button></div>
  <div class="scroll" data-sc="call"><div class="callwrap">
    <h1 class="h1">${esc(T(c.title))}</h1>
    <div class="meta">${esc(T(c.date))}<s>·</s>${esc(c.time)}<s>·</s>${esc(T(c.durLabel))}<s>·</s>${c.speakers.length} ${t(c.speakers.length === 1 ? 'спикер' : 'спикера', 'speakers')}</div>
    <div class="video"><img src="assets/call-cover.jpg" alt=""><div class="parts">${parts}</div>
      <div class="vc"><button class="pp" id="pp" data-a="play" ${tipA(S.playing ? 'Пауза' : 'Воспроизвести', S.playing ? 'Pause' : 'Play')}>${S.playing ? pauseIc(12) : playIc(12)}</button><span id="tcur">${fmt(S.cur)}</span><div class="track" id="track" data-a="track" role="slider" aria-label="${esc(t('Перемотка','Seek'))}" data-tip="${esc(t('Перемотать','Seek'))}"><div class="fill" id="fill"></div><div class="knob" id="knob"></div></div><span>${fmt(c.dur)}</span></div></div>
    <div class="th">
      <div class="call-tabs" role="tablist">
        <button class="ctab ${!isSum ? 'on' : ''}" role="tab" aria-selected="${!isSum}" data-a="ctab" data-d="transcript">${t('Транскрипт','Transcript')}</button>
        <button class="ctab ${isSum ? 'on' : ''}" role="tab" aria-selected="${isSum}" data-a="ctab" data-d="summary">${t('Саммари','Summary')}</button>
      </div>
      <span class="sp"></span>
      ${!isSum ? `<button class="ib sm ${S.trSearchOpen ? 'on' : ''}" data-a="trfind" ${tipA('Поиск по транскрипту','Search transcript')}>${ic('search', 14)}</button>` : ''}
      <button class="ib sm" data-a="ov" data-d="downloads" ${tipA('Скачать запись и конспект','Download recording and notes')}>${ic('download', 14)}</button>
    </div>
    ${!isSum && S.trSearchOpen ? `<div class="tr-search">${ic('search', 14)}<input id="trsearch" data-in="trsearch" value="${esc(S.trSearch)}" placeholder="${esc(t('Найти реплику или спикера...','Filter transcript or speaker...'))}" autocomplete="off">${S.trSearch ? `<button class="ib sm" data-a="trclear" ${tipA('Очистить','Clear')}>${ic('x', 12)}</button>` : ''}</div>` : ''}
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
  const pp = $('#pp'); if (pp) { pp.innerHTML = S.playing ? pauseIc(12) : playIc(12); const pl = S.playing ? t('Пауза','Pause') : t('Воспроизвести','Play'); pp.setAttribute('data-tip', pl); pp.setAttribute('aria-label', pl); }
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
  if (S.section === 'cal') return MOD.calTitle ? MOD.calTitle(S) : t('Неделя 2–6 нояб.','Week Nov 2–6');
  if (S.section === 'chat') {
    const ch = S.chats.find(c => c.id === S.chatId);
    if (S.chatView === 'threads') return t('Все треды','All threads');
    if (S.chatView === 'unread') return t('Непрочитанные','Unread');
    if (S.chatView === 'rem') return t('Напоминания','Reminders');
    return ch ? (ch.type === 'ch' ? '#' + T(ch.name) : pn(ch.p)) : t('Чаты','Chats');
  }
  if (S.section === 'calls') return `${T(curCall().title)} · ${T(curCall().date).split(' ').slice(0,2).join(' ')}`;
  if (S.section === 'tasks') return S.drawer ? taskById(S.drawer).key : (S.projFilter ? T(PROJ[S.projFilter]) : t('Все задачи','All tasks'));
  const m = MAILS.find(x => x.id === S.mailOpen);
  if (m) return T(m.subj);
  const dr = (S.drafts || []).find(x => x.id === S.mailOpen);
  if (dr) return T(dr.subj) || t('Черновик','Draft');
  return ({ drafts:t('Черновики','Drafts'), sent:t('Отправленные','Sent'), star:t('Избранное','Starred'), arch:t('Архив','Archive'), trash:t('Корзина','Trash'), spam:t('Спам','Spam'), all:t('Вся почта','All mail'), shared:t('Общий доступ','Shared'), sched:t('Запланированные','Scheduled') }[S.mailFolder]) || t('Входящие','Inbox');
}
function msgHtml(m) {
  if (m.w === 'u') return `<div class="msg-u">${esc(T(m.text))}</div>`;
  if (m.think) return `<div class="msg-g"><span class="think"><i></i><i></i><i></i></span></div>`;
  return `<div class="msg-g">${esc(T(m.text))}${m.stamps ? `<div class="stamps">${m.stamps.map(s => `<button class="stamp" data-a="stamp" data-d="${s}">${playIc(8)}${fmt(s)}</button>`).join('')}</div>` : ''}</div>`;
}
function phList() {
  if (S.section === 'calls') return [t('Спросить о звонке…','Ask about the call…'), t('Какие договорились сроки?','What deadlines were agreed?'), t('Создай задачи из звонка','Create tasks from this call'), t('Что решили по Northpeak?','What was decided on Northpeak?')];
  const by = {
    home: [t('Что срочное на сегодня?','What is urgent today?'), t('Кто ждёт моего ответа?','Who is waiting for my reply?'), t('Составь план на день','Plan my day'), t('Сверить бюджет Q4','Check the Q4 budget')],
    mail: [t('Кратко перескажи это письмо','Summarize this email'), t('Набросай ответ Дане','Draft a reply to Dana'), t('Какие письма требуют ответа?','Which emails need a reply?'), t('Создай задачу из письма','Create a task from this email')],
    tasks: [t('Что горит на этой неделе?','What is due this week?'), t('Откуда задача GAR-142?','Where does GAR-142 come from?'), t('Сгруппируй задачи по проектам','Group tasks by project'), t('Назначь задачу Тимофею','Assign a task to Timofey')],
    chat: [t('Подведи итоги треда','Recap this thread'), t('О чём договорились в #запуск?','What was agreed in #launch?'), t('Создай задачу из обсуждения','Create a task from this discussion'), t('Что я пропустил за утро?','What did I miss this morning?')],
    cal: [t('Найди свободный слот на завтра','Find a free slot tomorrow'), t('Подготовь повестку встречи','Draft a meeting agenda'), t('Что у меня в пятницу?','What do I have on Friday?'), t('Перенеси синк на после обеда','Move the sync to the afternoon')],
    files: [t('Сделай выжимку документа','Summarize this document'), t('Сверь смету с планом','Check the estimate against the plan'), t('Найди файлы по Northpeak','Find files about Northpeak'), t('Создай задачу по документу','Create a task from this doc')],
  };
  return by[S.section] || [t('Спросить Agent…','Ask Agent…'), t('Что срочное на сегодня?','What is urgent today?'), t('Найди письма Даны','Find Dana’s emails')];
}
(function phRotate() {
  setInterval(() => {
    const el = document.getElementById('gph'); if (!el || document.hidden) return;
    const inp = document.getElementById('gin'); if (inp && inp.value) return;
    const list = phList(); S.phIdx = (S.phIdx || 0) + 1;
    el.classList.add('out');
    setTimeout(() => { const e2 = document.getElementById('gph'); if (!e2) return; e2.textContent = list[S.phIdx % list.length]; e2.classList.remove('out'); }, 260);
  }, 3600);
})();
/* a re-render must not take the caret away: keep focus, text and selection of the field being typed in (composers, search, replies) */
function focusSnap() {
  const a = document.activeElement;
  if (!a || !a.id || !a.dataset || !a.dataset.in || !(a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') || !a.closest('#view, #gp, #drawer, #sb')) return null;
  return { id:a.id, el:a, v:a.value, s:a.selectionStart, e:a.selectionEnd };
}
function focusBack(f) {
  if (!f) return;
  const n = document.getElementById(f.id);
  if (!n || n === f.el || (document.activeElement && document.activeElement !== document.body)) return;
  if (n.value !== f.v) n.value = f.v;
  n.focus({ preventScroll:true });
  try { n.setSelectionRange(f.s, f.e); } catch (_) {}
}
function renderGp() {
  const fs = focusSnap();
  const call = S.section === 'calls';
  const c = curCall();
  const chat = call ? S.chatCall.filter(m => !m.call || m.call === c.id) : S.chatGen;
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
  } else if (S.section === 'home') {
    const q = t('Что сегодня происходит?','What’s happening today?');
    const thinking = S.homeBrief === 'think';
    body = `<div class="msg-u">${esc(q)}</div>` + (thinking
      ? `<div class="msg-g"><span class="think"><i></i><i></i><i></i></span></div>`
      : `<div class="gp-brief"><div class="brief-by"><b>Agent</b><span>${t('сводка за сегодня · 14:25','today’s brief · 14:25')}</span></div>${briefHtml()}</div>${chat.length ? '' : `<div class="sugg">${[t('Что срочное на сегодня?','What is urgent today?'), t('Откуда задача GAR-142?','Where does GAR-142 come from?'), t('Сверить бюджет Q4','Check Q4 budget')].map(s => `<button data-a="suggest" data-d="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}`);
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
    const fileOpen = S.section === 'files' && S.fileId && MOD.docRecap && MOD.findNode && MOD.findNode(S, S.fileId);
    body = (fileOpen
      ? `<div class="gp-brief"><div class="brief-by"><b>Agent</b><span>${t('кратко по файлу','file recap')}</span></div><div class="msg-g" style="font-size:13px;line-height:1.7">${esc(T(MOD.docRecap(S.fileId)))}</div></div>`
      : `<div class="card"><div class="card-h">${ic('spark', 14)}${t('Чем помочь?','How can I help?')}</div><div class="desc" style="font-size:12.5px;color:var(--t2);line-height:1.5">${helpTxt}</div></div>`) + `
    ${chat.length ? '' : `<div class="sugg">${[t('Что срочное на сегодня?','What is urgent today?'), t('Откуда задача GAR-142?','Where does GAR-142 come from?'), t('Сверить бюджет Q4','Check Q4 budget')].map(s => `<button data-a="suggest" data-d="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}`;
  }
  $('#gpin').innerHTML = `
    <div class="gp-h"><b>Agent</b><button class="ib sm" data-a="spot" ${tipA('Поиск','Search','⌘ K')}>${ic('search', 14)}</button><button class="ib sm" data-a="garry" ${tipA('Закрыть','Close')}>${ic('x', 14)}</button></div>
    <div class="gp-ctx">${t('Контекст','Context')}<span class="chip" data-tip="${esc(ctxChip())}">${esc(ctxChip())}</span></div>
    <div class="gp-body" data-sc="gp" id="gpbody">${body}${chat.map(msgHtml).join('')}</div>
    <div class="composer"><div class="gin-w"><input id="gin" data-in="chat" placeholder=" " autocomplete="off" aria-label="${esc(t('Спросить Agent','Ask Agent'))}"><span class="gph" id="gph" aria-hidden="true">${esc(phList()[S.phIdx % phList().length])}</span></div><div class="r"><span class="ctxpill" data-tip="${esc(call ? t('Транскрипт','Transcript') : ctxChip())}">${ic('doc', 12)}${call ? t('Транскрипт','Transcript') : esc(ctxChip().slice(0, 22))}</span><span class="sp"></span><button class="send" data-a="chat" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
  focusBack(fs);
}
function answer(q) {
  const s = q.toLowerCase(); const A = (ru, en, stamps) => ({ w:'g', text:[ru, en], stamps });
  if (S.section === 'cal' && MOD.dayIndex && MOD.NOW) {
    /* calendar questions read the live data: today, tomorrow, Friday, free slots, month totals */
    const dl = n => { const r = MOD.dayIndex(S).days.get(n); return (r ? r.list : []).filter(e => !(S.rsvp && S.rsvp[e.id] === 'no')); };
    const dn = /пятниц|friday/.test(s) ? 6 : /завтра|tomorrow/.test(s) ? HOME_DAY + 1 : /сегодня|today|сейчас/.test(s) ? HOME_DAY : null;
    const dname = n => n === HOME_DAY ? ['Сегодня', 'Today'] : n === HOME_DAY + 1 ? ['Завтра', 'Tomorrow'] : [MOD.dTxt(MOD.dFromNum(n), 'wd'), MOD.dTxt(MOD.dFromNum(n), 'wd')];
    const line = e => hclock(e.s) + ' ' + T(e.title);
    if (/свобод|слот|окно|free|slot/.test(s)) {
      const n = dn === null ? HOME_DAY + 1 : dn, tm = dl(n).filter(e => !e.all).sort((a, b) => a.s - b.s), gaps = []; let cur = 9;
      tm.concat([{ s:19, e:19 }]).forEach(e => { if (e.s - cur >= 0.75) gaps.push(hclock(cur) + '–' + hclock(e.s)); cur = Math.max(cur, e.e); });
      const dd = dname(n);
      return A(gaps.length ? `${dd[0]} свободные окна: ${gaps.slice(0, 3).join(', ')}. Встреч в этот день — ${tm.length}.` : `${dd[0]} всё занято: встреч — ${tm.length}.`, gaps.length ? `${dd[1]} free windows: ${gaps.slice(0, 3).join(', ')}. Meetings that day: ${tm.length}.` : `${dd[1]} is fully booked: ${tm.length} meetings.`);
    }
    if (dn !== null) {
      const all = dl(dn), tm = all.filter(e => !e.all).sort((a, b) => a.s - b.s), left = dn === HOME_DAY ? tm.filter(e => evAbs(e) > HOME_ABS) : tm, dd = dname(dn);
      if (!tm.length) return A(`${dd[0]} встреч нет.`, `${dd[1]}: no meetings.`);
      const shown = left.slice(0, 5).map(line).join('; '), more = left.length > 5 ? left.length - 5 : 0;
      return A(`${dd[0]}: ${tm.length} ${hplural(tm.length, 'встреча', 'встречи', 'встреч')}${dn === HOME_DAY ? `, осталось ${left.length}` : ''}. ${left.length ? shown + (more ? ` и ещё ${more}` : '') + '.' : 'Дальше сегодня свободно.'}`,
        `${dd[1]}: ${tm.length} ${tm.length === 1 ? 'meeting' : 'meetings'}${dn === HOME_DAY ? `, ${left.length} left` : ''}. ${left.length ? shown + (more ? ` and ${more} more` : '') + '.' : 'The rest of today is free.'}`);
    }
    if (/сколько|how many|ноябр|месяц|november|month/.test(s)) {
      let n = 0, busy = [0, 0]; for (let d = 1; d <= 30; d++) { const c = dl(d).filter(e => !e.all).length; n += c; if (c > busy[1]) busy = [d, c]; }
      return A(`В ноябре ${n} ${hplural(n, 'встреча', 'встречи', 'встреч')}. Самый плотный день — ${busy[0]} ноября, ${busy[1]} ${hplural(busy[1], 'встреча', 'встречи', 'встреч')}. 12–14 ноября — выезд команды.`, `November has ${n} meetings. The busiest day is November ${busy[0]} with ${busy[1]}. November 12–14 is the team offsite.`);
    }
  }
  if (S.section !== 'calls') {
    if (/срочн|urgent|сегодня|today/.test(s)) return A('Срочных две задачи: «Отправить Дане план запуска» (завтра) и «Исправить синк календаря». В почте — письма Рави и Лены.','Two urgent tasks: "Send Dana the launch plan" (tomorrow) and "Fix calendar sync". In your inbox: emails from Ravi and Lena.');
    if (/итог|кратко|summary|recap|резюме|сводк|brief|overview/.test(s)) return A('Коротко: Дана ждёт план запуска Q4 до пятницы — по задаче GAR-142 готово 2 из 4 шагов. В 15:00 разбор синка календаря, по NDA Northpeak открыты п. 7.2 и 9.1.','In short: Dana needs the Q4 launch plan by Friday — GAR-142 is 2 of 4 steps done. At 15:00 is the calendar sync review, and NDA clauses 7.2 and 9.1 for Northpeak are still open.');
    if (/142|дан|dana|откуда|where|письм|email/.test(s)) return A('GAR-142 создана Agent из письма Даны «План запуска Q4»: она просит подтвердить дату анонса, бюджет и выступающих до пятницы.','GAR-142 was created by Agent from Dana\'s email "Q4 launch plan": she asks you to confirm the announcement date, budget and presenters by Friday.');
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
  const inCall = S.section === 'calls', cid = inCall ? curCall().id : undefined;
  const chat = inCall ? S.chatCall : S.chatGen;
  chat.push({ w:'u', text:q, call:cid });
  const th = { w:'g', think:true, call:cid }; chat.push(th);
  renderGp(); scrollGp();
  setTimeout(() => { const i = chat.indexOf(th); if (i >= 0) chat[i] = Object.assign(answer(q), { call:cid }); renderGp(); scrollGp(); }, 750);
}
function scrollGp() { const b = $('#gpbody'); if (b) b.scrollTop = b.scrollHeight; }

/* ---------- tasks ---------- */
function filtered() {
  if (S.projFilter) return S.tasks.filter(x => x.proj === S.projFilter);
  const f = S.taskFilter;
  return S.tasks.filter(x => f === 'mine' ? x.as.includes('yakov') : f === 'created' || f === 'pcreated' ? x.by === 'yakov' : f === 'pmine' ? x.proj !== 'trip' : true);
}
const byProject = () => !S.projFilter && ['pmine','pall','pcreated'].includes(S.taskFilter);
const prioIc = (p, tp) => p === 'urgent' ? `<span class="pr u"${tp ? ` data-tip="${esc(t('Приоритет: ','Priority: ') + prioName(p))}"` : ''}>!</span>` : `<span class="pr"${tp ? ` data-tip="${esc(t('Приоритет: ','Priority: ') + prioName(p))}"` : ''}><svg width="14" height="14" viewBox="0 0 14 14">${[0,1,2].map(i => `<rect x="${1 + i * 4.5}" y="${[8,5,2][i]}" width="3" height="${[4,7,10][i]}" rx="1" fill="${(p === 'high' ? 3 : p === 'med' ? 2 : 1) > i ? '#c9c9c9' : '#444'}"/>`).join('')}</svg></span>`;
const stTip = x => t(stName(x.st) + ' · ' + (x.st === 'done' ? 'вернуть в работу' : 'отметить выполненной'), stName(x.st) + ' · ' + (x.st === 'done' ? 'reopen' : 'mark as done'));
const stIc = s => `<span class="stc ${s}">${s === 'done' ? ic('check', 11, 'stroke-width="2.6"') : s === 'prog' ? `<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25" fill="none" stroke="#f59e0b" stroke-width="1.5"/><path d="M8 4a4 4 0 0 1 0 8z" fill="#f59e0b"/></svg>` : ''}</span>`;
function assigneesCell(x) {
  if (x.as.length > 1) return `<span class="c"><span class="cnt2">${x.as.length}</span>${asN(x.as.length)}</span>`;
  return `<span class="c">${av(x.as[0], 18)}${pn(x.as[0])}</span>`;
}
function updRank(x) {
  const u = String(T(x.upd) || '');
  if (/сейчас|now/i.test(u)) return 0;
  const m = /^(\d{1,2}):(\d{2})$/.exec(u);
  if (m) return 1000 - ((+m[1]) * 60 + (+m[2]));
  if (/вчера|yesterday/i.test(u)) return 2000;
  return 3000;
}
function sortTasks(list) {
  const sort = S.taskSort || { k:'due', dir:1 };
  const dir = sort.dir || 1;
  const val = x => {
    if (sort.k === 'name') return T(x.n).toLowerCase();
    if (sort.k === 'proj') return (T(PROJ[x.proj]) || '').toLowerCase();
    if (sort.k === 'as') return x.as.map(pn).join(' ').toLowerCase();
    if (sort.k === 'upd') return updRank(x);
    return x.day;
  };
  return list.slice().sort((a, b) => {
    const va = val(a), vb = val(b);
    if (va < vb) return -dir;
    if (va > vb) return dir;
    return String(a.key).localeCompare(String(b.key));
  });
}
function visibleTasks() {
  const list = sortTasks(filtered());
  if (byProject()) return Object.keys(PROJ).flatMap(k => list.filter(x => x.proj === k));
  return PRIOS.flatMap(([k]) => list.filter(x => x.prio === k));
}
function filterTasks() {
  const list = document.querySelector('[data-sc="tasks"]');
  if (!list) return;
  const q = (S.taskQ || '').trim().toLowerCase();
  const rows = list.querySelectorAll('.row,.tcard');
  rows.forEach(el => { el.hidden = false; });
  list.querySelectorAll('.tg-block').forEach(el => { el.hidden = false; });
  const clr = document.querySelector('.stage-find .sb-find-x');
  if (clr) clr.hidden = !q;
  let note = list.querySelector('.task-empty');
  if (note) note.hidden = true;
  if (!S.taskFind || !q) return;
  let any = false;
  rows.forEach(el => {
    const hit = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().includes(q);
    el.hidden = !hit;
    if (hit) any = true;
  });
  list.querySelectorAll('.tg-block').forEach(block => {
    block.hidden = ![...block.querySelectorAll('.row,.tcard')].some(el => !el.hidden);
  });
  if (!any && rows.length) {
    if (!note) {
      note = document.createElement('div');
      note.className = 'empty task-empty';
      const add = list.querySelector('.addrow');
      if (add) list.insertBefore(note, add);
      else list.appendChild(note);
    }
    note.textContent = t('Ничего не найдено', 'Nothing found');
    note.hidden = false;
  }
}
function rowHtml(x) {
  const done = x.st === 'done'; const urgentDue = x.day === 4 && !done;
  const tg = x.tags.length <= 2 ? x.tags.map(tag).join('') : tag(x.tags[0]) + `<span class="tag more">${t('+' + (x.tags.length - 1) + ' тега', '+' + (x.tags.length - 1) + ' tags')}</span>`;
  return `<div class="row ${done ? 'done' : ''} ${S.drawer === x.id ? 'sel' : ''} ${S.fresh.has(x.id) ? 'fresh' : ''}" data-a="open" data-d="${x.id}">
    <div class="c1">${prioIc(x.prio, 1)}<button class="stc-w" data-a="tstat" data-d="${x.id}" style="display:grid" data-tip="${esc(stTip(x))}" aria-label="${esc(stTip(x))}">${stIc(x.st)}</button><span class="nm">${esc(T(x.n))}</span>${bmBtn('task', x.id, 'bmk in', 14)}<span class="tg">${tg}</span></div>
    <span class="c dd ${urgentDue ? 'warn' : ''}">${ic('cal', 13)}${dueLabel(x.day, done)}${urgentDue ? ic('chd', 11) : ''}</span>
    <span class="c pj" data-a="pfilter" data-d="${x.proj}">${ic('box', 13)}${T(PROJ[x.proj])}</span>
    ${assigneesCell(x)}
    <span class="up">${T(x.upd)}</span>${av(x.as[0], 20)}</div>`;
}
function cardHtml(x) {
  const done = x.st === 'done';
  const urgentDue = x.day === 4 && !done;
  const tg = x.tags.slice(0, 2).map(tag).join('');
  return `<div class="tcard ${done ? 'done' : ''} ${S.drawer === x.id ? 'sel' : ''} ${S.fresh.has(x.id) ? 'fresh' : ''}" data-a="open" data-d="${x.id}">
    <div class="tcard-top">${prioIc(x.prio, 1)}<button class="stc-w" data-a="tstat" data-d="${x.id}" data-tip="${esc(stTip(x))}" aria-label="${esc(stTip(x))}">${stIc(x.st)}</button><span class="k">${esc(x.key)}</span>${bmBtn('task', x.id, 'bmk in', 14)}</div>
    <div class="nm">${esc(T(x.n))}</div>
    <div class="tg">${tg}</div>
    <div class="tcard-f"><span class="dd ${urgentDue ? 'warn' : ''}">${ic('cal', 13)}${dueLabel(x.day, done)}</span><span class="pj">${ic('box', 13)}<span>${esc(T(PROJ[x.proj]))}</span></span><span class="stack">${x.as.slice(0, 3).map(p => av(p, 18)).join('')}</span></div>
  </div>`;
}
function renderTasks() {
  const list = sortTasks(filtered());
  const cards = S.taskView === 'cards';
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
    const items = col ? '' : (cards ? `<div class="tgrid">${g.items.map(cardHtml).join('')}</div>` : g.items.map(rowHtml).join(''));
    body += `<div class="tg-block"><div class="grp ${col ? 'col' : ''}" data-a="grp" data-d="${g.k}"><span class="chv">${ic('chd', 12)}</span>${g.icon === 'box' ? ic('box', 14) : prioIc(g.icon)}<span>${g.name}</span><em>${g.items.length}</em></div>${items}</div>`;
  });
  if (!list.length) body = `<div class="empty">${t('Нет задач в этом виде','No tasks in this view')}</div>`;
  const add = S.adding
    ? `<div class="addrow">${ic('plus', 14)}<input id="newtask" data-in="newtask" placeholder="${t('Название задачи и Enter','Task name, then Enter')}" autocomplete="off"></div>`
    : `<button class="addrow" data-a="addtask" style="width:calc(100% - 16px)">${ic('plus', 14)}${t('Добавить задачу','Add task')}</button>`;
  const sort = S.taskSort || { k:'due', dir:1 };
  const col = (key, label, extra) => {
    const on = sort.k === key;
    return `<button class="colh ${on ? 'on' : ''} ${extra || ''}" data-a="tsort" data-d="${key}">${label}${on ? `<i>${sort.dir < 0 ? '↑' : '↓'}</i>` : ''}</button>`;
  };
  return `
  <div class="th-bar"><b>${title}</b>
    ${S.projFilter ? `<button class="btn" data-a="tf" data-d="all" style="height:26px">${ic('x', 12)}${t('Сбросить проект','All projects')}</button>` : ''}
    <button class="ib ${cards ? '' : 'on'}" data-a="tview" data-d="list" ${tipA('Список','List')} aria-pressed="${!cards}">${ic('list', 15)}</button>
    <button class="ib ${cards ? 'on' : ''}" data-a="tview" data-d="cards" ${tipA('Карточки','Cards')} aria-pressed="${!!cards}">${ic('stack', 15)}</button>
    <button class="ib ${S.taskFind ? 'on' : ''}" data-a="taskfind" ${tipA('Поиск в задачах','Search tasks')}>${ic('search', 15)}</button></div>
  ${S.taskFind ? `<div class="sb-find stage-find">${ic('search', 14)}<input id="taskq" data-in="taskq" value="${esc(S.taskQ || '')}" placeholder="${esc(t('Поиск','Search'))}" autocomplete="off"><button class="ib sm sb-find-x" data-a="taskclear" ${S.taskQ ? '' : 'hidden'} aria-label="${esc(t('Очистить','Clear'))}">${ic('x', 12)}</button></div>` : ''}
  <div class="cols">${col('name', t('Название','Name'))}${col('due', t('Срок','Due'))}${col('proj', t('Проект','Project'))}${col('as', t('Исполнители','Assignees'))}${col('upd', t('Обновлено','Updated'), 'end')}<span data-tip="${esc(t('Исполнитель','Assignee'))}">${ic('user', 14)}</span></div>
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
    : `<span class="stack">${x.as.slice(0, 3).map(p => av(p, 18)).join('')}</span><span class="vt">${asN(x.as.length)}</span>`;
  const acts = [];
  if (srcMail) acts.push(`<div class="act sys">${av('dana', 20)}<span>${t('Дана Уитфилд попросила план в письме · сегодня, 14:24','Dana Whitfield asked for the plan in an email · today, 14:24')}</span></div>`);
  if (srcCall) acts.push(`<div class="act sys">${ic('spark', 16)}<span>${t('Agent создал задачу из звонка «Утренний стендап» · только что','Agent created this task from the call "Morning standup" · just now')}</span></div>`);
  x.act.forEach(a => acts.push(`<div class="act">${av(a.p, 22)}<div class="tx"><b>${pn(a.p)}<small>${a.time}</small></b><p>${esc(T(a.text))}</p></div></div>`));
  const prov = srcMail ? `<div class="prov" data-a="srcmail"><span class="ic">${ic('mail', 15)}</span><div class="tx"><b>${t('Из письма «План запуска Q4»','From the email "Q4 launch plan"')}</b><span>${t('Дана Уитфилд, сегодня в 14:24 · задачу создал Agent','Dana Whitfield, today at 14:24 · task created by Agent')}</span></div><span class="btn">${t('Открыть','Open')}${ic('arrow', 13)}</span></div>`
    : srcCall ? `<div class="prov" data-a="srccall" data-d="${x.src.ts}"><span class="ic">${ic('phone', 15)}</span><div class="tx"><b>${t('Из звонка «Утренний стендап»','From the call "Morning standup"')}</b><span>${esc(x.srcText || '')}</span></div><span class="btn">${t('Открыть','Open')}${ic('arrow', 13)}</span></div>`
    : x.src && x.src.type === 'msg' && pkChatRef(x.src.id) ? (r => `<div class="prov" data-a="cxsrc" data-d="${esc(x.src.id)}"><span class="ic">${ic('chat', 15)}</span><div class="tx"><b>${esc(t('Из сообщения в ', 'From a message in ') + chLabel(r.c))}</b><span>${esc(who(r.c.msgs[r.idx]) + ' · ' + snip(T(r.c.msgs[r.idx].text), 90))}</span></div><span class="btn">${t('Открыть','Open')}${ic('arrow', 13)}</span></div>`)(pkChatRef(x.src.id)) : '';
  const desc = x.desc ? T(x.desc) : '';
  const subs = x.sub.map((s, i) => `<div class="sub ${s.done ? 'done' : ''}" data-a="sub" data-d="${i}"><span class="cb">${ic('check', 10, 'stroke-width="2.6"')}</span><span class="tt">${esc(T(s.n))}</span><span class="dt">${T(s.d)}</span>${av(s.p, 18)}</div>`).join('');
  const subAdd = S.addingSub ? `<div class="sub"><span class="cb"></span><input id="newsub" data-in="newsub" placeholder="${t('Название подзадачи и Enter','Subtask name, then Enter')}" style="flex:1;font-size:12.5px" autocomplete="off"></div>` : '';
  const dueSoon = (x.day === 3 || x.day === 4) && x.st !== 'done';
  const dueExtra = x.day === 3 ? t(' · 3 нояб.',' · Nov 3') : x.day === 4 ? t(' · 4 нояб.',' · Nov 4') : '';
  /* meta rows: one column; five primary rows + folded rest (S.drMore persists across tasks) */
  const pr = (kind, icn, label, val, add) => `<div class="mr"><button class="mr-b ${S.drPop === kind ? 'open' : ''}" data-a="dpick" data-d="${kind}"><span class="k">${icn}${label}</span><span class="v">${val}${add ? '<span class="v-add">+</span>' : ''}</span></button>${drawerPickerHtml(x, kind)}</div>`;
  const nMore = 4, plF = n => lang === 'en' ? (n === 1 ? 'field' : 'fields') : (n % 10 === 1 && n % 100 !== 11 ? 'поле' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'поля' : 'полей'));
  const moreTxt = t('Ещё ' + nMore + ' ' + plF(nMore), nMore + ' more ' + plF(nMore)), lessTxt = t('Свернуть', 'Show less');
  const morePv = (x.tags.length || x.watchers.length) ? `<span class="pv">${x.tags.length ? `<span class="pt">${esc(x.tags.slice(0, 3).map(k => T(TAGS[k])).join(', '))}${x.tags.length > 3 ? ' +' + (x.tags.length - 3) : ''}</span>` : ''}${x.watchers.length ? `<span class="stack">${x.watchers.slice(0, 3).map(p => av(p, 16)).join('')}</span>` : ''}</span>` : '';
  const updRaw = T(x.upd), updTxt = esc(/^\d/.test(updRaw) ? t('сегодня, ', 'today, ') + updRaw : updRaw);
  el.innerHTML = `
    <div class="dr-h"><div class="crumb" style="cursor:pointer" data-a="pfilter" data-d="${x.proj}">${ic('box', 14)}<span>${T(PROJ[x.proj])}</span>${ic('chr', 11)}<span>${x.key}</span></div>
      <button class="ib sm ${x.watch ? 'on' : ''}" data-a="twatch" data-d="${x.id}" title="${esc(x.watch ? t('Убрать с контроля','Remove from focus') : t('Поставить на контроль','Add to focus'))}" aria-pressed="${!!x.watch}">${ic('eye', 14)}</button><button class="ib sm" data-a="dnav" data-d="-1" ${tipA('Предыдущая задача','Previous task')}>${ic('chu', 14)}</button><button class="ib sm" data-a="dnav" data-d="1" ${tipA('Следующая задача','Next task')}>${ic('chd', 14)}</button>${bmBtn('task', x.id)}<button class="ib sm" data-a="copylink" data-d="${x.key}" ${tipA('Скопировать ссылку','Copy link')}>${ic('link', 14)}</button><button class="ib sm" data-a="drawer-close" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button></div>
    <div class="dr-body tk-dr" data-sc="drawer">
      <input class="dr-title-in" data-in="drtitle" value="${esc(T(x.n))}" aria-label="${esc(t('Название задачи','Task title'))}">
      <div class="mg mg-col">
        ${pr('st', ic('timer', 14), t('Статус','Status'), `${stIc(x.st)}<span class="vt">${stName(x.st)}</span>`)}
        ${pr('prio', ic('flag', 14), t('Приоритет','Priority'), `${prioIc(x.prio)}<span class="vt">${prioName(x.prio)}</span>`)}
        ${pr('as', ic('user', 14), t('Исполнитель','Assignee'), asBtn)}
        ${pr('due', ic('cal', 14), t('Срок','Due'), `<span class="vt ${dueSoon ? 'warn' : ''}">${dueLabel(x.day, x.st === 'done')}</span>${dueExtra ? `<span class="mut">${dueExtra}</span>` : ''}`)}
        ${pr('proj', ic('box', 14), t('Проект','Project'), `<span class="vt">${T(PROJ[x.proj])}</span>`)}
        <button class="mg-tog ${S.drMore ? 'open' : ''}" data-a="dmore" aria-expanded="${!!S.drMore}" aria-controls="mg-more" data-more="${esc(moreTxt)}" data-less="${esc(lessTxt)}"><span class="ch">${ic('chr', 12)}</span><span class="lb">${S.drMore ? lessTxt : moreTxt}</span>${morePv}</button>
        <div class="mg-more ${S.drMore ? 'open' : ''}" id="mg-more">
          ${pr('tags', ic('tag', 14), t('Теги','Tags'), x.tags.length ? x.tags.slice(0, 2).map(tag).join('') + (x.tags.length > 2 ? `<span class="tag more">+${x.tags.length - 2}</span>` : '') : `<span class="mut">${t('Добавить','Add')}</span>`, true)}
          ${pr('est', ic('clock', 14), t('Оценка','Estimate'), `<span class="vt">${T(x.est)}</span>`)}
          ${pr('watchers', ic('eye', 14), t('Наблюдатели','Watchers'), x.watchers.length ? `<span class="stack">${x.watchers.slice(0, 4).map(p => av(p, 20)).join('')}</span>` : `<span class="mut">${t('Добавить','Add')}</span>`, true)}
          <div class="mr ro"><span class="k">${ic('draft', 14)}${t('Обновлено','Updated')}</span><span class="v"><span class="vt">${updTxt}</span></span></div>
        </div>
      </div>
      ${prov}
      <div class="sec-t">${t('Описание','Description')}</div><textarea class="dr-desc" data-in="drdesc" rows="${desc ? 3 : 1}" placeholder="${esc(t('Добавьте описание задачи...','Add task description...'))}">${esc(desc)}</textarea>
      <div class="sec-t">${t('Подзадачи','Subtasks')}${x.sub.length ? `<span>${t(done + ' из ' + x.sub.length, done + ' of ' + x.sub.length)}</span><span class="pbar"><i style="width:${pc}%"></i></span>` : ''}<span class="sp"></span><button class="btn sec-add" data-a="addsub">${ic('plus', 13)}${t('Добавить','Add')}</button></div>
      ${subs}${subAdd}
      <div class="sec-t">${t('Активность','Activity')}</div>${acts.join('') || `<div class="act sys">${t('Здесь появятся комментарии и изменения','Comments and changes will appear here')}</div>`}
    </div>
    <div class="dr-f"><div class="cin"><input id="cmt" data-in="cmt" placeholder="${t('Написать комментарий...','Write a comment...')}" autocomplete="off"><button class="send" data-a="cmt" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
  pkDecorate();
}

/* ---------- mail ---------- */
function mailList() {
  const star = id => id
    ? `<button class="mstar ${S.starred[id] ? 'on' : ''}" data-a="mstar" data-d="${id}" ${tipA(S.starred[id] ? 'Убрать из избранного' : 'В избранное', S.starred[id] ? 'Unstar' : 'Star')} aria-pressed="${!!S.starred[id]}">${ic('star', 14)}</button>`
    : `<span class="mstar">${ic('star', 14)}</span>`;
  const who = (ava, name) => `<span class="fr">${ava}<span>${name}</span></span>`;
  if (S.mailFolder === 'sent') {
    const items = [
      ...(S.sentMsgs || []).map(x => ({ synthetic:true, to:x.to, subj:x.subj, body:x.body, time:x.time })),
      ...Object.entries(S.replies).flatMap(([id, arr]) => arr.map(r => ({ id, r, m:MAILS.find(m => m.id === id) })))
    ];
    if (!items.length) return `<div class="empty">${t('Отправленных писем пока нет — напишите письмо через «Создать»','No sent emails yet — click Compose to send one')}</div>`;
    return items.map(it => it.synthetic
      ? `<div class="mrow"><span class="ud"></span>${star()}${who(av('yakov', 20), t('Кому: ','To: ') + esc(T(it.to)))}<span class="tx"><span class="sj">${esc(T(it.subj))}</span><span class="pv">${esc(T(it.body).slice(0, 80))}</span></span><span class="tg-w"></span><span class="tm">${esc(T(it.time))}</span></div>`
      : `<div class="mrow" data-a="mopen" data-d="${it.id}"><span class="ud"></span>${star(it.id)}${who(mavatar(it.m, 20), t('Кому: ','To: ') + mfrom(it.m))}<span class="tx"><span class="sj">${esc(T(it.m.subj))}</span><span class="pv">${esc(it.r.text.slice(0, 80))}</span></span><span class="tg-w"></span><span class="tm">${t('сейчас','now')}</span></div>`).join('');
  }
  if (S.mailFolder === 'drafts') {
    if (!S.drafts.length) return `<div class="empty">${t('Черновиков нет','No drafts yet')}</div>`;
    return S.drafts.map(dr => `<div class="mrow ${S.mailOpen === dr.id ? 'sel' : ''}" data-a="mopen" data-d="${dr.id}"><span class="ud"></span>${star()}${who(av('yakov', 20), t('Черновик','Draft'))}<span class="tx"><span class="sj">${esc(T(dr.subj) || t('(без темы)','(no subject)'))}</span><span class="pv">${esc((dr.to ? dr.to + ' — ' : '') + T(dr.body).slice(0, 70))}</span></span><span class="tg-w"></span><span class="tm">${esc(T(dr.time))}</span></div>`).join('');
  }
  if (S.mailFolder === 'sched') {
    return `<div class="mrow" data-a="mopen" data-d="dana"><span class="ud"></span>${star()}${who(av('dana', 20), t('Дане Уитфилд','To Dana Whitfield'))}<span class="tx"><span class="sj">${t('Подтверждение: анонс Q4 18 ноября','Confirmed: Q4 announcement Nov 18')}</span><span class="pv">${t('Запланировано на завтра, 09:00 · можно открыть оригинал переписки','Scheduled for tomorrow, 09:00 · open original thread')}</span></span><span class="tg-w"></span><span class="tm">${t('Завтра 9:00','Tomorrow 9:00')}</span></div>`;
  }
  if (S.mailFolder === 'spam') {
    return `<div class="empty">${t('В спаме чисто — Agent отфильтровал 14 рассылок за неделю','Spam is clean — Agent filtered 14 promos this week')}</div>`;
  }
  let items = MAILS.filter(m => !S.trashed[m.id]);
  if (S.mailFolder === 'inbox') items = items.filter(m => !S.archived[m.id] && m.tab === S.mailTab);
  else if (S.mailFolder === 'star') items = items.filter(m => !!S.starred[m.id]);
  else if (S.mailFolder === 'arch') items = items.filter(m => !!S.archived[m.id]);
  else if (S.mailFolder === 'trash') items = MAILS.filter(m => !!S.trashed[m.id]);
  else if (S.mailFolder === 'shared') items = items.filter(m => ['dana','ravi','marcus'].includes(m.id));
  if (!items.length) return `<div class="empty">${t('Здесь пока пусто','Nothing here yet')}</div>`;
  return items.map(m => {
    const tg = m.tags.map(tag).join('') + (m.more ? `<span class="tag more">${t('+' + m.more + ' тег', '+' + m.more + ' tag')}</span>` : '');
    return `<div class="mrow ${m.un ? 'un' : ''} ${S.mailOpen === m.id ? 'sel' : ''}" data-a="mopen" data-d="${m.id}"><span class="ud"${m.un ? ` data-tip="${esc(t('Непрочитанное','Unread'))}"` : ''}></span>${star(m.id)}${who(mavatar(m, 20), mfrom(m))}<span class="tx"><span class="sj">${esc(T(m.subj))}</span><span class="pv">${esc(T(m.prev))}</span></span><span class="tg-w"><span class="tgs">${tg}</span></span><span class="tm">${T(m.time)}</span></div>`;
  }).join('');
}
const DRAFT_FILES = {
  'd-plan': { icon:'doc', name:['План запуска Q4','Q4 Launch Plan'] },
  'd-budget': { icon:'xls', name:['Смета Q4.xlsx','Q4 Estimate.xlsx'] },
  'd-nda': { icon:'doc', name:['NDA Northpeak','Northpeak NDA'] },
  'd-press': { icon:'doc', name:['Пресс-релиз','Press release'] },
};
function draftDetail(dr) {
  const subj = T(dr.subj) || t('Без темы','No subject');
  const body = T(dr.body) || t('Пустой черновик.','Empty draft.');
  const to = dr.to || t('не указан','not set');
  const files = (dr.files || []).filter(id => DRAFT_FILES[id]);
  const atts = files.length ? `<div class="atts">${files.map(id => `<div class="att" data-a="fdoc" data-d="${id}"><span class="ic">${ic(DRAFT_FILES[id].icon, 16)}</span><div><b>${esc(T(DRAFT_FILES[id].name))}</b><span>${t('Открыть в Файлах','Open in Files')}</span></div></div>`).join('')}</div>` : '';
  return `
  <div class="mdt">
    <span class="sp" style="flex:1"></span>
    <button class="ib sm" data-a="mclose" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button>
  </div>
  <div class="mdb" data-sc="mdb"><div class="in">
    <h2 class="mh1">${esc(subj)}</h2>
    <div class="mtg"><span class="tag">${t('Черновик','Draft')}</span></div>
    <div class="who">${av('yakov', 32)}<div class="i"><b>${t('Вы','You')}<span>yakov@northpeak.com</span></b><small>${t('кому: ','to: ')}${esc(to)}</small></div><span class="dt">${esc(T(dr.time))}</span></div>
    <div class="gcard"><div class="card-h">${ic('spark', 14)}${t('Кратко от Agent','Agent\'s summary')}</div><p>${esc(body.split('\n')[0])}</p></div>
    <div class="body-t">${esc(body)}</div>
    ${atts}
  </div></div>`;
}
const mailBodyText = m => m.id === 'dana' ? T(DANA_BODY) : (t('Привет!\n\n', 'Hi!\n\n') + T(m.prev) + t('\n\nДайте знать, если нужно что-то уточнить.\n\n', '\n\nLet me know if you need anything clarified.\n\n') + mfrom(m).split(' ')[0]);
function mailDetail() {
  const dr = (S.drafts || []).find(x => x.id === S.mailOpen);
  if (dr) return draftDetail(dr);
  const m = MAILS.find(x => x.id === S.mailOpen); if (!m) return '';
  const dana = m.id === 'dana';
  const body = mailBodyText(m);
  const summary = dana ? t('Дана просит до пятницы выбрать дату анонса, утвердить бюджет на видеозаставку и определить выступающих. План и смета — во вложении.','Dana asks you to pick the announcement date, approve the video intro budget and decide on presenters by Friday. The plan and estimate are attached.') : T(m.prev) + '.';
  const hasTask = S.tasks.some(x => x.src && x.src.type === 'mail' && x.src.id === m.id);
  const ev = S.events.includes(m.id);
  const rp = S.replies[m.id] || [];
  const starred = !!S.starred[m.id];
  const toLine = dana ? t('кому: мне, Тимофей, Валентина','to: me, Timofey, Valentina') : t('кому: мне','to: me');
  const email = dana ? 'dana@northpeak.com' : m.name ? '' : `${m.p}@northpeak.com`;
  return `
  <div class="mdt">
    <button class="ib sm" data-a="march" data-d="${m.id}" ${tipA('В архив','Archive')}>${ic('archive', 14)}</button>
    <button class="ib sm" data-a="mtrash" data-d="${m.id}" ${tipA('В корзину','Move to trash')}>${ic('trash', 14)}</button>
    <button class="ib sm ${starred ? 'on' : ''}" data-a="mstar" data-d="${m.id}" ${tipA(starred ? 'Убрать из избранного' : 'В избранное', starred ? 'Unstar' : 'Star')} aria-pressed="${starred}" style="${starred ? 'color:var(--amber)' : ''}">${ic('star', 14)}</button>
    <span class="sp" style="flex:1"></span>
    <button class="btn" data-a="replyfocus" aria-label="${t('Ответить','Reply')}">${ic('reply', 14)}<span class="lb">${t('Ответить','Reply')}</span></button>
    <button class="btn" data-a="ov" data-d="compose" aria-label="${t('Переслать','Forward')}">${ic('fwd', 14)}<span class="lb">${t('Переслать','Forward')}</span></button>
    <button class="ib sm" data-a="mclose" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button>
  </div>
  <div class="mdb" data-sc="mdb"><div class="in">
    <h2 class="mh1">${esc(T(m.subj))}</h2>
    <div class="mtg">${m.tags.map(tag).join('')}</div>
    <div class="who">${mavatar(m, 32)}<div class="i"><b>${mfrom(m)}${email ? `<span>${email}</span>` : ''}</b><small>${toLine}${ic('chd', 11)}</small></div><span class="dt">${typeof m.time === 'string' ? t('Сегодня, ', 'Today, ') + m.time : T(m.time)}</span></div>
    <div class="gcard"><div class="card-h">${ic('spark', 14)}${t('Кратко от Agent','Agent\'s summary')}</div><p>${esc(summary)}</p>
      <div class="acts">
        <button class="btn ${hasTask ? 'ok' : ''}" data-a="mtask">${hasTask ? ic('check', 13, 'stroke-width="2"') : ic('tasks', 13)}${hasTask ? t('Задача создана','Task created') : t('Создать задачу','Create task')}</button>
        <button class="btn ${rp.length ? 'ok' : ''}" data-a="mconfirm">${rp.length ? ic('check', 13, 'stroke-width="2"') : ic('reply', 13)}${t('Ответить: Подтверждаю','Reply: Confirmed')}</button>
        <button class="btn ${ev ? 'ok' : ''}" data-a="mcal">${ev ? ic('check', 13, 'stroke-width="2"') : ic('cal', 13)}${ev ? t('В календаре · Пт 11:00','In calendar · Fri 11:00') : t('В календарь','Add to calendar')}</button></div></div>
    <div class="body-t">${esc(body)}</div>
    ${dana ? `<div class="atts"><div class="att" data-a="fdoc" data-d="d-plan"><span class="ic">${ic('doc', 16)}</span><div><b>${t('План запуска Q4.pdf','Q4 launch plan.pdf')}</b><span>${t('Открыть в Файлах · 1,2 МБ','Open in Files · 1.2 MB')}</span></div></div><div class="att" data-a="fdoc" data-d="d-budget"><span class="ic">${ic('xls', 16)}</span><div><b>${t('Смета Q4.xlsx','Q4 estimate.xlsx')}</b><span>${t('Открыть в Файлах · 84 КБ','Open in Files · 84 KB')}</span></div></div></div>` : ''}
    ${rp.length ? `<div class="thread">${rp.map(r => `<div class="bub"><div class="m">${av('yakov', 18)}<b>${t('Вы','You')}</b><span>${t('только что','just now')}</span></div><p>${esc(r.text)}</p></div>`).join('')}</div>` : ''}
  </div></div>
  <div class="mdf"><div class="cin"><input id="rep" data-in="reply" placeholder="${dana ? t('Ответить Дане...','Reply to Dana...') : t('Ответить ' + mfrom(m) + '...', 'Reply to ' + mfrom(m) + '...')}" autocomplete="off"><button class="ib sm" data-a="mconfirm" ${tipA('Подставить быстрый ответ','Insert quick reply')}>${ic('spark', 14)}</button><button class="send" data-a="reply" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
}
function renderMail() {
  const folderTitles = { inbox:t('Входящие','Inbox'), star:t('Избранное','Starred'), drafts:t('Черновики','Drafts'), sent:t('Отправленные','Sent'), sched:t('Запланированные','Scheduled'), all:t('Вся почта','All mail'), arch:t('Архив','Archive'), shared:t('Общий доступ','Shared'), spam:t('Спам','Spam'), trash:t('Корзина','Trash') };
  return `
  <div class="mtop">
    ${S.mailFolder === 'inbox'
      ? `<div class="seg"><button class="${S.mailTab === 'imp' ? 'on' : ''}" data-a="mtab" data-d="imp">${t('Важные','Important')}</button><button class="${S.mailTab === 'oth' ? 'on' : ''}" data-a="mtab" data-d="oth">${t('Прочие','Other')}</button></div>`
      : `<b style="font-size:var(--ph-title);font-weight:600;padding-left:4px">${folderTitles[S.mailFolder] || ''}</b>`}
    <span style="flex:1"></span>
    <button class="ib ${S.mailFind ? 'on' : ''}" data-a="mailfind" ${tipA('Поиск в письмах','Search mail')}>${ic('search', 15)}</button></div>
  ${S.mailFind ? `<div class="sb-find stage-find">${ic('search', 14)}<input id="mailq" data-in="mailq" value="${esc(S.mailQ || '')}" placeholder="${esc(t('Поиск','Search'))}" autocomplete="off"><button class="ib sm sb-find-x" data-a="mailclear" ${S.mailQ ? '' : 'hidden'} aria-label="${esc(t('Очистить','Clear'))}">${ic('x', 12)}</button></div>` : ''}
  <div class="mail-main"><div class="mlist"><div class="scroll" data-sc="mlist" style="padding-bottom:70px">${mailList()}</div></div><div class="mdet" id="mdet">${mailDetail()}</div></div>`;
}

/* ---------- home view (stacked 2-column narrative) ---------- */
function briefHtml() {
    const mn = (a, d, html) => `<button class="mn" data-a="${a}" data-d="${d}">${html}</button>`;
    const who = (id, a, d) => mn(a, d, `${av(id, 16)}<span>${esc(pn(id))}</span>`);
    const fileCard = (icon, a, d, title, meta) => `<button class="brief-card" data-a="${a}" data-d="${d}"><span class="ic">${ic(icon, 16)}</span><span class="tx"><b>${title}</b><span>${meta}</span></span>${ic('arrow', 13)}</button>`;
    const dm = MAILS.find(x => x.id === 'dana'), dAgo = dm && hmin(dm.time) !== null ? Math.max(0, HOME_NOW - hmin(dm.time)) : 1;
    const agoRu = homeAgo(dAgo), agoEn = homeAgo(dAgo);
    const nxIc = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v3.5A2.5 2.5 0 0 0 5.5 9H13"/><path d="M10 6l3 3-3 3"/></svg>';
    const act = (n, title, text, a, d) => `<button class="nx" data-a="${a}" data-d="${d}"><span class="nx-ar">${nxIc}</span><span class="nx-tx"><b>${title}</b> ${text}</span></button>`;
    return `
      <article class="brief">
                <p>${t(
          `Сегодня всё сходится к одному письму. ${agoRu} ${who('dana','mopen','dana')} написала из Northpeak: до ${mn('calev','ev-dana', t('пятничного ревью','Friday’s review'))} ей нужны три подтверждения — анонс <b>18 ноября</b>, смета видеозаставки ${mn('fdoc','d-budget','<b>280 тыс. ₽</b>')} и состав выступающих. Я связал письмо с ${mn('opentask','t1','GAR-142')} и достал оба файла из папки запуска.`,
          `Today comes down to one email. ${agoEn} ${who('dana','mopen','dana')} wrote from Northpeak: before ${mn('calev','ev-dana','Friday’s review')} she needs three confirmations — the <b>November 18</b> announcement, the video-intro budget ${mn('fdoc','d-budget','<b>₽280k</b>')}, and the presenters. I linked the email to ${mn('opentask','t1','GAR-142')} and pulled both files from the launch folder.`
        )}</p>
        <div class="brief-cards">
          ${fileCard('doc','fdoc','d-plan', t('План запуска Q4','Q4 Launch Plan'), t('2 из 3 этапов готовы · Презентация и PR','2 of 3 milestones done · Launch & PR'))}
          ${fileCard('xls','fdoc','d-budget', t('Смета Q4.xlsx','Q4 Estimate.xlsx'), t('Итого 510 000 ₽ · заставка 280 000 ₽','Total ₽510,000 · intro ₽280,000'))}
        </div>
        <p>${t(
          `По смете цифра сходится: итог <b>510 000 ₽</b>, и 280 тысяч на заставку — ровно то, что ${who('yulia','chatopen','dm-yulia')} уже называла ${who('timofey','chatopen','dm-timofey')}. В плане готовы два этапа из трёх. Открыт только состав спикеров: ${who('valentina','chatopen','dm-valentina')} обещала закрыть его сегодня, вместе со стейджингом лендинга в <b>19:00</b>.`,
          `The estimate holds: <b>₽510,000</b> total, and ₽280k for the intro — the same number ${who('yulia','chatopen','dm-yulia')} already gave ${who('timofey','chatopen','dm-timofey')}. Two of three plan milestones are done. The open one is the presenter list: ${who('valentina','chatopen','dm-valentina')} said she’d close it today, along with the landing-page staging at <b>19:00</b>.`
        )}</p>
        <p>${t(
          `Утро это уже зафиксировало. На ${mn('callsum','standup', ic('phone', 12) + '<span>' + t('стендапе','standup') + '</span>')} в 9:48 договорились о трёх треках: песочница Northpeak к четвергу, пресс-релиз на 18-е, лендинг на стейджинг вечером. Ответ Дане лучше отправить, когда закрыты два пункта NDA — ${mn('fdoc','d-nda','п. 7.2 и п. 9.1')}. Без них ${who('sam','mopen','sam')} не отдаст доступы, и дата анонса повиснет.`,
          `The morning already locked this in. On the ${mn('callsum','standup', ic('phone', 12) + '<span>standup</span>')} at 9:48 the team agreed three tracks: Northpeak sandbox by Thursday, press release on the 18th, landing page to staging tonight. I’d send Dana’s reply once the two NDA clauses are closed — ${mn('fdoc','d-nda','7.2 and 9.1')}. Without them ${who('sam','mopen','sam')} won’t release access, and the announcement date stalls.`
        )}</p>
        <p>${t(
          `Отдельно, в 15:00, ${mn('calev','ev-sync', t('разбор синка календаря','calendar sync review'))} с ${who('ravi','mopen','ravi')} и ${who('chaitanya','calev','ev-sync')}. Слот стоит прямо перед окном, в котором ещё можно ответить Дане сегодня и не переносить вопрос на пятницу. В ${mn('chatopen','launch','#' + t('запуск','launch'))} Валентина уже написала, что текст лендинга финальный.`,
          `Separately, at 15:00, the ${mn('calev','ev-sync','calendar sync review')} with ${who('ravi','mopen','ravi')} and ${who('chaitanya','calev','ev-sync')}. The slot sits right before the window where you can still answer Dana today and keep the question off Friday. In ${mn('chatopen','launch','#' + t('launch','launch'))} Valentina already said the landing copy is final.`
        )}</p>
        <p class="nx-lead">${t('Что я бы сделал дальше — нажмите, и я открою нужное:','What I’d do next — click and I’ll open it:')}</p>
        <div class="nx-list" data-pkscope>
        ${act('1', t('Ответить Дане сегодня','Reply to Dana today'), t('18 ноября, 280 тыс. ₽, спикеры — после ответа Валентины.','Nov 18, ₽280k, presenters — after Valentina replies.'), 'mopen','dana')}
        ${act('2', t('Закрыть два пункта NDA','Close the two NDA clauses'), t('п. 7.2 и п. 9.1. Без них песочницу в четверг не сдать.','Clauses 7.2 and 9.1. Without them Thursday’s sandbox slips.'), 'fdoc','d-nda')}
        ${act('3', t('Держать синк отдельно от запуска','Keep the sync review separate'), t('15:00 с Рави и Чайтаньей: разбираем логи синка.','15:00 with Ravi and Chaitanya: reviewing the sync logs.'), 'calev','ev-sync')}
        ${act('4', t('В 19:00 посмотреть стейджинг','Review staging at 19:00'), t('Лендинг и список выступающих — в канале запуска.','Landing page and the presenter list — in the launch channel.'), 'chatopen','launch')}
        </div>
      </article>`;
}
/* ---------- home insights: derived from S.tasks, MAILS, events, chats (now = Tue Nov 3, 14:25) ---------- */
const HOME_DAY = 3, HOME_NOW = MOD.NOW && typeof MOD.NOW.h === 'number' ? Math.round(MOD.NOW.h * 60) : 14 * 60 + 25, HOME_ABS = HOME_DAY * 1440 + HOME_NOW, HOME_MORNING = 9 * 60 + 48;
const HOME_DOW = {}; // Nov 1, 2026 is a Sunday
[['Вс','Sun'], ['Пн','Mon'], ['Вт','Tue'], ['Ср','Wed'], ['Чт','Thu'], ['Пт','Fri'], ['Сб','Sat']].forEach((w, i) => { for (let d = i + 1; d <= 30; d += 7) HOME_DOW[d] = w; });
const hmin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s == null ? '' : s)); return m ? +m[1] * 60 + +m[2] : null; };
const hclock = x => { const h = Math.floor(x), m = Math.round((x - h) * 60); return h + ':' + String(m).padStart(2, '0'); };
const hplural = (n, a, b, c, en1, en2) => lang === 'en' ? (n === 1 ? en1 : en2) : (n % 10 === 1 && n % 100 !== 11 ? a : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c));
const homeDue = (x, cap) => {
  let s;
  if (x.day === HOME_DAY) s = t('сегодня', 'today');
  else if (x.day === HOME_DAY + 1) s = t('завтра', 'tomorrow');
  else { const w = HOME_DOW[x.day]; s = w ? t(cap ? w[0] + ', ' + x.day + ' нояб.' : w[0].toLowerCase() + ', ' + x.day + ' ноября', w[1] + ', Nov ' + x.day) : t(x.day + (cap ? ' нояб.' : ' ноября'), 'Nov ' + x.day); }
  return cap ? s.charAt(0).toUpperCase() + s.slice(1) : s;
};
const homeUrgent = () => S.tasks.filter(x => x.prio === 'urgent' && x.st !== 'done').sort((a, b) => a.day - b.day);
const homeUnread = () => MAILS.filter(m => m.un && m.tab === 'imp' && !S.archived[m.id] && !S.trashed[m.id]);
/* «На контроле»: active tasks that need attention today — urgent, overdue or due by tomorrow, blocked by someone else, or pinned with the eye in the task card. Sidebar badge and page share this list. */
const onFocus = x => x.st !== 'done' && (!!x.watch || x.prio === 'urgent' || x.day <= HOME_DAY + 1 || !!taskBlocker(x));
const homeFocus = () => S.tasks.filter(onFocus).sort((a, b) => (a.prio === 'urgent' ? 0 : 1) - (b.prio === 'urgent' ? 0 : 1) || a.day - b.day);
/* Home «Избранное»: starred mail (the Starred folder) + favorite files (the Favorites tab in Files). */
const starredMails = () => MAILS.filter(m => !!S.starred[m.id] && !S.trashed[m.id]);
const savedDocs = () => (MOD.favDocs ? MOD.favDocs(S) : []);

/* ---------- Home «Избранное» (internal key: bm): one model ----------
   S.bm = ordered list of { type, id, at }. Types: task · mail · doc (file) · msg (chat message) · thr (thread) · ev (calendar event) · call · link.
   `at` is the prototype clock in minutes (day*1440 + minute) and shares the counter S.fstarSeq with the Files module.
   The Mail star (S.starred) and the Files star (S.fstar / S.fstarAt) are proxies over S.bm, so Mail, Files, the sidebar badge and the page read one source. */
const BM_GROUPS = [
  { k:'task', types:['task'], ru:'Задачи', en:'Tasks', icon:'tasks' },
  { k:'mail', types:['mail'], ru:'Письма', en:'Emails', icon:'mail' },
  { k:'doc', types:['doc'], ru:'Файлы', en:'Files', icon:'doc' },
  { k:'chat', types:['msg', 'thr'], ru:'Чаты', en:'Chats', icon:'chat' },
  { k:'ev', types:['ev'], ru:'Встречи', en:'Meetings', icon:'cal' },
  { k:'call', types:['call'], ru:'Звонки', en:'Calls', icon:'phone' },
  { k:'link', types:['link'], ru:'Ссылки', en:'Links', icon:'link' },
];
const bmFind = (type, id) => S.bm.findIndex(b => b.type === type && b.id === id);
const bmHas = (type, id) => bmFind(type, id) >= 0;
function bmAdd(type, id, extra) {
  if (bmHas(type, id)) return null;
  const b = Object.assign({ type, id, at:++S.fstarSeq }, extra || {});
  S.bm.push(b); delete S.bmGhost[type + '|' + id];
  return b;
}
function bmDel(type, id) {
  const i = bmFind(type, id); if (i < 0) return null;
  return S.bm.splice(i, 1)[0];
}
(function bmInit() {
  const A = (day, h, m) => day * 1440 + h * 60 + m;
  const mailAt = { ravi:A(2, 17, 45), dana:A(3, 11, 5) };
  const docAt = { 'd-plan':A(1, 15, 30), 'd-budget':A(1, 12, 10), 'd-onb':A(2, 11, 0) };
  const seed = [];
  Object.keys(S.starred || {}).forEach(k => { if (S.starred[k]) seed.push({ type:'mail', id:k, at:mailAt[k] || A(3, 9, 0) }); });
  Object.keys(S.fstar || {}).forEach(k => { if (S.fstar[k]) seed.push({ type:'doc', id:k, at:docAt[k] || A(2, 9, 0) }); });
  seed.push({ type:'task', id:'t3', at:A(2, 16, 20) }, { type:'call', id:'standup', at:A(3, 10, 10) }, { type:'msg', id:'launch:1', at:A(3, 12, 40) }, { type:'ev', id:'ev-sync', at:A(3, 13, 30) });
  S.bm = seed; S.bmGhost = {}; S.fstarSeq = HOME_ABS;
  const flag = type => new Proxy({}, {
    get: (_, k) => typeof k === 'string' ? bmHas(type, k) : undefined,
    has: (_, k) => typeof k === 'string' && bmHas(type, k),
    set: (_, k, v) => { if (typeof k !== 'string') return true; if (v) bmAdd(type, k); else { const e = bmDel(type, k); if (e && type === 'doc') S.bmGhost[type + '|' + k] = e; } return true; },
    deleteProperty: (_, k) => { bmDel(type, k); return true; },
    ownKeys: () => S.bm.filter(b => b.type === type).map(b => b.id),
    getOwnPropertyDescriptor: (_, k) => bmHas(type, k) ? { value:true, enumerable:true, configurable:true, writable:true } : undefined,
  });
  S.starred = flag('mail'); S.fstar = flag('doc');
  /* Files keeps «added at» per file (sort «Добавлено», undo): it lives on the same entry */
  S.fstarAt = new Proxy({}, {
    get: (_, k) => { if (typeof k !== 'string') return undefined; const i = bmFind('doc', k); return i >= 0 ? S.bm[i].at : (S.bmGhost['doc|' + k] || {}).at; },
    set: (_, k, v) => { const i = bmFind('doc', k); if (i >= 0) S.bm[i].at = v; return true; },
    deleteProperty: (_, k) => { delete S.bmGhost['doc|' + k]; return true; },
  });
})();
const bmWhen = at => { const d = Math.floor(at / 1440); return at > HOME_ABS ? t('Только что', 'Just now') : d === HOME_DAY ? hhmm(at) : d === HOME_DAY - 1 ? t('Вчера', 'Yesterday') : t(d + ' нояб.', 'Nov ' + d); };
const bmHost = u => { try { return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch (_) { return u; } };
/* resolve one bookmark into a row model; objects that no longer exist (deleted file, trashed mail) drop out, so badge and page share the same list */
function bmRow(b) {
  const o = { b, type:b.type, id:b.id, at:b.at, key:b.type + '|' + b.id };
  const chatRef = () => { const i = b.id.lastIndexOf(':'); const c = S.chats.find(x => x.id === b.id.slice(0, i)); const m = c && c.msgs[+b.id.slice(i + 1)]; return c && m ? { c, m } : null; };
  if (b.type === 'task') {
    const x = taskById(b.id); if (!x) return null;
    return Object.assign(o, { icon:'tasks', title:T(x.n), sub:`${x.key} · ${T(PROJ[x.proj])}` });
  }
  if (b.type === 'mail') {
    const m = MAILS.find(z => z.id === b.id); if (!m || S.trashed[b.id]) return null;
    return Object.assign(o, { icon:'mail', title:T(m.subj), sub:`${mfrom(m)} · ${mailClock(m)}` });
  }
  if (b.type === 'doc') {
    const f = MOD.findNode && MOD.findNode(S, b.id); if (!f || f.node.type === 'folder') return null;
    return Object.assign(o, { icon:f.node.kind === 'xls' || f.node.kind === 'sheet' ? 'xls' : 'doc', title:T(f.node.name), sub:f.parent ? T(f.parent.name) : t('Файлы', 'Files') });
  }
  if (b.type === 'msg' || b.type === 'thr') {
    const r = chatRef(); if (!r) return null;
    const n = (r.m.replies || []).length;
    const head = r.c.type === 'ch' ? chLabel(r.c) + ' · ' + who(r.m) : chLabel(r.c);
    const tail = b.type === 'thr' ? ' · ' + t(`Тред, ${n} ${hplural(n, 'ответ', 'ответа', 'ответов')}`, `Thread, ${n} ${n === 1 ? 'reply' : 'replies'}`) : '';
    return Object.assign(o, { icon:b.type === 'thr' ? 'reply' : 'chat', title:snip(T(r.m.text), 110), sub:head + tail });
  }
  if (b.type === 'ev') {
    const e = (MOD.EVENTS0 || []).concat(S.userEvents || []).find(z => z.id === b.id); if (!e) return null;
    const day = e.d === HOME_DAY ? t('Сегодня', 'Today') : e.d === HOME_DAY + 1 ? t('Завтра', 'Tomorrow') : (MOD.dTxt ? MOD.dTxt(MOD.evKey(e), 'wd') : (HOME_DOW[e.d] ? T(HOME_DOW[e.d]) + ', ' : '') + t(e.d + ' нояб.', 'Nov ' + e.d));
    const when = typeof e.s === 'number' && !e.all ? hclock(e.s) + (typeof e.e === 'number' ? '–' + hclock(e.e) : '') : '';
    return Object.assign(o, { icon:'cal', title:T(e.title), sub:day + (when ? ' · ' + when : '') });
  }
  if (b.type === 'call') {
    const c = (MOD.CALLS_LIST || []).find(z => z.id === b.id); if (!c) return null;
    return Object.assign(o, { icon:'phone', title:T(c.title), sub:`${T(c.date)} · ${T(c.durLabel)}` });
  }
  if (b.type === 'link') return Object.assign(o, { icon:'link', title:b.title || b.id.replace(/^https?:\/\/(www\.)?/i, ''), sub:bmHost(b.id) });
  return null;
}
const bmItems = () => S.bm.map(bmRow).filter(Boolean);
const bmGroupOf = type => BM_GROUPS.find(g => g.types.includes(type));
const homeSaved = () => bmItems();
const bmLabel = on => on ? t('Убрать из избранного', 'Remove from favorites') : t('Добавить в избранное', 'Add to favorites');
/* quiet star button; every [data-bm] on screen is kept in sync by bmSync() */
function bmBtn(type, id, cls, size, withLabel) {
  const on = bmHas(type, id), k = type + '|' + id;
  const lab = bmLabel(on);
  const onL = t('В избранном', 'Favorited'), offL = t('В избранное', 'Favorite');
  return `<button class="${cls || 'ib sm'} bmk ${on ? 'on' : ''}" data-a="bm" data-d="${esc(k)}" data-bm="${esc(k)}" aria-pressed="${on}" data-tip="${esc(lab)}" data-tip-kbd="B" aria-label="${esc(lab)}">${ic('star', size || 14)}${withLabel ? `<span class="bm-l" data-on="${esc(onL)}" data-off="${esc(offL)}">${on ? onL : offL}</span>` : ''}</button>`;
}
function bmSync(type) {
  const act = document.activeElement, fk = act && act.dataset ? act.dataset.bm : null;
  document.querySelectorAll('[data-bm]').forEach(el => {
    const k = el.dataset.bm, i = k.indexOf('|'), on = bmHas(k.slice(0, i), k.slice(i + 1));
    el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on));
    if (!el.hasAttribute('data-bmx')) { const lab = bmLabel(on); el.setAttribute('data-tip', lab); el.setAttribute('aria-label', lab); }
    el.querySelectorAll('.bm-l').forEach(l => { l.textContent = on ? l.dataset.on : l.dataset.off; });
  });
  renderSb();
  if ((type === 'mail' && S.section === 'mail') || (type === 'doc' && S.section === 'files')) render();
  if (S.section === 'home' && S.homeFilter === 'saved') bmRefreshPage();
  if (S.section === 'chat' && S.chatView === 'threads' && (type === 'thr' || !type)) thRefresh();
  if (fk && (!document.activeElement || document.activeElement === document.body)) { const n = [...document.querySelectorAll('[data-bm]')].find(el => el.dataset.bm === fk); if (n) n.focus({ preventScroll:true }); }
}
function bmToggle(type, id, o) {
  o = o || {};
  const was = bmHas(type, id);
  const entry = was ? bmDel(type, id) : bmAdd(type, id, o.extra);
  S.bmLast = { was, entry };
  bmSync(type);
  if (!o.quiet) toast(was ? t('Убрано из избранного', 'Removed from favorites') : t('Добавлено в избранное', 'Added to favorites'), { a:'bmundo', label:t('Отменить', 'Undo') });
}
function bmUndo() {
  const u = S.bmLast; if (!u || !u.entry) return;
  S.bmLast = null;
  if (u.was) { if (!bmHas(u.entry.type, u.entry.id)) S.bm.push(u.entry); } else bmDel(u.entry.type, u.entry.id);
  bmSync(u.entry.type);
  $('#toast').classList.remove('show');
}
function bmOpen(key, scope) {
  const [type, id] = pkSplit(key);
  if (type === 'link') window.open(/^https?:/i.test(id) ? id : 'https://' + id, '_blank', 'noopener,noreferrer');
  else viewObj(type, id, { peek:true, scope });
}
/* the object under focus or open in the current view (for the B shortcut) */
function bmCurrent() {
  const pc = pkCur(); if (pc && pc.type !== 'chan') return [pc.type, pc.id];   /* the open drawer is what you are looking at */
  const a = document.activeElement, row = a && a.closest ? a.closest('.row[data-d],.tcard[data-d],.mrow[data-d],.thr[data-k],.cmsg[data-mi]') : null;
  if (row) {
    if (row.matches('.row,.tcard')) return ['task', row.dataset.d];
    if (row.matches('.mrow')) return MAILS.some(m => m.id === row.dataset.d) ? ['mail', row.dataset.d] : null;
    if (row.matches('.thr')) return ['thr', row.dataset.k];
    if (row.matches('.cmsg')) return ['msg', S.chatId + ':' + row.dataset.mi];
  }
  if (S.section === 'mail' && S.mailOpen && MAILS.some(m => m.id === S.mailOpen)) return ['mail', S.mailOpen];
  if (S.section === 'files' && S.fileId) { const f = MOD.findNode && MOD.findNode(S, S.fileId); return f && f.node.type !== 'folder' ? ['doc', S.fileId] : null; }
  if (S.section === 'calls') return ['call', curCall().id];
  if (S.section === 'chat') {
    if (S.chatView === 'threads') { const k = S.thOpen || S.thCur; return k ? ['thr', k] : null; }
    if (S.chatThread) return ['thr', S.chatThread.chatId + ':' + S.chatThread.idx];
  }
  return null;
}

/* page: header, toolbar, grouped list */
const bmTypeOk = () => { const gs = BM_GROUPS.filter(g => bmItems().some(o => g.types.includes(o.type))); return S.bmType === 'all' || gs.some(g => g.k === S.bmType) ? S.bmType : 'all'; };
function bmListHtml() {
  const all = bmItems(), q = (S.bmQ || '').trim().toLowerCase(), ft = bmTypeOk();
  const cmp = S.bmSort === 'name' ? (a, b) => a.title.localeCompare(b.title, lang === 'en' ? 'en' : 'ru') : (a, b) => b.at - a.at;
  const secs = BM_GROUPS.filter(g => ft === 'all' || g.k === ft).map(g => ({ g, items:all.filter(o => g.types.includes(o.type) && (!q || (o.title + ' ' + o.sub).toLowerCase().includes(q))).sort(cmp) })).filter(s => s.items.length);
  if (!secs.length) return `<div class="thv-empty">${ic('search', 22)}<b>${t('Ничего не найдено', 'Nothing found')}</b><span>${t('Попробуйте другой запрос или тип', 'Try another query or type')}</span><button class="btn" data-a="bmreset">${t('Сбросить', 'Reset')}</button></div>`;
  const row = o => `<div class="hrow bm-row" role="button" tabindex="0" data-a="bmopen" data-d="${esc(o.key)}"><span class="hrow-ic">${ic(o.icon, 14)}</span><div class="ht"><b>${esc(o.title)}</b><span>${esc(o.sub)}</span></div><span class="hm">${esc(bmWhen(o.at))}</span>${bmBtn(o.type, o.id, 'ib sm bmk', 14)}</div>`;
  return secs.map(s => `<section class="bm-sec" aria-label="${esc(t(s.g.ru, s.g.en))}"><div class="thv-day">${ic(s.g.icon, 13)}${t(s.g.ru, s.g.en)}<span>${s.items.length}</span></div><div class="bm-card">${s.items.map(row).join('')}</div></section>`).join('');
}
function bmPageHtml() {
  const all = bmItems(), n = all.length, ft = bmTypeOk(), q = S.bmQ || '';
  const title = t(`${n} в избранном`, `${n} ${n === 1 ? 'favorite' : 'favorites'}`);
  const hint = t('Нажмите на звезду у задачи, письма, файла, сообщения или встречи — они соберутся здесь.', 'Click the star on a task, email, file, message or meeting and it collects here.');
  const sub = n ? t('Здесь собраны избранные задачи, письма, файлы, сообщения, встречи и звонки. Клавиша B добавляет открытый объект.', 'Favorite tasks, emails, files, messages, meetings and calls are collected here. The B key adds the open object.') : hint;
  const add = `<button class="btn pri" data-a="bmpick" aria-haspopup="dialog">${ic('plus', 14)}${t('Добавить', 'Add')}</button>`;
  const chip = (k, label, c) => `<button class="${ft === k ? 'on' : ''}" aria-pressed="${ft === k}" data-a="bmtype" data-d="${k}">${label}<em>${c}</em></button>`;
  const chips = chip('all', t('Все', 'All'), n) + BM_GROUPS.map(g => { const c = all.filter(o => g.types.includes(o.type)).length; return c ? chip(g.k, t(g.ru, g.en), c) : ''; }).join('');
  const sortBtn = (k, l) => `<button class="${(S.bmSort || 'recent') === k ? 'on' : ''}" aria-pressed="${(S.bmSort || 'recent') === k}" data-a="bmsort" data-d="${k}">${l}</button>`;
  const tools = `<div class="bm-tools">
      <label class="thv-find bm-find">${ic('search', 14)}<input id="bmq" data-in="bmq" value="${esc(q)}" placeholder="${esc(t('Искать в избранном', 'Search favorites'))}" aria-label="${esc(t('Искать в избранном', 'Search favorites'))}" autocomplete="off"><button class="ib sm" data-a="bmqclear" ${q ? '' : 'hidden'} aria-label="${esc(t('Очистить', 'Clear'))}">${ic('x', 12)}</button></label>
      <div class="seg bm-chips" role="group" aria-label="${esc(t('Тип', 'Type'))}">${chips}</div>
      <div class="seg bm-sort" role="group" aria-label="${esc(t('Сортировка', 'Sort'))}">${sortBtn('recent', t('Недавно добавленные', 'Recently added'))}${sortBtn('name', t('По названию', 'By name'))}</div>
    </div>`;
  const empty = `<div class="thv-empty big bm-empty">${ic('star', 26)}<b>${t('В избранном пока пусто', 'No favorites yet')}</b><span>${t('Добавляйте важное одним нажатием и возвращайтесь к нему отсюда', 'Add what matters in one tap and come back to it from here')}</span></div>`;
  return `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t('Избранное', 'Favorites')}</span></div>
          <h1>${title}</h1>
        </div>
        <p class="hh-sub">${sub}</p>
        <div class="bm-acts">${add}</div>
      </div>
      ${n ? tools + `<div class="bm-list" id="bmlist" data-pkscope>${bmListHtml()}</div>` : empty}`;
}
function bmRefreshPage() {
  const root = $('#bmroot'); if (!root) return;
  const a = document.activeElement, inQ = a && a.id === 'bmq', pos = inQ ? a.selectionStart : 0;
  const sc = document.querySelector('[data-sc="home"]'), st = sc ? sc.scrollTop : 0;
  root.innerHTML = bmPageHtml();
  if (sc) sc.scrollTop = st;
  if (inQ) { const i = $('#bmq'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }
}
function bmFilterList() { const L = $('#bmlist'); if (L) L.innerHTML = bmListHtml(); const x = document.querySelector('[data-a="bmqclear"]'); if (x) x.hidden = !S.bmQ; }

/* picker: search across all objects, click a row to add it, click again to remove it */
function bmCands() {
  const q = (S.bmPQ || '').trim().toLowerCase(), ft = S.bmPType || 'all';
  const out = [];
  const push = (type, id) => { const o = bmRow({ type, id, at:0 }); if (o) out.push(o); };
  const u = (S.bmPQ || '').trim();
  const isUrl = /^(https?:\/\/|www\.)\S+$/i.test(u);
  if (isUrl && (ft === 'all' || ft === 'link')) push('link', u);
  S.bm.filter(b => b.type === 'link' && b.id !== u).forEach(b => push('link', b.id));
  S.tasks.forEach(x => push('task', x.id));
  MAILS.forEach(m => push('mail', m.id));
  if (MOD.fullTree) { const walk = ns => ns.forEach(n => { if (n.type === 'folder') walk(n.children || []); else push('doc', n.id); }); walk(MOD.fullTree(S)); }
  S.chats.forEach(c => c.msgs.forEach((m, i) => { if (m.p === 'garry' || !T(m.text)) return; push('msg', c.id + ':' + i); if ((m.replies || []).length) push('thr', c.id + ':' + i); }));
  (MOD.EVENTS0 || []).concat(S.userEvents || []).forEach(e => push('ev', e.id));
  (MOD.CALLS_LIST || []).forEach(c => push('call', c.id));
  let res = out.filter(o => (ft === 'all' || bmGroupOf(o.type).k === ft) && (!q || (isUrl && o.type === 'link' && o.id === u) || (o.title + ' ' + o.sub).toLowerCase().includes(q)));
  if (ft === 'all' && !q) { const seen = {}; res = res.filter(o => { const k = bmGroupOf(o.type).k; seen[k] = (seen[k] || 0) + 1; return seen[k] <= 4; }); }
  return res.slice(0, 40);
}
function bmPickListHtml() {
  const res = bmCands();
  if (!res.length) return `<div class="spot-empty">${t('Ничего не найдено. Вставь ссылку, чтобы сохранить её', 'Nothing found. Paste a link to save it')}</div>`;
  const order = BM_GROUPS.map(g => g.k);
  res.sort((a, b) => order.indexOf(bmGroupOf(a.type).k) - order.indexOf(bmGroupOf(b.type).k));
  let last = '', h = '';
  res.forEach(o => {
    const g = bmGroupOf(o.type);
    if (g.k !== last) { last = g.k; h += `<div class="spot-grp" role="presentation">${esc(t(g.ru, g.en))}</div>`; }
    const on = bmHas(o.type, o.id);
    h += `<button class="spot-item bmp-row ${on ? 'on' : ''}" data-a="bm" data-d="${esc(o.key)}" data-bm="${esc(o.key)}" data-bmx aria-pressed="${on}"><span class="sic">${ic(o.icon, 14)}</span><span class="stxt"><b>${esc(o.title)}</b><span>${esc(o.sub)}</span></span><span class="bmp-st">${ic('star', 14)}<span class="bm-l" data-on="${esc(t('В избранном', 'Favorited'))}" data-off="${esc(t('Добавить', 'Add'))}">${on ? t('В избранном', 'Favorited') : t('Добавить', 'Add')}</span></span></button>`;
  });
  return h;
}
function bmPickerHtml() {
  const ft = S.bmPType || 'all';
  const chips = [['all', t('Все', 'All')]].concat(BM_GROUPS.filter(g => g.k !== 'link').map(g => [g.k, t(g.ru, g.en)])).map(([k, l]) => `<button class="${ft === k ? 'on' : ''}" aria-pressed="${ft === k}" data-a="bmptype" data-d="${k}">${l}</button>`).join('');
  return `<div class="gm-ov" data-a="ovclose"><div class="gm-modal bmp" role="dialog" aria-modal="true" aria-label="${esc(t('Добавить в избранное', 'Add to favorites'))}">
    <div class="gm-mh">${ic('star', 16)}${t('Добавить в избранное', 'Add to favorites')}<span class="sp"></span><button class="ib sm" data-a="ovclose" aria-label="${esc(t('Закрыть', 'Close'))}">${ic('x', 14)}</button></div>
    <div class="bmp-in">${ic('search', 16)}<input id="bmpq" data-in="bmpq" value="${esc(S.bmPQ || '')}" placeholder="${esc(t('Найти задачу, письмо, файл, чат, встречу или звонок', 'Find a task, email, file, chat, meeting or call'))}" aria-label="${esc(t('Поиск по всем объектам', 'Search all objects'))}" autocomplete="off"></div>
    <div class="spot-tabs bmp-tabs" id="bmpchips" role="group" aria-label="${esc(t('Тип', 'Type'))}">${chips}</div>
    <div class="spot-list bmp-list" id="bmplist">${bmPickListHtml()}</div>
    <div class="spot-foot"><span>${t('Нажми на строку, чтобы добавить или убрать', 'Click a row to add or remove it')}</span><button class="btn" data-a="ovclose">${t('Готово', 'Done')}</button></div>
  </div></div>`;
}
const mailClock = m => typeof m.time === 'string' ? m.time : T(m.time);
const homeEvents = () => (MOD.EVENTS0 || []).concat(S.userEvents || []).filter(e => e && !e.all && typeof e.d === 'number' && typeof e.s === 'number' && !(S.rsvp && S.rsvp[e.id] === 'no'));
const evAbs = e => e.d * 1440 + Math.round(e.s * 60);
const homeNext = () => homeEvents().filter(e => evAbs(e) > HOME_ABS).sort((a, b) => evAbs(a) - evAbs(b))[0] || null;
const evClock = e => (e.d === HOME_DAY ? '' : (HOME_DOW[e.d] ? T(HOME_DOW[e.d]) + ' ' : (MOD.dTxt ? MOD.dTxt(MOD.evKey(e), 'wd') + ' ' : ''))) + hclock(e.s);
const evIn = e => {
  const m = evAbs(e) - HOME_ABS;
  if (m < 60) return t(`через ${m} мин`, `in ${m} min`);
  if (e.d === HOME_DAY) { const h = Math.floor(m / 60), r = m % 60; return t(`через ${h} ч${r ? ' ' + r + ' мин' : ''}`, `in ${h} h${r ? ' ' + r + ' min' : ''}`); }
  return e.d === HOME_DAY + 1 ? t('завтра', 'tomorrow') : t(`через ${Math.round(m / 1440)} дн.`, `in ${Math.round(m / 1440)} days`);
};
/* join link: another agent may add it to events in modules.js — read every plausible shape defensively */
const evJoin = e => {
  const v = e && (e.join || e.joinUrl || e.joinLink || e.meet || e.meetUrl || e.link || e.url || e.conf);
  const u = typeof v === 'string' ? v : (v && (v.url || v.href || v.link));
  return typeof u === 'string' && /^https?:\/\//i.test(u) ? u : '';
};
const evPrep = e => {
  const lk = (e.links || []).find(l => l.k === 'mail' && MAILS.some(m => m.id === l.id && m.un));
  if (lk) { const m = MAILS.find(x => x.id === lk.id); return t(`Прочитайте письмо «${T(m.subj)}» до встречи.`, `Read the email “${T(m.subj)}” before the meeting.`); }
  if (e.agenda) return T(e.agenda);
  return t('Agent подготовит повестку по связанным материалам.', 'Agent will prepare an agenda from the linked material.');
};
const homeAv = (p, s) => PEOPLE[p] ? av(p, s) : '';
const homeStack = (ids, s, max) => `<span class="stack">${(ids || []).filter(p => PEOPLE[p]).slice(0, max || 3).map(p => av(p, s)).join('')}</span>`;
const taskBlocker = x => { const s = (x.sub || []).find(z => !z.done && z.p && z.p !== 'yakov' && PEOPLE[z.p]); return s ? { p:s.p, what:T(s.n) } : null; };
const taskInsight = x => {
  const b = taskBlocker(x);
  if (b) return t(`Блокер: ${pn(b.p)} · ${b.what.charAt(0).toLowerCase() + b.what.slice(1)}`, `Blocker: ${pn(b.p)} · ${b.what.charAt(0).toLowerCase() + b.what.slice(1)}`);
  const ev = homeEvents().filter(e => evAbs(e) > HOME_ABS && (e.links || []).some(l => l.k === 'task' && l.id === x.id)).sort((a, c) => evAbs(a) - evAbs(c))[0];
  if (ev) return t(`${stName(x.st)} · ${T(ev.title)}, ${evClock(ev)}`, `${stName(x.st)} · ${T(ev.title)}, ${evClock(ev)}`);
  const left = (x.sub || []).filter(z => !z.done).length;
  if (left) return t(`Осталось ${left} из ${x.sub.length} подзадач`, `${left} of ${x.sub.length} subtasks left`);
  return t(`${stName(x.st)} · срок ${homeDue(x)}`, `${stName(x.st)} · due ${homeDue(x)}`);
};
const homeRisk = () => S.tasks.filter(x => { if (x.st === 'done') return false; const r = x.day - HOME_DAY; return r <= 0 || (r === 1 && x.st !== 'rev'); }).sort((a, b) => a.day - b.day);
const homeSince = () => {
  const chats = S.chats.reduce((n, c) => n + (c.un || 0), 0);
  const mails = MAILS.filter(m => m.tab === 'imp' && typeof m.time === 'string' && hmin(m.time) >= HOME_MORNING && hmin(m.time) <= HOME_NOW).length;
  const tasks = S.tasks.filter(x => Array.isArray(x.upd) ? x.upd[0] === 'сейчас' : (hmin(x.upd) !== null && hmin(x.upd) >= HOME_MORNING && hmin(x.upd) <= HOME_NOW)).length;
  return { chats, mails, tasks };
};
const homeTop = () => S.tasks.filter(x => x.st !== 'done' && (x.prio === 'urgent' || x.prio === 'high')).sort((a, b) => (a.prio === 'urgent' ? 0 : 1) - (b.prio === 'urgent' ? 0 : 1) || a.day - b.day)[0] || null;
const homeAgo = n => {
  if (n < 1) return t('Только что', 'Just now');
  if (n === 1) return t('Минуту назад', 'A minute ago');
  if (n < 60) return t(`${n} ${hplural(n, 'минуту', 'минуты', 'минут')} назад`, `${n} minutes ago`);
  const h = Math.floor(n / 60);
  return h === 1 ? t('Час назад', 'An hour ago') : t(`${h} ${hplural(h, 'час', 'часа', 'часов')} назад`, `${h} hours ago`);
};
function homePills() {
  const u = homeUrgent().length, r = homeUnread().length, ev = homeNext();
  const pill = (kind, a, d, icon, num, label) => `<button class="hstat" data-a="${a}" data-d="${d}" data-pop="${kind}" aria-haspopup="true" aria-expanded="false" aria-controls="hpop">${ic(icon, 13)}<b>${num}</b><span>${label}</span></button>`;
  return pill('urgent', 'sec', 'tasks', 'tasks', u, t(hplural(u, 'срочная задача', 'срочные задачи', 'срочных задач'), u === 1 ? 'urgent task' : 'urgent tasks'))
    + pill('unread', 'sec', 'mail', 'mail', r, t(hplural(r, 'непрочитанное', 'непрочитанных', 'непрочитанных'), 'unread'))
    + (ev ? pill('meeting', 'sec', 'cal', 'cal', evClock(ev), t('ближайшая встреча', 'next meeting')) : pill('meeting', 'sec', 'cal', 'cal', '—', t('встреч не осталось', 'no meetings left')));
}
const hlc = s => s.charAt(0).toLowerCase() + s.slice(1);
const homeChainRow = (a, d, lead, title, sub, meta) => `<div class="hrow" data-a="${a}" data-d="${esc(d)}">${lead}<div class="ht"><b>${title}</b><span>${sub}</span></div>${meta ? `<span class="hm">${meta}</span>` : ''}</div>`;
const homeFileTime = id => { const f = MOD.findNode && MOD.findNode(S, id), u = f && f.node && f.node.upd ? T(f.node.upd) : ''; return u.includes(',') ? u.split(',').pop().trim() : u; };
/* Hero: the top task (homeTop) with every fact about it in one place — deadline, progress, who we wait on, and the material for the reply */
function homeHero() {
  const top = homeTop();
  const kicker = `<div class="hb-k">${ic('spark', 13)}<span>${t('Agent · приоритет дня', 'Agent · priority of the day')}</span></div>`;
  if (!top) return `
        <section class="hband hhero solo" aria-label="${esc(t('Приоритет дня', 'Priority of the day'))}">
          <div class="hb-story">${kicker}
            <h2>${t('Сегодня спокойный день', 'A calm day')}</h2>
            <p>${t('Срочные задачи закрыты. Самое время разобрать задачи на контроле и почту.', 'Urgent tasks are closed. A good moment to clear tracked tasks and mail.')}</p>
            <div class="hb-acts"><button class="btn pri" data-a="hf" data-d="focus">${ic('tasks', 13)}${t('На контроле', 'In focus')}</button><button class="btn" data-a="sec" data-d="mail">${ic('mail', 13)}${t('Почта', 'Mail')}</button></div>
          </div>
        </section>`;
  const subs = top.sub || [], done = subs.filter(z => z.done).length, b = taskBlocker(top);
  const dana = top.id === 't1', replied = dana && !!(S.replies.dana && S.replies.dana.length);
  const mDana = MAILS.find(m => m.id === 'dana'), review = dana ? homeEvents().find(e => e.id === 'ev-dana') : null;
  const ago = mDana && hmin(mDana.time) !== null ? Math.max(0, HOME_NOW - hmin(mDana.time)) : 1;
  const fact = (k, v, cls) => `<div class="hh-f${cls ? ' ' + cls : ''}"><span>${k}</span><b>${v}</b></div>`;
  const facts = [
    fact(t('Срок', 'Due'), homeDue(top, true), top.day - HOME_DAY <= 1 ? 'soon' : ''),
    subs.length
      ? fact(t('Шаги', 'Steps'), `<span>${t(`${done} из ${subs.length}`, `${done} of ${subs.length}`)}</span><i class="hh-bar" aria-hidden="true">${subs.map(z => `<u class="${z.done ? 'on' : ''}"></u>`).join('')}</i>`)
      : fact(t('Статус', 'Status'), stName(top.st)),
    b ? fact(t('Ждём', 'Waiting on'), `${av(b.p, 20)}<span>${esc(pn(b.p))} · ${esc(hlc(b.what))}</span>`, 'wait') : ''
  ].join('');
  const h2 = dana ? (replied ? t('Дана получила подтверждение', 'Dana has your confirmation') : t('Дана ждёт финальный план запуска Q4', 'Dana needs the final Q4 launch plan')) : esc(T(top.n));
  const lead = dana
    ? (replied
      ? t('Вы подтвердили анонс <b>18 ноября</b> и смету видеозаставки <b>280 тыс. ₽</b>. Остался состав выступающих — отправьте его Дане до пятничного ревью.', 'You confirmed the <b>Nov 18</b> announcement and the <b>₽280k</b> video intro budget. The presenter list is left — send it to Dana before Friday’s review.')
      : t(`${homeAgo(ago)} <b>Дана Уитфилд</b> написала из Northpeak: к пятничному ревью нужны дата анонса (<b>18 ноября</b>), смета видеозаставки (<b>280 тыс. ₽</b>) и состав выступающих.`, `${homeAgo(ago)} <b>Dana Whitfield</b> wrote from Northpeak: for Friday’s review she needs the announcement date (<b>Nov 18</b>), the video intro budget (<b>₽280k</b>) and the presenters.`))
    : (() => {
      const ev = homeEvents().filter(e => evAbs(e) > HOME_ABS && (e.links || []).some(l => l.k === 'task' && l.id === top.id)).sort((a, c) => evAbs(a) - evAbs(c))[0];
      return ev ? esc(t(`Обсудим на встрече «${T(ev.title)}» в ${evClock(ev)}.`, `Up next: “${T(ev.title)}” at ${evClock(ev)}.`)) : esc(t(`Задача из проекта «${T(PROJ[top.proj])}».`, `Part of ${T(PROJ[top.proj])}.`));
    })();
  const acts = dana
    ? `<button class="btn pri" data-a="mopen" data-d="dana">${ic('mail', 13)}${t('Открыть письмо Даны', 'Open Dana’s email')}</button><button class="btn" data-a="opentask" data-d="${top.id}">${ic('tasks', 13)}${t('Задача', 'Task')} ${esc(top.key)}</button>`
    : `<button class="btn pri" data-a="opentask" data-d="${top.id}">${ic('tasks', 13)}${t('Открыть задачу', 'Open task')} ${esc(top.key)}</button>`;
  const chain = dana ? [
    mDana ? homeChainRow('mopen', 'dana', mavatar(mDana, 28), esc(T(mDana.subj)), `${esc(mfrom(mDana))} — ${esc(T(mDana.prev))}`, esc(mailClock(mDana))) : '',
    homeChainRow('fdoc', 'd-plan', `<span class="hrow-ic">${ic('doc', 14)}</span>`, t('План запуска Q4', 'Q4 Launch Plan'), t('Презентация и PR · 2 из 3 этапов готовы', 'Launch & PR · 2 of 3 milestones done'), esc(homeFileTime('d-plan'))),
    homeChainRow('fdoc', 'd-budget', `<span class="hrow-ic">${ic('xls', 14)}</span>`, t('Смета Q4.xlsx', 'Q4 Estimate.xlsx'), t('Итого 510 000 ₽ · видеозаставка 280 000 ₽', 'Total ₽510,000 · video intro ₽280,000'), esc(homeFileTime('d-budget'))),
    review && evAbs(review) > HOME_ABS ? homeChainRow('calev', review.id, `<span class="hrow-ic">${ic('cal', 14)}</span>`, esc(T(review.title)), esc((review.who || []).filter(p => p !== 'yakov' && PEOPLE[p]).map(pn).join(', ')), esc(evClock(review))) : ''
  ].join('') : '';
  return `
        <section class="hband hhero${chain ? '' : ' solo'}" aria-label="${esc(t('Приоритет дня', 'Priority of the day'))}">
          <div class="hb-story">${kicker}
            <h2>${h2}</h2>
            <p>${lead}</p>
            <div class="hh-facts">${facts}</div>
            <div class="hb-acts">${acts}</div>
          </div>
          ${chain ? `<div class="hb-info" data-pkscope>
            <div class="hb-info-h"><b>${t('Связанные материалы', 'Linked items')}</b><span>${t('Запуск Q4', 'Q4 Launch')}</span></div>
            ${chain}
          </div>` : ''}
        </section>`;
}
/* «Сейчас»: four cards with one anatomy — label row, then rows of lead 28 · title/sub · meta. The hero task is left out: its facts live in the hero. */
function homeNow() {
  const top = homeTop(), unread = homeUnread(), since = homeSince();
  const row = (a, d, lead, title, sub, meta, metaSub, cls) => `<button class="hpi${cls ? ' ' + cls : ''}" data-a="${a}" data-d="${esc(d)}"><span class="hpi-l">${lead}</span><span class="hpi-tx"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</span>${meta || metaSub ? `<span class="hpi-m">${meta ? `<em>${meta}</em>` : ''}${metaSub ? `<i>${metaSub}</i>` : ''}</span>` : ''}</button>`;
  const glyph = n => `<span class="hpi-ic">${ic(n, 14)}</span>`;
  const cell = (icon, label, meta, body, cls) => `<div class="hcell${cls ? ' ' + cls : ''}"><div class="hcell-k">${ic(icon, 14)}<span>${label}</span>${meta ? `<em>${meta}</em>` : ''}</div>${body}</div>`;
  const people = e => (e.who || []).filter(p => p !== 'yakov' && PEOPLE[p]).map(pn).join(', ');
  const host = e => (e.who || []).find(p => p !== 'yakov' && PEOPLE[p]) || e.org;
  const evEnd = e => e.d * 1440 + Math.round((typeof e.e === 'number' ? e.e : e.s + 1) * 60);
  const byStart = (a, b) => evAbs(a) - evAbs(b);
  const today = homeEvents().filter(e => e.d === HOME_DAY && evEnd(e) > HOME_ABS).sort(byStart);
  const later = today.length ? [] : homeEvents().filter(e => e.d > HOME_DAY).sort(byStart);
  const evs = today.length ? today : later.filter(e => later.length && e.d === later[0].d);
  const joinBefore = MOD.JOIN_BEFORE || 10;
  const meetBody = evs.slice(0, 2).map(e => {
    const m = evAbs(e) - HOME_ABS;
    const rel = m <= 0 ? [t(`идёт, ещё ${evEnd(e) - HOME_ABS} мин`, `now, ${evEnd(e) - HOME_ABS} min left`), 'live'] : [evIn(e), m <= joinBefore ? 'soon' : ''];
    return row('calev', e.id, homeAv(host(e), 28) || glyph('cal'), esc(T(e.title)), esc(people(e)), hclock(e.s), esc(rel[0]), rel[1]);
  }).join('') || row('sec', 'cal', glyph('cal'), t('Встреч больше нет', 'No more meetings'), t('Календарь свободен', 'Your calendar is free'), '');
  const meetLabel = today.length ? t('Встречи сегодня', 'Meetings today') : evs.length && evs[0].d === HOME_DAY + 1 ? t('Встречи завтра', 'Meetings tomorrow') : t('Следующие встречи', 'Next meetings');
  const meetMeta = today.length ? (today.length > 2 ? t(`ещё ${today.length - 2}`, `${today.length - 2} more`) : '') : t('сегодня всё', 'done for today');
  const urg = m => (m.tags || []).includes('urgent');
  const mails = unread.slice().sort((a, b) => urg(b) - urg(a) || (hmin(b.time) || 0) - (hmin(a.time) || 0));
  const mailBody = mails.slice(0, 2).map(m => row('mopen', m.id, mavatar(m, 28), esc(T(m.subj)), (urg(m) ? `<span class="hpi-u">${t('Срочно', 'Urgent')}</span> · ` : '') + esc(mfrom(m)), esc(mailClock(m)))).join('')
    || row('sec', 'mail', glyph('check'), t('Важные письма разобраны', 'Important mail is clear'), t('Новые появятся здесь', 'New ones will show up here'), '');
  const risks = [];
  S.tasks.filter(x => x.st !== 'done' && (!top || x.id !== top.id)).forEach(x => {
    const b = taskBlocker(x), r = x.day - HOME_DAY, late = r <= 0 || (r === 1 && x.st !== 'rev');
    if (b || late) risks.push({ a:'opentask', d:x.id, day:x.day, lead:homeAv(b ? b.p : (x.as || [])[0], 28), title:esc(T(x.n)), sub:esc(b ? `${pn(b.p)} · ${hlc(b.what)}` : stName(x.st)), meta:homeDue(x, true), cls:late ? 'soon' : '' });
  });
  const lg = homeEvents().find(e => e.id === 'ev-legal');
  if (lg && evAbs(lg) > HOME_ABS) risks.push({ a:'fdoc', d:'d-nda', day:lg.d, lead:homeAv('sam', 28), title:t('NDA Northpeak: п. 7.2 и 9.1', 'Northpeak NDA: clauses 7.2 and 9.1'), sub:esc(t(`${pn('sam')} ждёт юристов`, `${pn('sam')} is waiting on legal`)), meta:esc(evClock(lg)), metaSub:t('юристы', 'legal') });
  risks.sort((a, b) => a.day - b.day);
  const riskBody = risks.slice(0, 2).map(r => row(r.a, r.d, r.lead || glyph('flag'), r.title, r.sub, r.meta, r.metaSub, r.cls)).join('')
    || row('sec', 'tasks', glyph('check'), t('Всё идёт по плану', 'On track'), t('Блокеры и сроки под контролем', 'Blockers and deadlines are under control'), '');
  const sum = (d, n, label) => `<button class="hsum" data-a="sec" data-d="${d}"><b>${n}</b><span>${label}</span></button>`;
  const sinceBody = `<div class="hsums">${sum('mail', since.mails, t(hplural(since.mails, 'письмо', 'письма', 'писем'), since.mails === 1 ? 'email' : 'emails'))}${sum('chat', since.chats, t('в чатах', 'in chats'))}${sum('tasks', since.tasks, t(hplural(since.tasks, 'задача', 'задачи', 'задач'), since.tasks === 1 ? 'task' : 'tasks'))}</div>`;
  return `
        <section class="hcells" aria-label="${esc(t('Сейчас', 'Right now'))}">
          ${cell('cal', meetLabel, meetMeta, meetBody)}
          ${cell('mail', t('Непрочитанные', 'Unread'), mails.length > 2 ? t(`ещё ${mails.length - 2}`, `${mails.length - 2} more`) : '', mailBody)}
          ${cell('flag', t('Риски', 'Risks'), risks.length > 2 ? t(`ещё ${risks.length - 2}`, `${risks.length - 2} more`) : '', riskBody)}
          ${cell('clock', t('С утра', 'Since morning'), t('после стендапа в 9:48', 'since the 9:48 standup'), sinceBody, 'sum')}
        </section>`;
}
function homePopHtml(kind) {
  const head = (icon, title, n) => `<div class="hpop-h">${ic(icon, 13)}<b>${title}</b>${n != null ? `<span>${n}</span>` : ''}</div>`;
  const foot = (a, d, label) => `<div class="hpop-f"><button class="hpop-all" data-a="${a}" data-d="${d}">${label}${ic('arrow', 12)}</button></div>`;
  const empty = txt => `<div class="hpop-e">${txt}</div>`;
  if (kind === 'urgent') {
    const list = homeUrgent();
    return head('tasks', t('Срочные задачи', 'Urgent tasks'), list.length)
      + `<div class="hpop-l" data-pkscope>${list.length ? list.map(x => `<button class="hpop-it" data-a="opentask" data-d="${x.id}">
          ${homeStack(x.as, 24, 2)}
          <span class="hpop-tx"><span class="hpop-r"><b>${esc(T(x.n))}</b><em class="${x.day <= HOME_DAY + 1 ? 'soon' : ''}">${homeDue(x, true)}</em></span>
          <span class="hpop-s">${ic('spark', 11)}<span>${esc(taskInsight(x))}</span></span></span></button>`).join('') : empty(t('Срочных задач нет.', 'No urgent tasks.'))}</div>`
      + foot('sec', 'tasks', t('Все срочные', 'All urgent'));
  }
  if (kind === 'unread') {
    const list = homeUnread();
    return head('mail', t('Важные непрочитанные', 'Unread important'), list.length)
      + `<div class="hpop-l" data-pkscope>${list.length ? list.map(m => `<button class="hpop-it" data-a="mopen" data-d="${m.id}">
          <span class="hpop-av">${mavatar(m, 28)}</span>
          <span class="hpop-tx"><span class="hpop-r"><b>${esc(mfrom(m))}</b><em>${esc(mailClock(m))}</em></span>
          <span class="hpop-m">${esc(T(m.subj))}</span><span class="hpop-s"><span>${esc(T(m.prev))}</span></span></span></button>`).join('') : empty(t('Все важные письма прочитаны.', 'All important mail is read.'))}</div>`
      + foot('sec', 'mail', t('Открыть почту', 'Open mail'));
  }
  if (kind === 'meeting') {
    const e = homeNext();
    if (!e) return head('cal', t('Ближайшая встреча', 'Next meeting')) + `<div class="hpop-l">${empty(t('Встреч на сегодня больше нет.', 'No more meetings today.'))}</div>` + foot('sec', 'cal', t('Открыть календарь', 'Open calendar'));
    const j = evJoin(e), end = typeof e.e === 'number' ? ' – ' + hclock(e.e) : '';
    return head('cal', t('Ближайшая встреча', 'Next meeting'))
      + `<div class="hpop-l"><button class="hpop-it" data-a="calev" data-d="${esc(e.id)}">
          <span class="hpop-tx"><span class="hpop-r"><b>${esc(T(e.title))}</b></span>
          <span class="hpop-m">${esc(evClock(e) + end)} · <span class="soon">${esc(evIn(e))}</span></span>
          <span class="hpop-ppl">${homeStack(e.who, 22, 5)}<span>${esc((e.who || []).filter(p => PEOPLE[p]).map(pn).join(', '))}</span></span>
          <span class="hpop-s">${ic('spark', 11)}<span>${esc(evPrep(e))}</span></span></span></button></div>`
      + `<div class="hpop-f"><button class="hpop-all" data-a="sec" data-d="cal">${t('Календарь', 'Calendar')}${ic('arrow', 12)}</button>${j ? `<a class="hpop-join" href="${esc(j)}" target="_blank" rel="noopener noreferrer">${ic('phone', 13)}${t('Подключиться', 'Join')}</a>` : ''}</div>`;
  }
  return '';
}
function renderHome() {
  const taskDone = x => x.st !== 'done';
  const heroTask = homeTop();
  const focusTasks = homeFocus().filter(x => !heroTask || x.id !== heroTask.id).slice(0, 4);   /* same list as «На контроле»; the hero task sits above */
  const urgCount = homeUrgent().length;
  const unreadCnt = homeUnread().length;
  const hf = S.homeFilter || 'today';
  const subTitle = { today:t('Сегодня','Today'), focus:t('На контроле','In focus'), saved:t('Избранное','Favorites') }[hf];
  const taskRow = x => `
    <div class="hrow" data-a="opentask" data-d="${x.id}">
      <span class="hrow-st" data-a="tstat" data-d="${x.id}" role="button" data-tip="${esc(stTip(x))}" aria-label="${esc(stTip(x))}">${stIc(x.st)}</span>
      <div class="ht"><b>${esc(T(x.n))}</b><span>${x.key} · ${T(PROJ[x.proj])}</span></div>
      <span class="hm ${x.day <= 4 && x.st !== 'done' ? 'soon' : ''}">${x.st === 'done' ? dueLabel(x.day, true) : homeDue(x, true)}</span>
    </div>`;
  let inner = '';
  if (hf === 'focus') {
    const fl = homeFocus(), fn = fl.length;
    const activeN = S.tasks.filter(x => x.st !== 'done').length, restN = activeN - fn;
    const topNames = fl.slice(0, 2).map(x => `«${esc(T(x.n))}» (${x.key})`);
    const topNamesEn = fl.slice(0, 2).map(x => `"${esc(T(x.n))}" (${x.key})`);
    const introTop = topNames.length ? t(`Сверху — ${topNames.join(' и ')}.`, `On top: ${topNamesEn.join(' and ')}.`) : t('Срочного и горящего нет.', 'Nothing urgent or due soon.');
    const introRule = t('Здесь срочные задачи, задачи со сроком до завтра, с блокером и отмеченные глазом в карточке.', 'This list holds urgent tasks, tasks due by tomorrow, blocked ones and tasks you marked with the eye in the card.');
    const introRest = restN > 0 ? t(` Ещё ${restN} ${hplural(restN, 'активная задача', 'активные задачи', 'активных задач')} — в «Задачах».`, ` ${restN} more active ${restN === 1 ? 'task is' : 'tasks are'} in Tasks.`) : '';
    inner = `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t(`На контроле · из ${activeN} ${hplural(activeN, 'активной задачи', 'активных задач', 'активных задач')}`, `In focus · of ${activeN} active ${activeN === 1 ? 'task' : 'tasks'}`)}</span></div>
          <h1>${t(`${fn} ${hplural(fn, 'задача', 'задачи', 'задач')} на контроле`, `${fn} ${fn === 1 ? 'task' : 'tasks'} in focus`)}</h1>
        </div>
        <p class="hh-sub">${t('Закрывайте задачи прямо здесь или открывайте карточку, не покидая списка.','Check off tasks right here or open a card without leaving the list.')}</p>
      </div>
      <div class="home-stack">
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('tasks', 13)}<span>${t('Приоритетная очередь','Priority queue')}</span></div>
            <h2>${t('Что требует внимания','What needs attention')}</h2>
            <p>${introTop} ${introRule}${introRest} ${t('Нажмите на иконку статуса, чтобы отметить готовность, или на строку, чтобы открыть карточку.', 'Tap a status circle to mark a task done, or click a row to open its card.')}</p>
            <div class="hb-acts"><button class="btn" data-a="sec" data-d="tasks">${ic('tasks', 13)}${t('Открыть все задачи','Open all tasks')}</button></div>
          </div>
          <div class="hb-info" data-pkscope>
            <div class="hb-info-h"><b>${t('На контроле','In focus')}</b><span>${fn}</span></div>
            ${fn ? fl.map(taskRow).join('') : `<div class="hcell-e">${t('Всё спокойно: срочного и горящего нет.', 'All calm: nothing urgent or due soon.')}</div>`}
          </div>
        </section>
      </div>`;
  } else if (hf === 'saved') {
    inner = `<div id="bmroot">${bmPageHtml()}</div>`;
  } else {
    const standupDone = !!S.created;
    const evColor = e => ((MOD.CAL_LAYERS || []).find(l => l.id === e.cal) || {}).color || '#4c8df6';
    const evRow = e => `<div class="hrow" data-a="calev" data-d="${esc(e.id)}"><span class="hrow-dot" style="background:${evColor(e)}"></span><div class="ht"><b>${esc(T(e.title))}</b><span>${esc((e.who || []).filter(p => PEOPLE[p]).map(pn).join(', '))}${e.agenda ? ' · ' + esc(T(e.agenda)) : ''}</span></div><span class="hm ${evAbs(e) > HOME_ABS && evAbs(e) - HOME_ABS <= (MOD.JOIN_BEFORE || 10) ? 'soon' : ''}">${e.d === HOME_DAY ? t('Сегодня ', 'Today ') + hclock(e.s) : evClock(e)}</span></div>`;
    const lchat = S.chats.find(c => c.id === 'launch');
    const lmsg = lchat ? lchat.msgs.filter(m => m.p !== 'garry' && PEOPLE[m.p]).slice(-1)[0] : null;
    const mailRow = m => m ? `<div class="hrow" data-a="mopen" data-d="${m.id}">${mavatar(m, 28)}<div class="ht"><b>${esc(T(m.subj))}</b><span>${esc(mfrom(m))} — ${esc(T(m.prev))}</span></div><span class="hm">${esc(mailClock(m))}</span></div>` : '';
    /* the meeting at 15:00, Ravi’s email and the NDA doc already sit in «Сейчас»; this card shows the threads behind them */
    const sigRows = [
      mailRow(MAILS.find(m => m.id === 'chaitanya')),
      lmsg ? `<div class="hrow" data-a="chatopen" data-d="launch">${av(lmsg.p, 28)}<div class="ht"><b>#${t('запуск','launch')} · ${esc(pn(lmsg.p))}</b><span>${esc(T(lmsg.text))}</span></div><span class="hm">${esc(lmsg.time)}</span></div>` : '',
      mailRow(MAILS.find(m => m.id === 'sam'))
    ].filter(Boolean);
    /* the rest of the week through Friday: the key meetings (series and routine slots in the larger calendar stay out of this short list) */
    const weekEvs = homeEvents().filter(e => e.d > HOME_DAY && e.d <= HOME_DAY + 3 && !e.gen).sort((a, b) => evAbs(a) - evAbs(b)).slice(0, 6);
    const wd = weekEvs.map(e => e.d), weekRange = wd.length ? `${Math.min(...wd)}–${Math.max(...wd)} ноября` : 'ноябрь', weekRangeEn = wd.length ? `Nov ${Math.min(...wd)}–${Math.max(...wd)}` : 'November';
    inner = `
      <div class="home-head">
        <div>
          <div class="home-kicker"><i></i><span>${t('Вторник, 3 ноября · ','Tuesday, November 3 · ')}${hclock(HOME_NOW / 60)}</span></div>
          <h1>${t('Вот что происходит сегодня, Яков','Here is what is happening today, Yakov')}</h1>
        </div>
        <div class="home-stats">${homePills()}</div>
      </div>

      <div class="home-stack">
        ${homeHero()}
        ${homeNow()}
        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('phone', 13)}<span>${t('01 · Утро · 9:48','01 · Morning · 9:48')}</span></div>
            <h2>${t('О чём договорились на стендапе','What the team agreed on standup')}</h2>
            <p>${standupDone
              ? t('Команда сверила три трека: <b>Тимофей</b> сдаёт песочницу Northpeak к четвергу, <b>Юлия</b> переносит пресс-релиз на 18-е и обновляет пресс-кит, а <b>Валентина</b> выкладывает лендинг на стейджинг сегодня в 19:00. Все три задачи со стендапа уже перенесены в трекер.', 'The team aligned on three tracks: <b>Timofey</b> ships the Northpeak sandbox by Thursday, <b>Yulia</b> moves the press release to the 18th, and <b>Valentina</b> pushes the landing page to staging tonight at 19:00. All three call tasks are already in your tracker.')
              : t('Команда сверила три трека: <b>Тимофей</b> сдаёт песочницу Northpeak к четвергу, <b>Юлия</b> переносит пресс-релиз на 18-е и обновляет пресс-кит, а <b>Валентина</b> выкладывает лендинг на стейджинг сегодня в 19:00. Agent разобрал запись на транскрипт, саммари и <b>3 задачи</b> — их можно подтвердить в один клик.', 'The team aligned on three tracks: <b>Timofey</b> ships the Northpeak sandbox by Thursday, <b>Yulia</b> moves the press release to the 18th, and <b>Valentina</b> pushes the landing page to staging tonight at 19:00. Agent extracted a transcript, summary, and <b>3 tasks</b> ready to create in one click.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="callsum" data-d="standup">${ic('spark', 13)}${t('Открыть саммари','Open summary')}</button>
              <button class="btn" data-a="srccall" data-d="14">${ic('phone', 13)}${t('Транскрипт','Transcript')}</button>
            </div>
          </div>
          <div class="hb-info" data-pkscope>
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
            <div class="hb-k">${ic('chat', 13)}<span>${t('02 · Параллельно в команде','02 · Happening in parallel')}</span></div>
            <h2>${t('Сбой синка, обсуждения и NDA','Calendar sync, team chats & NDA')}</h2>
            <p>${t('С утра у команды <b>Рави Мехты</b> стоит синк календаря. Чайтанья поднял лимиты воркеров, разбор логов — в <b>15:00</b>. По пилоту Northpeak <b>Сэм Окафор</b> ждёт юристов по двум пунктам NDA: доступы к песочнице выдадим после согласования.', '<b>Ravi Mehta’s</b> team has had a calendar-sync stall since morning. Chaitanya raised the worker limits; the log review is at <b>15:00</b>. On the Northpeak pilot <b>Sam Okafor</b> is waiting on legal for two NDA clauses: sandbox access goes out after sign-off.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="chatopen" data-d="launch">${ic('hash', 13)}${t('Открыть #запуск','Open #launch')}</button>
              <button class="btn" data-a="fdoc" data-d="d-nda">${ic('doc', 13)}${t('Документ NDA','NDA doc')}</button>
            </div>
          </div>
          <div class="hb-info" data-pkscope>
            <div class="hb-info-h"><b>${t('Сигналы команды','Team signals')}</b><span>${sigRows.length}</span></div>
            ${sigRows.join('')}
          </div>
        </section>

        <section class="hband">
          <div class="hb-story">
            <div class="hb-k">${ic('cal', 13)}<span>${t('03 · Дальше на неделе','03 · Later this week')}</span></div>
            <h2>${t('Ключевые вехи до пятницы','Milestones through Friday')}</h2>
            <p>${t('Завтра в среду закрываете дизайн-ревью онбординга и юридический синк по NDA. В четверг сдаёте песочницу Northpeak и финально вычитываете пресс-кит, а в пятницу в <b>11:00</b> — ревью плана запуска Q4 с Даной.', 'Tomorrow brings onboarding design review and the legal NDA sync. Thursday is Northpeak sandbox handoff and final press kit proofread, and Friday at <b>11:00</b> closes the Q4 launch plan with Dana.')}</p>
            <div class="hb-acts">
              <button class="btn" data-a="sec" data-d="cal">${ic('cal', 13)}${t('Открыть календарь','Open calendar')}</button>
            </div>
          </div>
          <div class="hb-info" data-pkscope>
            <div class="hb-info-h"><b>${t(`Расписание · ${weekRange}`,`Schedule · ${weekRangeEn}`)}</b><span>${weekEvs.length} ${t(hplural(weekEvs.length, 'встреча', 'встречи', 'встреч'), weekEvs.length === 1 ? 'meeting' : 'meetings')}</span></div>
            ${weekEvs.map(evRow).join('')}
          </div>
        </section>
      </div>`;
  }
  return `
  <div class="topbar">
    <div class="crumb"><b>${t('Главная','Home')}</b>${hf !== 'today' ? `<span style="color:var(--t4)">/</span><span style="color:var(--t2)">${subTitle}</span>` : ''}</div>
  </div>
  <div class="scroll" data-sc="home"><div class="homewrap">${inner}</div></div>`;
}

/* ---------- chats overview: all threads and unread ---------- */
const NOWM = 14 * 60 + 25;   /* prototype clock: Tue Nov 3, 14:25 */
const hmm = s => { const [h, m] = String(s).split(':'); return (+h) * 60 + (+m); };
const atOf = (x, root) => (x.at != null ? x.at : ((x.d != null ? x.d : ((root && root.d) || 0)) * 1440 + hmm(x.time)));
const hhmm = at => { const m = ((at % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const dayOfAt = at => Math.floor(at / 1440);
const dateLbl = d => { const n = 3 + d; return n >= 1 ? t(`${n} нояб.`, `Nov ${n}`) : t(`${31 + n} окт.`, `Oct ${31 + n}`); };
const dayHead = d => d === 0 ? t('Сегодня, 3 ноября', 'Today, November 3') : d === -1 ? t('Вчера, 2 ноября', 'Yesterday, November 2') : (3 + d >= 1 ? t(`${3 + d} ноября`, `November ${3 + d}`) : t(`${34 + d} октября`, `October ${34 + d}`));
const whenLbl = at => { const d = dayOfAt(at); return d === 0 ? hhmm(at) : d === -1 ? t('Вчера', 'Yesterday') + ', ' + hhmm(at) : dateLbl(d) + ', ' + hhmm(at); };
const shortWhen = at => { const d = dayOfAt(at); return d >= 0 ? hhmm(at) : d === -1 ? t('Вчера', 'Yesterday') : dateLbl(d); };
const nextAt = () => { S.atN = Math.max(S.atN || NOWM, NOWM) + 1; return S.atN; };
const who = x => x.p === 'garry' ? 'Agent' : pn(x.p);
const avx = (p, s) => p === 'garry' ? `<span class="av mono s${s}" style="background:var(--s5);color:var(--t1)">${ic('spark', Math.round(s / 2))}</span>` : av(p, s);
const flagsOf = m => [m].concat(m.replies || []);
const mentionsMe = x => x.p !== 'yakov' && /@(Яков|Yakov)/i.test((x.text[0] || '') + ' ' + (x.text[1] || ''));
const recount = () => S.chats.forEach(c => { c.un = c.msgs.reduce((n, m) => n + flagsOf(m).filter(x => x.nw).length, 0); });
recount();
function ensureChatView() { if (!S.chatView) S.chatView = S.chats.some(c => c.un) ? 'unread' : 'threads'; }
const chLabel = c => c.type === 'ch' ? '#' + T(c.name) : pn(c.p);
const chIcon = (c, s) => c.type === 'ch' ? ic('hash', s) : av(c.p, s + 4);
const snip = (s, n) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const hlTxt = (s, q) => {
  s = String(s); if (!q) return esc(s);
  const lo = s.toLowerCase(), ql = q.toLowerCase(); let out = '', i = 0;
  for (;;) { const j = lo.indexOf(ql, i); if (j < 0) break; out += esc(s.slice(i, j)) + '<mark>' + esc(s.slice(j, j + ql.length)) + '</mark>'; i = j + ql.length; }
  return out + esc(s.slice(i));
};
function chatObj(o) {
  if (!o) return '';
  if (o.type === 'task') return `<button class="c-obj" data-a="opentask" data-d="${o.id}">${ic('tasks', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
  if (o.type === 'mail') return `<button class="c-obj" data-a="mopen" data-d="${o.id}">${ic('mail', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
  if (o.type === 'call') return `<button class="c-obj" data-a="srccall" data-d="${o.ts}">${ic('phone', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
  if (o.type === 'doc') return `<button class="c-obj" data-a="fdoc" data-d="${o.id}">${ic('doc', 14)}<span><b>${esc(T(o.label))}</b> · ${esc(T(o.meta))}</span>${ic('arrow', 12)}</button>`;
  return '';
}
const readThread = m => flagsOf(m).forEach(x => { delete x.nw; });

/* threads the user takes part in: started, replied or was mentioned */
function threadsAll() {
  const out = [];
  S.chats.forEach(c => c.msgs.forEach((m, idx) => {
    const reps = m.replies || [];
    if (!reps.length || m.p === 'garry') return;
    const started = m.p === 'yakov', replied = reps.some(r => r.p === 'yakov'), ment = flagsOf(m).some(mentionsMe);
    if (!started && !replied && !ment) return;
    const rootAt = atOf(m), lastAt = Math.max(rootAt, ...reps.map(r => atOf(r, m)));
    out.push({ key:c.id + ':' + idx, c, idx, m, reps, started, replied, ment, rootAt, lastAt, unread:flagsOf(m).filter(x => x.nw).length, agent:m.agent });
  }));
  return out.sort((a, b) => b.lastAt - a.lastAt);
}
const thBlob = th => (chLabel(th.c) + ' ' + flagsOf(th.m).map(x => who(x) + ' ' + T(x.text)).join(' ')).toLowerCase();
const thPass = (th, f) => f === 'unread' ? th.unread > 0 : f === 'mine' ? th.started : f === 'ment' ? th.ment : true;
const thFiltered = all => { const q = S.thQ.trim().toLowerCase(); return all.filter(th => thPass(th, S.thFilter) && (!q || thBlob(th).includes(q))); };
const thById = key => threadsAll().find(x => x.key === key);
const thWaiting = all => all.filter(th => th.unread || (th.ment && !th.replied && !th.started));
const countLbl = n => t(`${n} ${hplural(n, 'тред', 'треда', 'тредов')}`, `${n} ${n === 1 ? 'thread' : 'threads'}`);

function thRowHtml(th, q) {
  const { c, m, reps } = th;
  const ql = q.trim();
  const match = x => ql && (who(x) + ' ' + T(x.text)).toLowerCase().includes(ql.toLowerCase());
  let prev = reps.map((r, i) => ({ r, i })).slice(-2);
  if (ql) { const hits = reps.map((r, i) => ({ r, i })).filter(x => match(x.r)); if (hits.length) prev = hits.slice(-2); }
  const people = []; flagsOf(m).forEach(x => { if (!people.includes(x.p)) people.push(x.p); });
  const n = reps.length;
  const cntLbl = t(`${n} ${hplural(n, 'ответ', 'ответа', 'ответов')}`, `${n} ${n === 1 ? 'reply' : 'replies'}`);
  const where = `<span class="thr-where">${c.type === 'ch' ? ic('hash', 12) : av(c.p, 16)}<span>${hlTxt(c.type === 'ch' ? T(c.name) : pn(c.p), ql)}</span></span>`;
  return `<div class="thr ${th.unread ? 'un' : ''} ${S.thOpen === th.key ? 'sel' : ''} ${S.thCur === th.key ? 'cur' : ''}" role="button" tabindex="0" data-a="thvopen" data-d="${th.key}" data-k="${th.key}">
    <span class="thr-ud" aria-hidden="true"${th.unread ? ` data-tip="${esc(t('Непрочитанный тред','Unread thread'))}"` : ''}></span>
    <div class="thr-main">
      <div class="thr-top">${where}${bmHas('thr', th.key) ? `<span class="bm-flag" data-tip="${esc(t('В избранном', 'Favorited'))}">${ic('star', 12)}</span>` : ''}<span class="thr-tm">${esc(shortWhen(th.lastAt))}</span></div>
      <div class="thr-root" data-cx="${esc(th.key)}">${avx(m.p, 24)}<div class="thr-rb"><div class="thr-nm"><b>${hlTxt(who(m), ql)}</b><span>${esc(whenLbl(th.rootAt))}</span></div><p>${hlTxt(T(m.text), ql)}</p></div></div>
      <div class="thr-reps">${prev.map(x => `<div class="thr-rep" data-cx="${esc(c.id + ':' + th.idx + ':' + x.i)}">${avx(x.r.p, 18)}<b>${hlTxt(who(x.r), ql)}</b><span class="tm">${esc(shortWhen(atOf(x.r, m)))}</span><span class="tx">${hlTxt(T(x.r.text), ql)}</span></div>`).join('')}</div>
      ${th.agent ? `<div class="thr-ag">${ic('spark', 12)}<span><b>Agent:</b> ${esc(T(th.agent))}</span></div>` : ''}
      <div class="thr-foot"><span class="stack">${people.slice(0, 4).map(p => avx(p, 18)).join('')}</span><span class="n">${cntLbl}</span>${th.unread ? `<span class="new">${t(`${th.unread} ${hplural(th.unread, 'новый', 'новых', 'новых')}`, `${th.unread} new`)}</span>` : ''}${th.ment ? `<span class="mn">${t('Упоминание','Mention')}</span>` : ''}<span class="lt">${t('последний ответ','last reply')} ${esc(whenLbl(th.lastAt))}</span></div>
    </div>
    <div class="thr-acts">
      ${bmBtn('thr', th.key)}
      ${th.unread ? `<button class="ib sm" data-a="thvread" data-d="${th.key}" ${tipA('Отметить прочитанным','Mark as read','E')}>${ic('check', 14)}</button>` : ''}
      <button class="ib sm" data-a="thvchan" data-d="${th.key}" ${tipA('Открыть в канале','Open in channel')}>${ic('arrow', 14)}</button>
    </div>
  </div>`;
}
function thAgentLine(all) {
  const w = thWaiting(all); if (!w.length) return '';
  const main = w.find(th => th.m.obj && th.m.obj.type === 'task' && th.unread) || w.find(th => th.m.obj && th.m.obj.type === 'task') || w[0];
  const task = main.m.obj && main.m.obj.type === 'task' ? T(main.m.obj.label).split(' · ')[0] : null;
  const where = main.c.type === 'ch' ? t('в #' + T(main.c.name), 'in #' + T(main.c.name)) : t('в чате: ' + pn(main.c.p), 'in chat: ' + pn(main.c.p));
  const what = task || '«' + snip(T(main.m.text), 28) + '»';
  const n = w.length;
  const txt = t(`${n} ${hplural(n, 'тред ждёт', 'треда ждут', 'тредов ждут')} твоего ответа — главный: ${what} ${where}`, `${n} ${n === 1 ? 'thread is' : 'threads are'} waiting for your reply — top one: ${what} ${where}`);
  return `<div class="thv-ag">${ic('spark', 14)}<span class="tx"><b>Agent:</b> ${esc(txt)}</span><button class="btn" data-a="thvopen" data-d="${main.key}">${t('Открыть','Open')}</button></div>`;
}
function thListHtml(all, list) {
  const q = S.thQ;
  if (!list.length) return `<div class="thv-empty">${ic('search', 22)}<b>${t('Ничего не найдено','Nothing found')}</b><span>${t('Попробуйте другой запрос или фильтр','Try another query or filter')}</span><button class="btn" data-a="thvreset">${t('Сбросить','Reset')}</button></div>`;
  const grp = [[t('Сегодня','Today'), x => dayOfAt(x.lastAt) === 0], [t('Вчера','Yesterday'), x => dayOfAt(x.lastAt) === -1], [t('Ранее','Earlier'), x => dayOfAt(x.lastAt) < -1]];
  return (q.trim() || S.thFilter !== 'all' ? '' : thAgentLine(all)) + grp.map(([name, fn]) => {
    const rows = list.filter(fn); if (!rows.length) return '';
    return `<div class="thv-day">${name}<span>${rows.length}</span></div>` + rows.map(th => thRowHtml(th, q)).join('');
  }).join('');
}
function thFiltersHtml(all) {
  const f = [['all', t('Все','All')], ['unread', t('Непрочитанные','Unread')], ['mine', t('Я начал','Started by me')], ['ment', t('Упоминания','Mentions')]];
  return f.map(([k, l]) => `<button class="${S.thFilter === k ? 'on' : ''}" data-a="thvf" data-d="${k}">${l}<em>${all.filter(th => thPass(th, k)).length}</em></button>`).join('');
}
function thDetailHtml(th) {
  const { c, m, reps } = th;
  const n = reps.length;
  const lbl = t(`${n} ${hplural(n, 'ответ', 'ответа', 'ответов')}`, `${n} ${n === 1 ? 'reply' : 'replies'}`);
  const msg = (x, s, root, ri) => {
    const key = c.id + ':' + th.idx + (ri >= 0 ? ':' + ri : '');
    return `<div class="cmsg ${cxEditing(c.id, th.idx, ri >= 0 ? ri : -1) ? 'cx-editing' : ''}" data-cx="${esc(key)}"><span class="cav">${avx(x.p, s)}</span><div class="cbod"><div class="ch"><b>${esc(who(x))}</b><span>${esc(whenLbl(atOf(x, root)))}</span>${x.edited ? `<span class="cx-ed">${t('изменено', 'edited')}</span>` : ''}</div><p>${esc(T(x.text))}</p>${x === m ? chatObj(m.obj) : ''}${cxLinksHtml(x)}<div class="rx-slot" data-rx="${esc(key)}">${cxRxRow(c.id, th.idx, x)}</div></div></div>`;
  };
  return `<aside class="thv-det" id="thdet">${thResHtml()}
    <div class="thd-head">
      <button class="ib sm thd-back" data-a="thvclose" ${tipA('Назад к тредам','Back to threads')}>${ic('chl', 14)}</button>
      <b>${chIcon(c, 14)}<span>${esc(c.type === 'ch' ? T(c.name) : pn(c.p))}</span></b><span class="thd-n">${lbl}</span><span class="sp"></span>
      ${bmBtn('thr', th.key)}
      <button class="btn" data-a="thvchan" data-d="${th.key}">${ic('arrow', 13)}${t('Открыть в канале','Open in channel')}</button>
      <button class="ib sm thd-x" data-a="thvclose" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button>
    </div>
    <div class="thd-msgs" id="thvmsgs">
      ${th.agent ? `<div class="thd-ag">${ic('spark', 13)}<span><b>Agent:</b> ${esc(T(th.agent))}</span></div>` : ''}
      ${msg(m, 26, m, -1)}
      <div class="ct-div">${lbl}</div>
      ${reps.map((r, i) => (i === S.thNewFrom ? `<div class="thd-new"><span>${t('Новые','New')}</span></div>` : '') + msg(r, 24, m, i)).join('')}
    </div>
    <div class="thd-foot"><div class="cin">
      <input id="thvin" data-in="thvreply" placeholder="${esc(t('Ответить в тред...','Reply in thread...'))}" autocomplete="off">
      <button class="send" data-a="thvsend" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button>
    </div></div>
  </aside>`;
}
function renderThreadsView() {
  const all = threadsAll(), list = thFiltered(all);
  const open = S.thOpen ? all.find(x => x.key === S.thOpen) : null;
  if (!open) S.thOpen = null;
  return `
  <div class="chat-wrap thv ${open ? 'has-det' : ''}">
    <div class="chat-head">
      <b>${ic('chat', 15)}<span>${t('Все треды','All threads')}</span></b>
      <span class="ch-meta" id="thcount">${countLbl(list.length)}</span>
      <span class="sp"></span>
    </div>
    <div class="thv-body">
      <section class="thv-feed">
        <div class="thv-tools">
          <div class="seg" id="thfilters">${thFiltersHtml(all)}</div>
          <label class="thv-find">${ic('search', 14)}<input id="thq" data-in="thq" value="${esc(S.thQ)}" placeholder="${esc(t('Искать в тредах','Search threads'))}" autocomplete="off" aria-label="${esc(t('Искать в тредах','Search threads'))}"><button class="ib sm" id="thqx" data-a="thqclear" ${S.thQ ? '' : 'hidden'} aria-label="${esc(t('Очистить','Clear'))}">${ic('x', 12)}</button></label>
        </div>
        <div class="thv-scroll" data-sc="thfeed" id="thlist"><div class="thv-list">${thListHtml(all, list)}</div></div>
      </section>
      ${open ? thDetailHtml(open) : ''}
    </div>
  </div>`;
}
/* light refresh: list, filters, count, badges (keeps the search field and open reply draft untouched) */
function thRefresh(keepScroll = true) {
  recount(); renderRail(); renderSb(); renderTb();
  if (S.section !== 'chat' || S.chatView !== 'threads') return;
  const all = threadsAll(), list = thFiltered(all);
  const L = $('#thlist'); if (L) { const st = L.scrollTop; L.innerHTML = `<div class="thv-list">${thListHtml(all, list)}</div>`; L.scrollTop = keepScroll ? st : 0; }
  const F = $('#thfilters'); if (F) F.innerHTML = thFiltersHtml(all);
  const C = $('#thcount'); if (C) C.textContent = countLbl(list.length);
  const X = $('#thqx'); if (X) X.hidden = !S.thQ;
}
function thvOpen(key, focus) {
  const th = thById(key); if (!th) return;
  S.thOpen = key; S.thCur = key;
  S.thNewFrom = th.m.replies.findIndex(r => r.nw);
  readThread(th.m); recount();
  render();
  const b = $('#thvmsgs'); if (b) b.scrollTop = b.scrollHeight;
  if (focus) { const i = $('#thvin'); if (i) i.focus(); }
}
function thvSend(v) {
  v = v.trim(); if (!v || !S.thOpen) return;
  const th = thById(S.thOpen); if (!th) return;
  const at = nextAt();
  th.m.replies.push({ p:'yakov', at, time:hhmm(at), text:[v, v] });
  S.thNewFrom = -1;
  render();
  const b = $('#thvmsgs'); if (b) b.scrollTop = b.scrollHeight;
  const i = $('#thvin'); if (i) i.focus();
}
function openAt(cid, idx, thread) {
  const c = S.chats.find(x => x.id === cid); if (!c) return;
  const m = c.msgs[idx];
  if (m) { if (thread) readThread(m); else delete m.nw; }
  recount();
  S.chatThread = thread ? { chatId:cid, idx } : null;
  S.chatHl = { chatId:cid, idx };
  nav({ section:'chat', chatView:'chan', chatId:cid, drawer:null, mailOpen:null, calEvent:null, garryOpen:false });
  setTimeout(() => { const h = document.querySelector('#chatmsgs .cmsg.hl'); if (h) h.scrollIntoView({ block:'center' }); }, 0);
}

/* unread: every unread message, grouped by conversation */
function unreadGroups() {
  const gs = [];
  S.chats.forEach(c => {
    const items = [];
    c.msgs.forEach((m, idx) => {
      if (m.nw) items.push({ c, idx, rep:-1, x:m, m, at:atOf(m) });
      (m.replies || []).forEach((r, ri) => { if (r.nw) items.push({ c, idx, rep:ri, x:r, m, at:atOf(r, m) }); });
    });
    if (items.length) { items.sort((a, b) => a.at - b.at); gs.push({ c, items, last:items[items.length - 1].at }); }
  });
  return gs.sort((a, b) => b.last - a.last);
}
function renderUnreadView() {
  const gs = unreadGroups();
  const total = gs.reduce((n, g) => n + g.items.length, 0);
  const msgLbl = n => t(`${n} ${hplural(n, 'сообщение', 'сообщения', 'сообщений')}`, `${n} ${n === 1 ? 'message' : 'messages'}`);
  const body = gs.length ? gs.map(g => `
    <section class="ug">
      <div class="ug-h">${chIcon(g.c, 14)}<b>${esc(chLabel(g.c).replace(/^#/, ''))}</b><span class="cnt" data-tip="${esc(t('Непрочитанных: ' + g.items.length, 'Unread: ' + g.items.length))}">${g.items.length}</span><span class="sp"></span>
        <button class="btn" data-a="ugread" data-d="${g.c.id}" data-tip="${esc(t('Отметить прочитанным','Mark as read'))}" aria-label="${esc(t('Прочитано: ', 'Mark read: ') + chLabel(g.c).replace(/^#/, ''))}">${ic('check', 13)}${t('Прочитано','Mark read')}</button></div>
      ${cxGroupSum(g)}
      ${g.items.map(it => `<div class="ui" role="button" tabindex="0" data-a="unopen" data-d="${it.c.id}:${it.idx}:${it.rep}">
        <span class="thr-ud" aria-hidden="true" data-tip="${esc(t('Непрочитанное','Unread'))}"></span>${avx(it.x.p, 26)}
        <div class="b"><div class="h"><b>${esc(who(it.x))}</b><span>${esc(whenLbl(it.at))}</span></div>
          <p>${esc(T(it.x.text))}</p>
          ${it.rep >= 0 ? `<div class="ctx">${ic('chat', 12)}<span>${t('В треде','In thread')}: «${esc(snip(T(it.m.text), 60))}»</span></div>` : ''}</div>
      </div>`).join('')}
    </section>`).join('')
    : `<div class="thv-empty big">${ic('check', 26)}<b>${t('Всё прочитано','All caught up')}</b><span>${t('Новых сообщений нет','No new messages')}</span><button class="btn" data-a="chf" data-d="threads">${ic('chat', 13)}${t('Открыть все треды','Open all threads')}</button></div>`;
  return `
  <div class="chat-wrap unv">
    <div class="chat-head">
      <b>${ic('inbox', 15)}<span>${t('Непрочитанные','Unread')}</span></b>
      <span class="ch-meta">${total ? msgLbl(total) : t('Новых нет','Nothing new')}</span>
      <span class="sp"></span>
      ${total ? `<button class="btn" data-a="ugread" data-d="*">${ic('check', 13)}${t('Отметить всё прочитанным','Mark all as read')}</button>` : ''}
    </div>
    <div class="unv-scroll" data-sc="unv"><div class="unv-in">${cxDigest(gs)}${body}</div></div>
  </div>`;
}
function markGroupRead(cid) {
  const refs = [];
  S.chats.forEach(c => { if (cid !== '*' && c.id !== cid) return; c.msgs.forEach(m => flagsOf(m).forEach(x => { if (x.nw) { refs.push(x); delete x.nw; } })); });
  if (!refs.length) return;
  S.undoRead = refs;
  recount(); render();
  toast(t('Отмечено прочитанным','Marked as read'), { a:'undoread', label:t('Отменить','Undo') });
}

/* ---------- chats view ---------- */
function renderChats() {
  if (S.chatView === 'threads') return renderThreadsView();
  if (S.chatView === 'unread') return renderUnreadView();
  if (S.chatView === 'rem') return renderRemView();
  const ch = S.chats.find(c => c.id === S.chatId) || S.chats[0];
  const title = ch.type === 'ch' ? `# ${T(ch.name)}` : pn(ch.p);
  const sub = ch.type === 'ch' ? T(ch.desc) : t('Личные сообщения','Direct message');
  const renderObj = chatObj;
  const thIdx = S.chatThread && S.chatThread.chatId === ch.id ? S.chatThread.idx : -1;
  const hlIdx = S.chatHl && S.chatHl.chatId === ch.id ? S.chatHl.idx : -1;
  S.chatHl = null;
  const thMsg = thIdx >= 0 ? ch.msgs[thIdx] : null;
  const rootEdit = !!(S.cxEdit && S.cxEdit.cid === ch.id && !(S.cxEdit.ri >= 0));
  const replyEdit = !!(thMsg && S.cxEdit && S.cxEdit.ri >= 0 && S.cxEdit.cid === ch.id && S.cxEdit.idx === thIdx);
  const threadHtml = thMsg ? `
    <div class="chat-thread">${thResHtml()}
      <div class="ct-head"><b>${t('Тред','Thread')}</b><span style="color:var(--t3);font-size:11.5px;margin-left:6px">${(thMsg.replies || []).length} ${t('отв.','repl.')}</span><span class="sp" style="flex:1"></span>${(thMsg.replies || []).length >= 4 ? `<button class="cx-sumb ${S.thSum === ch.id + ':' + thIdx ? 'on' : ''}" data-a="cxthsum" aria-pressed="${S.thSum === ch.id + ':' + thIdx}" ${tipA('Кратко от Agent', 'Agent recap')}>${ic('spark', 13)}<span>${t('Кратко', 'Recap')}</span></button>` : ''}${bmBtn('thr', ch.id + ':' + thIdx)}<button class="ib sm" data-a="thclose" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button></div>
      <div class="ct-msgs" id="thmsgs">
        <div class="cmsg ${cxEditing(ch.id, thIdx, -1) ? 'cx-editing' : ''}" data-cx="${esc(ch.id + ':' + thIdx)}">
          ${thMsg.p === 'garry' ? `<span class="av mono s26" style="background:var(--s5);color:var(--t1)">${ic('spark', 13)}</span>` : av(thMsg.p, 26)}
          <div class="cbod"><div class="ch"><b>${thMsg.p === 'garry' ? 'Agent' : esc(pn(thMsg.p))}</b><span>${esc(thMsg.time)}</span>${thMsg.edited ? `<span class="cx-ed">${t('изменено', 'edited')}</span>` : ''}</div><p>${cxFmt(T(thMsg.text))}</p>${cxLinksHtml(thMsg)}<div class="rx-slot" data-rx="${esc(ch.id + ':' + thIdx)}">${cxRxRow(ch.id, thIdx, thMsg)}</div></div>
        </div>
        ${S.thSum === ch.id + ':' + thIdx ? cxThSumHtml(thMsg) : ''}
        <div class="ct-div">${t('Ответы в треде','Thread replies')}</div>
        ${(thMsg.replies || []).map((r, ri) => `
          <div class="cmsg ${cxEditing(ch.id, thIdx, ri) ? 'cx-editing' : ''}" data-cx="${esc(ch.id + ':' + thIdx + ':' + ri)}">
            ${av(r.p, 24)}
            <div class="cbod"><div class="ch"><b>${esc(pn(r.p))}</b><span>${esc(r.time)}</span>${r.edited ? `<span class="cx-ed">${t('изменено', 'edited')}</span>` : ''}</div><p>${cxFmt(T(r.text))}</p>${cxLinksHtml(r)}<div class="rx-slot" data-rx="${esc(ch.id + ':' + thIdx + ':' + ri)}">${cxRxRow(ch.id, thIdx, r)}</div></div>
          </div>`).join('')}
        ${!(thMsg.replies || []).length ? `<div class="empty" style="padding:24px 0;font-size:12px">${t('Пока нет ответов — начните обсуждение','No replies yet — start the thread')}</div>` : ''}
      </div>
      <div class="ct-foot">
        <div class="cin ${replyEdit ? 'editing' : ''}">
          ${replyEdit ? `<div class="cx-editbar">${ic('draft', 12)}<span>${t('Изменение сообщения', 'Editing message')}</span><em>${t('Enter — сохранить · Esc — отмена', 'Enter to save · Esc to cancel')}</em></div>` : ''}
          <input id="thin" data-in="threadreply" placeholder="${t('Ответить в тред...','Reply in thread...')}" autocomplete="off">
          <button class="send" data-a="thsend" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button>
        </div>
      </div>
    </div>` : '';
  return `
  <div class="chat-wrap ${thMsg ? 'th-open' : ''}">
    <div class="chat-head">
      ${cxHeadHtml(ch)}
      <button class="ib" data-a="spot" ${tipA('Поиск','Search','⌘ K')}>${ic('search', 15)}</button>
    </div>
    <div class="chat-body ${thMsg ? 'th-open' : ''}">
      <div class="chat-main">
        <div class="chat-msgs" data-sc="chat" id="chatmsgs"><div class="chat-in">
          ${ch.msgs.length ? '' : `<div class="chat-day">${dayHead(0)}</div>`}
          ${ch.msgs.map((m, idx) => {
            const isG = m.p === 'garry';
            const dh = idx === 0 || (m.d || 0) !== (ch.msgs[idx - 1].d || 0) ? `<div class="chat-day">${dayHead(m.d || 0)}</div>` : '';
            const hl = hlIdx === idx ? 'hl' : '';
            const ava = isG ? `<span class="av mono s26" style="background:var(--s5);color:var(--t1)">${ic('spark', 13)}</span>` : av(m.p, 26);
            const rcnt = (m.replies || []).length;
            return `${dh}
            <div class="cmsg ${isG ? 'is-garry' : ''} ${thIdx === idx ? 'th-sel' : ''} ${hl} ${cxEditing(ch.id, idx, -1) ? 'cx-editing' : ''}" data-mi="${idx}" data-cx="${esc(ch.id + ':' + idx)}" tabindex="0" role="article" aria-label="${esc(who(m) + ', ' + m.time + ': ' + snip(T(m.text), 80))}">
              ${ava}
              <div class="cbod">
                <div class="ch"><b>${isG ? 'Agent' : esc(pn(m.p))}</b>${isG ? `<span class="gbadge">${t('ассистент','assistant')}</span>` : ''}<span>${esc(m.time)}</span>${m.edited ? `<span class="cx-ed">${t('изменено', 'edited')}</span>` : ''}<span class="bm-flag" data-tip="${esc(t('В избранном', 'Favorited'))}">${ic('star', 11)}</span>${cxFlags(ch, idx)}</div>
                <p>${cxFmt(T(m.text))}</p>
                ${renderObj(m.obj)}${cxLinksHtml(m)}
                ${m.acts ? `<div class="c-acts">${m.acts.map(a => `<button class="btn" data-a="${a.a}" data-d="${a.d}">${esc(T(a.label))}</button>`).join('')}</div>` : ''}
                <div class="rx-slot" data-rx="${esc(ch.id + ':' + idx)}">${cxRxRow(ch.id, idx, m)}</div>
                <div class="c-th-row">
                  <button class="c-th-btn ${rcnt ? 'has' : ''}" data-a="thopen" data-d="${idx}">${ic('chat', 12)}<span>${rcnt ? t(`${rcnt} ${(rcnt % 10 === 1 && rcnt % 100 !== 11) ? 'ответ' : (rcnt % 10 >= 2 && rcnt % 10 <= 4 && (rcnt % 100 < 12 || rcnt % 100 > 14)) ? 'ответа' : 'ответов'} в треде`, `${rcnt} ${rcnt === 1 ? 'reply' : 'replies'}`) : t('Ответить в треде','Reply in thread')}</span></button>
                </div>
              </div>
              ${cxToolbar(ch, idx, m)}
            </div>`;
          }).join('')}
        </div></div>
        <div class="chat-foot">
          <div class="cin ${rootEdit ? 'editing' : ''}">
            ${rootEdit ? `<div class="cx-editbar">${ic('draft', 12)}<span>${t('Изменение сообщения', 'Editing message')}</span><em>${t('Enter — сохранить · Esc — отмена', 'Enter to save · Esc to cancel')}</em></div>` : ''}
            <input id="chatin" data-in="chatmsg" role="combobox" aria-autocomplete="list" aria-expanded="false" placeholder="${t(`Написать в ${title} · @ упомянуть, / команды`, `Message ${title} · @ to mention, / for commands`)}" autocomplete="off">
            <button class="ib sm" data-a="chatgarry" ${tipA('Спросить Agent в чате','Ask Agent in chat')}>${ic('spark', 14)}</button>
            <button class="send" data-a="chatsend" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button>
          </div>
        </div>
      </div>
      ${threadHtml}
    </div>
  </div>`;
}
function sendChatMsg(v) {
  v = v.trim(); if (cxSubmit(v) || !v) return;
  const ch = S.chats.find(c => c.id === S.chatId); if (!ch) return;
  const at = nextAt(), now = hhmm(at);
  ch.msgs.push({ p:'yakov', time:now, at, text:[v, v] });
  if (/@agent|agent|агент|@garry|garry|гарри|итог|задач|срок/i.test(v)) {
    ch.msgs.push({
      p:'garry', time:now, at,
      text:['Зафиксировал в контексте канала. Если нужно, могу сразу создать задачу в «Запуск Q4» или подтянуть детали из письма Даны.', 'Noted in channel context. I can create a task in Q4 Launch or pull details from Dana\'s email if you\'d like.'],
      acts:[{ a:'cxtask', d:ch.msgs.length - 1, label:['Сделать задачей','Make a task'] }, { a:'opentask', d:'t1', label:['Открыть GAR-142','Open GAR-142'] }, { a:'fdoc', d:'d-plan', label:['План запуска Q4','Q4 Launch Plan'] }]
    });
  }
  render();
  const box = $('#chatmsgs'); if (box) box.scrollTop = box.scrollHeight;
}
function sendThreadMsg(v) {
  v = v.trim(); if (!S.chatThread) return;
  const ed = S.cxEdit;
  if (ed && ed.ri >= 0 && ed.cid === S.chatThread.chatId && ed.idx === S.chatThread.idx) {
    if (!v) return;
    const m = cxPiece(ed.cid, ed.idx, ed.ri); S.cxEdit = null;
    if (m && v !== T(m.text)) { m.text = [v, v]; m.edited = true; }
    render();
    const box = $('#thmsgs'); if (box) box.scrollTop = box.scrollHeight;
    const i = $('#thin'); if (i) i.focus();
    return;
  }
  if (!v) return;
  const ch = S.chats.find(c => c.id === S.chatThread.chatId); if (!ch) return;
  const m = ch.msgs[S.chatThread.idx]; if (!m) return;
  const at = nextAt();
  (m.replies = m.replies || []).push({ p:'yakov', time:hhmm(at), at, text:[v, v] });
  render();
  const box = $('#thmsgs'); if (box) box.scrollTop = box.scrollHeight;
}

/* ---------- chats+: hover toolbar and reactions, message → task / meeting, reminders, composer, channel header, Agent digest ----------
   Message refs are `chatId:idx` (as in S.bm). Reactions live on the message (m.rx = { emoji:[people] }), created objects on m.links,
   reminders in S.rem ({ id, c, idx, at, text?, done }), the demo clock is HOME_ABS (honours ?now=). One floating popover (#cxpop) at a time. */
P.pin = '<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>';
P.smile = '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0M9.2 9.6h.01M14.8 9.6h.01"/>';
const RX_QUICK = [['👍', 'Нравится', 'Like'], ['✅', 'Готово', 'Done'], ['👀', 'Смотрю', 'Looking'], ['🎉', 'Ура', 'Celebrate']];
const RX_ALL = ['👍', '✅', '👀', '🎉', '❤️', '🙏', '🔥', '😂', '👏', '🤔', '💯', '🚀'];
const RX_NAME = {};
RX_QUICK.forEach(([e, ru, en]) => { RX_NAME[e] = [ru, en]; });
const CX_FMT = { KeyB:'*', KeyI:'_', KeyE:'`' };
const firstName = p => p === 'garry' ? 'Agent' : pn(p).split(' ')[0];
const joinNames = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + t(' и ', ' and ') + a[a.length - 1];
const noTip = h => h.replace(/ data-tip="[^"]*"/, '');
const cxDay = d => d === HOME_DAY ? t('Сегодня', 'Today') : d === HOME_DAY + 1 ? t('Завтра', 'Tomorrow') : (HOME_DOW[d] ? T(HOME_DOW[d]) + ', ' : '') + t(d + ' нояб.', 'Nov ' + d);
const lcW = s => lang === 'en' && !/^(Today|Tomorrow)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const cxWhen = at => { const d = Math.floor(at / 1440); return cxDay(d) + ', ' + hclock((at - d * 1440) / 60); };
const cxChat = id => S.chats.find(c => c.id === id);
const cxMsg = (cid, idx) => { const c = cxChat(cid); return c && idx >= 0 ? c.msgs[idx] || null : null; };
/* both languages of a generated string (Agent notes, task descriptions) */
const both = f => { const L = lang; try { lang = 'ru'; const a = f(); lang = 'en'; return [a, f()]; } finally { lang = L; } };
const PRES = { yakov:'on', timofey:'on', yulia:'on', valentina:'away', dana:'on', ravi:'away', lena:'away', ellen:'off', marcus:'off', owen:'on', chaitanya:'on', sam:'on' };
const presOf = p => { const dm = S.chats.find(c => c.type === 'dm' && c.p === p); return p === 'yakov' ? 'on' : (dm && dm.status) || PRES[p] || 'off'; };
const presLbl = s => s === 'on' ? t('в сети', 'online') : s === 'away' ? t('нет на месте', 'away') : t('не в сети', 'offline');
const TZ = { dana:[0, 'в Лондоне', 'in London'], owen:[0, 'в Лондоне', 'in London'], ravi:[5.5, 'в Бангалоре', 'in Bangalore'], sam:[1, 'в Берлине', 'in Berlin'], ellen:[-5, 'в Нью-Йорке', 'in New York'], marcus:[-8, 'в Сан-Франциско', 'in San Francisco'] };
const localOf = p => { const z = TZ[p] || [3, 'в Москве', 'in Moscow'], m = ((HOME_NOW + Math.round((z[0] - 3) * 60)) % 1440 + 1440) % 1440; return { time:hclock(m / 60), where:t(z[1], z[2]), diff:z[0] - 3 }; };
const diffLbl = d => { if (!d) return t('как у тебя', 'same as yours'); const h = String(Math.abs(d)).replace('.', lang === 'en' ? '.' : ','); return d < 0 ? t(`на ${h} ч раньше`, `${h} h behind`) : t(`на ${h} ч позже`, `${h} h ahead`); };
/* channel meta: topic, members, pinned message indexes, files shared outside message cards ([id, who, time, day]) */
const CH_META = {
  launch:{ topic:['Запуск Q4 · ответ Дане сегодня до 17:00', 'Q4 launch · reply to Dana today by 5pm'], members:['yakov', 'valentina', 'yulia', 'timofey'], pins:[5, 3], files:[['d-plan', 'yakov', '09:30'], ['d-budget', 'yulia', '11:42']] },
  design:{ topic:['Онбординг и тарифы · макет со скидкой к вечеру', 'Onboarding and pricing · discount mock by tonight'], members:['yakov', 'valentina', 'yulia', 'timofey', 'chaitanya'], pins:[4], files:[] },
  general:{ topic:['Вся команда · квартальный созвон в пятницу в 16:00', 'Whole team · quarter review Friday at 4pm'], members:Object.keys(PEOPLE), pins:[1], files:[['d-agenda', 'valentina', '12:20']] },
  dev:{ topic:['Релиз 4.13 · текст уведомления ждёт апрува', 'Release 4.13 · notification text awaits approval'], members:['yakov', 'timofey', 'chaitanya', 'yulia', 'valentina', 'owen', 'marcus', 'ellen'], pins:[0], files:[] },
  support:{ topic:['Синк у Рави · апдейт клиенту до 15:00', 'Ravi’s sync · customer update by 3pm'], members:['yakov', 'yulia', 'ravi', 'chaitanya', 'lena', 'timofey'], pins:[2], files:[] },
  northpeak:{ topic:['Пилот стартует в понедельник · стенд в четверг', 'Pilot starts Monday · sandbox on Thursday'], members:['yakov', 'timofey', 'dana'], pins:[0, 3], files:[['d-sandbox', 'timofey', '11:40'], ['d-plan', 'yakov', '13:30']] },
  legal:{ topic:['NDA Northpeak · пункты 7.2 и 9.1', 'Northpeak NDA · clauses 7.2 and 9.1'], members:['yakov', 'sam', 'timofey', 'lena'], pins:[1], files:[] },
  marketing:{ topic:['Пресс-релиз 18-го в 10:00', 'Press release on the 18th at 10:00'], members:['yakov', 'yulia', 'valentina', 'lena', 'owen'], pins:[2], files:[['d-press', 'yulia', '13:50']] },
  offsite:{ topic:['21–22 ноября, «Сосновка» · список до пятницы', 'Nov 21–22, “Sosnovka” · headcount by Friday'], members:['valentina', 'yulia', 'timofey', 'lena', 'yakov', 'owen'], pins:[0], files:[['d-agenda', 'valentina', '10:30']] },
};
const chMeta = c => CH_META[c.id] || (CH_META[c.id] = { topic:null, members:c.type === 'dm' ? ['yakov', c.p] : ['yakov'], pins:[], files:[] });
const CH_PROJ = { dev:'plat', support:'plat', offsite:'trip', 'dm-chaitanya':'plat', 'dm-ravi':'plat', 'dm-valentina':'trip', 'dm-lena':'trip' };
const CH_TAGS = { launch:['launch', 'q4'], design:['design'], general:['team'], dev:['dev'], support:['support', 'clients'], northpeak:['clients'], legal:['contracts'], marketing:['press'], offsite:['team'] };
/* Agent's titles for messages it has already read (anything else: the request sentence of the message) */
const TK_SEED = {
  'launch:2':['Выдать доступы к песочнице Northpeak', 'Grant Northpeak sandbox access'], 'launch:3':['Выложить лендинг на стейджинг', 'Push the landing page to staging'],
  'launch:5':['Ответить Дане: дата, смета, спикеры', 'Reply to Dana: date, estimate, speakers'], 'launch:6':['Проверить абзац про Northpeak в пресс-ките', 'Check the Northpeak paragraph in the press kit'],
  'launch:7':['Найти финальный логотип Northpeak', 'Find the final Northpeak logo'], 'design:4':['Макет карточки тарифов с годовой скидкой', 'Pricing card mock with the annual discount'],
  'dev:0':['Согласовать текст уведомления о лимитах', 'Approve the sync limits notification text'], 'dev:2':['Ревью PR #487', 'Review PR #487'],
  'support:1':['Ответить клиенту про экспорт в CSV', 'Reply to the customer about CSV export'], 'support:2':['Написать Рави апдейт по синку', 'Send Ravi a sync update'],
  'legal:2':['Получить у Сэма финальную версию NDA', 'Get the final NDA from Sam'], 'marketing:1':['Утвердить заголовок пресс-релиза', 'Approve the press release headline'],
  'offsite:1':['Забронировать комнаты на выезд', 'Book rooms for the offsite'], 'general:3':['Пожелания к повестке выезда', 'Offsite agenda wishes'],
};
const MT_SEED = {
  'launch:5':['Ответ Дане: дата, смета, спикеры', 'Reply to Dana: date, estimate, speakers'], 'launch:3':['Лендинг перед стейджингом', 'Landing page before staging'],
  'launch:2':['Доступы к песочнице Northpeak', 'Northpeak sandbox access'], 'design:4':['Карточка тарифов: бейдж или цена', 'Pricing card: badge or price'], 'dev:0':['Текст уведомления о лимитах', 'Limits notification text'],
};
(function cxSeed() {
  const RX = {
    'launch:0':{ '👍':['valentina', 'yulia', 'timofey'] }, 'launch:1':{ '🎉':['valentina', 'yakov'], '🔥':['timofey'] }, 'launch:2':{ '👀':['yakov', 'valentina'] },
    'launch:3':{ '✅':['timofey'], '👍':['yulia'] }, 'launch:5':{ '👀':['valentina', 'yulia', 'timofey'] }, 'launch:6':{ '👀':['yakov'] },
    'design:1':{ '🔥':['yulia', 'yakov'] }, 'design:4':{ '🤔':['timofey'], '👍':['yakov'] }, 'general:2':{ '🎉':['yulia', 'timofey', 'valentina', 'lena'], '😂':['ellen'] },
    'dev:1':{ '🚀':['timofey', 'yakov'] }, 'dev:2':{ '👍':['chaitanya'] }, 'support:2':{ '👀':['chaitanya', 'yakov'] }, 'support:3':{ '🙏':['ravi'] },
    'northpeak:2':{ '🙏':['yakov', 'timofey'] }, 'northpeak:3':{ '👍':['timofey'] }, 'marketing:2':{ '✅':['valentina'] }, 'offsite:0':{ '👍':['yulia', 'timofey', 'lena'] }, 'dm-yulia:0':{ '🙏':['yakov'] },
  };
  Object.keys(RX).forEach(k => { const i = k.lastIndexOf(':'), m = cxMsg(k.slice(0, i), +k.slice(i + 1)); if (m) m.rx = JSON.parse(JSON.stringify(RX[k])); });
  /* what Agent read in the unread replies: k = ask (waits for you) · done (resolved); {p|doc|task:id:label} become chips */
  const DG = {
    'launch:2:4':{ k:'ask', ru:'ждёт твоего «ок», чтобы выдать доступы Northpeak: юристы закрыли {doc:d-nda:п. 7.2}', en:'needs your “ok” to grant Northpeak access: legal closed {doc:d-nda:clause 7.2}',
      nx:[['Дать «ок» Тимофею', 'доступы Northpeak выйдут сразу после ответа.'], ['Give Timofey the “ok”', 'Northpeak access goes out right after your reply.']] },
    'launch:5:3':{ k:'ask', ru:'спрашивает, отправлять ли {p:dana:Дане} план {task:t1} с плейсхолдером. Второй спикер ответит до 16:00', en:'asks whether to send {p:dana:Dana} the plan {task:t1} with a placeholder. The second speaker replies by 4pm',
      nx:[['Решить про плейсхолдер', 'Дане нужен ответ до 17:00.'], ['Decide on the placeholder', 'Dana needs a reply by 5pm.']] },
    'support:3:3':{ k:'done', ru:'синк у {p:ravi:Рави} вернулся, очередь воркеров разобрана', en:'sync is back for {p:ravi:Ravi}, the worker queue is cleared',
      nx:[['Написать Рави', 'синк вернулся, апдейт обещали до 15:00.'], ['Message Ravi', 'sync is back, the update was promised by 3pm.']], a:'chatopen', d:'dm-ravi' },
  };
  Object.keys(DG).forEach(k => { const [cid, i, r] = k.split(':'), m = cxMsg(cid, +i), x = m && (m.replies || [])[+r]; if (x) x.dg = DG[k]; });
  S.rem = [
    { id:'r1', c:'support', idx:2, at:HOME_DAY * 1440 + 14 * 60 + 15 },
    { id:'r2', c:'launch', idx:5, at:HOME_DAY * 1440 + 17 * 60 },
    { id:'r3', c:'dm-valentina', idx:0, at:(HOME_DAY + 1) * 1440 + 9 * 60 },
  ];
  S.remSeq = 3;
})();

/* ---- message text: *bold*, _italic_, `code`, @mentions, #channels ---- */
const PERSON_BY_NAME = {};
Object.keys(PEOPLE).forEach(p => [PEOPLE[p][0], PEOPLE[p][1]].forEach(n => { PERSON_BY_NAME[n.split(' ')[0].toLowerCase()] = p; }));
PERSON_BY_NAME['валь'] = 'valentina'; PERSON_BY_NAME['val'] = 'valentina';
function cxFmt(s) {
  let h = esc(s);
  h = h.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  h = h.replace(/(^|[\s(«“])\*([^*\n]+)\*(?=$|[\s.,!?;:)»”])/g, '$1<b>$2</b>');
  h = h.replace(/(^|[\s(«“])_([^_\n]+)_(?=$|[\s.,!?;:)»”])/g, '$1<i>$2</i>');
  h = h.replace(/@([A-Za-zА-Яа-яЁё]+)/g, (m0, n) => {
    if (/^(agent|агент)$/i.test(n)) return `<span class="cx-at">@Agent</span>`;
    const p = PERSON_BY_NAME[n.toLowerCase()]; return p ? `<span class="cx-at${p === 'yakov' ? ' is-me' : ''}">@${n}</span>` : m0;
  });
  h = h.replace(/(^|\s)#([\p{L}\d-]+)/gu, (m0, pre, n) => {
    const c = S.chats.find(x => x.type === 'ch' && (x.name[0] === n || x.name[1] === n));
    return c ? `${pre}<button class="cx-ch" data-a="chatopen" data-d="${c.id}">#${n}</button>` : m0;
  });
  return h;
}
const cxMentions = raw => {
  const out = [];
  String(raw).replace(/@([A-Za-zА-Яа-яЁё]+)/g, (m0, n) => { const p = PERSON_BY_NAME[n.toLowerCase()]; if (p && !out.includes(p)) out.push(p); return m0; });
  const lead = /^\s*([А-ЯЁA-Z][а-яёa-z]+),\s/.exec(raw); if (lead) { const p = PERSON_BY_NAME[lead[1].toLowerCase()]; if (p && !out.includes(p)) out.push(p); }
  return out;
};

/* ---- reactions ---- */
const rxWho = a => { const o = a.filter(p => p !== 'yakov').map(firstName); return a.includes('yakov') ? (o.length ? joinNames(o.concat(t('ты', 'you'))) : t('Ты', 'You')) : joinNames(o); };
function cxRxRow(cid, idx, m) {
  const ks = Object.keys(m.rx || {}).filter(e => m.rx[e].length); if (!ks.length) return '';
  return `<div class="rx-row">${ks.map(e => { const a = m.rx[e], me = a.includes('yakov'), w = rxWho(a);
    return `<button class="rx ${me ? 'is-me' : ''}" data-a="cxrx" data-d="${idx}|${e}" aria-pressed="${me}" data-tip="${esc(w)}" aria-label="${esc(e + ' ' + a.length + ': ' + w)}"><span class="e">${e}</span><span class="n">${a.length}</span></button>`; }).join('')}<button class="rx-add" data-a="cxpick" data-d="${idx}" ${tipA('Добавить реакцию', 'Add reaction')}>${ic('smile', 14)}</button></div>`;
}
function cxKey(cid, idx, ri) { return cid + ':' + idx + (ri >= 0 ? ':' + ri : ''); }
function cxParseRef(id) {
  const p = String(id == null ? '' : id).split(':');
  if (p.length < 2) return null;
  const ri = p.length > 2 ? +p.pop() : -1;
  const idx = +p.pop();
  const cid = p.join(':');
  if (!cid || !(idx >= 0)) return null;
  return { cid, idx, ri: ri >= 0 ? ri : -1, key: cxKey(cid, idx, ri >= 0 ? ri : -1) };
}
function cxPiece(cid, idx, ri) {
  const m = cxMsg(cid, idx); if (!m) return null;
  if (!(ri >= 0)) return m;
  return (m.replies || [])[ri] || null;
}
function cxEditing(cid, idx, ri) {
  const e = S.cxEdit; if (!e || e.cid !== cid || e.idx !== idx) return false;
  return ri >= 0 ? e.ri === ri : !(e.ri >= 0);
}
function cxSel(key) { try { return `[data-cx="${CSS.escape(key)}"]`; } catch (_) { return null; } }
function cxReact(cid, idx, e, ri) {
  ri = ri == null || !(ri >= 0) ? -1 : ri;
  const m = cxPiece(cid, idx, ri); if (!m || !e) return;
  const rx = m.rx || (m.rx = {}), a = rx[e] || (rx[e] = []), i = a.indexOf('yakov');
  if (i >= 0) a.splice(i, 1); else a.push('yakov');
  if (!a.length) delete rx[e];
  const key = cxKey(cid, idx, ri), f = document.activeElement;
  let q; try { q = `.rx-slot[data-rx="${CSS.escape(key)}"]`; } catch (_) { q = null; }
  if (q) document.querySelectorAll(q).forEach(slot => {
    const fd = f && slot.contains(f) ? f.dataset.d : null;
    slot.innerHTML = cxRxRow(cid, idx, m);
    if (!fd) return;
    const n = [...slot.querySelectorAll('[data-d]')].find(x => x.dataset.d === fd) || slot.querySelector('.rx-add') || slot.closest('.cmsg');
    if (n) n.focus({ preventScroll:true });
  });
  if (ri >= 0) return;
  let bq; try { bq = `[data-cx="${CSS.escape(key)}"] .c-tb .cx-q`; } catch (_) { return; }
  document.querySelectorAll(bq).forEach(b => {
    const em = (b.dataset.d || '').split('|').pop();
    const on = !!((m.rx || {})[em] || []).includes('yakov');
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
  });
}

/* ---- hover toolbar, link chips, header flags ---- */
function cxToolbar(c, idx, m) {
  const mine = e => !!((m.rx || {})[e] || []).includes('yakov');
  return `<div class="c-tb" role="toolbar" aria-label="${esc(t('Действия с сообщением', 'Message actions'))}">${RX_QUICK.map(([e, ru, en], i) => `<button class="cx-q ${mine(e) ? 'on' : ''}" data-a="cxrx" data-d="${idx}|${e}" aria-pressed="${mine(e)}" tabindex="${i ? -1 : 0}" ${tipA(ru, en)}>${e}</button>`).join('')}<i class="cx-gap"></i>`
    + `<button class="ib sm" data-a="cxpick" data-d="${idx}" tabindex="-1" aria-haspopup="dialog" ${tipA('Добавить реакцию', 'Add reaction')}>${ic('smile', 15)}</button>`
    + `<button class="ib sm" data-a="thopen" data-d="${idx}" tabindex="-1" ${tipA('Ответить в треде', 'Reply in thread')}>${ic('reply', 15)}</button>`
    + bmBtn('msg', c.id + ':' + idx, 'ib sm', 15).replace('<button', '<button tabindex="-1"')
    + `<button class="ib sm" data-a="cxrem" data-d="${idx}" tabindex="-1" aria-haspopup="menu" ${tipA('Напомнить', 'Remind me')}>${ic('clock', 15)}</button>`
    + `<button class="ib sm" data-a="cxmore" data-d="${idx}" tabindex="-1" aria-haspopup="menu" ${tipA('Ещё', 'More')}>${ic('dots', 15)}</button></div>`;
}
function cxLinksHtml(m) {
  const h = (m.links || []).map(l => {
    if (l.k === 'task') { const x = taskById(l.id); return x ? `<button class="c-obj" data-a="opentask" data-d="${x.id}">${ic('tasks', 14)}<span><b>${esc(x.key)} · ${esc(T(x.n))}</b> · ${esc(stName(x.st))} · ${esc(homeDue(x))}</span>${ic('arrow', 12)}</button>` : ''; }
    if (l.k === 'ev') { const e = pkEvent(l.id); return e ? `<button class="c-obj" data-a="calev" data-d="${e.id}">${ic('cal', 14)}<span><b>${esc(T(e.title))}</b> · ${esc(cxDay(e.d))}, ${hclock(e.s)}–${hclock(e.e)}</span>${ic('arrow', 12)}</button>` : ''; }
    return '';
  }).join('');
  return h ? `<div class="cx-links">${h}</div>` : '';
}
function cxFlags(c, idx) {
  const r = remList().find(x => x.c === c.id && x.idx === idx && !x.done);
  return (chMeta(c).pins.includes(idx) ? `<span class="cx-flag" data-tip="${esc(t('Закреплено', 'Pinned'))}">${ic('pin', 12)}</span>` : '')
    + (r ? `<span class="cx-flag ${remDue(r) ? 'due' : ''}" data-tip="${esc(t('Напомню: ', 'Reminder: ') + lcW(cxWhen(r.at)))}">${ic('clock', 12)}</span>` : '');
}

/* ---- channel header: topic, members, pins, files · DM: presence and local time ---- */
function cxFiles(c) {
  const out = [], seen = new Set();
  c.msgs.forEach(m => { const o = m.obj; if (o && o.type === 'doc' && !seen.has(o.id)) { seen.add(o.id); out.push({ id:o.id, p:m.p, at:atOf(m) }); } });
  (chMeta(c).files || []).forEach(([id, p, tm, d]) => { if (!seen.has(id)) { seen.add(id); out.push({ id, p, at:(d || 0) * 1440 + hmm(tm) }); } });
  return out.filter(f => MOD.findNode && MOD.findNode(S, f.id)).sort((a, b) => b.at - a.at);
}
function cxHeadHtml(ch) {
  if (ch.type !== 'ch') {
    const st = presOf(ch.p), lo = localOf(ch.p);
    return `<b>${av(ch.p, 22)}<span>${esc(pn(ch.p))}</span></b><span class="ch-meta cx-pres" data-tip="${esc(t('Местное время', 'Local time') + ' · ' + diffLbl(lo.diff))}"><i class="pd ${st}"></i>${esc(presLbl(st))} · ${esc(lo.time)} ${esc(lo.where)}</span><span class="sp"></span>`;
  }
  const meta = chMeta(ch), mem = meta.members, pins = meta.pins.filter(i => ch.msgs[i]), files = cxFiles(ch);
  const topic = meta.topic ? T(meta.topic) : T(ch.desc || ['', '']);
  return `<b>${ic('hash', 15)}<span>${esc(T(ch.name))}</span></b><span class="ch-meta cx-topic" data-tip="${esc(t('Тема: ', 'Topic: ') + topic)}">${esc(topic)}</span><span class="sp"></span>
      <button class="cx-hb cx-mem" data-a="cxhdr" data-d="members" aria-haspopup="dialog" aria-expanded="false" data-tip="${esc(t('Участники', 'Members'))}" aria-label="${esc(t('Участники: ', 'Members: ') + mem.length)}"><span class="stack">${mem.slice(0, 3).map(p => noTip(av(p, 20))).join('')}</span><span>${mem.length}</span></button>
      <button class="cx-hb cx-pinb" data-a="cxhdr" data-d="pins" aria-haspopup="dialog" aria-expanded="false" ${tipA('Закреплённые', 'Pinned')}>${ic('pin', 15)}${pins.length ? `<span>${pins.length}</span>` : ''}</button>
      <button class="cx-hb cx-filesb" data-a="cxhdr" data-d="files" aria-haspopup="dialog" aria-expanded="false" ${tipA('Файлы канала', 'Channel files')}>${ic('doc', 15)}<span class="lb">${t('Файлы', 'Files')}</span>${files.length ? `<em>${files.length}</em>` : ''}</button>`;
}

/* ---- the floating popover ---- */
const cxPop = document.createElement('div');
cxPop.className = 'cx-pop'; cxPop.id = 'cxpop';
document.getElementById('win').appendChild(cxPop);
let CX = null;
function cxSelOf(a) {
  if (a.id) return '#' + a.id;
  const q = `[data-a="${a.dataset.a}"]` + (a.dataset.d != null ? `[data-d="${CSS.escape(a.dataset.d)}"]` : '');
  const msg = a.closest('#chatmsgs .cmsg[data-mi]'); if (msg) return `#chatmsgs .cmsg[data-mi="${msg.dataset.mi}"] ${q}`;
  const row = a.closest('.rm-row'); if (row) return `.rm-row[data-d="${row.dataset.d}"] ${q}`;
  return '#view ' + q;
}
function cxOpen(kind, anchor, data) {
  if (!anchor) return;
  if (CX && CX.kind === kind && CX.anchor === anchor) { cxClose(true); return; }
  const ret = CX ? CX.ret : anchor;
  cxClose(false);
  CX = { kind, anchor, data:data || {}, sel:cxSelOf(anchor), ret };
  const host = anchor.closest('.cmsg'); if (host) host.classList.add('cx-act');
  if (anchor.hasAttribute('aria-haspopup')) anchor.setAttribute('aria-expanded', 'true');
  cxFill(); cxPop.classList.add('open'); cxPlace();
  const f = cxPop.querySelector('[data-cxf]') || cxPop.querySelector('button, input'); if (f) f.focus({ preventScroll:true });
}
function cxClose(refocus) {
  if (!CX) return;
  const a = CX.anchor, r = CX.ret, had = cxPop.contains(document.activeElement);
  CX = null; cxPop.classList.remove('open');
  if (a && a.hasAttribute('aria-haspopup')) a.setAttribute('aria-expanded', 'false');
  const back = r && r.isConnected ? r : a;
  if (refocus && had && back && back.isConnected) back.focus({ preventScroll:true });
  document.querySelectorAll('.cmsg.cx-act').forEach(n => n.classList.remove('cx-act'));
}
function cxPlace() {
  if (!CX) return;
  const r = CX.anchor.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  const w = cxPop.offsetWidth, h = cxPop.offsetHeight;
  let left = CX.data.alignLeft ? r.left : r.right - w;
  left = Math.max(8, Math.min(left, vw - w - 8));
  let top = r.bottom + 6;
  if (CX.data.up || (top + h > vh - 8 && r.top - h - 6 > 8)) top = r.top - h - 6;
  cxPop.style.left = left + 'px'; cxPop.style.top = Math.max(8, Math.min(top, vh - h - 8)) + 'px';
}
function cxFill() {
  const k = CX.kind, d = CX.data;
  const html = { rxpick:cxPickHtml, rem:cxRemHtml, task:cxTaskHtml, meet:cxMeetHtml, members:cxMembersHtml, pins:cxPinsHtml, files:cxFilesHtml }[k](d);
  const lbl = { rxpick:t('Реакции', 'Reactions'), rem:t('Напомнить', 'Remind me'), task:t('Новая задача', 'New task'), meet:t('Новая встреча', 'New meeting'), members:t('Участники', 'Members'), pins:t('Закреплённые', 'Pinned'), files:t('Файлы канала', 'Channel files') }[k];
  cxPop.innerHTML = `<div class="cx-card cx-${k}" role="${k === 'rem' ? 'menu' : 'dialog'}" aria-label="${esc(lbl)}">${html}</div>`;
}
function cxRefill(el) {
  const k = el && el.dataset ? el.dataset.a + '|' + el.dataset.d : null;
  cxFill(); cxPlace();
  const n = k && [...cxPop.querySelectorAll('[data-a]')].find(x => x.dataset.a + '|' + x.dataset.d === k); if (n) n.focus({ preventScroll:true });
}
const cxPickHtml = d => `<div class="cx-rxg">${RX_ALL.map(e => `<button class="cx-rxb" data-a="cxrx" data-d="${d.idx}|${e}" aria-label="${e}">${e}</button>`).join('')}</div>`;
/* one item list for «Ещё» and for the right-click menu (GARRY_MENU). Quick reactions are the first row. */
function cxMsgHost(key) {
  const q = cxSel(key); if (!q) return null;
  return document.querySelector(q + '.ctx-on') || document.querySelector(q);
}
function cxReselect(id, el) {
  const host = el && el.closest && el.closest('#chatmsgs,#thmsgs,#thvmsgs,#drawer,#thlist,#view');
  const hid = host && host.id;
  return () => {
    const q = cxSel(id); if (!q) return null;
    const root = hid && document.getElementById(hid);
    return (root && root.querySelector(q)) || document.querySelector(q);
  };
}
function cxReply(cid, idx) {
  if (S.section === 'chat' && S.chatView === 'threads') { thvOpen(cid + ':' + idx, true); return; }
  if (S.section === 'chat' && S.chatView === 'chan' && S.chatId === cid) {
    const tm = cxMsg(cid, idx); if (tm) { readThread(tm); recount(); }
    S.chatThread = { chatId:cid, idx };
    render();
    setTimeout(() => { const i = $('#thin'); if (i) i.focus(); }, 0);
    return;
  }
  openAt(cid, idx, true);
  setTimeout(() => { const i = $('#thin'); if (i) i.focus(); }, 0);
}
function cxTogglePin(cid, idx) {
  const c = cxChat(cid); if (!c || !(idx >= 0)) return;
  const pins = chMeta(c).pins, j = pins.indexOf(idx);
  if (j >= 0) pins.splice(j, 1); else pins.unshift(idx);
  const inPop = CX && CX.kind === 'pins';
  if (CX && !inPop) cxClose(true);
  render();
  if (inPop && CX) cxRefill(null);
  toast(j >= 0 ? t('Откреплено', 'Unpinned') : t('Закреплено в канале', 'Pinned to the channel'));
}
function cxCopyLink(cid, idx, ri) {
  copyText('https://garry.app/c/' + cid + '/' + idx + (ri >= 0 ? '/' + ri : ''));
  toast(t('Ссылка на сообщение скопирована', 'Message link copied'));
}
function cxEditBegin(cid, idx, ri) {
  const m = cxPiece(cid, idx, ri); if (!m || m.p !== 'yakov') return;
  const text = T(m.text);
  S.cxEdit = { cid, idx, ri: ri >= 0 ? ri : -1 };
  const fill = sel => {
    const i = $(sel); if (!i) return;
    i.value = text; i.focus();
    try { i.setSelectionRange(text.length, text.length); } catch (_) {}
  };
  if (!(ri >= 0)) {
    if (!(S.section === 'chat' && S.chatView === 'chan' && S.chatId === cid)) openAt(cid, idx, false);
    else render();
    fill('#chatin');
    const row = document.querySelector('#chatmsgs ' + (cxSel(cxKey(cid, idx, -1)) || ''));
    if (row) row.scrollIntoView({ block:'nearest' });
    return;
  }
  const here = S.section === 'chat' && S.chatView === 'chan' && S.chatId === cid && S.chatThread && S.chatThread.chatId === cid && S.chatThread.idx === idx;
  if (!here) openAt(cid, idx, true); else render();
  fill('#thin');
}
function cxMsgMenu(ref) {
  if (!ref) return null;
  const c0 = cxChat(ref.cid), m0 = cxPiece(ref.cid, ref.idx, ref.ri); if (!c0 || !m0) return null;
  const { cid, idx, ri, key } = ref;
  const items = () => {
    const c = cxChat(cid), m = cxPiece(cid, idx, ri); if (!c || !m) return [];
    const openedOn = cxMsgHost(key);
    const anchor = () => (openedOn && openedOn.isConnected ? openedOn : cxMsgHost(key) || document.getElementById('view'));
    const onRx = e => !!((m.rx || {})[e] || []).includes('yakov');
    const favType = ri >= 0 ? 'thr' : 'msg', favId = cid + ':' + idx, favOn = bmHas(favType, favId);
    const pinned = chMeta(c).pins.includes(idx);
    const it = (label, icon, run, o) => Object.assign({ label, icon:icon ? ic(icon, 15) : '', run }, o || {});
    const SEP = { sep:true };
    return [
      { rx: RX_QUICK.map(([e, ru, en]) => ({ e, label:t(ru, en), on:onRx(e), run:() => cxReact(cid, idx, e, ri) })) },
      it(t('Добавить реакцию', 'Add reaction'), 'smile', null, { sub:() => {
        const z = cxPiece(cid, idx, ri); if (!z) return [];
        const on = e => !!((z.rx || {})[e] || []).includes('yakov');
        return RX_ALL.map(e => ({ label:RX_NAME[e] ? t(RX_NAME[e][0], RX_NAME[e][1]) : e, icon:`<span class="cm-em">${e}</span>`, check:on(e), keep:true, run:() => cxReact(cid, idx, e, ri) }));
      } }),
      SEP,
      it(t('Ответить в треде', 'Reply in thread'), 'reply', () => cxReply(cid, idx)),
      it(favOn ? t('Убрать из избранного', 'Remove from favorites') : t('В избранное', 'Add to favorites'), 'star', () => bmToggle(favType, favId), ri < 0 ? { kbd:'B' } : null),
      it(t('Напомнить', 'Remind me'), 'clock', null, { sub:() => cxRemOpts().map(o => ({ label:o.label, kbd:o.sub, run:() => {
        const z = cxPiece(cid, idx, ri);
        cxRemSet(o.k, { c:cid, idx, ri, text:z && ri >= 0 ? T(z.text) : null });
      } })) }),
      SEP,
      it(t('Сделать задачей', 'Make a task'), 'tasks', () => { const ch = cxChat(cid), z = cxPiece(cid, idx, ri); if (!ch || !z) return; cxOpen('task', anchor(), cxTaskDraft(ch, idx, ri >= 0 ? T(z.text) : undefined, ri)); }),
      it(t('Запланировать встречу', 'Schedule a meeting'), 'cal', () => { const ch = cxChat(cid), z = cxPiece(cid, idx, ri); if (!ch || !z) return; cxOpen('meet', anchor(), cxMeetDraft(ch, idx, ri >= 0 ? T(z.text) : undefined, ri)); }),
      SEP,
      ri < 0 ? it(pinned ? t('Открепить', 'Unpin') : t('Закрепить', 'Pin'), 'pin', () => cxTogglePin(cid, idx)) : null,
      it(t('Копировать ссылку', 'Copy link'), 'link', () => cxCopyLink(cid, idx, ri)),
      m.p === 'yakov' ? it(t('Изменить', 'Edit'), 'draft', () => cxEditBegin(cid, idx, ri), (ri < 0 && m === cxLastMine(c)) ? { kbd:'↑' } : null) : null,
    ];
  };
  return { head:who(m0) + ' · ' + snip(T(m0.text), 48), label:t('Действия с сообщением', 'Message actions'), items };
}
function cxOpenMsgMenu(id, at, opts) {
  opts = opts || {};
  const menu = cxMsgMenu(cxParseRef(id)); if (!menu || !window.GARRY_MENU) return false;
  cxClose(false);
  const el = opts.target || null;
  window.GARRY_MENU.open(menu.items, at, {
    head:menu.head, label:menu.label, target:el, opener:opts.opener || el,
    keyboard:!!opts.keyboard, reselect:cxReselect(id, el),
  });
  return true;
}
const cxLastMine = c => { for (let i = c.msgs.length - 1; i >= 0; i--) if (c.msgs[i].p === 'yakov') return c.msgs[i]; return null; };

/* ---- reminders ---- */
const remList = () => (S.rem || []).filter(r => cxChat(r.c));
const remDue = r => !r.done && r.at <= HOME_ABS;
const remDueN = () => remList().filter(remDue).length;
function cxRemOpts() {
  const now = HOME_ABS, out = [{ k:'h1', at:now + 60, label:t('Через час', 'In an hour'), sub:hclock(((now + 60) % 1440) / 60) }];
  if (HOME_NOW < 18 * 60) out.push({ k:'e18', at:HOME_DAY * 1440 + 18 * 60, label:t('Сегодня в 18:00', 'Today at 18:00'), sub:'18:00' });
  out.push({ k:'m9', at:(HOME_DAY + 1) * 1440 + 9 * 60, label:t('Завтра в 9:00', 'Tomorrow at 9:00'), sub:T(HOME_DOW[HOME_DAY + 1]) + ', 9:00' });
  const ev = homeEvents().filter(e => (!e.who || e.who.includes('yakov')) && evAbs(e) - 10 > now).sort((a, b) => evAbs(a) - evAbs(b))[0];
  if (ev) out.push({ k:'mt', at:evAbs(ev) - 10, label:t('Перед встречей «' + snip(T(ev.title), 26) + '»', 'Before “' + snip(T(ev.title), 26) + '”'), sub:cxWhen(evAbs(ev) - 10).replace(/^(Сегодня|Today), /, '') });
  return out;
}
const cxRemHtml = d => `<div class="cx-h">${ic('clock', 13)}<span>${d.remId ? t('Отложить до', 'Snooze until') : t('Напомнить', 'Remind me')}</span></div>`
  + cxRemOpts().map(o => `<button class="cx-mi" role="menuitem" data-a="cxremset" data-d="${o.k}"><span>${esc(o.label)}</span><em>${esc(o.sub)}</em></button>`).join('');
function cxRemSet(k, data) {
  const o = cxRemOpts().find(x => x.k === k), d = data || (CX && CX.data); if (!o || !d) return;
  if (CX) cxClose(true);
  if (d.remId) { const r = (S.rem || []).find(x => x.id === d.remId); if (!r) return; S.remLast = { k:'edit', r, at:r.at, done:r.done }; r.at = o.at; r.done = false; render(); toast(t('Отложено: ', 'Snoozed: ') + lcW(cxWhen(o.at)), { a:'cxremundo', label:t('Отменить', 'Undo') }); return; }
  const r = { id:'r' + (++S.remSeq), c:d.c, idx:d.idx, at:o.at, text:d.text ? [d.text, d.text] : null };
  if (d.ri >= 0) r.ri = d.ri;
  S.rem.push(r); S.remLast = { k:'add', r };
  render(); cxRefocus(d.idx);
  toast(t('Напомню: ', 'Reminder: ') + lcW(cxWhen(o.at)), { a:'cxremundo', label:t('Отменить', 'Undo') });
}
function remRowHtml(r) {
  const c = cxChat(r.c), root = r.idx >= 0 ? c.msgs[r.idx] : null, due = remDue(r);
  const m = root && r.ri >= 0 ? ((root.replies || [])[r.ri] || root) : root;
  const txt = m ? T(m.text) : r.text ? T(r.text) : '';
  const b = (a, icn, ru, en) => `<button class="ib sm" data-a="${a}" data-d="${r.id}" ${tipA(ru, en)}>${ic(icn, 14)}</button>`;
  return `<div class="rm-row ${due ? 'due' : ''} ${r.done ? 'done' : ''}" role="button" tabindex="0" data-a="cxremopen" data-d="${r.id}">
      <span class="rm-ic">${ic(r.done ? 'check' : 'clock', 14)}</span>
      <div class="b"><div class="h"><b>${esc(cxWhen(r.at))}</b>${due ? `<em>${t('пора', 'due')}</em>` : ''}<span>${esc(chLabel(c))}</span></div>
        <div class="q">${m ? avx(m.p, 18) + (c.type === 'dm' && m.p === c.p ? '' : `<b>${esc(who(m))}</b>`) : ''}<span>${cxFmt(snip(txt, 160))}</span></div></div>
      <div class="rm-acts">${r.done ? b('cxremdone', 'reply', 'Вернуть', 'Restore') : b('cxremdone', 'check', 'Готово', 'Done') + `<button class="ib sm" data-a="cxremsnooze" data-d="${r.id}" aria-haspopup="menu" ${tipA('Отложить', 'Snooze')}>${ic('clock', 14)}</button>`}${b('cxremdel', 'x', 'Удалить', 'Remove')}</div>
    </div>`;
}
function renderRemView() {
  const L = remList(), day = r => Math.floor(r.at / 1440), dueN = remDueN(), open = L.filter(r => !r.done).length;
  const grp = [[t('Пора', 'Due'), r => remDue(r)], [t('Сегодня', 'Today'), r => !r.done && !remDue(r) && day(r) === HOME_DAY], [t('Завтра', 'Tomorrow'), r => !r.done && !remDue(r) && day(r) === HOME_DAY + 1], [t('Позже', 'Later'), r => !r.done && !remDue(r) && day(r) > HOME_DAY + 1], [t('Готово', 'Done'), r => r.done]];
  const body = L.length ? grp.map(([name, fn]) => { const rows = L.filter(fn).sort((a, b) => a.at - b.at); return rows.length ? `<div class="thv-day">${name}<span>${rows.length}</span></div>` + rows.map(remRowHtml).join('') : ''; }).join('')
    : `<div class="thv-empty big">${ic('clock', 26)}<b>${t('Всё под контролем', 'All clear')}</b><span>${t('Наведи на сообщение и нажми «Напомнить»', 'Hover a message and pick “Remind me”')}</span></div>`;
  const meta = (dueN ? t(`Пора: ${dueN} · `, `Due: ${dueN} · `) : '') + t(`активных: ${open}`, `active: ${open}`);
  return `
  <div class="chat-wrap unv rmv">
    <div class="chat-head"><b>${ic('clock', 15)}<span>${t('Напоминания', 'Reminders')}</span></b><span class="ch-meta">${meta}</span><span class="sp"></span></div>
    <div class="unv-scroll" data-sc="rem"><div class="unv-in rm-list">${body}</div></div>
  </div>`;
}

/* ---- message → task / meeting ---- */
function cxParse(raw) {
  const s = String(raw), labels = []; let day = null, time = null, m;
  const at = re => { const x = re.exec(s); if (x) labels.push([x.index + x[0].length - x[1].length, x[1]]); return x; };
  if ((m = at(/(?:^|[\s(«])((?:до|к|в|by|before|until|at)\s+(\d{1,2})[:.](\d{2}))/i))) time = String(+m[2]) + ':' + m[3];
  else if ((m = at(/(?:^|[\s(«])((?:by|before|until|at)\s+(\d{1,2})\s*(am|pm))/i))) time = String((+m[2] % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0)) + ':00';
  else if ((m = at(/(?:^|[\s(«])(([01]?\d|2[0-3]):([0-5]\d))(?![\d:])/))) time = String(+m[2]) + ':' + m[3];
  if (at(/(?:^|[\s(«])(завтра|tomorrow)/i)) day = HOME_DAY + 1;
  else if (at(/(?:^|[\s(«])(сегодня|today|tonight|вечером|до конца дня|end of day)/i)) day = HOME_DAY;
  else if ((m = at(/(?:^|[\s(«])((?:до|к|в|во|by|on|before)\s+(понедельник|вторник|сред|четверг|пятниц|суббот|monday|tuesday|wednesday|thursday|friday|saturday)[\p{L}]*)/iu))) {
    const st = m[2].toLowerCase().slice(0, 3); day = { пон:9, mon:9, вто:10, tue:10, сре:4, wed:4, чет:5, thu:5, пят:6, fri:6, суб:7, sat:7 }[st] || null;
  } else if ((m = at(/(?:^|[\s(«])((?:на\s+|the\s+)?(\d{1,2})-?(?:го|е|th|st|nd|rd)\b)/i)) && +m[2] >= 1 && +m[2] <= 30) day = +m[2];
  else if (time) day = HOME_DAY;
  return { day, time, label:labels.sort((a, b) => a[0] - b[0]).map(x => x[1]).join(' ') };
}
function cxTitleOf(raw) {
  let s = String(raw).replace(/@[\p{L}]+[,:]?\s*/gu, '').replace(/^\s*[\p{Lu}][\p{Ll}]+,\s+/u, '').trim();
  const parts = s.split(/(?<=[.!?])\s+/); s = parts.find(p => /\?$/.test(p)) || parts[0] || '';
  s = s.replace(/[.?!…]+$/, '').trim();
  return snip(s.charAt(0).toUpperCase() + s.slice(1), 80);
}
function cxDraftMsg(d) {
  const c = d && cxChat(d.c); if (!c) return null;
  const root = d.idx >= 0 ? c.msgs[d.idx] : null;
  if (d.ri >= 0 && root) return (root.replies || [])[d.ri] || root;
  return root;
}
function cxTaskDraft(c, idx, text, ri) {
  const root = idx >= 0 ? c.msgs[idx] : null;
  const m = ri >= 0 && root ? ((root.replies || [])[ri] || root) : root, raw = text != null ? text : T(m.text), key = c.id + ':' + idx;
  const due = cxParse(raw), ment = cxMentions(raw);
  const as = ment.find(p => p !== 'yakov' || (m && m.p !== 'yakov')) || (!m || m.p === 'garry' || (m.p !== 'yakov' && /\?/.test(raw)) ? 'yakov' : m.p);
  const day = due.day || HOME_DAY + 1;
  const plain = due.label ? raw.replace(due.label, ' ').replace(/\s+([.,!?])/g, '$1').replace(/\s{2,}/g, ' ') : raw;
  return { c:c.id, idx, ri:ri >= 0 ? ri : -1, raw, title:!(ri >= 0) && m && TK_SEED[key] ? T(TK_SEED[key]) : (raw ? cxTitleOf(plain) : ''), as, day, pday:due.day, dueT:due.time, found:due.label, proj:CH_PROJ[c.id] || 'q4',
    prio:/срочн|urgent|asap/i.test(raw) ? 'urgent' : day <= HOME_DAY ? 'high' : 'med' };
}
const cxChip = (a, d, on, inner, tip) => `<button class="cx-chip ${on ? 'on' : ''}" data-a="${a}" data-d="${esc(d)}" aria-pressed="${on}"${tip ? ` data-tip="${esc(tip)}"` : ''}>${inner}</button>`;
const cxPersonChip = (a, d, p, on) => cxChip(a, d, on, noTip(av(p, 16)) + `<span>${esc(p === 'yakov' ? t('Я', 'Me') : firstName(p))}</span>`, pn(p));
function cxSrcLbl(d) { const c = cxChat(d.c), m = cxDraftMsg(d); return (m ? who(m) + ' · ' : '') + (c ? chLabel(c) : ''); }
function cxTaskHtml(d) {
  const c = cxChat(d.c), m = cxDraftMsg(d);
  const ppl = [...new Set([d.as].concat(cxMentions(d.raw), m && m.p !== 'garry' ? [m.p] : [], ['yakov'], c.type === 'ch' ? chMeta(c).members : [c.p]))].slice(0, 5);
  const days = [...new Set([HOME_DAY, HOME_DAY + 1, d.pday || HOME_DAY, HOME_DAY + 3])].sort((a, b) => a - b);
  return `<div class="cx-h">${ic('spark', 13)}<span>${t('Agent подготовил задачу', 'Agent drafted a task')}</span></div>
    <input class="cx-in" data-cxin="title" data-cxf value="${esc(d.title)}" placeholder="${esc(t('Что сделать', 'What needs doing'))}" aria-label="${esc(t('Название задачи', 'Task title'))}" autocomplete="off">
    <div class="cx-f"><span class="k">${t('Исполнитель', 'Assignee')}</span><div class="v">${ppl.map(p => cxPersonChip('cxset', 'as:' + p, p, d.as === p)).join('')}</div></div>
    <div class="cx-f"><span class="k">${t('Срок', 'Due')}</span><div class="v">${days.map(x => cxChip('cxset', 'day:' + x, d.day === x, `<span>${esc(cxDay(x))}${x === d.pday && d.dueT ? ', ' + d.dueT : ''}</span>`)).join('')}</div></div>
    ${d.found ? `<div class="cx-hint">${ic('spark', 12)}<span>${esc(t(`Срок из текста: «${d.found}»`, `Due from the text: “${d.found}”`))}</span></div>` : ''}
    <div class="cx-f"><span class="k">${t('Проект', 'Project')}</span><div class="v">${Object.keys(PROJ).map(k => cxChip('cxset', 'proj:' + k, d.proj === k, `<span>${esc(T(PROJ[k]))}</span>`)).join('')}</div></div>
    <div class="cx-foot"><span class="cx-src">${esc(cxSrcLbl(d))}</span><button class="btn" data-a="cxclose">${t('Отмена', 'Cancel')}</button><button class="btn pri" data-a="cxtaskok">${t('Создать задачу', 'Create task')}</button></div>`;
}
function cxRefocus(idx) {
  const n = idx >= 0 ? document.querySelector(`#chatmsgs .cmsg[data-mi="${idx}"]`) : $('#chatin');
  if (n) n.focus({ preventScroll:true });
}
function cxAgentNote(c, text, links) {
  const at = nextAt(), m = { p:'garry', time:hhmm(at), at, text, links };
  c.msgs.push(m); return m;
}
function cxTaskCreate() {
  const d = CX && CX.data; if (!d) return;
  const c = cxChat(d.c), m = cxDraftMsg(d), title = (d.title || '').trim() || cxTitleOf(d.raw) || t('Задача из чата', 'Task from chat');
  const dueT = d.day === d.pday ? d.dueT : null;
  const desc = both(() => (m ? t(`Из сообщения ${who(m)} в ${chLabel(c)}: «${snip(T(m.text), 220)}»`, `From ${who(m)}’s message in ${chLabel(c)}: “${snip(T(m.text), 220)}”`) : t(`Создано командой в ${chLabel(c)}.`, `Created with a command in ${chLabel(c)}.`))
    + (dueT ? t(` Срок: ${cxDay(d.day).toLowerCase()} до ${dueT}.`, ` Due ${cxDay(d.day).toLowerCase()} by ${dueT}.`) : ''));
  const x = mk([title, title], { prio:d.prio, st:'todo', day:d.day, proj:d.proj, as:[d.as], tags:(CH_TAGS[c.id] || []).slice(), upd:['сейчас', 'now'], by:'yakov', desc,
    src:m ? { type:'msg', id:c.id + ':' + d.idx } : null, watchers:m && m.p !== 'garry' && m.p !== d.as && m.p !== 'yakov' ? [m.p] : [], dueT });
  S.tasks.push(x); S.fresh.add(x.id); S.badge++;
  let note = null;
  if (m) (m.links = m.links || []).push({ k:'task', id:x.id });
  else note = cxAgentNote(c, both(() => t(`Создал задачу ${x.key} · ${cxDay(x.day)} · ${firstName(d.as)}.`, `Created ${x.key} · ${cxDay(x.day)} · ${firstName(d.as)}.`)), [{ k:'task', id:x.id }]);
  S.cxLast = { k:'task', id:x.id, m, note, c:c.id };
  cxClose(true); render(); cxRefocus(d.idx);
  if (note) { const b = $('#chatmsgs'); if (b) b.scrollTop = b.scrollHeight; }
  toast(t(`Задача ${x.key} создана`, `Task ${x.key} created`), { a:'cxundo', label:t('Отменить', 'Undo'), ms:6000 });
}
function cxSlots(due) {
  const busy = (d, s, e) => homeEvents().some(x => x.d === d && x.s < e && x.e > s && (!x.who || x.who.includes('yakov')));
  const find = (d, from, to) => { for (let s = from; s + 0.5 <= to; s += 0.5) if (!busy(d, s, s + 0.5)) return s; return null; };
  const out = [], add = (d, s) => { if (s != null && !out.some(o => o.d === d && o.s === s)) out.push({ d, s }); };
  add(HOME_DAY, find(HOME_DAY, Math.ceil((HOME_NOW / 60 + 0.25) * 2) / 2, 19));
  const pref = due.day && due.day > HOME_DAY ? due.day : HOME_DAY + 1;
  add(pref, find(pref, 10, 19));
  const alt = pref === HOME_DAY + 1 ? HOME_DAY + 2 : HOME_DAY + 1;
  add(alt, find(alt, 11, 19));
  out.sort((a, b) => a.d - b.d || a.s - b.s);
  return out.slice(0, 3);
}
function cxMeetDraft(c, idx, text, ri) {
  const root = idx >= 0 ? c.msgs[idx] : null;
  const m = ri >= 0 && root ? ((root.replies || [])[ri] || root) : root, raw = text != null ? text : T(m.text), key = c.id + ':' + idx;
  const base = !(ri >= 0) && m && TK_SEED[key] ? T(TK_SEED[key]) : raw ? cxTitleOf(raw) : '';
  const title = !(ri >= 0) && m && MT_SEED[key] ? T(MT_SEED[key]) : base ? t('Обсудить: ', 'Discuss: ') + base.charAt(0).toLowerCase() + base.slice(1) : '';
  const whoL = [...new Set(['yakov'].concat(m && m.p !== 'garry' ? [m.p] : [], cxMentions(raw), c.type === 'dm' ? [c.p] : []))];
  const due = cxParse(raw), slots = cxSlots(due), pi = due.day > HOME_DAY ? slots.findIndex(s => s.d === due.day) : -1;
  return { c:c.id, idx, ri:ri >= 0 ? ri : -1, raw, title, who:whoL, slots, slot:Math.max(0, pi), proj:CH_PROJ[c.id] || 'q4' };
}
function cxMeetHtml(d) {
  const c = cxChat(d.c), ppl = [...new Set(d.who.concat(c.type === 'ch' ? chMeta(c).members : [c.p]))].slice(0, 6);
  return `<div class="cx-h">${ic('spark', 13)}<span>${t('Agent подготовил встречу', 'Agent drafted a meeting')}</span></div>
    <input class="cx-in" data-cxin="title" data-cxf value="${esc(d.title)}" placeholder="${esc(t('Тема встречи', 'Meeting topic'))}" aria-label="${esc(t('Тема встречи', 'Meeting topic'))}" autocomplete="off">
    <div class="cx-f"><span class="k">${t('Участники', 'People')}</span><div class="v">${ppl.map(p => cxPersonChip('cxset', 'who:' + p, p, d.who.includes(p))).join('')}</div></div>
    <div class="cx-f"><span class="k">${t('Когда', 'When')}</span><div class="v">${d.slots.length ? d.slots.map((s, i) => cxChip('cxset', 'slot:' + i, d.slot === i, `<span>${esc(cxDay(s.d))}, ${hclock(s.s)}</span>`)).join('') : `<span class="cx-none">${t('Свободные окна — после пятницы', 'Free slots open after Friday')}</span>`}</div></div>
    <div class="cx-hint">${ic('spark', 12)}<span>${t('Свободно у всех · 30 мин · ссылка на звонок', 'Everyone is free · 30 min · call link')}</span></div>
    <div class="cx-foot"><span class="cx-src">${esc(cxSrcLbl(d))}</span><button class="btn" data-a="cxclose">${t('Отмена', 'Cancel')}</button><button class="btn pri" data-a="cxmeetok" ${d.slots.length ? '' : 'disabled'}>${t('В календарь', 'Add to calendar')}</button></div>`;
}
function cxMeetCreate() {
  const d = CX && CX.data, sl = d && d.slots[d.slot]; if (!sl) return;
  const c = cxChat(d.c), m = cxDraftMsg(d), title = (d.title || '').trim() || t('Встреча из чата', 'Meeting from chat');
  const n = (S.cxEvN = (S.cxEvN || 0) + 1), id = 'ev-cx' + n, rs = {};
  d.who.forEach(p => { rs[p] = p === 'yakov' ? 'yes' : 'wait'; });
  const src = both(() => m ? t(`Из сообщения ${who(m)} в ${chLabel(c)}: «${snip(T(m.text), 200)}»`, `From ${who(m)}’s message in ${chLabel(c)}: “${snip(T(m.text), 200)}”`) : t(`Создано командой в ${chLabel(c)}.`, `Created with a command in ${chLabel(c)}.`));
  S.userEvents.push({ id, d:sl.d, s:sl.s, e:sl.s + 0.5, cal:d.proj === 'plat' ? 'work' : d.proj === 'trip' ? 'team' : 'q4', title:[title, title], who:d.who.slice(), org:'yakov', rs, rem:10,
    join:{ prov:'app', url:'https://meet.garry.app/cx-' + n + '-' + c.id.replace(/[^a-z0-9]/gi, '') }, desc:src, agenda:src,
    plan:[{ t:['Контекст из чата', 'Context from chat'], m:10 }, { t:['Решение и владелец', 'Decision and owner'], m:20 }],
    links:[{ k:'chat', id:c.id, l:both(() => chLabel(c)) }].concat(m && m.obj && m.obj.type === 'task' ? [{ k:'task', id:m.obj.id, l:both(() => T(m.obj.label)) }] : []) });
  let note = null;
  if (m) (m.links = m.links || []).push({ k:'ev', id });
  else note = cxAgentNote(c, both(() => t(`Поставил встречу «${title}» · ${cxDay(sl.d)}, ${hclock(sl.s)}.`, `Scheduled “${title}” · ${cxDay(sl.d)}, ${hclock(sl.s)}.`)), [{ k:'ev', id }]);
  S.cxLast = { k:'ev', id, m, note, c:c.id };
  cxClose(true); render(); cxRefocus(d.idx);
  if (note) { const b = $('#chatmsgs'); if (b) b.scrollTop = b.scrollHeight; }
  toast(t('Встреча в календаре: ', 'Meeting added: ') + lcW(cxDay(sl.d)) + ', ' + hclock(sl.s), { a:'cxundo', label:t('Отменить', 'Undo'), ms:6000 });
}

/* ---- header popovers ---- */
function cxMembersHtml(d) {
  const c = cxChat(d.c), ord = { on:0, away:1, off:2 };
  const mem = chMeta(c).members.slice().sort((a, b) => (a === 'yakov') - (b === 'yakov') || ord[presOf(a)] - ord[presOf(b)]);
  return `<div class="cx-h"><b>${t('Участники', 'Members')}</b><em>${mem.length}</em></div><div class="cx-list">${mem.map(p => {
    const dm = S.chats.find(x => x.type === 'dm' && x.p === p), st = presOf(p), lo = localOf(p);
    const inner = `<span class="cx-avp">${noTip(av(p, 24))}<i class="pd ${st}"></i></span><span class="tx"><b>${esc(pn(p))}${p === 'yakov' ? ` <small>${t('ты', 'you')}</small>` : ''}</b><span>${esc(presLbl(st))}${lo.diff ? ' · ' + esc(lo.time + ' ' + lo.where) : ''}</span></span>`;
    return dm ? `<button class="cx-row" data-a="chatopen" data-d="${dm.id}">${inner}${ic('chat', 13)}</button>` : `<div class="cx-row ro">${inner}</div>`;
  }).join('')}</div>`;
}
function cxPinsHtml(d) {
  const c = cxChat(d.c), pins = chMeta(c).pins.filter(i => c.msgs[i]);
  if (!pins.length) return `<div class="cx-h"><b>${t('Закреплённые', 'Pinned')}</b></div><div class="cx-e">${t('Закрепляй важное через «Ещё» у сообщения', 'Pin key messages from the “More” menu')}</div>`;
  return `<div class="cx-h"><b>${t('Закреплённые', 'Pinned')}</b><em>${pins.length}</em></div><div class="cx-list">${pins.map(i => { const m = c.msgs[i];
    return `<div class="cx-row pin"><button class="cx-rowm" data-a="cxopenmsg" data-d="${i}">${avx(m.p, 22)}<span class="tx"><b>${esc(who(m))} <small>${esc(whenLbl(atOf(m)))}</small></b><span class="cl">${esc(snip(T(m.text), 140))}</span></span></button><button class="ib sm" data-a="cxpin" data-d="${i}" ${tipA('Открепить', 'Unpin')}>${ic('x', 13)}</button></div>`; }).join('')}</div>`;
}
function cxFilesHtml(d) {
  const c = cxChat(d.c), fs = cxFiles(c);
  if (!fs.length) return `<div class="cx-h"><b>${t('Файлы', 'Files')}</b></div><div class="cx-e">${t('Файлы из сообщений появятся здесь', 'Files shared in messages show up here')}</div>`;
  return `<div class="cx-h"><b>${t('Файлы', 'Files')}</b><em>${fs.length}</em></div><div class="cx-list" data-pkscope>${fs.map(f => { const n = MOD.findNode(S, f.id).node, xls = n.kind === 'xls' || n.kind === 'sheet';
    return `<button class="cx-row" data-a="fdoc" data-d="${f.id}"><span class="cx-fi">${ic(xls ? 'xls' : 'doc', 14)}</span><span class="tx"><b>${esc(T(n.name))}</b><span>${esc(firstName(f.p))} · ${esc(whenLbl(f.at))}</span></span></button>`; }).join('')}</div>`;
}

/* ---- Agent: unread digest, per-channel line, thread and channel recaps ---- */
const NX_IC = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v3.5A2.5 2.5 0 0 0 5.5 9H13"/><path d="M10 6l3 3-3 3"/></svg>';
const itKey = it => `${it.c.id}:${it.idx}:${it.rep}`;
const docName = id => { const f = MOD.findNode && MOD.findNode(S, id); return f ? T(f.node.name) : id; };
const DG_TOK = /\{(p|doc|task):([\w-]+)(?::([^}]+))?\}/g;
function cxTok(s, it) {
  return esc(s).replace(DG_TOK, (_, k, id, lbl) => {
    if (k === 'p') { const dm = S.chats.find(c => c.type === 'dm' && c.p === id); return `<button class="mn" data-a="${dm ? 'chatopen' : 'unopen'}" data-d="${dm ? dm.id : itKey(it)}">${noTip(av(id, 16))}<span>${lbl || esc(firstName(id))}</span></button>`; }
    if (k === 'doc') return `<button class="mn" data-a="fdoc" data-d="${id}">${ic('doc', 12)}<span>${lbl || esc(docName(id))}</span></button>`;
    const x = taskById(id); return `<button class="mn" data-a="opentask" data-d="${id}">${ic('tasks', 12)}<span>${lbl || esc(x ? x.key : id)}</span></button>`;
  });
}
const cxPlain = s => s.replace(DG_TOK, (_, k, id, lbl) => lbl || (k === 'p' ? firstName(id) : k === 'task' ? ((taskById(id) || {}).key || id) : docName(id)));
const dgOf = it => it.x.dg ? { k:it.x.dg.k, s:t(it.x.dg.ru, it.x.dg.en), nx:it.x.dg.nx ? T(it.x.dg.nx) : null, a:it.x.dg.a, d:it.x.dg.d } : null;
const cxWhoChip = it => `<button class="mn" data-a="unopen" data-d="${itKey(it)}">${it.x.p === 'garry' ? ic('spark', 12) : noTip(av(it.x.p, 16))}<span>${esc(firstName(it.x.p))}</span></button>`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function cxDigest(gs) {
  const items = gs.flatMap(g => g.items); if (!items.length) return '';
  const asks = items.filter(it => it.x.dg && it.x.dg.k === 'ask'), dones = items.filter(it => it.x.dg && it.x.dg.k === 'done'), rest = items.filter(it => !it.x.dg);
  const ap = [...new Set(asks.map(it => it.x.p))], n = ap.length, ps = [];
  if (asks.length) ps.push(t(`Пока тебя не было, ответа ${n === 1 ? 'ждёт один человек' : `ждут ${n} ${hplural(n, 'человек', 'человека', 'человек')}`}.`, `While you were away, ${n === 1 ? 'one person is' : n + ' people are'} waiting for your reply.`)
    + ' ' + asks.map(it => `${cxWhoChip(it)} ${cxTok(dgOf(it).s, it)}.`).join(' '));
  else ps.push(t('Пока тебя не было, команда двигалась сама.', 'While you were away, the team kept moving.'));
  if (dones.length) ps.push(t('Решилось: ', 'Resolved: ') + dones.map(it => cxTok(dgOf(it).s, it)).join('; ') + '.');
  if (rest.length) {
    const byC = []; rest.forEach(it => { if (!byC.includes(it.c)) byC.push(it.c); });
    ps.push(t(`Ещё ${rest.length} ${hplural(rest.length, 'новое', 'новых', 'новых')}: `, `${rest.length} more new in `) + byC.map(c => `<button class="mn" data-a="chatopen" data-d="${c.id}">${c.type === 'ch' ? ic('hash', 12) : noTip(av(c.p, 16))}<span>${esc(chLabel(c).replace(/^#/, ''))}</span></button>`).join(', ') + '.');
  }
  const nx = asks.concat(dones).map(it => { const g = dgOf(it); return g.nx ? { a:g.a || 'unopen', d:g.d || itKey(it), b:g.nx[0], s:g.nx[1] } : null; }).filter(Boolean);
  if (!nx.length && rest.length) nx.push({ a:'unopen', d:itKey(rest[rest.length - 1]), b:t('Открыть последнее', 'Open the latest'), s:snip(T(rest[rest.length - 1].x.text), 60) });
  const total = items.length;
  return `<section class="ag-dig" aria-label="${esc(t('Сводка Agent', 'Agent digest'))}">
      <div class="ag-dig-k">${ic('spark', 13)}<span>${t('Agent · сводка', 'Agent · digest')}</span><em>${t(`${total} ${hplural(total, 'сообщение', 'сообщения', 'сообщений')}`, `${total} ${total === 1 ? 'message' : 'messages'}`)}</em></div>
      ${ps.map(p => `<p>${p}</p>`).join('')}
      ${nx.length ? `<div class="nx-list" data-pkscope>${nx.slice(0, 2).map(x => `<button class="nx" data-a="${x.a}" data-d="${esc(x.d)}"><span class="nx-ar">${NX_IC}</span><span class="nx-tx"><b>${esc(x.b)}</b> ${esc(x.s)}</span></button>`).join('')}</div>` : ''}
    </section>`;
}
function cxGroupSum(g) {
  const asks = g.items.filter(it => it.x.dg && it.x.dg.k === 'ask'), dones = g.items.filter(it => it.x.dg && it.x.dg.k === 'done'), rest = g.items.filter(it => !it.x.dg);
  const out = [], ap = [...new Set(asks.map(it => it.x.p))].map(firstName), rp = [...new Set(rest.map(it => it.x.p))].map(firstName);
  if (ap.length) out.push(t(`${joinNames(ap)} ${ap.length === 1 ? 'ждёт' : 'ждут'} твоего ответа`, `${joinNames(ap)} ${ap.length === 1 ? 'is' : 'are'} waiting for your reply`));
  dones.forEach(it => out.push(cxPlain(dgOf(it).s)));
  if (rp.length) out.push(t(`${rp.length === 1 ? 'пишет' : 'пишут'} ${joinNames(rp)}`, `new from ${joinNames(rp)}`));
  return out.length ? `<div class="ug-sum">${ic('spark', 12)}<span>${esc(cap(out.join('; ')))}.</span></div>` : '';
}
function cxThSumHtml(m) {
  const reps = m.replies || [], n = reps.length, last = reps[n - 1];
  const ppl = [...new Set(reps.map(r => r.p))].map(p => p === 'yakov' ? t('ты', 'you') : firstName(p));
  const lines = [t(`${n} ${hplural(n, 'ответ', 'ответа', 'ответов')}, участвуют ${joinNames(ppl)}.`, `${n} ${n === 1 ? 'reply' : 'replies'} from ${joinNames(ppl)}.`)];
  if (m.agent) lines.push(T(m.agent));
  if (last) lines.push(t(`Последнее — ${firstName(last.p)}: «${snip(T(last.text), 110)}»`, `Latest — ${firstName(last.p)}: “${snip(T(last.text), 110)}”`));
  return `<div class="cx-thsum">${ic('spark', 13)}<div><b>${t('Agent · кратко', 'Agent · recap')}</b>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div>`;
}
function cxChanSum(c) {
  const today = c.msgs.filter(m => (m.d || 0) === 0 && m.p !== 'garry');
  const reps = c.msgs.flatMap(m => (m.replies || []).filter(r => (r.d != null ? r.d : (m.d || 0)) === 0));
  const ppl = [...new Set(today.concat(reps).map(x => x.p))];
  const asks = [...new Set(c.msgs.flatMap(flagsOf).filter(x => x.nw && x.dg && x.dg.k === 'ask').map(x => x.p))];
  const tasks = [...new Set(c.msgs.map(m => m.obj && m.obj.type === 'task' ? m.obj.id : null).filter(Boolean))].map(taskById).filter(Boolean);
  const notes = c.msgs.filter(m => m.agent && (m.d || 0) >= -1);
  const text = both(() => {
    const names = ppl.filter(p => p !== 'yakov').map(firstName).concat(ppl.includes('yakov') ? [t('ты', 'you')] : []);
    return [t(`Кратко по ${chLabel(c)} за сегодня: ${today.length} ${hplural(today.length, 'сообщение', 'сообщения', 'сообщений')} и ${reps.length} ${hplural(reps.length, 'ответ', 'ответа', 'ответов')}. Писали: ${joinNames(names)}.`,
      `${chLabel(c)} today: ${today.length} ${today.length === 1 ? 'message' : 'messages'} and ${reps.length} ${reps.length === 1 ? 'reply' : 'replies'} from ${joinNames(names)}.`)]
      .concat(asks.length ? [t(`Ждут твоего ответа: ${joinNames(asks.map(firstName))}.`, `Waiting for your reply: ${joinNames(asks.map(firstName))}.`)] : [])
      .concat(notes.map(m => '• ' + T(m.agent)))
      .concat(tasks.length ? [t('Связано: ', 'Linked: ') + tasks.map(x => x.key).join(', ') + '.'] : []).join('\n');
  });
  const at = nextAt();
  c.msgs.push({ p:'garry', time:hhmm(at), at, text, acts:tasks.slice(0, 2).map(x => ({ a:'opentask', d:x.id, label:[x.key + ' · ' + T(x.n), x.key] })) });
}

/* ---- composer: @ / # / slash autocomplete, formatting, edit last ---- */
const AC_INS = { chatmsg:1, threadreply:1, thvreply:1 };
const CMDS = [
  { k:'task', ru:'задача', en:'task', icon:'tasks', d:['Сделать задачу из текста', 'Turn text into a task'] },
  { k:'meet', ru:'встреча', en:'meeting', icon:'cal', d:['Запланировать встречу', 'Schedule a meeting'] },
  { k:'rem', ru:'напомнить', en:'remind', icon:'clock', d:['Напомнить позже', 'Remind me later'] },
  { k:'sum', ru:'кратко', en:'summary', icon:'spark', d:['Кратко о канале за сегодня', 'Channel recap for today'] },
];
let AC = null;
function acItems(kind, q) {
  q = q.toLowerCase();
  const c = cxChat(S.chatId), mem = c ? (c.type === 'ch' ? chMeta(c).members : [c.p]) : [];
  if (kind === '@') {
    const hit = names => !q || names.some(n => n.toLowerCase().split(/\s+/).some(w => w.startsWith(q)));
    const ppl = Object.keys(PEOPLE).filter(p => p !== 'yakov' && hit([PEOPLE[p][0], PEOPLE[p][1]])).sort((a, b) => mem.includes(b) - mem.includes(a));
    return (hit(['Agent', 'Агент']) ? [{ ins:'@Agent ', lead:`<span class="ci">${ic('spark', 12)}</span>`, label:'Agent', sub:t('ассистент', 'assistant') }] : [])
      .concat(ppl.map(p => ({ ins:'@' + firstName(p) + ' ', lead:`<span class="cx-avp">${noTip(av(p, 20))}<i class="pd ${presOf(p)}"></i></span>`, label:pn(p), sub:presLbl(presOf(p)) + (c && c.type === 'ch' && !mem.includes(p) ? t(' · вне канала', ' · outside channel') : '') }))).slice(0, 7);
  }
  if (kind === '#') return S.chats.filter(x => x.type === 'ch' && (!q || x.name.some(n => n.toLowerCase().startsWith(q)))).slice(0, 7)
    .map(x => ({ ins:'#' + T(x.name) + ' ', lead:`<span class="ci">${ic('hash', 12)}</span>`, label:T(x.name), sub:chMeta(x).topic ? T(chMeta(x).topic) : T(x.desc || ['', '']) }));
  return CMDS.filter(x => !q || x.ru.startsWith(q) || x.en.startsWith(q)).map(x => ({ cmd:x.k, ins:'/' + t(x.ru, x.en) + ' ', lead:`<span class="ci">${ic(x.icon, 12)}</span>`, label:'/' + t(x.ru, x.en), sub:T(x.d) }));
}
function acRender() {
  let box = document.getElementById('cxac');
  if (!AC || !AC.items.length) { if (box) box.remove(); if (AC) { AC.el.setAttribute('aria-expanded', 'false'); AC.el.removeAttribute('aria-activedescendant'); } return; }
  const host = AC.el.closest('.cin'); if (!host) return;
  if (!box || box.parentElement !== host) { if (box) box.remove(); box = document.createElement('div'); box.id = 'cxac'; box.className = 'cx-ac'; box.setAttribute('role', 'listbox'); host.appendChild(box); }
  const head = { '@':t('Упомянуть', 'Mention'), '#':t('Канал', 'Channel'), '/':t('Команды', 'Commands') }[AC.kind];
  box.setAttribute('aria-label', head);
  box.innerHTML = `<div class="cx-ac-h">${head}<span>↑↓ · Enter</span></div>` + AC.items.map((it, i) => `<button class="cx-ac-it ${i === AC.sel ? 'on' : ''}" id="cxac-${i}" role="option" aria-selected="${i === AC.sel}" data-a="cxac" data-d="${i}" tabindex="-1">${it.lead}<b>${esc(it.label)}</b><span>${esc(it.sub)}</span></button>`).join('');
  AC.el.setAttribute('aria-expanded', 'true'); AC.el.setAttribute('aria-controls', 'cxac'); AC.el.setAttribute('aria-activedescendant', 'cxac-' + AC.sel);
  const on = box.querySelector('.on'); if (on) on.scrollIntoView({ block:'nearest' });
}
function acUpdate(el) {
  const v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart, before = v.slice(0, pos);
  let m, kind = null, q = '';
  if ((m = /(?:^|\s)@([\p{L}\d_-]{0,24})$/u.exec(before))) { kind = '@'; q = m[1]; }
  else if ((m = /(?:^|\s)#([\p{L}\d_-]{0,24})$/u.exec(before))) { kind = '#'; q = m[1]; }
  else if (el.dataset.in === 'chatmsg' && (m = /^\/([\p{L}]{0,16})$/u.exec(before))) { kind = '/'; q = m[1]; }
  if (!kind) { acClose(); return; }
  const same = AC && AC.el === el && AC.kind === kind && AC.q === q;
  const items = acItems(kind, q);
  AC = { el, kind, q, start:pos - q.length - 1, end:pos, items, sel:same ? Math.min(AC.sel, Math.max(0, items.length - 1)) : 0 };
  acRender();
}
function acClose() {
  if (AC) { AC.el.setAttribute('aria-expanded', 'false'); AC.el.removeAttribute('aria-activedescendant'); }
  AC = null; const b = document.getElementById('cxac'); if (b) b.remove();
}
function acPick(i) {
  const it = AC && AC.items[i]; if (!it) return;
  const el = AC.el, v = el.value, st = AC.start, en = AC.end;
  acClose();
  if (it.cmd === 'sum') { el.value = ''; cxCommand('sum', ''); return; }
  el.value = v.slice(0, st) + it.ins + v.slice(en);
  const p = st + it.ins.length; el.focus(); el.setSelectionRange(p, p);
}
function cxWrap(el, mk0) {
  const s = el.selectionStart, e = el.selectionEnd, v = el.value, sel = v.slice(s, e);
  el.value = v.slice(0, s) + mk0 + sel + mk0 + v.slice(e);
  if (sel) el.setSelectionRange(s, e + 2); else el.setSelectionRange(s + 1, s + 1);
}
function cxEditStart(idx) { cxEditBegin(S.chatId, idx, -1); }
function cxCommand(k, text) {
  const c = cxChat(S.chatId), anchor = $('#chatin'); if (!c || !anchor) return;
  const at = { up:true, alignLeft:true };
  if (k === 'task') cxOpen('task', anchor, Object.assign(cxTaskDraft(c, -1, text), at));
  else if (k === 'meet') cxOpen('meet', anchor, Object.assign(cxMeetDraft(c, -1, text), at));
  else if (k === 'rem') cxOpen('rem', anchor, Object.assign({ c:c.id, idx:-1, text:text || T(c.type === 'ch' ? ['Вернуться в ' + chLabel(c), 'Get back to ' + chLabel(c)] : ['Ответить: ' + pn(c.p), 'Reply to ' + pn(c.p)]) }, at));
  else if (k === 'sum') { cxChanSum(c); render(); const b = $('#chatmsgs'); if (b) b.scrollTop = b.scrollHeight; const i = $('#chatin'); if (i) i.focus(); }
}
/* the channel composer submit: edit mode saves, a known slash command runs; anything else is a regular message */
function cxSubmit(v) {
  if (S.cxEdit && !(S.cxEdit.ri >= 0) && S.cxEdit.cid !== S.chatId) S.cxEdit = null;
  if (S.cxEdit && !(S.cxEdit.ri >= 0)) {
    const m = cxMsg(S.cxEdit.cid, S.cxEdit.idx); S.cxEdit = null;
    if (m && v && v !== T(m.text)) { m.text = [v, v]; m.edited = true; }
    render(); return true;
  }
  const mm = /^\/(\S+)\s*([\s\S]*)$/.exec(v);
  const cmd = mm && CMDS.find(x => x.ru === mm[1].toLowerCase() || x.en === mm[1].toLowerCase());
  if (cmd) { cxCommand(cmd.k, mm[2].trim()); return true; }
  return false;
}

/* ---- events ---- */
document.addEventListener('pointerdown', e => {
  if (e.target.closest && e.target.closest('.cx-ac')) e.preventDefault();
  if (CX && !cxPop.contains(e.target) && !(CX.anchor && CX.anchor.contains(e.target))) cxClose(false);
}, true);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, d = el.dataset.d;
  if (CX && cxPop.contains(el) && !a.startsWith('cx')) { cxClose(false); return; }
  if (!a.startsWith('cx')) return;
  const c = cxChat(S.chatId), anchor = CX && cxPop.contains(el) ? CX.anchor : el;
  switch (a) {
    case 'cxrx': {
      const from = CX && CX.kind === 'rxpick', data = from ? CX.data : null, host = el.closest('[data-cx]');
      const ref = data && data.cid ? data : (host ? cxParseRef(host.dataset.cx) : null);
      const em = String(d).includes('|') ? d.split('|').pop() : d;
      if (from) cxClose(true);
      if (ref) cxReact(ref.cid, ref.idx, em, ref.ri == null ? -1 : ref.ri);
      break;
    }
    case 'cxpick': {
      const host = el.closest('[data-cx]');
      const ref = (host && cxParseRef(host.dataset.cx)) || { cid:S.chatId, idx:+d, ri:-1 };
      cxOpen('rxpick', el, ref);
      break;
    }
    case 'cxmore': {
      const M = window.GARRY_MENU;
      if (M && M.justClosed(el)) break;
      const host = el.closest('[data-cx]'); if (!host) break;
      cxOpenMsgMenu(host.dataset.cx, el.getBoundingClientRect(), { target:host, opener:el, keyboard:e.detail === 0 });
      break;
    }
    case 'cxrem': if (c) cxOpen('rem', anchor, { c:c.id, idx:+d }); break;
    case 'cxtask': if (c && c.msgs[+d]) cxOpen('task', anchor, cxTaskDraft(c, +d)); break;
    case 'cxmeet': if (c && c.msgs[+d]) cxOpen('meet', anchor, cxMeetDraft(c, +d)); break;
    case 'cxset': {
      if (!CX) break;
      const i = d.indexOf(':'), k = d.slice(0, i), v = d.slice(i + 1);
      if (k === 'who') { const w = CX.data.who, j = w.indexOf(v); if (v !== 'yakov') { if (j >= 0) w.splice(j, 1); else w.push(v); } }
      else CX.data[k] = k === 'day' || k === 'slot' ? +v : v;
      cxRefill(el); break;
    }
    case 'cxclose': cxClose(true); break;
    case 'cxtaskok': cxTaskCreate(); break;
    case 'cxmeetok': cxMeetCreate(); break;
    case 'cxpin': {
      const host = el.closest('[data-cx]');
      const ref = host ? cxParseRef(host.dataset.cx) : null;
      if (!ref && !c) break;
      cxTogglePin(ref ? ref.cid : S.chatId, ref ? ref.idx : +d);
      break;
    }
    case 'cxcopy': {
      if (CX) cxClose(true);
      const host = el.closest('[data-cx]');
      const ref = (host && cxParseRef(host.dataset.cx)) || { cid:S.chatId, idx:+d, ri:-1 };
      cxCopyLink(ref.cid, ref.idx, ref.ri);
      break;
    }
    case 'cxedit': cxClose(false); cxEditBegin(S.chatId, +d, -1); break;
    case 'cxhdr': if (c) cxOpen(d, el, { c:c.id }); break;
    case 'cxopenmsg': cxClose(false); openAt(S.chatId, +d, false); break;
    case 'cxthsum': { const k = S.chatThread ? S.chatThread.chatId + ':' + S.chatThread.idx : null; S.thSum = S.thSum === k ? null : k; render(); break; }
    case 'cxsrc': { const r = pkChatRef(d); if (r) openAt(r.c.id, r.idx, false); break; }
    case 'cxac': acPick(+d); break;
    case 'cxremset': cxRemSet(d); break;
    case 'cxremsnooze': cxOpen('rem', el, { remId:d }); break;
    case 'cxremdone': { const r = S.rem.find(x => x.id === d); if (!r) break; S.remLast = { k:'edit', r, at:r.at, done:r.done }; r.done = !r.done; render(); toast(r.done ? t('Напоминание выполнено', 'Reminder done') : t('Напоминание вернулось', 'Reminder restored'), { a:'cxremundo', label:t('Отменить', 'Undo') }); break; }
    case 'cxremdel': { const i = S.rem.findIndex(x => x.id === d); if (i < 0) break; S.remLast = { k:'del', r:S.rem[i], i }; S.rem.splice(i, 1); render(); toast(t('Напоминание удалено', 'Reminder removed'), { a:'cxremundo', label:t('Отменить', 'Undo') }); break; }
    case 'cxremopen': { const r = S.rem.find(x => x.id === d); if (!r) break; if (r.idx >= 0) openAt(r.c, r.idx, r.ri >= 0); else openChat(r.c); break; }
    case 'cxremundo': {
      const u = S.remLast; S.remLast = null; if (!u) break;
      if (u.k === 'add') S.rem = S.rem.filter(x => x !== u.r);
      else if (u.k === 'del') S.rem.splice(Math.min(u.i, S.rem.length), 0, u.r);
      else { u.r.at = u.at; u.r.done = u.done; }
      $('#toast').classList.remove('show'); render(); break;
    }
    case 'cxundo': {
      const u = S.cxLast; S.cxLast = null; if (!u) break;
      if (u.k === 'task') { S.tasks = S.tasks.filter(x => x.id !== u.id); S.fresh.delete(u.id); S.badge = Math.max(0, S.badge - 1); }
      else S.userEvents = S.userEvents.filter(x => x.id !== u.id);
      if (u.m) u.m.links = (u.m.links || []).filter(l => l.id !== u.id);
      if (u.note) { const c2 = cxChat(u.c); if (c2) c2.msgs = c2.msgs.filter(x => x !== u.note); }
      if (S.drawer === u.id || S.calEvent === u.id) { S.drawer = null; S.calEvent = null; }
      $('#toast').classList.remove('show'); render(); break;
    }
  }
});
document.addEventListener('keydown', e => {
  const tg = e.target;
  if (e.isComposing || e.keyCode === 229) return;
  if (CX) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cxClose(true); return; }
    if (cxPop.contains(tg)) { cxPopKeys(e); return; }
  }
  if (AC && tg === AC.el && AC.items.length) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); AC.sel = (AC.sel + (e.key === 'ArrowDown' ? 1 : -1) + AC.items.length) % AC.items.length; acRender(); return; }
    if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); acPick(AC.sel); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); acClose(); return; }
  }
  const field = tg && tg.dataset && AC_INS[tg.dataset.in];
  if (field && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && CX_FMT[e.code]) { e.preventDefault(); e.stopImmediatePropagation(); cxWrap(tg, CX_FMT[e.code]); return; }
  if (tg && tg.id === 'chatin') {
    if (e.key === 'ArrowUp' && !tg.value && !S.cxEdit && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
      const c = cxChat(S.chatId), m = c && cxLastMine(c);
      if (m) { e.preventDefault(); cxEditStart(c.msgs.indexOf(m)); }
      return;
    }
    if (e.key === 'Escape' && S.cxEdit && !(S.cxEdit.ri >= 0)) { e.preventDefault(); e.stopImmediatePropagation(); S.cxEdit = null; tg.value = ''; render(); return; }
  }
  if (tg && tg.id === 'thin' && e.key === 'Escape' && S.cxEdit && S.cxEdit.ri >= 0) { e.preventDefault(); e.stopImmediatePropagation(); S.cxEdit = null; tg.value = ''; render(); return; }
  if (!tg || !tg.closest) return;
  if (tg.classList.contains('cmsg') && tg.closest('#chatmsgs') && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.metaKey && !e.ctrlKey) {
    const all = [...document.querySelectorAll('#chatmsgs .cmsg')], n = all[all.indexOf(tg) + (e.key === 'ArrowDown' ? 1 : -1)];
    if (n) { e.preventDefault(); n.focus(); n.scrollIntoView({ block:'nearest' }); }
    return;
  }
  if (tg.classList.contains('cmsg') && tg.closest('#chatmsgs') && e.key === 'Tab' && !e.shiftKey) {
    const f = tg.querySelector('.c-tb [tabindex="0"]'); if (f) { e.preventDefault(); f.focus(); }
    return;
  }
  const bar = tg.closest('.c-tb');
  if (bar && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
    const bs = [...bar.querySelectorAll('button')], i = bs.indexOf(tg);
    const n = e.key === 'Home' ? bs[0] : e.key === 'End' ? bs[bs.length - 1] : bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length];
    e.preventDefault(); if (n) n.focus(); return;
  }
  if (bar && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tg.closest('.cmsg').focus(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && tg.classList.contains('rm-row')) { e.preventDefault(); tg.click(); }
}, true);
function cxPopKeys(e) {
  const tg = e.target, k = e.key;
  const fs = [...cxPop.querySelectorAll('button:not([disabled]), input')];
  if (k === 'Tab') { const i = fs.indexOf(tg); if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); } e.stopImmediatePropagation(); return; }
  if (k === 'Enter' && tg.tagName === 'INPUT') { e.preventDefault(); e.stopImmediatePropagation(); const p = cxPop.querySelector('.btn.pri'); if (p && !p.disabled) p.click(); return; }
  if (!/^Arrow/.test(k)) return;
  const grid = tg.closest('.cx-rxg');
  let n = null;
  if (grid) { const g = [...grid.children], i = g.indexOf(tg); n = g[i + ({ ArrowRight:1, ArrowLeft:-1, ArrowDown:6, ArrowUp:-6 })[k]]; }
  else if (tg.classList.contains('cx-chip') && (k === 'ArrowRight' || k === 'ArrowLeft')) { const g = [...tg.parentElement.children], i = g.indexOf(tg); n = g[i + (k === 'ArrowRight' ? 1 : -1)]; }
  else if (k === 'ArrowDown' || k === 'ArrowUp') { const g = [...cxPop.querySelectorAll('.cx-mi, .cx-row[data-a], .cx-rowm')], i = g.indexOf(tg); n = g[(i + (k === 'ArrowDown' ? 1 : -1) + g.length) % g.length]; }
  if (n) { e.preventDefault(); e.stopImmediatePropagation(); n.focus(); }
}
document.addEventListener('input', e => {
  const tg = e.target; if (!tg.dataset) return;
  if (tg.dataset.cxin && CX) { CX.data[tg.dataset.cxin] = tg.value; return; }
  if (AC_INS[tg.dataset.in]) acUpdate(tg);
});
/* the toolbar sits above the message; near the top edge of the scroller it drops inside so it never gets clipped */
const cxTbFit = e => {
  const m = e.target.closest && e.target.closest('#chatmsgs .cmsg'); if (!m) return;
  const sc = m.closest('#chatmsgs'); m.classList.toggle('tb-in', m.getBoundingClientRect().top - sc.getBoundingClientRect().top < 20);
};
document.addEventListener('pointerover', cxTbFit);
/* a message focused after a mouse action keeps its toolbar only while hovered; keyboard focus always shows it */
document.addEventListener('pointerdown', () => { document.documentElement.dataset.input = 'mouse'; }, true);
document.addEventListener('keydown', e => { if (!['Meta', 'Control', 'Alt', 'Shift'].includes(e.key)) document.documentElement.dataset.input = 'kb'; }, true);
document.addEventListener('focusin', cxTbFit);
document.addEventListener('compositionend', e => { if (e.target.dataset && AC_INS[e.target.dataset.in]) acUpdate(e.target); });
document.addEventListener('focusout', e => { if (AC && e.target === AC.el) setTimeout(() => { if (AC && document.activeElement !== AC.el) acClose(); }, 0); });
document.addEventListener('scroll', e => { if (CX && !cxPop.contains(e.target)) cxPlace(); }, true);
window.addEventListener('resize', () => { if (CX) cxPlace(); });
/* render() replaces #view: re-anchor the popover to the fresh control or close it */
new MutationObserver(() => {
  if (!CX) return;
  const n = document.querySelector(CX.sel); if (!n) { cxClose(false); return; }
  CX.anchor = n; const h = n.closest('.cmsg'); if (h) h.classList.add('cx-act');
  if (n.hasAttribute('aria-haspopup')) n.setAttribute('aria-expanded', 'true');
  cxPlace();
}).observe(document.getElementById('view'), { childList:true });

/* ---------- macOS Spotlight Search ---------- */
function spotItems() {
  const q = S.spotQ.trim().toLowerCase();
  const tab = S.spotTab;
  const items = [];
  if (tab === 'all' || tab === 'tasks') {
    S.tasks.forEach(x => {
      const title = T(x.n), sub = `${x.key} · ${T(PROJ[x.proj])} · ${dueLabel(x.day, x.st === 'done')}`;
      if (!q || (title + ' ' + sub + ' ' + x.tags.join(' ')).toLowerCase().includes(q)) {
        items.push({ grp:t('Задачи','Tasks'), icn:'tasks', title, sub, meta:x.key, bm:['task', x.id], pk:['task', x.id] });
      }
    });
  }
  if ((tab === 'all' || tab === 'files') && MOD.fullTree) {
    const walkDocs = (nodes, path) => nodes.forEach(n => {
      if (n.type === 'folder') walkDocs(n.children || [], path.concat(T(n.name)));
      else {
        const title = T(n.name), sub = path.join(' / ');
        if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
          items.push({ grp:t('Файлы','Files'), icn:n.kind === 'sheet' ? 'xls' : 'doc', title, sub, meta:T(n.upd || ['','']), bm:['doc', n.id], pk:['doc', n.id] });
        }
      }
    });
    walkDocs(MOD.fullTree(S), []);
  }
  if ((tab === 'all' || tab === 'cal') && MOD.EVENTS0) {
    /* nearest first: what is next, then the latest past meetings */
    let calN = 0;
    MOD.EVENTS0.concat(S.userEvents || []).sort((a, b) => { const x = evAbs(a) - HOME_ABS, y = evAbs(b) - HOME_ABS; return (x < 0) - (y < 0) || (x < 0 ? y - x : x - y); }).forEach(ev => {
      const dl = MOD.dTxt ? MOD.dTxt(MOD.evKey(ev), 'short') : t(ev.d + ' нояб.', 'Nov ' + ev.d);
      const title = T(ev.title), sub = `${dl} · ${T(ev.agenda || ['',''])}`;
      if ((!q || (title + ' ' + sub).toLowerCase().includes(q)) && (tab !== 'all' || calN < 5)) {   /* in «Все» the calendar shows its five nearest matches so other groups keep their room */
        calN++;
        items.push({ grp:t('Календарь','Calendar'), icn:'cal', title, sub, meta:dl, bm:['ev', ev.id], pk:['ev', ev.id] });
      }
    });
  }
  if (tab === 'all' || tab === 'mail') {
    MAILS.filter(m => m.tab === 'imp').forEach(m => {
      const title = T(m.subj), sub = `${mfrom(m)} — ${T(m.prev)}`;
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Почта','Mail'), icn:'mail', title, sub, meta:typeof m.time === 'string' ? m.time : T(m.time), bm:['mail', m.id], pk:['mail', m.id] });
      }
    });
  }
  if (tab === 'all' || tab === 'chat') {
    S.chats.forEach(c => {
      const title = c.type === 'ch' ? '#' + T(c.name) : pn(c.p);
      const last = c.msgs[c.msgs.length - 1];
      const sub = last ? T(last.text) : '';
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Чаты','Chats'), icn:c.type === 'ch' ? 'hash' : 'chat', title, sub, meta:last ? last.time : '', pk:['chan', c.id] });
      }
    });
  }
  if (tab === 'all' || tab === 'calls') {
    (MOD.CALLS_LIST || []).forEach(c => {
      const title = T(c.title), sub = `${T(c.date)} · ${T(c.durLabel)} · ${t('Транскрипт и итоги','Transcript & summary')}`;
      if (!q || (title + ' ' + sub).toLowerCase().includes(q)) {
        items.push({ grp:t('Звонки','Calls'), icn:'phone', title, sub, meta:c.time, bm:['call', c.id], pk:['call', c.id] });
      }
    });
    UTT.forEach(u => {
      const txt = T(u.text);
      if (q && (txt + ' ' + pn(u.p)).toLowerCase().includes(q)) {
        items.push({ grp:t('Звонки и транскрипт','Calls & transcript'), icn:'phone', title:`${pn(u.p)} · ${fmt(u.ts)}`, sub:txt, meta:fmt(u.ts), pk:['call', 'standup'], pkTs:u.ts });
      }
    });
  }
  if (q) {
    items.unshift({
      grp:'Agent', icn:'spark',
      title:t(`Спросить Agent: «${S.spotQ.trim()}»`, `Ask Agent: "${S.spotQ.trim()}"`),
      sub:t('Ответит с учётом звонков, задач, почты, файлов и чатов','Answers across calls, tasks, mail, files and chats'),
      meta:'↵',
      run:() => { const qv = S.spotQ.trim(); S.spotOpen = false; nav({ garryOpen:true }); ask(qv); }
    });
  }
  /* an object result opens over the current view; ↑/↓ in the drawer walk the results */
  const out = items.slice(0, 14), keys = out.filter(i => i.pk && !i.pkTs).map(i => pkKey(i.pk[0], i.pk[1]));
  out.forEach(i => { if (i.pk) i.run = () => { S.spotOpen = false; viewObj(i.pk[0], i.pk[1], { ts:i.pkTs, scope:keys.length > 1 ? keys : null }); }; });
  /* quick action: the tour. On top when the query asks for it, otherwise the last row (never the preselected one) */
  if (tab === 'all' && window.GARRY_TOUR) {
    const act = { grp:t('Быстрые действия','Quick actions'), icn:'spark', title:t('Показать тур','Show the tour'), sub:t('Короткий обзор разделов Garry','A short walkthrough of Garry'), meta:'',
      run:() => { openSpot(false); setTimeout(() => window.GARRY_TOUR.start(), 80); } };
    const hit = /тур|tour|онбординг|onboard|обзор|помощь|help/i.test(q);
    if (hit) out.unshift(act); else if (!q) out.push(act);
  }
  return out;
}
/* the dialog shell is built once per open; typing, ↑/↓, tabs and global re-renders only patch the tab states and diff the list by key,
   so the input keeps focus, caret and IME composition, the list keeps its scroll, and nothing replays the pop animation */
let spotNow = [], spotPrev = null, spotPtr = [-1, -1];
const spotTpl = document.createElement('template');
const spotKey = it => it.pk ? it.pk[0] + ':' + it.pk[1] + (it.pkTs != null ? '@' + it.pkTs : '') : it.grp + '|' + it.title;
function spotRowHtml(it) {
  return `<button class="spot-item" data-a="spotpick"><span class="sic">${ic(it.icn, 14)}</span><span class="stxt"><b>${esc(it.title)}</b><span>${esc(it.sub)}</span></span><span class="sm">${esc(it.meta)}</span>${it.bm ? bmBtn(it.bm[0], it.bm[1], 'spot-bm', 14).replace('<button', '<span role="button" tabindex="-1"').replace('</button>', '</span>') : ''}</button>`;
}
function spotSyncList(list, items) {
  const old = new Map();
  for (const el of list.children) old.set(el.dataset.k, el);
  const want = [], used = new Set();
  const node = (key, html) => {
    let k = key, n = 1; while (used.has(k)) k = key + '#' + (++n);
    used.add(k);
    let el = old.get(k);
    if (!el || el._h !== html) { spotTpl.innerHTML = html; el = spotTpl.content.firstElementChild; el._h = html; el.dataset.k = k; }
    want.push(el); return el;
  };
  let lastGrp = null;
  items.forEach((it, idx) => {
    if (it.grp !== lastGrp) { lastGrp = it.grp; node('g:' + it.grp, `<div class="spot-grp">${esc(it.grp)}</div>`); }
    const el = node(spotKey(it), spotRowHtml(it));
    if (el.dataset.d !== String(idx)) el.dataset.d = idx;
  });
  if (!items.length) node('empty', `<div class="spot-empty">${t('Ничего не найдено — попробуйте «Northpeak», «Дана», «Смета» или «GAR-142»','Nothing found — try "Northpeak", "Dana", "Estimate", or "GAR-142"')}</div>`);
  const keep = new Set(want);
  [...list.children].forEach(el => { if (!keep.has(el)) el.remove(); });   /* drop stale rows first so reused ones are not shuffled */
  let ref = list.firstChild;
  want.forEach(el => { if (el === ref) ref = ref.nextSibling; else list.insertBefore(el, ref); });
}
/* move the highlight without touching the markup; `scroll` keeps the row (and its group title) inside the list */
function spotSetSel(idx, scroll) {
  const list = $('#spotlist'); if (!list) return;
  S.spotIdx = idx;
  let row = null;
  for (const el of list.children) { const on = el.dataset.d === String(idx); if (on) row = el; if (el.classList.contains('spot-item')) el.classList.toggle('sel', on); }
  if (!row || !scroll) return;
  const lr = list.getBoundingClientRect(), r = row.getBoundingClientRect(), p = row.previousElementSibling;
  const top = p && p.classList.contains('spot-grp') ? p.getBoundingClientRect().top : r.top;
  if (idx === 0) list.scrollTop = 0;
  else if (top < lr.top + 8) list.scrollTop += top - lr.top - 8;
  else if (r.bottom > lr.bottom - 8) list.scrollTop += r.bottom - lr.bottom + 8;
}
/* the single pill under the active tab: transform + width only (no layout), instant on open / resize, a short slide on a switch */
function spotPlaceInd(still) {
  const row = $('.spot-tabs'), ind = row && row.querySelector('.spot-ind'), b = row && row.querySelector('button.on');
  if (!ind || !b || !b.offsetWidth) return;
  if (still) ind.classList.add('still');
  ind.style.transform = `translateX(${b.offsetLeft}px)`; ind.style.width = b.offsetWidth + 'px';
  /* a narrow row scrolls sideways to keep the active tab in view: instant, never the page, never the dialog */
  const l = b.offsetLeft - 6, r = b.offsetLeft + b.offsetWidth + 6;
  if (l < row.scrollLeft) row.scrollLeft = Math.max(0, l); else if (r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth;
  if (still) { void ind.offsetWidth; ind.classList.remove('still'); }
}
function spotSetTab(k) {
  if (!k || k === S.spotTab) return;
  S.spotTab = k; S.spotIdx = 0; renderSpot();
  const l = $('#spotlist'); if (l) l.scrollTop = 0;
}
window.addEventListener('resize', () => { if (S.spotOpen) spotPlaceInd(true); });
function renderSpot() {
  const wrap = $('#spot'); if (!wrap) return;
  wrap.classList.toggle('open', S.spotOpen);
  if (wrap.getAttribute('aria-hidden') !== String(!S.spotOpen)) wrap.setAttribute('aria-hidden', String(!S.spotOpen));
  if (!S.spotOpen) { if (wrap.firstChild) wrap.innerHTML = ''; spotNow = []; return; }
  const items = spotNow = spotItems();
  S.spotIdx = Math.max(0, Math.min(S.spotIdx, Math.max(0, items.length - 1)));
  const tabs = [['all', t('Всё','All')], ['tasks', t('Задачи','Tasks')], ['files', t('Файлы','Files')], ['cal', t('Календарь','Calendar')], ['mail', t('Почта','Mail')], ['chat', t('Чаты','Chats')], ['calls', t('Звонки','Calls')]];
  let fresh = false;
  if (!wrap.querySelector('#spotin')) {
    fresh = true;
    wrap.innerHTML = `
    <div class="spot" role="dialog" aria-label="${esc(t('Поиск','Search'))}">
      <div class="spot-in">
        ${ic('search', 18)}
        <input id="spotin" value="${esc(S.spotQ)}" placeholder="${esc(t('Поиск по звонкам, задачам, файлам, календарю, почте и чатам...','Search calls, tasks, files, calendar, mail, chats...'))}" autocomplete="off">
        <span class="spot-kbd">ESC</span>
      </div>
      <div class="spot-tabs"><i class="spot-ind still"></i>${tabs.map(([k, l]) => `<button data-a="spottab" data-d="${k}" data-l="${esc(l)}" tabindex="-1">${l}</button>`).join('')}</div>
      <div class="spot-list" id="spotlist"></div>
      <div class="spot-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> ${t('навигация','navigate')}</span>
        <span><kbd>↵</kbd> ${t('открыть','open')} · <kbd>⌘B</kbd> ${t('в избранное','favorite')} · <kbd>⌘K</kbd> ${t('поиск','search')}</span>
      </div>
    </div>`;
  }
  wrap.querySelectorAll('.spot-tabs button').forEach(b => { const on = b.dataset.d === S.spotTab; if (b.classList.contains('on') !== on) b.classList.toggle('on', on); });
  spotPlaceInd(fresh);
  spotSyncList($('#spotlist'), items);
  spotSetSel(S.spotIdx, false);
  const inp = $('#spotin');
  if (inp && fresh) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
/* where focus returns to when the dialog closes (the rail button is re-rendered on open, so find it again by id / data-a) */
function spotFocusBack() {
  const p = spotPrev; spotPrev = null; if (!p) return;
  let el = p.el;
  if (!el.isConnected && p.sel) el = document.querySelector(p.sel);
  if (el && el.isConnected && (!document.activeElement || document.activeElement === document.body)) el.focus({ preventScroll:true });
}
function openSpot(open) {
  if (open && !S.spotOpen) {
    const a = document.activeElement;
    if (a && a !== document.body && a.closest) {
      const host = a.closest('#rail, #tb, #sb, #gp, #view, #drawer'), a2 = a.dataset && a.dataset.a;
      spotPrev = { el:a, sel:a.id ? '#' + a.id : host && a2 ? '#' + host.id + ' [data-a="' + a2 + '"]' : null };
    } else spotPrev = null;
  }
  S.spotOpen = open;
  if (open) { S.spotIdx = 0; S.overlay = null; }
  renderRail();
  renderSpot();
  renderOverlay();
  if (!open) spotFocusBack();
}
(function spotPointer() {
  const wrap = $('#spot'); if (!wrap) return;
  /* clicks on rows and tabs keep focus in the input (typing continues, the caret stays) */
  wrap.addEventListener('mousedown', e => { if (e.target.closest('.spot-item, .spot-tabs button')) e.preventDefault(); });
  /* the pointer moves the highlight only when it really moves: a list that changes under a still cursor, or a scroll
     driven by ↑/↓, does not steal the keyboard selection */
  wrap.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || (e.clientX === spotPtr[0] && e.clientY === spotPtr[1])) return;
    spotPtr = [e.clientX, e.clientY];
    const row = e.target.closest && e.target.closest('.spot-item');
    if (row && row.dataset.d !== String(S.spotIdx)) spotSetSel(+row.dataset.d, false);
  });
})();
function openChat(id) {
  const ch = S.chats.find(c => c.id === id);
  if (ch) { ch.msgs.forEach(readThread); recount(); }
  S.chatThread = null;
  nav({ section:'chat', chatView:'chan', chatId:id, drawer:null, mailOpen:null, calEvent:null, garryOpen:false });
  setTimeout(() => { const b = $('#chatmsgs'); if (b) b.scrollTop = b.scrollHeight; }, 0);
}
function openDoc(id) {
  const f = MOD.findNode && MOD.findNode(S, id);
  const patch = { section:'files', fileId:id, drawer:null, mailOpen:null, calEvent:null, overlay:null };
  if (f && !f.parent) patch.folderId = null;   /* a root file means «Создать» targets the root */
  if (f && f.parent) { patch.folderId = f.parent.id; if (MOD.pathTo) MOD.pathTo(S, f.parent.id).forEach(n => { if (n.type === 'folder') S.openFolders[n.id] = true; }); }
  nav(patch);
}
function openEvent(id) {
  const ev = MOD.EVENTS0 && MOD.EVENTS0.concat(S.userEvents || []).find(e => e.id === id);
  nav(Object.assign({ section:'cal', calEvent:id, drawer:null, mailOpen:null, garryOpen:false, overlay:null }, ev && MOD.calPatch ? MOD.calPatch(S, MOD.evKey(ev)) : {}));
}
function openCall(id) {
  setPlay(false);
  nav({ section:'calls', callId:id, cur:0, drawer:null, mailOpen:null, calEvent:null, garryOpen:S.settings.auto !== false, overlay:null });
}

/* ---------- in-place drawers ----------
   An object opened away from its home section shows in the shared drawer over the current view:
   S.drawer (task) · S.calEvent (meeting) · S.peek { type, id, ts?, sum? } (mail · doc · call · msg · thr · chan).
   The section, scroll, selection and tab stay as they are; «Открыть в разделе» is the only jump.
   S.pkScope = keys of the list the drawer was opened from (↑/↓ walk it) · S.pkStack = drawers underneath (the back arrow). */
const PK_HOME = { task:'tasks', ev:'cal', mail:'mail', doc:'files', call:'calls', msg:'chat', thr:'chat', chan:'chat' };
const PK_ACT = { opentask:'task', calev:'ev', mopen:'mail', fdoc:'doc', chatopen:'chan', srccall:'call', callsum:'call' };
const pkKey = (type, id) => type + '|' + id;
const pkSplit = k => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; };
const pkEvent = id => (MOD.EVENTS0 || []).concat(S.userEvents || []).find(e => e.id === id) || null;
function pkChatRef(id) { const i = id.lastIndexOf(':'); const c = S.chats.find(x => x.id === id.slice(0, i)); const idx = +id.slice(i + 1), m = c && c.msgs[idx]; return c && m ? { c, m, idx } : null; }
function pkOk(type, id) {
  if (type === 'task') return !!taskById(id);
  if (type === 'ev') return !!pkEvent(id);
  if (type === 'mail') return MAILS.some(m => m.id === id);
  if (type === 'doc') { const f = MOD.findNode && MOD.findNode(S, id); return !!(f && f.node.type !== 'folder'); }
  if (type === 'call') return !!(MOD.CALLS_LIST || []).some(c => c.id === id);
  if (type === 'msg' || type === 'thr') return !!pkChatRef(id);
  if (type === 'chan') return S.chats.some(c => c.id === id);
  return false;
}
const pkCur = () => S.drawer ? { type:'task', id:S.drawer } : S.calEvent ? { type:'ev', id:S.calEvent } : S.peek ? { type:S.peek.type, id:S.peek.id, ts:S.peek.ts, sum:S.peek.sum } : null;
function pkSet(c) {
  S.drawer = null; S.calEvent = null; S.peek = null;
  if (c.type === 'task') S.drawer = c.id;
  else if (c.type === 'ev') { S.calEvent = c.id; const ce = pkEvent(c.id); if (ce && MOD.calPatch) Object.assign(S, MOD.calPatch(S, MOD.evKey(ce))); }   /* the meeting's date becomes the selected date; the section and view stay */
  else S.peek = { type:c.type, id:c.id, ts:c.ts == null ? null : c.ts, sum:!!c.sum };
  S.pkScope = c.scope || null; S.drPop = null; S.addingSub = false; S._pkFresh = true;
}
/* key of the object a clickable element opens (null when it opens none) */
function pkKeyOf(n) {
  const a = n.dataset.a, d = n.dataset.d;
  if (a === 'bmopen') return d;
  if (!PK_ACT[a]) return null;
  return pkKey(PK_ACT[a], PK_ACT[a] === 'call' && a === 'srccall' ? 'standup' : d);
}
/* the list a click came from: every object-opening element inside the nearest [data-pkscope] box */
function pkScopeOf(el) {
  const box = el.closest('[data-pkscope]'); if (!box) return null;
  const keys = [];
  box.querySelectorAll('[data-a]').forEach(n => { const k = pkKeyOf(n); if (!k) return; const [ty, id] = pkSplit(k); if (!keys.includes(k) && pkOk(ty, id)) keys.push(k); });
  return keys.length > 1 ? keys : null;
}
/* open an object: over the current view when it lives elsewhere, in its own section when we are already there */
function viewObj(type, id, o) {
  o = o || {};
  if (!o.peek && S.section === PK_HOME[type]) { pkGo(type, id, o); return; }
  if (!pkOk(type, id)) { pkGo(type, id, o); return; }
  const prev = pkCur();
  if (!prev) S.pkStack = [];
  else if (!(prev.type === type && prev.id === id) && !o.replace) S.pkStack = (S.pkStack || []).concat([Object.assign({}, prev, { scope:S.pkScope })]).slice(-8);
  if (type === 'mail') { const m = MAILS.find(x => x.id === id); if (m) m.un = false; }
  else if (type === 'msg' || type === 'thr' || type === 'chan') {
    if (type === 'chan') { const c = S.chats.find(x => x.id === id); if (c) c.msgs.forEach(readThread); }
    else { const r = pkChatRef(id); if (r) { if (type === 'thr') readThread(r.m); else delete r.m.nw; } }
    recount();
  }
  S.spotOpen = false; S.overlay = null;
  pkSet({ type, id, ts:o.ts, sum:o.sum, scope:o.scope });
  nav({});
}
/* the section's own way to show the object (also the target of «Открыть в разделе») */
function pkGo(type, id, o) {
  o = o || {};
  if (type === 'task') nav({ section:'tasks', drawer:id, taskFilter:'all', projFilter:null, calEvent:null, garryOpen:false });
  else if (type === 'ev') openEvent(id);
  else if (type === 'mail') openMail(id);
  else if (type === 'doc') openDoc(id);
  else if (type === 'call') {
    S.trSearch = ''; S.trSearchOpen = false;
    if (o.ts != null) { nav({ section:'calls', callId:id, drawer:null, calEvent:null, garryOpen:true }); seek(+o.ts); }
    else if (o.sum) { S.callTab = 'summary'; nav({ section:'calls', callId:id, drawer:null, mailOpen:null, calEvent:null }); }
    else openCall(id);
  } else if (type === 'msg' || type === 'thr') { const r = pkChatRef(id); if (r) openAt(r.c.id, r.idx, type === 'thr'); }
  else if (type === 'chan') openChat(id);
}
/* after a mini-month control re-renders the sidebar, keep keyboard focus on the same control */
function calRefocus(el, fn) {
  const host = el && el.closest ? el.closest('#sb,#view') : null;
  if (!host) { fn(); return; }
  const q = '#' + host.id + (el.dataset.date ? ' .gm-mini-g [data-date="' + el.dataset.date + '"]' : ' [data-a="' + el.dataset.a + '"]' + (el.dataset.d !== undefined ? '[data-d="' + el.dataset.d + '"]' : ''));
  fn();
  const n = document.querySelector(q); if (n && n.tabIndex >= -1) n.focus({ preventScroll:true });
}
/* mini month = ARIA grid with roving tabindex: arrows move by day/week, Home/End by week, PageUp/PageDown by month (Shift: year), T = today; Enter/Space select (native click) */
document.addEventListener('keydown', e => {
  const c = e.target && e.target.closest ? e.target.closest('.gm-mini-g .c') : null;
  if (!c || e.metaKey || e.ctrlKey || e.altKey || !MOD.dAdd) return;
  const cur = c.dataset.date; let k = null;
  switch (e.key) {
    case 'ArrowLeft': k = MOD.dAdd(cur, -1); break;
    case 'ArrowRight': k = MOD.dAdd(cur, 1); break;
    case 'ArrowUp': k = MOD.dAdd(cur, -7); break;
    case 'ArrowDown': k = MOD.dAdd(cur, 7); break;
    case 'Home': k = MOD.dWeekStart(cur); break;
    case 'End': k = MOD.dAdd(MOD.dWeekStart(cur), 6); break;
    case 'PageUp': k = MOD.dMonthAdd(cur, e.shiftKey ? -12 : -1); break;
    case 'PageDown': k = MOD.dMonthAdd(cur, e.shiftKey ? 12 : 1); break;
    case 't': case 'T': case 'е': case 'Е': k = MOD.dFromNum(MOD.NOW.d); break;
    default: return;
  }
  e.preventDefault();
  if (['t', 'T', 'е', 'Е'].includes(e.key)) nav(Object.assign({ section:'cal' }, MOD.calToday(S)));
  else nav({ section:'cal', calFocus:k, calMonth:MOD.dMonthStart(k) });
  const n = document.querySelector('.gm-mini-g [data-date="' + k + '"]'); if (n) n.focus({ preventScroll:true });
});
function pkClose() { S.pkStack = []; S.pkScope = null; S.addingSub = false; S.drPop = null; nav({ drawer:null, calEvent:null, peek:null }); }
function pkBack() { const p = (S.pkStack || []).pop(); if (!p) return; pkSet(p); nav({}); }
function pkNav(dir) {
  const c = pkCur(), sc = S.pkScope; if (!c || !sc) return;
  let j = sc.indexOf(pkKey(c.type, c.id)) + dir;
  while (sc[j] && !pkOk(...pkSplit(sc[j]))) j += dir;
  if (!sc[j]) return;
  const [type, id] = pkSplit(sc[j]);
  viewObj(type, id, { peek:true, replace:true, scope:sc });
}
function pkOpenSection() {
  const c = pkCur(); if (!c) return;
  S.pkStack = []; S.pkScope = null;
  pkGo(c.type, c.id, { ts:c.ts, sum:c.sum });
}
/* header extras shared by every drawer: back, ↑/↓ over the source list, «Открыть в разделе» */
/* Fixed header slots, left → right: watch, previous, next, open-in-section, copy-link, star, close.
   Every missing action is a same-size placeholder, so those buttons keep one x on every drawer. */
function drSlots(h) {
  h.querySelectorAll('[data-ph]').forEach(n => n.remove());
  const slots = [
    ['[data-a="twatch"]', 1],
    ['[data-a="dnav"][data-d="-1"], [data-a="pknav"][data-d="-1"]', 2],
    ['[data-a="dnav"][data-d="1"], [data-a="pknav"][data-d="1"]', 3],
    ['[data-a="pksec"]', 4],
    ['[data-a="copylink"]', 5],
    ['.bmk', 6],
    ['[data-a="drawer-close"]', 7],
  ];
  slots.forEach(([sel, ord]) => {
    const e = h.querySelector(sel);
    if (e) { e.style.order = String(ord); return; }
    const ph = document.createElement('i');
    ph.className = 'ib-ph';
    ph.setAttribute('data-ph', '');
    ph.setAttribute('aria-hidden', 'true');
    ph.style.order = String(ord);
    h.appendChild(ph);
  });
}
function pkDecorate() {
  const h0 = document.querySelector('#drawer .dr-h'); if (!h0) return;
  pkDecorate0(); drSlots(h0);
}
function pkDecorate0() {
  const h = document.querySelector('#drawer .dr-h'), c = pkCur(); if (!h || !c) return;
  h.querySelectorAll('[data-pkx]').forEach(n => n.remove());
  const sc = S.pkScope, si = sc ? sc.indexOf(pkKey(c.type, c.id)) : -1, away = S.section !== PK_HOME[c.type];
  if (away || si >= 0) h.querySelectorAll('[data-a="dnav"]').forEach(n => n.remove());
  const btn = (a, d, icn, label, dis) => `<button class="ib sm" data-pkx data-a="${a}"${d != null ? ` data-d="${d}"` : ''} data-tip="${esc(label)}" aria-label="${esc(label)}"${dis ? ' disabled' : ''}>${ic(icn, 14)}</button>`;
  const put = (html, before) => { const w = document.createElement('div'); w.innerHTML = html; [...w.children].forEach(n => h.insertBefore(n, before)); };
  const close = h.querySelector('[data-a="drawer-close"]');
  if (si >= 0 && sc.length > 1) put(btn('pknav', -1, 'chu', t('Предыдущий', 'Previous'), si <= 0) + btn('pknav', 1, 'chd', t('Следующий', 'Next'), si >= sc.length - 1), h.querySelector('.bmk') || close);
  if (away) put(btn('pksec', null, 'arrowur', t('Открыть в разделе', 'Open in section')), close);
  if ((S.pkStack || []).length) put(btn('pkback', null, 'chl', t('Назад', 'Back')), h.firstChild);
}
function pkRefresh() { renderPeek(); pkDecorate(); }

/* ---- drawer content: mail · file · call · chat ---- */
const pkHead = (icn, a, b, star) => `<div class="dr-h"><div class="crumb">${ic(icn, 14)}<span>${a}</span>${b ? ic('chr', 11) + '<span>' + b + '</span>' : ''}</div><span style="flex:1"></span>${star || ''}<button class="ib sm" data-a="drawer-close" ${tipA('Закрыть','Close','Esc')}>${ic('x', 14)}</button></div>`;
const pkRow = (icn, k, v) => `<div class="mr ro"><span class="k">${ic(icn, 14)}${k}</span><span class="v">${v}</span></div>`;
const pkVt = s => `<span class="vt">${esc(s)}</span>`;
const pkFoot = (inId, ph, kind) => `<div class="dr-f"><div class="cin"><input id="pkin" data-in="${kind}" placeholder="${esc(ph)}" autocomplete="off" aria-label="${esc(ph)}"><button class="send" data-a="pksend" ${tipA('Отправить','Send','↵')}>${ic('up', 14, 'stroke-width="2"')}</button></div></div>`;
function renderPeek() {
  const el = $('#drawer'), p = S.peek; if (!el || !p) return;
  const html = p.type === 'mail' ? pkMailHtml(p) : p.type === 'doc' ? pkDocHtml(p) : p.type === 'call' ? pkCallHtml(p) : pkChatHtml(p);
  if (!html) { S.peek = null; el.innerHTML = ''; return; }
  el.innerHTML = html;
}
function pkMailHtml(p) {
  const m = MAILS.find(x => x.id === p.id); if (!m) return '';
  const dana = m.id === 'dana', rp = S.replies[m.id] || [];
  const when = typeof m.time === 'string' ? t('Сегодня, ', 'Today, ') + m.time : T(m.time);
  const atts = dana ? `<div class="atts"><div class="att" data-a="fdoc" data-d="d-plan"><span class="ic">${ic('doc', 16)}</span><div><b>${t('План запуска Q4.pdf', 'Q4 launch plan.pdf')}</b><span>${t('1,2 МБ', '1.2 MB')}</span></div></div><div class="att" data-a="fdoc" data-d="d-budget"><span class="ic">${ic('xls', 16)}</span><div><b>${t('Смета Q4.xlsx', 'Q4 estimate.xlsx')}</b><span>${t('84 КБ', '84 KB')}</span></div></div></div>` : '';
  return `${pkHead('mail', t('Почта', 'Mail'), esc(mfrom(m)), bmBtn('mail', m.id))}
    <div class="dr-body tk-dr pk-dr" data-sc="drawer">
      <h2 class="dr-title">${esc(T(m.subj))}</h2>
      ${(m.tags || []).length ? `<div class="mtg pk-tags">${m.tags.map(tag).join('')}</div>` : ''}
      <div class="mg mg-col">
        ${pkRow('user', t('От', 'From'), `${mavatar(m, 18)}${pkVt(mfrom(m))}`)}
        ${pkRow('users', t('Кому', 'To'), pkVt(dana ? t('мне, Тимофей, Валентина', 'me, Timofey, Valentina') : t('мне', 'me')))}
        ${pkRow('clock', t('Получено', 'Received'), pkVt(when))}
      </div>
      <div class="sec-t">${t('Письмо', 'Message')}</div>
      <div class="body-t">${esc(mailBodyText(m))}</div>
      ${atts}
      ${rp.length ? `<div class="sec-t">${t('Ваши ответы', 'Your replies')}<span>${rp.length}</span></div><div class="thread pk-thread">${rp.map(r => `<div class="bub"><div class="m">${av('yakov', 18)}<b>${t('Вы', 'You')}</b><span>${t('только что', 'just now')}</span></div><p>${esc(r.text)}</p></div>`).join('')}</div>` : ''}
    </div>
    ${pkFoot('', dana ? t('Ответить Дане…', 'Reply to Dana…') : t('Ответить ' + mfrom(m) + '…', 'Reply to ' + mfrom(m) + '…'), 'pkin')}`;
}
function pkDocHtml(p) {
  const f = MOD.findNode && MOD.findNode(S, p.id); if (!f || f.node.type === 'folder') return '';
  const d = f.node, parent = f.parent, ED = window.GARRY_ED;
  const stat = d.user ? t('Черновик', 'Draft') : d.id === 'd-nda' ? t('На согласовании', 'In review') : t('Актуально', 'Current');
  return `${pkHead(d.kind === 'xls' || d.kind === 'sheet' ? 'xls' : 'doc', t('Файлы', 'Files'), parent ? esc(T(parent.name)) : '', bmBtn('doc', d.id))}
    <div class="dr-body tk-dr pk-dr" data-sc="drawer">
      <h2 class="dr-title">${esc(T(d.name)) || t('Без названия', 'Untitled')}</h2>
      <div class="mg mg-col">
        ${pkRow('user', t('Владелец', 'Owner'), `${av(d.owner, 18)}${pkVt(pn(d.owner))}`)}
        ${pkRow('timer', t('Статус', 'Status'), pkVt(stat))}
        ${pkRow('clock', t('Обновлено', 'Updated'), pkVt(T(d.upd)))}
        ${pkRow('folder', t('Папка', 'Folder'), pkVt(parent ? T(parent.name) : t('Файлы', 'Files')))}
      </div>
      <div class="pk-doc">${ED && ED.readHtml ? ED.readHtml(modCtx(), d) : ''}</div>
    </div>
    <div class="dr-f pk-f"><button class="btn pri" data-a="pksec">${t('Открыть', 'Open')}</button></div>`;
}
function pkCallHtml(p) {
  const c = (MOD.CALLS_LIST || []).find(x => x.id === p.id); if (!c) return '';
  const utt = c.utt || [];
  const frag = p.ts != null && utt.length ? (utt.filter(u => u.ts <= p.ts).pop() || utt[0]) : null;
  const sum = (c.summary || []).map(x => typeof x === 'object' && !Array.isArray(x) ? x : { text:x });
  const tasks = c.tasks || [], files = c.files || [];
  return `${pkHead('phone', t('Звонки', 'Calls'), esc(T(c.title)), bmBtn('call', c.id))}
    <div class="dr-body tk-dr pk-dr" data-sc="drawer">
      <h2 class="dr-title">${esc(T(c.title))}</h2>
      <div class="mg mg-col">
        ${pkRow('cal', t('Дата', 'Date'), pkVt(T(c.date) + ' · ' + c.time))}
        ${pkRow('timer', t('Длительность', 'Duration'), pkVt(T(c.durLabel)))}
        ${pkRow('users', t('Участники', 'Participants'), `<span class="stack">${(c.speakers || []).slice(0, 4).map(s => av(s, 18)).join('')}</span>${pkVt((c.speakers || []).map(pn).join(', '))}`)}
      </div>
      <div class="prov pk-rec" data-a="pksec"><span class="ic">${ic('phone', 15)}</span><div class="tx"><b>${t('Запись', 'Recording')} · ${esc(T(c.durLabel))}</b><span>${t('Транскрипт и саммари', 'Transcript and summary')}</span></div><span class="btn">${t('Открыть', 'Open')}${ic('arrow', 13)}</span></div>
      ${frag ? `<div class="sec-t">${t('Фрагмент записи', 'Recording moment')}<span>${fmt(frag.ts)}</span></div><div class="pk-li">${av(frag.p, 22)}<div><b>${esc(pn(frag.p))}</b><br>${esc(T(frag.text))}</div></div>` : ''}
      ${sum.length ? `<div class="sec-t">${t('Саммари', 'Summary')}</div>${sum.map(x => `<div class="pk-li">${x.ts != null ? `<span class="tm">${fmt(x.ts)}</span>` : ''}<div>${esc(T(x.text))}</div></div>`).join('')}` : ''}
      ${tasks.length ? `<div class="sec-t">${t('Задачи из звонка', 'Tasks from the call')}<span>${tasks.length}</span></div>${tasks.map(x => `<div class="pk-li">${av(x.p, 18)}<div><b>${esc(T(x.n))}</b><br><span class="mut">${esc(pn(x.p))} · ${esc(T(x.due))}</span></div></div>`).join('')}` : ''}
      ${files.length ? `<div class="sec-t">${t('Файлы', 'Files')}<span>${files.length}</span></div><div class="pk-files">${files.map(x => `<button class="btn" data-a="fdoc" data-d="${esc(x.id)}">${ic(x.icon || 'doc', 13)}${esc(T(x.label))}</button>`).join('')}</div>` : ''}
    </div>
    <div class="dr-f pk-f"><button class="btn pri" data-a="pksec">${t('Открыть запись', 'Open recording')}</button></div>`;
}
function pkMsgHtml(x, hl, ref) {
  const g = x.p === 'garry', key = ref.cid + ':' + ref.idx + (ref.ri >= 0 ? ':' + ref.ri : '');
  return `<div class="cmsg ${g ? 'is-garry' : ''} ${hl ? 'hl' : ''} ${cxEditing(ref.cid, ref.idx, ref.ri) ? 'cx-editing' : ''}" data-cx="${esc(key)}">${g ? `<span class="av mono s26" style="background:var(--s5);color:var(--t1)">${ic('spark', 13)}</span>` : av(x.p, 26)}<div class="cbod"><div class="ch"><b>${g ? 'Agent' : esc(pn(x.p))}</b><span>${esc(x.time)}</span>${x.edited ? `<span class="cx-ed">${t('изменено', 'edited')}</span>` : ''}</div><p>${esc(T(x.text))}</p>${x.obj ? chatObj(x.obj) : ''}${cxLinksHtml(x)}<div class="rx-slot" data-rx="${esc(key)}">${cxRxRow(ref.cid, ref.idx, x)}</div></div></div>`;
}
function pkChatHtml(p) {
  const isChan = p.type === 'chan', r = isChan ? null : pkChatRef(p.id), c = isChan ? S.chats.find(x => x.id === p.id) : r && r.c;
  if (!c) return '';
  const label = chLabel(c), ico = c.type === 'ch' ? 'hash' : 'chat';
  let rows, list, foot;
  if (isChan) {
    const last = c.msgs[c.msgs.length - 1];
    rows = pkRow(ico, t('Чат', 'Chat'), pkVt(label)) + (c.type === 'ch' && c.desc ? pkRow('draft', t('Описание', 'About'), pkVt(T(c.desc))) : '') + (last ? pkRow('clock', t('Последнее', 'Latest'), pkVt(whenLbl(atOf(last)))) : '');
    const start = Math.max(0, c.msgs.length - 6);
    list = `<div class="sec-t">${t('Последние сообщения', 'Latest messages')}</div>` + (c.msgs.slice(-6).map((x, i) => pkMsgHtml(x, false, { cid:c.id, idx:start + i, ri:-1 })).join('') || `<div class="act sys">${t('Сообщений пока нет', 'No messages yet')}</div>`);
    foot = pkFoot('', t('Написать в ' + label + '…', 'Message ' + label + '…'), 'pkin');
  } else {
    const m = r.m, reps = m.replies || [], n = reps.length;
    rows = pkRow(ico, c.type === 'ch' ? t('Канал', 'Channel') : t('Чат', 'Chat'), pkVt(label)) + pkRow('user', t('Автор', 'Author'), `${m.p === 'garry' ? '' : av(m.p, 18)}${pkVt(who(m))}`) + pkRow('clock', t('Отправлено', 'Sent'), pkVt(whenLbl(atOf(m)))) + (n ? pkRow('chat', t('Тред', 'Thread'), pkVt(t(`${n} ${hplural(n, 'ответ', 'ответа', 'ответов')}`, `${n} ${n === 1 ? 'reply' : 'replies'}`))) : '');
    const ctxStart = p.type === 'thr' ? r.idx : Math.max(0, r.idx - 2);
    const ctx = p.type === 'thr' ? [m] : c.msgs.slice(ctxStart, r.idx + 3);
    list = `<div class="sec-t">${p.type === 'thr' ? t('Тред', 'Thread') : t('В контексте', 'In context')}</div>` + ctx.map((x, i) => pkMsgHtml(x, x === m && p.type !== 'thr', { cid:c.id, idx:p.type === 'thr' ? r.idx : ctxStart + i, ri:-1 })).join('')
      + (n ? `<div class="sec-t">${p.type === 'thr' ? t('Ответы', 'Replies') : t('Тред', 'Thread')}<span>${n}</span></div>${reps.map((x, i) => pkMsgHtml(x, false, { cid:c.id, idx:r.idx, ri:i })).join('')}` : '');
    foot = pkFoot('', t('Ответить в треде…', 'Reply in thread…'), 'pkin');
  }
  const star = isChan ? '' : bmBtn(p.type === 'thr' ? 'thr' : 'msg', p.id);
  return `${pkHead(ico, t('Чаты', 'Chats'), esc(label), star)}
    <div class="dr-body tk-dr pk-dr" data-sc="drawer">
      <h2 class="dr-title">${esc(label)}</h2>
      <div class="mg mg-col">${rows}</div>
      ${list}
    </div>
    ${foot}`;
}
/* reply from the drawer: mail → reply, message or thread → thread reply, channel → new message */
function pkSend(v) {
  v = (v || '').trim(); const p = S.peek; if (!v || !p) return;
  if (p.type === 'mail') { (S.replies[p.id] = S.replies[p.id] || []).push({ text:v }); toast(t('Ответ отправлен', 'Reply sent')); }
  else if (p.type === 'chan') { const c = S.chats.find(x => x.id === p.id); if (!c) return; const at = nextAt(); c.msgs.push({ p:'yakov', time:hhmm(at), at, text:[v, v] }); }
  else { const r = pkChatRef(p.id); if (!r) return; const at = nextAt(); (r.m.replies = r.m.replies || []).push({ p:'yakov', time:hhmm(at), at, text:[v, v] }); }
  pkRefresh(); renderRail();
  const b = $('#drawer .dr-body'); if (b) b.scrollTop = b.scrollHeight;
  const i = $('#pkin'); if (i) i.focus();
}

/* ---------- overlays ---------- */
function renderOverlay() {
  const el = $('#poplayer'); if (!el) return;
  el.classList.toggle('open', !!S.overlay);
  if (!S.overlay) { el.innerHTML = ''; if (S._bmOv) { S._bmOv = false; const b = document.querySelector('[data-a="bmpick"]'); if (b) b.focus(); } return; }
  const ctx = modCtx();
  if (S.overlay === 'quick' && MOD.renderQuickMenu) el.innerHTML = MOD.renderQuickMenu(ctx);
  else if (S.overlay === 'bmpick') { el.innerHTML = bmPickerHtml(); S._bmOv = true; if (!el.querySelector('#bmpq:focus')) setTimeout(() => { const i = $('#bmpq'); if (i && S.overlay === 'bmpick') i.focus(); }, 0); }
  else if (S.overlay === 'fcreate' && MOD.renderCreateMenu) el.innerHTML = MOD.renderCreateMenu(ctx);
  else if (S.overlay === 'downloads' && MOD.renderDownloadsPop) el.innerHTML = MOD.renderDownloadsPop(ctx);
  else if (S.overlay === 'settings' && MOD.renderSettingsModal) el.innerHTML = MOD.renderSettingsModal(ctx);
  else if (S.overlay === 'compose' && MOD.renderComposeModal) el.innerHTML = MOD.renderComposeModal(ctx);
  else el.innerHTML = '';
}

/* ---------- main render ---------- */
function saveScroll() { const o = {}; document.querySelectorAll('[data-sc]').forEach(e => o[e.dataset.sc] = e.scrollTop); return o; }
function restoreScroll(o) { document.querySelectorAll('[data-sc]').forEach(e => { if (o[e.dataset.sc]) e.scrollTop = o[e.dataset.sc]; }); }
let lastSec = null;
/* When the open Agent panel would leave the column under MIN_CONTENT (desktop only — ≤1020px it already overlays),
   the panel floats over the column (gp-over) instead of squeezing it. The sidebar and the page header stay put. */
const MIN_CONTENT = 560, RAIL_W = 52;
function fitLayout(win) {
  if (!win) return;
  const vw = window.innerWidth, cs = getComputedStyle(win);
  const sbw = parseFloat(cs.getPropertyValue('--sbw')) || 300, gpw = parseFloat(cs.getPropertyValue('--gpw')) || 360;
  const desk = vw > 1020, open = !!S.garryOpen;
  if (!open) S._sbForce = false;
  /* Tier 1: the sidebar yields (collapses, restores when the panel closes). Tier 2: if that is still not enough, the panel floats. */
  const withSb = desk && S.sbOpen ? sbw : 0;
  const fitsWithSb = vw - RAIL_W - withSb - gpw >= MIN_CONTENT, fitsNoSb = vw - RAIL_W - gpw >= MIN_CONTENT;
  const yieldSb = desk && open && S.sbOpen && !fitsWithSb && fitsNoSb && !S._sbForce;
  const tight = desk && open && !yieldSb && !(vw - RAIL_W - (yieldSb ? 0 : withSb) - gpw >= MIN_CONTENT);
  S._sbYield = yieldSb;
  win.classList.toggle('sb-open', !!S.sbOpen && !yieldSb);
  /* Closing from an overlay must stay out of the flex row until width hits 0, or the column is squeezed for one animation. */
  if (tight) { clearTimeout(fitLayout._t); win.classList.add('gp-over'); }
  else if (open || !desk) { clearTimeout(fitLayout._t); win.classList.remove('gp-over'); }
  else if (win.classList.contains('gp-over')) { clearTimeout(fitLayout._t); fitLayout._t = setTimeout(() => { const w = document.getElementById('win'); if (w && !S.garryOpen) w.classList.remove('gp-over'); }, 340); }
  S._tight = tight;
}
function render() {
  const fs = focusSnap();
  if (S.section === 'chat') ensureChatView();
  const sc = lastSec === S.section ? saveScroll() : {};
  if (S._pkFresh) { delete sc.drawer; S._pkFresh = false; }
  const win = $('#win');
  fitLayout(win);
  win.classList.toggle('gp-open', S.garryOpen);
  win.classList.toggle('compact', S.settings && S.settings.density === 'compact');
  const hasDrawer = !!(S.drawer || S.calEvent || S.peek);
  const stage = $('#stage');
  stage.className = 'stage sec-' + S.section + (hasDrawer ? ' dr' : '') + (S.mailOpen && S.section === 'mail' ? ' mo' : '');
  $('#prof').setAttribute('aria-label', t('Профиль', 'Profile'));
  $('#sbres').setAttribute('aria-label', t('Изменить ширину боковой панели', 'Resize sidebar'));
  $('#gpres').setAttribute('aria-label', t('Изменить ширину панели Agent', 'Resize Agent panel'));
  renderTb(); renderRail(); renderSb();
  $('#view').innerHTML =
    S.section === 'home' ? renderHome() :
    S.section === 'files' && MOD.renderFilesView ? MOD.renderFilesView(modCtx()) :
    S.section === 'cal' && MOD.renderCalView ? MOD.renderCalView(modCtx()) :
    S.section === 'chat' ? renderChats() :
    S.section === 'calls' ? renderCalls() :
    S.section === 'tasks' ? renderTasks() :
    renderMail();
  if (S.drawer) renderDrawer();
  else if (S.calEvent && MOD.renderEventDrawer) MOD.renderEventDrawer(modCtx({ el:$('#drawer') }));
  else if (S.peek) renderPeek();
  pkDecorate();
  document.querySelectorAll('#view .hrow[data-a]').forEach(r => { r.tabIndex = 0; r.setAttribute('role', 'button'); });
  renderGp(); renderSpot(); renderOverlay(); renderProfile();
  if (S.section === 'calls') updatePlayer();
  restoreScroll(sc); lastSec = S.section;
  if (S.section === 'cal' && sc.cal === undefined && MOD.calAutoScroll) MOD.calAutoScroll(S);   /* time grid opens near «now» / the first meeting, then keeps its position */
  syncThRes();
  if (S.section === 'mail') filterMail();
  if (S.section === 'tasks') filterTasks();
  if (S.garryOpen) scrollGp();
  focusBack(fs);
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
    const x = mk(tk.n, { prio:'high', st:'todo', day:tk.day, proj:c.proj || 'q4', as:[tk.p], tags:[c.proj === 'plat' ? 'design' : 'q4'], upd:['сейчас','now'], by:'yakov', src:{ type:'call', ts:tk.ts }, srcText:T(tk.q), desc:[`Agent выделил задачу из звонка «${T(c.title)}». ${T(tk.q)}`, `Task extracted by Agent from "${T(c.title)}". ${T(tk.q)}`] });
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
    const x = mk([`Ответить: ${T(m.subj)}`, `Follow up: ${T(m.subj)}`], { prio:'high', day:4, proj:'q4', as:['yakov'], tags:m.tags.slice(0, 2), upd:['сейчас','now'], by:'yakov', src:{ type:'mail', id:m.id }, desc:[`Agent создал задачу из письма. ${T(m.prev)}`, `Task created by Agent from an email. ${T(m.prev)}`] });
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
  if (s === 'files' && S.openFolders) Object.keys(S.openFolders).forEach(k => { S.openFolders[k] = false; });
  nav({ section:s, drawer:null, calEvent:null, mailOpen:s === 'mail' ? S.mailOpen : null, garryOpen:s === 'calls' ? (S.garryOpen || (S.settings && S.settings.auto)) : false, ...(s === 'files' ? { folderId:null, fileId:null } : {}) });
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
  x.act.push({ p:'yakov', time:hhmm(nextAt()), text:[v, v] }); render();
  const b = document.querySelector('.dr-body'); if (b) b.scrollTop = b.scrollHeight;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, d = el.dataset.d;
  const keepAgent = S.garryOpen && !!el.closest('#gp') && ['mopen','opentask','fdoc','calev','chatopen','callsum','srccall','srcmail'].includes(a);
  switch (a) {
    case 'back': go(-1); break;
    case 'fwd': go(1); break;
    case 'stub': toast(t('Готово','Done')); break;
    case 'sec': {
      if (S._tabDragged && el.classList.contains('tab')) break;
      /* «Открыть календарь» from Home: show the date of the next meeting */
      const nm = d === 'cal' && S.section === 'home' && !el.closest('#rail,.tab,#prof,.prof-body') && MOD.nextMeeting ? MOD.nextMeeting(S) : null;
      if (nm && nm.event && MOD.calPatch) Object.assign(S, MOD.calPatch(S, MOD.evKey(nm.event)));
      sec(d); break;
    }
    case 'profile': S.profileOpen = !S.profileOpen; render(); break;
    case 'profile-close': S.profileOpen = false; render(); break;
    case 'tabx': {
      e.stopPropagation();
      if (S.tabs.length <= 1) break;
      S.tabs = S.tabs.filter(x => x !== d);
      if (S.section === d) sec(S.tabs[S.tabs.length - 1]); else renderTb();
      break;
    }
    case 'garry':
      if (!S.garryOpen && S.section === 'home' && S.homeBrief !== 'done') {
        S.homeBrief = 'think';
        setTimeout(() => { S.homeBrief = 'done'; renderGp(); const b = $('#gpbody'); if (b) b.scrollTop = 0; }, 900);
      }
      nav({ garryOpen:!S.garryOpen });
      if (S.garryOpen) setTimeout(() => { const i = $('#gin'); if (i) i.focus(); }, 340);
      break;
    case 'sidebar': if (S._sbYield) S._sbForce = true; else S.sbOpen = !S.sbOpen; render(); break;
    case 'sbfind': if (MOD.focusFilesSearch && MOD.focusFilesSearch()) break; S.sbFind = !S.sbFind; if (!S.sbFind) S.sbQ = ''; render(); if (S.sbFind) { const i = $('#sbq'); if (i) i.focus(); } break;
    case 'sbclear': S.sbQ = ''; renderSb(); { const i = $('#sbq'); if (i) i.focus(); } break;
    case 'mailfind': S.mailFind = !S.mailFind; if (!S.mailFind) S.mailQ = ''; render(); if (S.mailFind) { const i = $('#mailq'); if (i) i.focus(); } break;
    case 'mailclear': S.mailQ = ''; render(); { const i = $('#mailq'); if (i) i.focus(); } break;
    case 'taskfind': S.taskFind = !S.taskFind; if (!S.taskFind) S.taskQ = ''; render(); if (S.taskFind) { const i = $('#taskq'); if (i) i.focus(); } break;
    case 'taskclear': S.taskQ = ''; render(); { const i = $('#taskq'); if (i) i.focus(); } break;
    case 'tview': S.taskView = d === 'cards' ? 'cards' : 'list'; render(); break;
    case 'tsort': {
      const cur = S.taskSort || { k:'due', dir:1 };
      S.taskSort = cur.k === d ? { k:d, dir:cur.dir * -1 } : { k:d, dir:1 };
      render();
      break;
    }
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
    case 'twatch': { e.stopPropagation(); const x = taskById(d); if (!x) break; x.watch = !x.watch; render(); toast(x.watch ? t('Задача на контроле: ' + x.key, 'In focus: ' + x.key) : t('Снято с контроля: ' + x.key, 'Removed from focus: ' + x.key)); break; }
    case 'open': S.addingSub = false; S.drPop = null; nav({ drawer:d, garryOpen:false }); break;
    case 'drawer-close': pkClose(); break;
    case 'pknav': pkNav(+d); break;
    case 'pkback': pkBack(); break;
    case 'pksec': pkOpenSection(); break;
    case 'pksend': { const i = $('#pkin'); if (i) pkSend(i.value); break; }
    case 'dnav': { S.drPop = null; const l = visibleTasks(); const i = l.findIndex(x => x.id === S.drawer) + (+d); if (l[i]) nav({ drawer:l[i].id }); break; }
    case 'dpick': { const sc = $('.dr-body'), top = sc ? sc.scrollTop : 0; S.drPop = S.drPop === d ? null : d; renderDrawer(); const nb = $('.dr-body'); if (nb) nb.scrollTop = top; const pp = $('.dr-pop'); if (pp) pp.scrollIntoView({ block:'nearest' }); break; }
    case 'dmore': {
      S.drMore = !S.drMore; S.drPop = null;
      const w = el.closest('.mg'); if (!w) break;
      const m = w.querySelector('.mg-more'); if (m) m.classList.toggle('open', S.drMore);
      el.classList.toggle('open', S.drMore); el.setAttribute('aria-expanded', S.drMore);
      const lb = el.querySelector('.lb'); if (lb) lb.textContent = S.drMore ? el.dataset.less : el.dataset.more;
      w.querySelectorAll('.dr-pop').forEach(n => n.remove()); w.querySelectorAll('.mr-b.open').forEach(n => n.classList.remove('open'));
      break;
    }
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
    case 'srcmail': viewObj('mail', 'dana'); break;
    case 'srccall': viewObj('call', 'standup', { ts:+d || 21 }); break;
    case 'opentask': viewObj('task', d, { scope:pkScopeOf(el) }); break;
    case 'mtab': nav({ mailTab:d, mailOpen:null }); break;
    case 'mf': nav({ section:'mail', mailFolder:d, mailOpen:null, drawer:null, calEvent:null }); break;
    case 'mopen': viewObj('mail', d, { scope:pkScopeOf(el) }); break;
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
    case 'fopen': if (MOD.pathTo) MOD.pathTo(S, d).forEach(n => { if (n.type === 'folder') S.openFolders[n.id] = true; }); else S.openFolders[d] = true; nav({ section:'files', folderId:d, fileId:null, drawer:null, calEvent:null, overlay:null }); break;
    case 'fdoc': viewObj('doc', d, { scope:pkScopeOf(el) }); break;
    case 'fhome': if (S.openFolders) Object.keys(S.openFolders).forEach(k => { S.openFolders[k] = false; }); nav({ section:'files', folderId:null, fileId:null }); break;
    case 'fback': nav({ section:'files', fileId:null }); break;
    case 'fnew': {
      S.overlay = null;
      if (MOD.createDoc) {
        const docId = MOD.createDoc(S, S.folderId);
        const found = MOD.findNode && MOD.findNode(S, docId);
        nav({ section:'files', fileId:docId, folderId:S.folderId, drawer:null, calEvent:null });
        toast(t('Файл создан: ' + (found ? T(found.node.name) : ''), 'File created: ' + (found ? T(found.node.name) : '')));
      }
      break;
    }
    case 'fcheck': S.docChecks[d] = !S.docChecks[d]; render(); break;
    case 'fsortmenu': case 'fsort': case 'fsortdir': case 'fcol': case 'fview': case 'ffilter': case 'fstar': case 'fcopy': case 'fmore': case 'fask': case 'fdel': case 'fupload': case 'fclear': case 'freset': case 'fcreate': case 'fnewfolder': case 'ftab': case 'fundo':
      if (MOD.filesAction) MOD.filesAction(modCtx({ render, renderOverlay, toast, nav, ask }), a, d, el); break;
    /* calendar */
    case 'calday': calRefocus(el, () => nav(Object.assign({ section:'cal' }, MOD.calPatch(S, d)))); break;
    case 'caltoday': calRefocus(el, () => nav(Object.assign({ section:'cal' }, MOD.calToday(S)))); break;
    case 'calstep': calRefocus(el, () => nav(Object.assign({ section:'cal' }, MOD.calStep(S, +d)))); break;
    case 'calmon': {   /* the mini month's arrows turn the shown month only; the selected date stays */
      let base = S.calFocus || S.calDate; if (base.slice(0, 7) !== S.calMonth.slice(0, 7)) base = S.calMonth;
      const f = MOD.dMonthAdd(base, +d);
      calRefocus(el, () => nav({ section:'cal', calMonth:MOD.dMonthStart(f), calFocus:f })); break;
    }
    case 'calview': if (/^(day|week|month)$/.test(d)) calRefocus(el, () => nav({ section:'cal', calView:d })); break;
    case 'calopenday': nav(Object.assign({ section:'cal', calView:'day' }, MOD.calPatch(S, d))); break;
    case 'callayer': S.calLayers[d] = !S.calLayers[d]; render(); break;
    case 'calev': viewObj('ev', d, { scope:pkScopeOf(el) }); break;
    case 'newchat': {
      const n = S.chats.filter(c => String(c.id).startsWith('ch-new')).length + 1;
      const id = 'ch-new' + n;
      S.chats.unshift({ id, type:'ch', name:['новый-' + n, 'new-' + n], desc:['Только что · вы','Just now · you'], un:0, msgs:[] });
      openChat(id);
      toast(t('Чат создан','Chat created'));
      break;
    }
    case 'newcall': {
      const list = MOD.CALLS_LIST; if (!list) break;
      const n = list.filter(c => String(c.id).startsWith('call-new')).length + 1;
      const id = 'call-new' + n;
      list.unshift({
        id, title:['Новый звонок','New call'], date:['3 ноября 2026','November 3, 2026'], time:'14:25', dur:60,
        durLabel:['только что','just now'], speakers:['yakov'], sbIcon:'phone', chan:'int', proj:'q4',
        summary:[], tasks:[], files:[], mentions:[], utt:[]
      });
      openCall(id);
      toast(t('Звонок начат','Call started'));
      break;
    }
    case 'calnew': {
      S.overlay = null;
      const key = S.calDate, dn = MOD.dNum(key), isToday = dn === MOD.NOW.d;
      const same = (MOD.EVENTS0 || []).concat(S.userEvents || []).filter(x => x.d === dn && !x.all);
      let st = isToday ? Math.min(19, Math.max(9, Math.ceil(MOD.NOW.h + 0.25))) : 16;   /* the first free hour on the selected date */
      while (st < 19 && same.some(x => x.s < st + 1 && x.e > st)) st++;
      const id = 'ev-u' + (S.userEvents.length + 1);
      S.userEvents.push({
        id, d:dn, s:st, e:st + 1, cal:'q4',
        title:['Синк по запуску Q4','Q4 launch sync'],
        who:['yakov','timofey','valentina'], org:'yakov', rs:{ yakov:'yes', timofey:'wait', valentina:'wait' }, rem:10,
        join:{ prov:'app', url:'https://meet.garry.app/new-' + id.slice(3) + '-q4s' },
        desc:['Короткая сверка статусов перед отправкой плана Дане.','A short status check before sending the plan to Dana.'],
        plan:[{ t:['Статусы по запуску','Launch status'], m:25 }, { t:['Решения и владельцы','Decisions and owners'], m:15 }, { t:['Что отправить Дане','What to send Dana'], m:20 }],
        agenda:['Короткая сверка статусов перед отправкой финального плана Дане.','Quick status check before sending the final plan to Dana.'],
        links:[{ k:'task', id:'t1', l:['GAR-142 · Отправить Дане план запуска','GAR-142 · Send Dana the launch plan'] }]
      });
      nav(Object.assign({ section:'cal', calEvent:id, drawer:null, mailOpen:null }, MOD.calPatch(S, key)));
      toast(t('Встреча добавлена в календарь · ' + st + ':00','Meeting added to calendar · ' + st + ':00'));
      break;
    }
    case 'rsvp': if (S.calEvent) { S.rsvp[S.calEvent] = d; render(); const rb = document.querySelector('.gm-rsvp [data-d="' + d + '"]'); if (rb) rb.focus(); toast(d === 'yes' ? t('Ответ: иду','RSVP: Going') : d === 'maybe' ? t('Ответ: под вопросом','RSVP: Maybe') : t('Ответ: не смогу','RSVP: Declined')); } break;
    case 'evjoin': { e.stopPropagation(); const ji = MOD.joinInfo && MOD.joinInfo(d, S); if (ji && ji.canJoin && ji.url) window.open(ji.url, '_blank', 'noopener,noreferrer'); else viewObj('ev', d); break; }
    case 'evcopy': { const [ck, cid] = (d || '').split(':'); const c = MOD.copyField && MOD.copyField(S, cid || S.calEvent, ck); if (c) { copyText(c.text); toast(t(c.ru, c.en)); } break; }
    /* overlays & settings & compose */
    case 'ov': S.overlay = S.overlay === d ? null : d; renderOverlay(); renderRail(); break;
    case 'ovclose': if (el.tagName === 'BUTTON' || e.target === el) { S.overlay = null; renderOverlay(); renderRail(); } break;
    case 'cmpclose': S.overlay = null; renderOverlay(); renderRail(); break;
    case 'cmpclip': S.compose.pick = !S.compose.pick; renderOverlay(); break;
    case 'cmpatt': {
      const files = S.compose.files || (S.compose.files = []);
      S.compose.files = files.includes(d) ? files.filter(id => id !== d) : files.concat(d);
      renderOverlay();
      break;
    }
    case 'cmpx': S.compose.files = (S.compose.files || []).filter(id => id !== d); renderOverlay(); break;
    case 'setopt': {
      const [k, v] = (d || '').split(':');
      if (k === 'lang') { lang = v === 'en' ? 'en' : 'ru'; saveLang(lang); document.documentElement.lang = lang; render(); toast(lang === 'en' ? 'Language switched to English' : 'Язык переключён на русский'); }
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
      const now = hhmm(nextAt());
      S.sentMsgs.unshift({ to, subj, body, time:now, files:(S.compose.files || []).slice() });
      S.compose = { to:'', subj:'', body:'', files:[] };
      S.overlay = null;
      nav({ section:'mail', mailFolder:'sent', mailOpen:null });
      toast(t('Письмо отправлено · ' + to, 'Email sent · ' + to));
      break;
    }
    case 'cmpdraft': {
      const now = hhmm(nextAt());
      S.drafts.unshift({ id:'dr' + Date.now(), to:S.compose.to || '', subj:[S.compose.subj || 'Без темы', S.compose.subj || 'No subject'], body:[S.compose.body || '', S.compose.body || ''], time:[now, now], files:(S.compose.files || []).slice() });
      S.compose = { to:'', subj:'', body:'', files:[] };
      S.overlay = null;
      nav({ section:'mail', mailFolder:'drafts', mailOpen:null });
      toast(t('Сохранено в черновиках','Saved to drafts'));
      break;
    }
    /* spotlight, home, chats & threads */
    case 'spot': openSpot(!S.spotOpen); break;
    case 'tour': S.overlay = null; renderOverlay(); renderRail(); setTimeout(() => { if (window.GARRY_TOUR) window.GARRY_TOUR.start(); }, 60); break;
    case 'spottab': spotSetTab(d); break;
    case 'spotpick': { const it = (spotNow.length ? spotNow : spotItems())[+d]; if (it) it.run(); break; }
    /* bookmarks */
    case 'bm': { const i = (d || '').indexOf('|'); bmToggle(d.slice(0, i), d.slice(i + 1), { quiet:S.overlay === 'bmpick' || S.spotOpen }); break; }
    case 'bmundo': bmUndo(); break;
    case 'bmopen': bmOpen(d, pkScopeOf(el)); break;
    case 'bmpick': S.overlay = 'bmpick'; S.bmPQ = ''; S.bmPType = 'all'; renderOverlay(); renderRail(); break;
    case 'bmptype': S.bmPType = d; { const L = $('#bmplist'); if (L) L.innerHTML = bmPickListHtml(); const C = $('#bmpchips'); if (C) C.querySelectorAll('button').forEach(b => { const on = b.dataset.d === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); const i = $('#bmpq'); if (i) i.focus(); } break;
    case 'bmtype': S.bmType = d; bmRefreshPage(); break;
    case 'bmsort': S.bmSort = d === 'name' ? 'name' : 'recent'; bmRefreshPage(); break;
    case 'bmqclear': S.bmQ = ''; bmRefreshPage(); { const i = $('#bmq'); if (i) i.focus(); } break;
    case 'bmreset': S.bmQ = ''; S.bmType = 'all'; bmRefreshPage(); break;
    case 'hf': S.homeFilter = d; S.drawer = null; S.calEvent = null; S.peek = null; S.pkStack = []; S.pkScope = null; render(); break;
    case 'chf': S.chatThread = null; nav({ section:'chat', chatView:d }); break;
    case 'thvopen': if (e.target.closest('.thr-acts')) break; thvOpen(d, e.detail > 0); break;
    case 'thvclose': S.thOpen = null; render(); break;
    case 'thvsend': { const i = $('#thvin'); if (i) thvSend(i.value); break; }
    case 'thvread': { e.stopPropagation(); const th = thById(d); if (th) { S.undoRead = flagsOf(th.m).filter(x => x.nw); readThread(th.m); thRefresh(); toast(t('Тред отмечен прочитанным','Thread marked as read'), { a:'undoread', label:t('Отменить','Undo') }); } break; }
    case 'thvchan': { e.stopPropagation(); const th = thById(d); if (th) openAt(th.c.id, th.idx, false); break; }
    case 'thvf': S.thFilter = d; thRefresh(false); break;
    case 'thvreset': S.thFilter = 'all'; S.thQ = ''; { const q = $('#thq'); if (q) q.value = ''; } thRefresh(false); break;
    case 'thqclear': S.thQ = ''; { const q = $('#thq'); if (q) { q.value = ''; q.focus(); } } thRefresh(false); break;
    case 'unopen': { const [cid, idx, rep] = d.split(':'); openAt(cid, +idx, +rep >= 0); break; }
    case 'ugread': markGroupRead(d); break;
    case 'undoread': (S.undoRead || []).forEach(x => { x.nw = true; }); S.undoRead = null; recount(); if (S.section === 'chat' && S.chatView === 'threads') thRefresh(); else render(); $('#toast').classList.remove('show'); break;
    case 'chatopen': viewObj('chan', d, { scope:pkScopeOf(el) }); break;
    case 'chatsend': { const i = $('#chatin'); if (i) sendChatMsg(i.value); break; }
    case 'chatgarry': { const i = $('#chatin'); if (i) { i.value = '@Agent '; i.focus(); } break; }
    case 'thopen': cxReply(S.chatId, +d); break;
    case 'thclose': S.chatThread = null; render(); break;
    case 'thsend': { const i = $('#thin'); if (i) sendThreadMsg(i.value); break; }
    case 'callsum': viewObj('call', d || 'standup', { sum:true }); break;
  }
  if (keepAgent && !S.garryOpen) { S.garryOpen = true; render(); }
});
document.addEventListener('click', e => {
  if (S.spotOpen && e.target.id === 'spot') openSpot(false);
  if (S.drPop && !e.target.closest('.mr')) { S.drPop = null; renderDrawer(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'spotin') { S.spotQ = e.target.value; S.spotIdx = 0; renderSpot(); const l = $('#spotlist'); if (l) l.scrollTop = 0; return; }
  if (e.target.id === 'bmq') { S.bmQ = e.target.value; bmFilterList(); return; }
  if (e.target.id === 'bmpq') { S.bmPQ = e.target.value; const L = $('#bmplist'); if (L) L.innerHTML = bmPickListHtml(); return; }
  const k = e.target.dataset && e.target.dataset.in;
  if (k === 'docnote') S.docNotes[e.target.dataset.d] = e.target.value;
  else if (k === 'cmpto') S.compose.to = e.target.value;
  else if (k === 'cmpsubj') S.compose.subj = e.target.value;
  else if (k === 'cmpbody') S.compose.body = e.target.value;
  else if (k === 'drtitle') { const x = taskById(S.drawer); if (x) { x.n = [e.target.value, e.target.value]; const row = document.querySelector(`.row[data-d="${x.id}"] .nm`); if (row) row.textContent = e.target.value; } }
  else if (k === 'drdesc') { const x = taskById(S.drawer); if (x) x.desc = [e.target.value, e.target.value]; }
  else if (k === 'fq') { if (MOD.filesSearch) MOD.filesSearch(modCtx(), e.target.value); }
  else if (k === 'sbq') { S.sbQ = e.target.value; filterSb(); }
  else if (k === 'thq') { S.thQ = e.target.value; thRefresh(false); }
  else if (k === 'mailq') { S.mailQ = e.target.value; filterMail(); }
  else if (k === 'taskq') { S.taskQ = e.target.value; filterTasks(); }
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
  if ((e.key === 'Enter' || e.key === ' ') && !S.spotOpen && e.target.classList && e.target.classList.contains('hrow')) {
    e.preventDefault(); e.target.click(); return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSpot(!S.spotOpen);
    return;
  }
  if (S.spotOpen) {
    if (e.isComposing || e.keyCode === 229) return;   /* IME composition: Enter / arrows belong to the input method */
    const items = spotNow.length ? spotNow : spotItems();
    if (e.key === 'Escape') { e.preventDefault(); openSpot(false); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); const it = items[S.spotIdx]; if (it && it.bm) bmToggle(it.bm[0], it.bm[1], { quiet:true }); return; }
    /* tabs: Tab / Shift+Tab cycle (focus stays in the input); ←/→ step along them while the field is empty (otherwise they move the caret) */
    const tk = ['all', 'tasks', 'files', 'cal', 'mail', 'chat', 'calls'], ti = tk.indexOf(S.spotTab);
    if (e.key === 'Tab' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); spotSetTab(tk[(ti + (e.shiftKey ? -1 : 1) + tk.length) % tk.length]); return; }
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !(e.target && e.target.id === 'spotin' && e.target.value)) {
      e.preventDefault(); spotSetTab(tk[Math.max(0, Math.min(tk.length - 1, ti + (e.key === 'ArrowRight' ? 1 : -1)))]); return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) spotSetSel((S.spotIdx + 1) % items.length, true); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) spotSetSel((S.spotIdx - 1 + items.length) % items.length, true); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (items[S.spotIdx]) items[S.spotIdx].run(); return; }
    return;
  }
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in && !e.isComposing && e.keyCode !== 229) {
    const v = e.target.value, k = e.target.dataset.in;
    if (k === 'chat') { e.target.value = ''; ask(v); }
    else if (k === 'chatmsg') { e.target.value = ''; sendChatMsg(v); }
    else if (k === 'threadreply') { e.target.value = ''; sendThreadMsg(v); }
    else if (k === 'thvreply') { e.target.value = ''; thvSend(v); }
    else if (k === 'newtask') submitNewTask(v);
    else if (k === 'newsub') { v.trim() && taskById(S.drawer).sub.push({ n:[v.trim(), v.trim()], d:['сегодня','today'], p:'yakov', done:false }); S.addingSub = false; render(); }
    else if (k === 'cmt') sendComment(v);
    else if (k === 'reply') sendReply(v);
    else if (k === 'pkin') pkSend(v);
  } else if (e.key === 'Escape' && e.target && (e.target.id === 'sbq' || e.target.id === 'mailq' || e.target.id === 'taskq')) {
    if (e.target.id === 'mailq') { S.mailFind = false; S.mailQ = ''; }
    else if (e.target.id === 'taskq') { S.taskFind = false; S.taskQ = ''; }
    else { S.sbFind = false; S.sbQ = ''; }
    render();
  } else if (e.key === 'Escape') {
    if (S.profileOpen) { S.profileOpen = false; render(); }
    else if (S.overlay) { S.overlay = null; renderOverlay(); renderRail(); }
    else if (S.drPop) { S.drPop = null; renderDrawer(); }
    else if (S.adding) { S.adding = false; render(); }
    else if (S.drawer || S.calEvent || S.peek) pkClose();
    else if (S.chatThread) { S.chatThread = null; render(); }
    else if (S.mailOpen) nav({ mailOpen:null });
  }
});
/* bookmarks: B saves the focused or open object; the picker moves with arrows and traps Tab */
document.addEventListener('keydown', e => {
  if (S.overlay === 'bmpick') {
    const rows = () => [...document.querySelectorAll('#bmplist .bmp-row')], inp = $('#bmpq');
    if (e.key === 'Tab') {
      const f = [...document.querySelectorAll('.bmp button, .bmp input')].filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const r = rows(); if (!r.length) return;
      e.preventDefault();
      const i = r.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') (r[i + 1] || r[0]).focus();
      else if (i <= 0) inp.focus(); else r[i - 1].focus();
    } else if (e.key === 'Enter' && document.activeElement === inp) {
      const r = rows(); if (r[0]) { e.preventDefault(); r[0].click(); }
    }
    return;
  }
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || S.spotOpen || S.overlay) return;
  if (!['b', 'B', 'и', 'И'].includes(e.key)) return;
  const tg = e.target;
  if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
  const c = bmCurrent(); if (!c) return;
  e.preventDefault(); bmToggle(c[0], c[1]);
});
/* all threads: Up/Down move, Enter opens, E marks read, / searches, Esc closes the detail */
document.addEventListener('keydown', e => {
  if (S.section !== 'chat' || S.chatView !== 'threads' || S.spotOpen || S.overlay || e.metaKey || e.ctrlKey || e.altKey) return;
  const tg = e.target, field = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable);
  if (field) {
    if (e.key === 'Escape' && tg.id === 'thvin') { e.preventDefault(); tg.blur(); }
    else if (e.key === 'Escape' && tg.id === 'thq') { e.preventDefault(); if (tg.value) { tg.value = ''; S.thQ = ''; thRefresh(false); } else tg.blur(); }
    return;
  }
  const all = threadsAll(), list = thFiltered(all);
  const rowK = tg && tg.closest && tg.closest('.thr') ? tg.closest('.thr').dataset.k : null;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!list.length) return;
    e.preventDefault();
    const i = list.findIndex(x => x.key === (S.thCur || rowK));
    const n = i < 0 ? 0 : Math.max(0, Math.min(list.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
    S.thCur = list[n].key; thRefresh();
    const r = document.querySelector('.thr.cur'); if (r) { r.scrollIntoView({ block:'nearest' }); r.focus({ preventScroll:true }); }
  } else if (e.key === 'Enter') {
    const k = rowK || S.thCur; if (!k || (tg && tg.closest && tg.closest('button, a') && !tg.classList.contains('thr'))) return;
    e.preventDefault(); thvOpen(k, false);
    const r = document.querySelector('.thr.cur'); if (r) r.focus({ preventScroll:true });
  } else if (e.key === 'e' || e.key === 'E' || e.key === 'у' || e.key === 'У') {
    const k = rowK || S.thCur || S.thOpen, th = k && thById(k);
    if (th && th.unread) { e.preventDefault(); S.undoRead = flagsOf(th.m).filter(x => x.nw); readThread(th.m); thRefresh(); toast(t('Тред отмечен прочитанным','Thread marked as read'), { a:'undoread', label:t('Отменить','Undo') }); }
  } else if (e.key === '/') {
    const q = $('#thq'); if (q) { e.preventDefault(); q.focus(); }
  } else if (e.key === 'Escape' && S.thOpen) {
    S.thOpen = null; render();
  }
});
document.addEventListener('focusout', e => { if (e.target.id === 'newtask' && S.adding && !e.target.value.trim()) { S.adding = false; setTimeout(render, 0); } });
window.addEventListener('resize', () => { const m = isMobileish(); if (m !== S._m) { S._m = m; S.sbOpen = !m; render(); } else fitLayout($('#win')); });
(function bindSbResize() {
  const h = document.getElementById('sbres');
  if (!h) return;
  const win = document.getElementById('win');
  let drag = null;
  const end = () => {
    if (!drag) return;
    drag = null;
    h.classList.remove('drag');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };
  h.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !S.sbOpen) return;
    e.preventDefault();
    e.stopPropagation();
    h.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, w: document.getElementById('sb').getBoundingClientRect().width };
    h.classList.add('drag');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });
  h.addEventListener('pointermove', e => {
    if (!drag) return;
    const max = Math.max(260, Math.min(520, window.innerWidth - 480));
    const next = Math.round(Math.min(max, Math.max(220, drag.w + (e.clientX - drag.x))));
    win.style.setProperty('--sbw', next + 'px');
    fitLayout(win);
  });
  h.addEventListener('pointerup', end);
  h.addEventListener('pointercancel', end);
})();
(function bindGpResize() {
  const h = document.getElementById('gpres');
  if (!h) return;
  const win = document.getElementById('win');
  let drag = null;
  const end = () => {
    if (!drag) return;
    drag = null;
    h.classList.remove('drag');
    void document.getElementById('gp').offsetWidth;
    win.classList.remove('gp-drag');
    fitLayout(win);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };
  h.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !S.garryOpen) return;
    e.preventDefault();
    e.stopPropagation();
    h.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, w: document.getElementById('gp').getBoundingClientRect().width };
    h.classList.add('drag');
    win.classList.add('gp-drag');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });
  h.addEventListener('pointermove', e => {
    if (!drag) return;
    const sb = document.getElementById('sb').getBoundingClientRect().width;
    const max = Math.max(280, Math.min(560, window.innerWidth - 52 - sb - 280));
    const next = Math.round(Math.min(max, Math.max(280, drag.w - (e.clientX - drag.x))));
    win.style.setProperty('--gpw', next + 'px');
    fitLayout(win);
  });
  h.addEventListener('pointerup', end);
  h.addEventListener('pointercancel', end);
})();
/* thread panel (channel) and detail pane (All threads): one shared user-resizable width, S.threadW + localStorage garry.threadW */
const TH_KEY = 'garry.threadW', TH_MIN = 320, TH_DEF = 400, TH_COL = 360;
const thBounds = area => [TH_MIN, Math.max(TH_MIN, Math.min(Math.round(area * 0.6), Math.round(area - TH_COL)))];
const thArea = () => { const w = document.querySelector('#view .chat-wrap'); return w ? w.getBoundingClientRect().width : 0; };
const thClamp = (v, area) => { const [mn, mx] = thBounds(area); return Math.round(Math.max(mn, Math.min(mx, v))); };
const thPanelW = () => { const p = document.querySelector('#view .chat-thread, #view .thv-det'); return p ? Math.round(p.getBoundingClientRect().width) : Math.round(S.threadW); };
function thResHtml() {
  const lbl = t('Изменить ширину треда', 'Resize thread');
  return `<div class="th-res" role="separator" aria-orientation="vertical" tabindex="0" aria-label="${esc(lbl)}" aria-valuemin="${TH_MIN}" aria-valuemax="${thBounds(thArea() || 1200)[1]}" aria-valuenow="${Math.round(S.threadW)}"></div>`;
}
function syncThRes() {
  const hs = document.querySelectorAll('#view .th-res'); if (!hs.length) return;
  const [mn, mx] = thBounds(thArea()), now = thPanelW();
  hs.forEach(h => { h.setAttribute('aria-valuemin', mn); h.setAttribute('aria-valuemax', mx); h.setAttribute('aria-valuenow', now); });
}
function setThreadW(px, save) {
  S.threadW = thClamp(px, thArea());
  document.getElementById('win').style.setProperty('--thw', S.threadW + 'px');
  syncThRes();
  if (save) { try { localStorage.setItem(TH_KEY, String(S.threadW)); } catch (e) {} }
}
(function bindThreadResize() {
  const win = document.getElementById('win');
  let saved = NaN; try { saved = parseInt(localStorage.getItem(TH_KEY), 10); } catch (e) {}
  S.threadW = Number.isFinite(saved) && saved >= TH_MIN && saved <= 4000 ? saved : TH_DEF;
  win.style.setProperty('--thw', S.threadW + 'px');
  /* scrollbar width, so header / filter row / composer keep the same inset as the scrollers that reserve a gutter */
  const pr = document.createElement('div');
  pr.style.cssText = 'position:absolute;visibility:hidden;width:60px;height:60px;overflow:scroll;pointer-events:none';
  document.body.appendChild(pr);
  document.documentElement.style.setProperty('--sbg', (pr.offsetWidth - pr.clientWidth) + 'px');
  pr.remove();
  let drag = null;
  const end = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const h = drag.h; drag = null;
    h.classList.remove('drag');
    win.classList.remove('th-drag');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    try { localStorage.setItem(TH_KEY, String(S.threadW)); } catch (err) {}
  };
  document.addEventListener('pointerdown', e => {
    const h = e.target.closest && e.target.closest('.th-res');
    if (!h || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    try { h.setPointerCapture(e.pointerId); } catch (err) {}
    drag = { h, id:e.pointerId, x:e.clientX, w:thPanelW() };
    h.classList.add('drag');
    win.classList.add('th-drag');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, true);
  document.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    setThreadW(drag.w - (e.clientX - drag.x), false);
  });
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  window.addEventListener('keydown', e => {
    const h = e.target.closest && e.target.closest('.th-res'); if (!h) return;
    const [mn, mx] = thBounds(thArea()), step = e.shiftKey ? 48 : 16, cur = thPanelW();
    let w;
    if (e.key === 'ArrowLeft') w = cur + step;
    else if (e.key === 'ArrowRight') w = cur - step;
    else if (e.key === 'Home') w = mn;
    else if (e.key === 'End') w = mx;
    else return;
    e.preventDefault(); e.stopPropagation();
    setThreadW(w, true);
  }, true);
  document.addEventListener('dblclick', e => {
    if (!e.target.closest || !e.target.closest('.th-res')) return;
    S.threadW = TH_DEF;
    win.style.setProperty('--thw', TH_DEF + 'px');
    try { localStorage.removeItem(TH_KEY); } catch (err) {}
    syncThRes();
  });
  window.addEventListener('resize', syncThRes);
  /* the agent panel and the sidebar change the chat area width without a window resize */
  if (window.ResizeObserver) new ResizeObserver(syncThRes).observe(document.getElementById('view'));
})();
(function bindTabDrag() {
  const tb = document.getElementById('tb');
  if (!tb) return;
  let drag = null;
  const end = e => {
    if (!drag || (e && e.pointerId !== drag.pointer)) return;
    const { started, from, to } = drag;
    drag = null;
    tb.classList.remove('tab-drag');
    if (!started) return;
    S._tabDragged = true;
    if (to !== from) {
      const next = S.tabs.slice();
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      S.tabs = next;
    }
    renderTb();
    setTimeout(() => { S._tabDragged = false; }, 0);
  };
  tb.addEventListener('pointerdown', e => {
    const tab = e.target.closest('.tab');
    if (!tab || e.button !== 0 || e.target.closest('.tx')) return;
    const tabs = [...tb.querySelectorAll('.tab')];
    const index = tabs.indexOf(tab);
    if (index < 0) return;
    drag = { tab, from: index, to: index, x: e.clientX, started: false, pointer: e.pointerId };
  });
  window.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const dx = e.clientX - drag.x;
    if (!drag.started) {
      if (Math.abs(dx) < 5) return;
      drag.started = true;
      drag.rects = [...tb.querySelectorAll('.tab')].map(el => el.getBoundingClientRect());
      drag.tab.classList.add('dragging');
      const wrap = tb.querySelector('.tabs');
      if (wrap) wrap.classList.add('sorting');
      tb.classList.add('tab-drag');
      try { drag.tab.setPointerCapture(e.pointerId); } catch (err) {}
    }
    const tabs = [...tb.querySelectorAll('.tab')];
    const r = drag.rects;
    const center = r[drag.from].left + r[drag.from].width / 2 + dx;
    let to = 0;
    for (let i = 0; i < r.length; i++) if (center > r[i].left + r[i].width / 2) to = i;
    drag.to = to;
    const w = r[drag.from].width + 4;
    tabs.forEach((el, i) => {
      if (i === drag.from) { el.style.transform = `translateX(${dx}px)`; return; }
      let shift = 0;
      if (drag.from < to && i > drag.from && i <= to) shift = -w;
      else if (drag.from > to && i >= to && i < drag.from) shift = w;
      el.style.transform = shift ? `translateX(${shift}px)` : '';
    });
  });
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
})();
/* ---------- home pill popovers (delegated; survive render()) ---------- */
(function homePopovers() {
  const win = document.getElementById('win'), view = document.getElementById('view');
  if (!win || !view) return;
  const pop = document.createElement('div');
  pop.className = 'hpop'; pop.id = 'hpop'; pop.setAttribute('role', 'dialog');
  win.appendChild(pop);
  let kind = null, anchor = null, timer = 0, ptype = 'mouse';
  const canHover = () => ptype !== 'touch' && window.matchMedia('(hover: hover)').matches;
  const clear = () => { if (timer) { clearTimeout(timer); timer = 0; } };
  const pillOf = n => n && n.closest ? n.closest('[data-pop]') : null;
  const titles = { urgent:['Срочные задачи', 'Urgent tasks'], unread:['Важные непрочитанные', 'Unread important'], meeting:['Ближайшая встреча', 'Next meeting'] };
  function place() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const w = Math.min(360, vw - 16);
    pop.style.width = w + 'px';
    let left = r.left;
    if (left + w > vw - 8) left = r.right - w;
    left = Math.max(8, Math.min(left, vw - w - 8));
    pop.classList.remove('up');
    pop.style.maxHeight = Math.max(160, vh - r.bottom - 12) + 'px';
    pop.style.left = left + 'px'; pop.style.top = r.bottom + 'px'; pop.style.bottom = '';
    const h = pop.offsetHeight;
    if (r.bottom + h > vh - 8 && r.top > h + 8) {
      pop.classList.add('up');
      pop.style.maxHeight = Math.max(160, r.top - 12) + 'px';
      pop.style.top = ''; pop.style.bottom = (vh - r.top) + 'px';
    }
  }
  function fill() { pop.innerHTML = `<div class="hpop-card">${homePopHtml(kind)}</div>`; pop.setAttribute('aria-label', T(titles[kind] || ['', ''])); }
  function open(k, el) {
    if (!el || !el.isConnected) return;
    if (anchor && anchor !== el) anchor.setAttribute('aria-expanded', 'false');
    kind = k; anchor = el;
    fill(); place();
    el.setAttribute('aria-expanded', 'true');
    pop.classList.add('open');
  }
  function close(refocus) {
    clear();
    if (!kind) return;
    const had = pop.contains(document.activeElement);
    if (anchor) anchor.setAttribute('aria-expanded', 'false');
    pop.classList.remove('open');
    const a = anchor; kind = null; anchor = null;
    if (refocus && had && a && a.isConnected) a.focus();
  }
  const schedOpen = (k, el, ms) => { clear(); if (kind === k && anchor === el) return; timer = setTimeout(() => { timer = 0; open(k, el); }, ms); };
  const schedClose = ms => { clear(); if (!kind) return; timer = setTimeout(() => { timer = 0; close(); }, ms); };
  const focusables = () => Array.from(pop.querySelectorAll('button, a[href]'));

  document.addEventListener('pointerdown', e => {
    ptype = e.pointerType || 'mouse';
    if (kind && !pop.contains(e.target) && !pillOf(e.target)) close();
  }, true);
  document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ptype = 'mouse'; }, { passive:true });
  document.addEventListener('mouseover', e => {
    if (!canHover()) return;
    const p = pillOf(e.target);
    if (p) { schedOpen(p.dataset.pop, p, kind ? 60 : 120); return; }
    if (kind && pop.contains(e.target)) clear();
  });
  document.addEventListener('mouseout', e => {
    if (!canHover() || !kind) { if (!kind) clear(); return; }
    const from = pillOf(e.target) || (pop.contains(e.target) ? pop : null);
    if (!from) return;
    const to = e.relatedTarget;
    if (to && (pop.contains(to) || pillOf(to))) return;
    schedClose(160);
  });
  document.addEventListener('focusin', e => {
    const p = pillOf(e.target);
    if (p) { if (p.matches(':focus-visible')) schedOpen(p.dataset.pop, p, 120); return; }
    if (kind && pop.contains(e.target)) clear();
  });
  document.addEventListener('focusout', e => {
    if (!kind) return;
    const to = e.relatedTarget;
    if (to && (pop.contains(to) || pillOf(to))) return;
    if (pop.contains(e.target) || pillOf(e.target)) schedClose(160);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && kind) { e.stopPropagation(); close(true); return; }
    const p = pillOf(e.target);
    if (p && e.key === 'ArrowDown') { e.preventDefault(); clear(); open(p.dataset.pop, p); const f = focusables()[0]; if (f) f.focus(); return; }
    if (p && e.key === 'Tab' && !e.shiftKey && kind && anchor === p) { const f = focusables()[0]; if (f) { e.preventDefault(); f.focus(); } return; }
    if (kind && pop.contains(e.target) && e.key === 'Tab') {
      const fs = focusables(), i = fs.indexOf(e.target);
      if (e.shiftKey && i === 0) { e.preventDefault(); const a = anchor; a.focus(); }
      else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); const a = anchor, nx = a && a.nextElementSibling; close(); (nx || a).focus(); }
    }
  }, true);
  /* touch / no-hover devices: tap on a pill toggles the popover instead of navigating */
  document.addEventListener('click', e => {
    const p = pillOf(e.target);
    if (!p) return;
    if (e.pointerType === 'touch' || !canHover()) {
      e.preventDefault(); e.stopPropagation();
      if (kind === p.dataset.pop && anchor === p) close(); else { clear(); open(p.dataset.pop, p); }
    }
  }, true);
  document.addEventListener('click', e => {
    if (!kind) return;
    if (pillOf(e.target) || (pop.contains(e.target) && e.target.closest('[data-a], a[href]'))) close();
  });
  document.addEventListener('scroll', e => { if (kind && e.target !== win && !pop.contains(e.target)) close(); }, true);
  window.addEventListener('resize', () => { if (kind) close(); });
  /* render() replaces #view innerHTML: re-bind the popover to the fresh pill or drop it */
  new MutationObserver(() => {
    if (!kind) return;
    const el = view.querySelector('[data-pop="' + kind + '"]');
    if (!el) { close(); return; }
    anchor = el; el.setAttribute('aria-expanded', 'true'); fill(); place();
  }).observe(view, { childList:true });
})();

/* ---------- product tour bridge (tour.js) ---------- */
window.GARRY_APP = {
  ic, toast,
  section: () => S.section,
  /* same as a click on the rail icon */
  go: s => { S.profileOpen = false; S.spotOpen = false; sec(s); },
  busy: () => !!(S.overlay || S.spotOpen || S.profileOpen),
  settle: () => { S.overlay = null; S.spotOpen = false; S.profileOpen = false; render(); },
  snapshot: () => ({ snap:snap(), hist:hist.slice(), hi, tabs:S.tabs.slice(), badge:S.badge, sbOpen:S.sbOpen, open:S.openFolders ? Object.assign({}, S.openFolders) : null }),
  restore: st => {
    hist = st.hist.slice(); hi = st.hi; apply(st.snap);
    S.tabs = st.tabs.slice(); S.badge = st.badge; S.sbOpen = st.sbOpen;
    if (st.open && S.openFolders) { Object.keys(S.openFolders).forEach(k => { delete S.openFolders[k]; }); Object.assign(S.openFolders, st.open); }
    S.overlay = null; S.spotOpen = false; S.profileOpen = false;
    render();
  },
};
/* ---------- context menu bridge (ctxmenu.js): live state and the helpers its actions reuse ---------- */
window.GARRY_CTXAPI = {
  S, MOD, MAILS, PEOPLE, PROJ, DR_TEAM, DR_DAYS, PK_HOME,
  get lang() { return lang; },
  spot: () => (spotNow.length ? spotNow : spotItems()),
  t, T, esc, ic, av, pn, mk, stName, prioName, stIc, prioIc, dueLabel, mfrom, mailBodyText, chLabel, taskById,
  render, renderSb, renderTb, renderRail, renderOverlay, toast, nav, sec, copyText,
  viewObj, pkGo, pkOk, pkEvent, pkCur, pkClose, pkScopeOf, openChat, openMail,
  bmToggle, bmHas, markGroupRead,
  msgMenu: id => cxMsgMenu(cxParseRef(id)),
  openMsgMenu: (id, at, opts) => cxOpenMsgMenu(id, at, opts),
};

S._m = isMobileish();

/* ---------- boot ---------- */
(function boot() {
  const v = Q.get('view');
  if (v === 'home') { S.section = 'home'; }
  else if (v === 'files') { S.section = 'files'; }
  else if (v === 'cal' || v === 'calendar') { S.section = 'cal'; }
  else if (v === 'chat' || v === 'chats') { S.section = 'chat'; }
  else if (v === 'chat-threads') { S.section = 'chat'; S.chatView = 'threads'; }
  else if (v === 'chat-unread') { S.section = 'chat'; S.chatView = 'unread'; }
  else if (v === 'chat-channel') { S.section = 'chat'; S.chatView = 'chan'; }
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
