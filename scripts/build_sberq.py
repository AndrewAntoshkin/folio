#!/usr/bin/env python3
"""Generate the SberQ case page (sberq.html, sberq-en.html, en/sberq.html).

The chrome (header, language link, toc, footer) is lifted from the Garry page so the
new case stays in step with the rest of the site. Screens live in /img/sberq/ and were
exported from the Figma file without the 4px frame stroke. Idempotent: run it again
after editing the copy below."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://antoshkin.tech"
CSS_V = "26"

# (file, ru caption title, ru caption, en title, en caption, ru alt, en alt)
SECTIONS = [
    {
        "title": ("Почта", "Mail"),
        "lead": (
            "Раздел устроен как привычный почтовый клиент: слева навигация SberQ со счётчиками, в центре список писем с поиском, справа открытое письмо. Восемь экранов живут в одном макете, список слева остаётся на месте.",
            "The section works like a familiar mail client: SberQ navigation with counters on the left, a searchable message list in the middle, and the open message on the right. All eight screens share one layout, and the list on the left stays put.",
        ),
        "figs": [
            ("mail_inbox",
             "Входящие", "Список писем с поиском: статус прочтения, число вложений, ветки ответов. Справа открытое письмо с кнопками «Ответить» и «Переслать».",
             "Inbox", "A searchable message list with read state, attachment count and reply threads. The open message sits on the right with Reply and Forward.",
             "SberQ: раздел «Почта», входящие и открытое письмо", "SberQ: the Mail section with the inbox and an open message"),
            ("mail_forward",
             "Пересылка", "Письмо пишется в том же макете: список слева, форма справа. Поля «Кому», «Копия» и тема с префиксом Fwd:, панель форматирования, цитата исходного письма с вложениями. «Отправить» и «Отменить» стоят на месте кнопок просмотра.",
             "Forward", "Writing happens in the same layout: the list stays on the left, the form sits on the right. To, Cc and a subject with a Fwd: prefix, a formatting bar, and the original message quoted with its attachments. Send and Cancel take the place of the viewing actions.",
             "Пересылка письма в SberQ", "Forwarding a message in SberQ"),
            ("mail_recipient",
             "Выбор получателя", "При вводе в поле «Кому» появляется список коллег: аватар, имя и адрес. Письмо можно дописать и отправить, не покидая раздел и не теряя список писем.",
             "Choosing a recipient", "Typing in the To field opens a list of colleagues with avatar, name and address. The message can be finished and sent without leaving the section or losing the message list.",
             "Выпадающий список коллег в поле «Кому»", "A dropdown of colleagues in the To field"),
            ("mail_new",
             "Новое письмо", "Письмо с нуля: получатель чипом, копия, тема, панель форматирования. Рядом с «Отправить» и «Отменить» появляется «Прикрепить файл».",
             "New message", "A message from scratch: the recipient as a chip, Cc, subject and a formatting bar. Attach file appears next to Send and Cancel.",
             "Новое письмо в SberQ", "A new message in SberQ"),
            ("mail_attach_empty",
             "Прикрепление файла, пустое состояние", "Область перетаскивания с подсказкой, кнопкой «Выбрать файлы» и ограничениями по размеру и формату. «Прикрепить» неактивна, пока нет ни одного файла.",
             "Attaching a file, empty state", "A drop area with a hint, a Choose files button, and size and format limits. Attach stays disabled until there is at least one file.",
             "Модальное окно прикрепления файла, пустое состояние", "The attach-file dialog, empty state"),
            ("mail_attach_loaded",
             "Загруженные файлы", "Два файла загружены, один загружается (64%), один не прошёл по размеру: с пометкой ошибки и кнопкой «Повторить». Счётчик «Прикрепить (2)» считает только успешные.",
             "Uploaded files", "Two files are in, one is uploading (64%), one failed on size and is marked with an error and a Retry button. The Attach (2) counter only counts the files that made it.",
             "Окно прикрепления: загруженные файлы, прогресс и ошибка", "The attach dialog with uploaded files, progress and an error"),
            ("mail_with_files",
             "Письмо с вложениями", "Файлы лежат под текстом чипами с именем, размером и крестиком удаления. «Ещё файл» снова открывает окно, внизу уведомление «Файлы прикреплены» с отменой.",
             "Message with attachments", "Files sit under the text as chips with name, size and a remove cross. Add another file reopens the dialog, and a Files attached toast at the bottom offers an undo.",
             "Письмо с прикреплёнными файлами", "A message with attached files"),
            ("mail_search",
             "Поиск по письмам", "Активное поле с запросом и кнопкой очистки, под ним фильтры: с вложением, новые, от кого. В выдаче найденные слова подсвечены синим, первое письмо открыто справа.",
             "Search", "An active field with the query and a clear button, with filters under it: has attachment, new, from. Matches are highlighted in blue and the first result is open on the right.",
             "Поиск по письмам с фильтрами", "Mail search with filters"),
        ],
    },
    {
        "title": ("Календарь", "Calendar"),
        "lead": (
            "Расписание дня, создание встречи и ответ на приглашение. Правая панель меняется под задачу, шкала дня остаётся на экране.",
            "The day schedule, creating a meeting and answering an invitation. The right panel changes with the task while the day timeline stays on screen.",
        ),
        "figs": [
            ("cal_day",
             "День и встреча", "Расписание по часовой шкале. Онлайн-конференции отмечены значком камеры и своим цветом, линия показывает текущее время, пересекающиеся встречи делят ширину колонками. Справа панель встречи: тип, описание, время, файлы, организатор и участники.",
             "Day and meeting", "A schedule on an hourly scale. Online calls carry a camera icon and their own color, a line marks the current time, and overlapping meetings split the width into columns. The side panel shows the meeting: type, description, time, files, organizer and attendees.",
             "День в календаре SberQ с панелью встречи", "A day in the SberQ calendar with the meeting panel"),
            ("cal_create",
             "Создание события", "Форма в правой панели: тип, название, дата и время, участники, описание, вложения. Пока она заполняется, на шкале уже виден черновик, поэтому понятно, как встреча вписывается в расписание.",
             "Creating an event", "The form lives in the right panel: type, title, date and time, attendees, description and attachments. While it is being filled in, a draft shows on the timeline, so it is clear how the meeting fits the day.",
             "Форма создания события и черновик на шкале дня", "The event form with a draft on the day timeline"),
            ("cal_invite",
             "Приглашение на встречу", "Кто приглашает, кому ещё пришло приглашение, вложение и ответ: «Принять», «Отклонить» или «Предложить другое время». Неподтверждённая встреча на шкале отмечена пунктиром и подписью «ждёт ответа».",
             "Meeting invitation", "Who invites, who else received it, the attachment and the reply: Accept, Decline or Propose another time. An unconfirmed meeting is dashed on the timeline and labeled as waiting for a reply.",
             "Панель входящего приглашения на встречу", "The incoming meeting invitation panel"),
        ],
    },
    {
        "title": ("Команда", "Team"),
        "lead": (
            "Каталог коллег и карточка сотрудника. Связаться с человеком можно, не уходя из раздела.",
            "A directory of colleagues and an employee card. You can reach a person without leaving the section.",
        ),
        "figs": [
            ("team_cards",
             "Сотрудники", "Каталог сеткой карточек: фото, имя, должность, рабочая почта. При наведении рядом с адресом появляются быстрые действия: написать письмо и скопировать адрес.",
             "People", "A directory as a grid of cards: photo, name, role and work email. Hovering reveals quick actions next to the address: write a message and copy the address.",
             "Раздел «Команда»: сетка карточек сотрудников", "The Team section: a grid of employee cards"),
            ("team_detail",
             "Карточка сотрудника", "Модальное окно поверх тонированного раздела: 660 px в ширину и 80% высоты экрана. Вверху фото, имя, должность, почта и быстрые действия, ниже ближайшие встречи и общие файлы. Закрыть можно крестиком или кликом по фону.",
             "Employee card", "A modal over the tinted section, 660 px wide and 80% of the screen height. Photo, name, role, email and quick actions on top, upcoming meetings and shared files below. It closes with the cross or a click on the backdrop.",
             "Карточка сотрудника в модальном окне", "An employee card in a modal"),
        ],
    },
    {
        "title": ("Файлы", "Files"),
        "lead": (
            "Документы компании и просмотр документа в боковой панели. Сетка из четырёх колонок та же, что в разделе «Команда».",
            "Company documents and a document viewer in a side panel. The four-column grid matches the Team section.",
        ),
        "figs": [
            ("files_folders",
             "Папки с документами", "Документы карточками: название, краткое описание, число страниц. При наведении карточка подсвечивается и показывает стрелку перехода.",
             "Document folders", "Documents as cards with title, short description and page count. A card highlights on hover and shows a go-to arrow.",
             "Раздел «Файлы»: карточки документов", "The Files section: document cards"),
            ("files_drawer",
             "Просмотр документа", "Дровер справа вместо модального окна: 660 px в ширину, на всю высоту, список папок остаётся виден затемнённым. Страницы идут одна под другой и прокручиваются внутри панели, в шапке номер страницы и переходы между ними.",
             "Viewing a document", "A right-hand drawer instead of a modal: 660 px wide and full height, with the folder list still visible and dimmed. Pages stack and scroll inside the panel, and the header shows the current page with previous and next controls.",
             "Просмотр документа в боковой панели", "A document open in a side drawer"),
        ],
    },
    {
        "title": ("Созвон", "Call"),
        "lead": (
            "Три экрана разговора: подключение, беседа на двоих, показ экрана с чатом. В отличие от остальных разделов, созвон выполнен в тёмной теме.",
            "Three call screens: joining, a one-on-one talk, and screen sharing with chat. Unlike the other sections, the call is designed in a dark theme.",
        ),
        "figs": [
            ("call_join",
             "Подключение", "Экран перед входом: предпросмотр камеры, переключатели микрофона и камеры с индикатором уровня звука, выбор устройств. Справа видно, что собеседник уже на встрече. Можно войти без видео.",
             "Joining", "The screen before entering: camera preview, microphone and camera toggles with a level meter, and device pickers. The other person is already in the meeting, as shown on the right. Joining without video is an option.",
             "Экран подключения к созвону", "The call join screen"),
            ("call_talk",
             "Разговор на двоих", "Две равные плитки со свечением и крупными аватарами. Говорящий подсвечен синим кольцом и эквалайзером. Вверху таймер, запись, шифрование и качество связи, внизу панель управления: микрофон, камера, показ экрана, реакции, чат и завершение.",
             "One-on-one", "Two equal tiles with a glow and large avatars. The speaker is marked with a blue ring and an equalizer. A timer, recording, encryption and connection quality sit on top, and the control bar sits below: microphone, camera, screen share, reactions, chat and end call.",
             "Созвон на двоих", "A one-on-one call"),
            ("call_share",
             "Показ экрана и чат", "Когда собеседник показывает экран, документ занимает большую часть сцены, участники уходят в колонку справа. Чат открыт прямо в созвоне, короткие сообщения и файлы не прерывают разговор. Активные кнопки панели подсвечены синим.",
             "Screen share and chat", "When the other person shares a screen, the document takes most of the stage and participants move to a column on the right. Chat opens right inside the call, so short messages and files don’t interrupt the talk. Active controls turn blue.",
             "Созвон с показом экрана и открытым чатом", "A call with a shared screen and chat open"),
        ],
    },
]

COMPONENTS = {
    "title": ("Компоненты и сетка", "Components and grid"),
    "lead": (
        "Все экраны собраны из компонентов подключённой библиотеки на общей сетке. Ниже те, что использованы в макетах, и число вхождений каждого.",
        "Every screen is assembled from components of a connected library on a shared grid. Below are the ones used in the layouts and how many times each appears.",
    ),
    "fig": ("components",
            "Компоненты SberQ", "Ячейки и списки, аватары и маркеры, иконки. Под каждым компонентом указано, сколько раз он встречается в макетах.",
            "SberQ components", "Cells and lists, avatars and markers, icons. Each component shows how many times it appears in the layouts.",
            "Библиотека компонентов SberQ, использованных в макетах", "The SberQ components used in the layouts"),
}

COPY = {
    "ru": {
        "title": "SberQ — Андрей Антошкин",
        "desc": "Интерфейс симуляции рабочего дня в SberQ, системе Сбера для оценки управленческих компетенций: почта, календарь, команда, файлы и созвон на единой сетке и общей библиотеке компонентов.",
        "meta": "Сбер · Интерфейс симуляции рабочего дня · Figma",
        "h1": "SberQ",
        "s1": "Описание",
        "s2": "Задача",
        "s3": "Что сделано",
        "p1a": "<strong>SberQ</strong> — система Сбера для оценки управленческих компетенций руководителей и кандидатов на управленческие позиции.",
        "p1b": "Один из этапов оценки — симуляция рабочего дня: участник решает рабочие кейсы в условиях, максимально приближенных к реальным. Он работает с почтой, встречами, коллегами и документами.",
        "stat_big": "Рабочий день",
        "stat_label": "Симуляция для оценки руководителей: участник решает рабочие кейсы в почте, календаре, файлах и созвонах",
        "stat": [("Для кого", "", "Руководители и кандидаты"),
                 ("Цель", "", "Понятный с первых минут"),
                 ("Подход", "", "Привычные разделы, единая навигация"),
                 ("Разделы", "", "Почта, календарь, команда, файлы, созвон")],
        "learn_title": "Что я вынес",
        "learn": [("Привычное экономит время", "Почта, календарь, команда и файлы устроены как знакомые инструменты, поэтому участник не тратит часы симуляции на привыкание."),
                  ("Один макет на раздел", "В почте список остаётся слева, а письмо, форма и вложения меняются справа. В календаре шкала дня на месте, а правая панель подстраивается под задачу."),
                  ("Общая сетка связывает разделы", "Файлы и команда стоят на одной сетке из четырёх колонок, все экраны собраны из компонентов одной библиотеки."),
                  ("Данные как в работе", "Статусы, вложения и участники встреч делают кейс правдоподобным: участник решает задачу, а не разбирается с макетом.")],
        "learn_end": "Интерфейс симуляции хорош, когда участник думает о кейсе, а не об интерфейсе.",
        "p2": "Участник проводит в интерфейсе несколько часов, поэтому он должен быть понятным с первых минут и не отвлекать от самих рабочих кейсов.",
        "tasks": ["Привычные разделы: почта, календарь, команда, файлы.",
                  "Единая навигация и сетка, чтобы не тратить время на привыкание.",
                  "Данные как в реальной работе: статусы, вложения, участники встреч."],
        "p3": "Интерфейсы четырёх разделов и созвона, собранные на общей библиотеке компонентов и единой сетке.",
        "made": [("Почта", "просмотр писем, пересылка, выбор получателя, новое письмо, прикрепление файлов, поиск"),
                 ("Календарь", "расписание дня, создание события, ответ на приглашение"),
                 ("Команда", "карточки сотрудников и детальный просмотр коллеги"),
                 ("Файлы", "папки с документами и просмотр документа в боковой панели"),
                 ("Созвон", "подключение, разговор на двоих, показ экрана и чат")],
        "prev": ("Назад", "Open Social", "/open-social"),
        "fwd": '<div></div>',
        "lang_href": "/en/sberq", "lang_label": "English", "lang_code": "en",
        "canon": f"{BASE}/sberq",
        "hero_alt": "SberQ — кейс, интерфейс симуляции рабочего дня",
    },
    "en": {
        "title": "SberQ — Andrew Antoshkin",
        "desc": "The workday simulation interface for SberQ, Sber’s system for assessing management skills: mail, calendar, team, files and calls on one grid and one component library.",
        "meta": "Sber · Workday simulation interface · Figma",
        "h1": "SberQ",
        "s1": "Overview",
        "s2": "Brief",
        "s3": "Scope",
        "p1a": "<strong>SberQ</strong> is Sber’s system for assessing the management skills of managers and candidates for management roles.",
        "p1b": "One stage of the assessment is a workday simulation: participants work through job cases under conditions as close to real life as possible. They handle mail, meetings, colleagues and documents.",
        "stat_big": "Workday",
        "stat_label": "A simulation for assessing managers: participants solve job cases in mail, calendar, files and calls",
        "stat": [("Audience", "", "Managers and candidates"),
                 ("Goal", "", "Clear from the first minutes"),
                 ("Approach", "", "Familiar sections, one navigation"),
                 ("Sections", "", "Mail, calendar, team, files, call")],
        "learn_title": "What I took away",
        "learn": [("Familiar saves time", "Mail, calendar, team and files work like tools people already know, so participants do not spend the simulation getting used to them."),
                  ("One layout per section", "In mail the list stays on the left while the message, form and attachments change on the right. In the calendar the day scale stays put and the right panel adapts to the task."),
                  ("A shared grid ties sections together", "Files and Team sit on the same four-column grid, and every screen is built from one component library."),
                  ("Data as in real work", "Statuses, attachments and meeting attendees make a case believable: participants solve the task instead of decoding a mockup.")],
        "learn_end": "A workday simulation interface works when participants think about the case, not about the interface.",
        "p2": "Participants spend several hours in the interface, so it has to be clear from the first minutes and stay out of the way of the job cases themselves.",
        "tasks": ["Familiar sections: mail, calendar, team, files.",
                  "One navigation and one grid, so nobody spends time learning the tool.",
                  "Data as in real work: statuses, attachments, meeting attendees."],
        "p3": "Interfaces for four sections and a call, built on one component library and one grid.",
        "made": [("Mail", "reading, forwarding, choosing a recipient, a new message, attaching files, search"),
                 ("Calendar", "the day schedule, creating an event, replying to an invitation"),
                 ("Team", "employee cards and a detailed view of a colleague"),
                 ("Files", "document folders and a document viewer in a side panel"),
                 ("Call", "joining, a one-on-one talk, screen share and chat")],
        "prev": ("Back", "Open Social", "/en/open-social"),
        "fwd": '<div></div>',
        "lang_href": "/sberq", "lang_label": "Русский", "lang_code": "ru",
        "canon": f"{BASE}/en/sberq",
        "hero_alt": "SberQ — case study, an interface for a workday simulation",
    },
}


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def figure(f, i, ru):
    name, tru, dru, ten, den, altru, alten = f
    t, d, a = (tru, dru, altru) if ru else (ten, den, alten)
    return (
        f'<figure class="fig">\n  <img src="/img/sberq/{name}.jpg" alt="{esc(a)}" width="1440" height="900" loading="lazy">\n'
        f'  <figcaption><strong>{esc(t)}:</strong> {esc(d)}</figcaption>\n</figure>'
    )


def build_main(lang):
    ru = lang == "ru"
    c = COPY[lang]
    L = 0 if ru else 1
    toc = []
    out = []
    out.append(
        f'<main id="main" class="pg case">\n<article>\n<header class="art-h">\n<h1>{c["h1"]}</h1>\n'
        f'<p class="meta">{esc(c["meta"])}</p>\n<p class="lead">{esc(c["desc"])}</p>\n</header>\n\n'
        f'<div class="intro"><img src="/img/sberq/cover.jpg" alt="{esc(c["hero_alt"])}" width="1920" height="1080"></div>\n'
    )
    n = 0

    def sec(title, body):
        nonlocal n
        n += 1
        toc.append((f"s{n}", title))
        out.append(f'<section id="s{n}"><h2>{esc(title)}</h2>\n{body}\n</section>\n')

    stat_rows = "\n".join(
        f'    <dt>{esc(k)}' + (f'<small>{esc(s)}</small>' if s else '') + f'</dt><dd>{esc(v)}</dd>' for k, s, v in c["stat"]
    )
    sec(c["s1"],
        f'<p>{c["p1a"]}</p>\n<p>{esc(c["p1b"])}</p>\n\n<div class="stat">\n'
        f'  <div class="stat-big word"><strong>{c["stat_big"]}</strong> <span>{esc(c["stat_label"])}</span></div>\n'
        f'  <dl class="stat-rows">\n{stat_rows}\n  </dl>\n</div>')
    sec(c["s2"],
        f'<p>{esc(c["p2"])}</p>\n<ul>' + "".join(f"<li>{esc(t)}</li>" for t in c["tasks"]) + "</ul>")
    sec(c["s3"],
        f'<p>{esc(c["p3"])}</p>\n<ul>'
        + "".join(f"<li><strong>{esc(k)}</strong> <span>{esc(v)}</span></li>" for k, v in c["made"])
        + "</ul>")
    for s in SECTIONS:
        sec(s["title"][L], f'<p>{esc(s["lead"][L])}</p>\n' + "\n".join(figure(f, i, ru) for i, f in enumerate(s["figs"])))
    sec(COMPONENTS["title"][L], f'<p>{esc(COMPONENTS["lead"][L])}</p>\n' + figure(COMPONENTS["fig"], 0, ru))
    sec(c["learn_title"],
        "<ul>" + "".join(f"<li><strong>{esc(k)}</strong> <span>{esc(v)}</span></li>" for k, v in c["learn"])
        + f"</ul>\n<p>{esc(c['learn_end'])}</p>")
    lab, name, href = c["prev"]
    out.append(f'\n</article>\n<footer class="next"><div class="prev"><span>{lab}</span><a href="{href}">{name}</a></div>{c["fwd"]}</footer>\n</main>')
    toc_html = ('<nav class="toc" aria-label="' + ("Оглавление" if ru else "Contents") + '"><ol>'
                + "".join(f'<li><a href="#{i}" aria-label="{esc(t)}" data-label="{esc(t)}"><span></span></a></li>' for i, t in toc)
                + "</ol></nav>")
    return "".join(out), toc_html


def build(lang):
    ru = lang == "ru"
    tpl = (ROOT / ("garry.html" if ru else "garry-en.html")).read_text()
    c = COPY[lang]
    main, toc = build_main(lang)
    img = f"{BASE}/og/sberq.jpg"

    def sub(pattern, repl, s, flags=0):
        new, k = re.subn(pattern, lambda _m: repl, s, count=1, flags=flags)
        assert k == 1, pattern
        return new

    s = tpl
    s = sub(r"<title>.*?</title>", f"<title>{esc(c['title'])}</title>", s)
    s = sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{c["canon"]}">', s)
    s = sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{esc(c["title"])}">', s)
    s = sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{esc(c["desc"])}">', s)
    s = sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{c["canon"]}">', s)
    s = sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{img}">', s)
    s = sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(c["desc"])}">', s)
    s = sub(r'<a class="lang" href="[^"]*" lang="[^"]*">[^<]*</a>',
            f'<a class="lang" href="{c["lang_href"]}" lang="{c["lang_code"]}">{c["lang_label"]}</a>', s)
    s = sub(r'<main id="main" class="pg[^"]*">.*?</main>', main, s, re.S)
    s = sub(r'<nav class="toc".*?</nav>', toc, s, re.S)
    s = re.sub(r"page\.css\?v=\d+", f"page.css?v={CSS_V}", s)
    return s


def main():
    ru = build("ru")
    en = build("en")
    (ROOT / "sberq.html").write_text(ru)
    (ROOT / "sberq-en.html").write_text(en)
    (ROOT / "en" / "sberq.html").write_text(en)
    print("wrote sberq.html, sberq-en.html, en/sberq.html")


if __name__ == "__main__":
    main()
