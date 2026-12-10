#!/usr/bin/env python3
"""Rewrite the four case-study mains (pulse-ui, open-social, intent-os, ds-eval)
in the narrative case format: identity row, headline metric, problem cards,
hand-marked phrases, takeaways. Figures, tables and code blocks are lifted from
the current pages, so the script is idempotent. Run, then scripts/migrate_evan.py."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def H(t): return f'<mark class="m-hl">{t}</mark>'
def U(t): return f'<span class="m-ul">{t}</span>'
def R(t): return f'<span class="m-ring">{t}</span>'


def cards(items, cls=""):
    out = "".join(f"<li><b>{t}</b><span>{d}</span></li>" for t, d in items)
    return f'<ul class="case-cards {cls}">{out}</ul>'


def steps(items):
    out = "".join(f"<li><b>{t}</b><span>{d}</span></li>" for t, d in items)
    return f'<ol class="case-steps">{out}</ol>'


def stat(big, label, rows, note=""):
    r = "".join(
        f"<div><dt>{k}{f'<small>{s}</small>' if s else ''}</dt><dd>{v}</dd></div>" for k, s, v in rows
    )
    n = f'<p class="case-stat-note">{note}</p>' if note else ""
    return (
        f'<div class="case-stat"><div class="big"><b{" class=long" if len(big) > 4 else ""}>{big}</b><span>{label}</span></div>'
        f'<dl class="rows">{r}</dl></div>{n}'
    )


def facts(rows):
    r = "".join(f'<div class="fact-row"><dt>{k}</dt><dd>{v}</dd></div>' for k, v in rows)
    return f'<dl class="fact-list">{r}</dl>'


def features(items):
    out = "".join(f"<li><strong>{t}</strong><span>{d}</span></li>" for t, d in items)
    return f'<ul class="feature-list">{out}</ul>'


def note(label, text):
    return f'<p class="case-note"><b>{label}</b><span>{text}</span></p>'


def sec(id_, title, body):
    return f'<section id="{id_}"><h2>{title}</h2>\n{body}\n</section>\n'


def head(back, title, lede, actions, logo, who, role, when):
    return (
        f'<header class="art-top">\n    {back}\n    <h1>{title}</h1>\n  </header>\n'
        f'  <div class="art-intro"><p>{lede}</p>{actions}</div>\n'
        f'  <div class="case-id"><span class="case-logo" style="background-image:url({logo})"></span>'
        f'<span class="case-who"><b>{who}</b><span>{role}</span></span><time>{when}</time></div>\n'
    )


def load(name, lang):
    path = ROOT / (f"{name}.html" if lang == "ru" else f"{name}-en.html")
    s = path.read_text()
    m = re.search(r'<main id="main">.*?</main>', s, re.S)
    main = m.group(0)
    figs = re.findall(r'<figure class="case-fig">.*?</figure>', main, re.S)
    back = re.search(r'<a class="back"[^>]*>.*?</a>', main).group(0)
    return s, main, figs, back


def save(name, lang, page, new_main):
    page2 = re.sub(r'<main id="main">.*?</main>', lambda _m: new_main, page, count=1, flags=re.S)
    targets = [ROOT / (f"{name}.html" if lang == "ru" else f"{name}-en.html")]
    if lang == "en":
        targets.append(ROOT / "en" / f"{name}.html")
    for t in targets:
        if lang == "en" and t.parent.name == "en":
            src = t.read_text()
            t.write_text(re.sub(r'<main id="main">.*?</main>', lambda _m: new_main, src, count=1, flags=re.S))
        else:
            t.write_text(page2)


def wrap(inner):
    return f'<main id="main"><div class="col"><article class="art">\n  {inner}\n</article></div></main>'


def cover(logo_name, bg):
    slug = bg.rsplit("/", 1)[-1].rsplit(".", 1)[0]
    return f'<div class="pcover pshot"><img src="/img/peek/{slug}.jpg" alt="{logo_name}"></div>'


# ──────────────────────────── Pulse UI ────────────────────────────
def pulse(lang):
    page, main, F, back = load("pulse-ui", lang)
    tbl = re.search(r"<table>.*?</table>", main, re.S).group(0)
    ru = lang == "ru"
    btn = '<div class="actions" style="justify-content:flex-start"><a class="btn mint" href="https://pulse-hcm.ru/" target="_blank" rel="noopener">' + ("Платформа «Пульс»" if ru else "Pulse platform") + "</a></div>"
    if ru:
        h = head(back, "Pulse UI",
                 "Как разрозненные экраны HR-платформы «Пульс» стали одной дизайн-системой, на которой работают 65+ сервисов.",
                 btn, "/img/gen/pulse-ui.jpg", "Сбер · HR-платформа «Пульс»", "Design System Lead", "2021 — 2025")
        about = (
            f'<p class="case-lead">Дизайн-система <strong>Pulse UI</strong> (в ранних версиях — Impulse DS) держит интерфейсы <a href="https://pulse-hcm.ru/" target="_blank" rel="noopener noreferrer">«Пульса»</a> в Сбере: от промо-лендингов до таблиц, аналитических дашбордов и командных календарей. На ней построено {R("65+ сервисов")}.</p>'
            f'<p>Я вёл систему как Design System Lead с 2021 по 2025 год. Ядро команды — владелец продукта, два дизайнера и два фронтенд-разработчика. За полтора года мы {H("собрали разрозненные экраны в одну систему токенов")}: продуктовые команды сами добавляют в неё компоненты, а качество проверяет {U("Design Gate")}.</p>'
            '<p>Главная архитектурная особенность — гибкая темизация. Через семантические токены и связи между уровнями палитры система меняет цветовую схему, типографику и скругления без пересборки продуктовых экранов — под разные бренды и предпочтения пользователей.</p>'
            + stat("60%", "Adoption — доля интерфейсов, собранных из компонентов системы",
                   [("CSI", "Component Satisfaction Index", "81%"), ("Custom Usage", "доля кастомных решений", "15%"),
                    ("Цветовые токены", "миграция продуктовых команд", "50+ за 4 мес.")],
                   "Срез на Q1 2024 — результаты за 1,5 года работы.")
            + facts([("Мой вклад", "Исследование · Стратегия · Проектирование · Разработка · Внедрение · Поддержка"),
                     ("Команда", "Владелец продукта · Дизайнер (×2) · Frontend-разработчик (×2)"),
                     ("Масштаб", "65+ сервисов платформы «Пульс» · 50+ продуктовых команд")])
            + F[0] + F[1])
        problems = (
            f'<p>Когда мы начали пересобирать систему, вокруг библиотеки накопилось шесть узких мест. Главное из них: {H("команды воспринимали библиотеку как внешнее ограничение")}, а не как общий инструмент ускорения. Остальные тормозили и нас, и продуктовые команды платформы.</p>'
            + cards([
                ("Много кастомных компонентов", "Команды собирали собственные локальные версии кнопок, модалок и таблиц вместо общей библиотеки."),
                ("Нет производственного процесса", "Не было прозрачных этапов исследования, оценки, тестирования, ревью и демо перед выкаткой компонентов."),
                ("Нет долгосрочной стратегии", "Система жила в режиме закрытия точечных тикетов, без общего плана под цели бизнеса и будущие сервисы."),
                ("Команды не видят ценности", "Дизайнеры и разработчики воспринимали ДС как ограничение, а не как способ работать быстрее."),
                ("Не хватает компонентов", "Не было паттернов для сложных сценариев и критериев, что живёт в ядре, а что остаётся локальным."),
                ("Figma и код расходятся", "Состояния и API компонентов отличались, а в макетах появлялось то, чего ещё нет в Storybook."),
            ]))
        solutions = steps([
            ("Аудит библиотеки и сокращение кастома", "Нашли дубли, неиспользуемые и устаревшие элементы. По итогам собрали стратегию поэтапной замены кастомных решений на компоненты системы, чтобы сократить кастом и поднять Adoption."),
            ("Перезапуск производственного пайплайна", "Закрепили обязательные этапы: исследование, оценка, тестирование, дизайн- и код-ревью, регулярные демо для команд. Чтобы убрать ручные ошибки, автоматизировали сборку и деплой компонентов."),
            ("Долгосрочная стратегия и открытый бэклог", f"Изучили практики зрелых систем и сопоставили с дорожной картой «Пульса». Каждая продуктовая команда {U('видит приоритеты и статус нужных ей компонентов')} в открытом бэклоге."),
            ("«Ядро vs локальное» и закрытие гэпов", f"Разделили недостающее на универсальные примитивы для общей библиотеки и узкие продуктовые блоки, которые остаются локальными. Нашли расхождения между Figma и кодом и синхронизировали выпуск с Storybook, чтобы в макетах не было компонентов, которых ещё нет в разработке. Для синхронности запустили регулярный процесс {U('DS Check up')}."),
            ("Обучение и вовлечение команд", "Серия обучающих встреч, практических сессий и митапов для дизайнеров и разработчиков платформы: как устроена библиотека, что в планах и по каким правилам собираются экраны."),
        ])
        arch = (
            '<p>Когда бизнес поставил задачу поддерживать смену цветовых тем, пришлось заново продумать цвет и семантику. Мы разделили базовую палитру (10 цветовых рядов в шкале <code>10–100</code> плюс градиенты) и слой <strong>semantic tokens</strong> (<code>bg-primary</code>, <code>text-secondary</code>, интерактивные состояния, токены иллюстраций) для светлой и тёмной тем.</p>'
            + F[2]
            + f'<p>Мы подготовили пошаговый план миграции в макетах и в коде. Сложнее всего переезд давался командам с большим числом экранов; с плотной поддержкой {R("более 50 команд")} перешли на новые токены {H("за 4 месяца")}.</p>'
            '<p>Параллельно формализовали базовые уровни системы в версии <code>1.0.0</code> со сквозными ссылками на Storybook и гайдлайны:</p>'
            '<ul><li><strong>Тени:</strong> четыре уровня высоты (<code>small</code> для карточек, <code>medium</code> для поповеров, <code>large</code> для модалок и offcanvas, <code>extraLarge</code> для drag &amp; drop) отдельно для светлой и тёмной темы;</li>'
            '<li><strong>Типографика:</strong> заголовки на <code>SB Sans Display</code> и текст на <code>SB Sans Text</code> по стандарту контрастности <strong>WCAG 2.1 AA</strong>;</li>'
            '<li><strong>Сетка и отступы:</strong> 12 колонок для экранов от <code>1024dp</code> до <code>2560dp</code> с учётом сайдбара и единый ритм на модуле <code>4px</code>.</li></ul>'
            + F[3] + F[4]
            + '<p>Каждый сложный компонент документировали так, чтобы у дизайнера и разработчика не оставалось серых зон: от анатомии и сценариев «когда использовать / когда нет» до адаптива, вариантов шапки и подвала и поведения при скролле.</p>'
            + F[5])
        more = features([
            ("Процесс контрибьюта от продуктовых команд", "Командой ядра из двух дизайнеров и двух разработчиков не закрыть запросы 65+ сервисов. Мы описали прозрачный процесс: продуктовые команды сами предлагают и разрабатывают компоненты, чинят баги и вносят доработки в общую библиотеку."),
            ("Контроль качества Design Gate", "Обязательная проверка макетов перед разработкой и сверстанных экранов перед релизом. Со временем это направление выросло в отдельную команду, потому что стало критичным контуром качества для руководства платформы."),
            ("Прикладная документация", "Жизненный цикл компонента от идеи до депрекейта, гайды по сборке локальных компонентов, инструкции по миграции на семантические токены и правила прохождения ревью."),
            ("Другое отношение к системе", "Открытый бэклог, демо, обучение и контрибьют сделали своё дело: команды перестали видеть в ДС внешний барьер и стали участвовать в обсуждении архитектуры и развитии библиотеки."),
        ])
        metrics = (
            f'<p>Здоровье системы мы мерили тремя числами: {U("CSI")} (Component Satisfaction Index, удовлетворённость команд), {U("Adoption")} (доля интерфейсов на компонентах системы) и {U("Custom Usage")} (доля кастомных решений в продуктах). Вот что за ними стоит.</p>'
            + tbl)
        take = (
            cards([
                ("Принятие рождается из процесса", "Открытый бэклог, демо, обучение и контрибьют работали вместе: по отдельности это набор активностей, вместе — причина, по которой команды перестали видеть в системе барьер."),
                ("Ядро и локальное нужно разделить явно", "Критерий, что идёт в общую библиотеку, а что остаётся продуктовым, помогает закрывать нехватку компонентов и не раздувать ядро."),
                ("Дизайн и код должны выходить вместе", "Синхронный выпуск Figma и Storybook и регулярный DS Check up нужны, чтобы в макетах не жили компоненты, которых ещё нет в разработке."),
                ("Качество — отдельный контур", "Design Gate вырос в отдельную команду, потому что проверка макетов и верстки оказалась критичной для руководства платформы."),
            ], "tk plain")
            + '<p class="case-close">Систему оценивают не по числу компонентов, а по тому, сколько интерфейсов команды собирают из них сами.</p>'
            + note("Команда", "Ядро: владелец продукта, два дизайнера и два фронтенд-разработчика. Продуктовые команды «Пульса» вносили компоненты через процесс контрибьюта."))
        parts = [("about", "Обзор", about), ("problems", "Что мешало", problems), ("solutions", "Что сделали", solutions),
                 ("architecture", "Токены, основы и спецификации", arch), ("initiatives", "Что ещё сделали", more),
                 ("metrics", "Результаты", metrics), ("takeaways", "Что я вынес", take)]
    else:
        h = head(back, "Pulse UI",
                 "How the scattered screens of Sber’s Pulse HR platform became one design system that 65+ services run on.",
                 btn, "/img/gen/pulse-ui.jpg", "Sber · Pulse HR platform", "Design System Lead", "2021 — 2025")
        about = (
            f'<p class="case-lead"><strong>Pulse UI</strong> (Impulse DS in its early versions) is the design system behind Sber’s <a href="https://pulse-hcm.ru/" target="_blank" rel="noopener noreferrer">Pulse</a> HR platform: from promo landings to tables, analytics dashboards and team calendars. It carries {R("65+ services")}.</p>'
            f'<p>I led it as Design System Lead from 2021 to 2025. The core team was a product owner, two designers and two frontend engineers. In a year and a half we {H("turned scattered screens into one token system")}: product teams add components to it themselves, and {U("Design Gate")} checks the quality.</p>'
            '<p>The key architectural idea is flexible theming. Semantic tokens and links between palette levels let the system change colour scheme, typography and corner radii without rebuilding product screens, for different brands and user preferences.</p>'
            + stat("60%", "Adoption: share of interfaces built from system components",
                   [("CSI", "Component Satisfaction Index", "81%"), ("Custom Usage", "share of custom solutions", "15%"),
                    ("Colour tokens", "product teams migrated", "50+ in 4 mo")],
                   "Snapshot at Q1 2024, results over 1.5 years of work.")
            + facts([("My contribution", "Research · Strategy · Design · Development · Rollout · Support"),
                     ("Team", "Product owner · Designers (×2) · Frontend engineers (×2)"),
                     ("Scale", "65+ Pulse platform services · 50+ product teams")])
            + F[0] + F[1])
        problems = (
            f'<p>When we started rebuilding the system, six bottlenecks had piled up around the library. The main one: {H("teams saw the library as an outside constraint")}, not as a shared tool for moving faster. The rest slowed both us and the product teams.</p>'
            + cards([
                ("Too many custom components", "Teams built their own local buttons, modals and tables instead of reusing the shared library."),
                ("No production process", "No clear stages of research, estimation, testing, review and demo before components shipped."),
                ("No long-term strategy", "The system closed one-off tickets with no overall plan for business goals or future services."),
                ("Teams don’t see the value", "Designers and engineers treated the system as a limit, not a way to work faster."),
                ("Missing components", "No patterns for complex scenarios and no rule for what lives in the core and what stays local."),
                ("Figma and code drift apart", "Component states and APIs differed, and mockups used things that weren’t in Storybook yet."),
            ]))
        solutions = steps([
            ("Library audit and cutting custom", "We found duplicates, unused and outdated elements, then built a plan to replace custom solutions with system components step by step, to cut custom usage and raise Adoption."),
            ("Relaunching the production pipeline", "We fixed the mandatory stages: research, estimation, testing, design and code review, regular demos for teams. To remove manual errors we automated component build and deploy."),
            ("Long-term strategy and an open backlog", f"We studied mature systems and matched them against the Pulse roadmap. Every product team {U('sees priorities and status of the components it needs')} in an open backlog."),
            ("“Core vs local” and closing gaps", f"We split what was missing into universal primitives for the shared library and narrow product blocks that stay local. We found Figma-to-code mismatches and synced releases with Storybook so mockups don’t use components that aren’t built yet. A regular {U('DS Check up')} keeps them in sync."),
            ("Training and engaging teams", "A series of training meetings, hands-on sessions and meetups for designers and engineers across the platform: how the library works, what’s planned and the rules for building screens."),
        ])
        arch = (
            '<p>When the business asked for switchable colour themes, we had to rethink colour and semantics. We separated the base palette (10 colour ramps on a <code>10–100</code> scale plus gradients) from a layer of <strong>semantic tokens</strong> (<code>bg-primary</code>, <code>text-secondary</code>, interactive states, illustration tokens) for light and dark themes.</p>'
            + F[2]
            + f'<p>We prepared a step-by-step migration plan for design and code. Teams with many screens had the hardest move; with close support, {R("more than 50 teams")} moved to the new tokens {H("in 4 months")}.</p>'
            '<p>In parallel we formalised the base layers as version <code>1.0.0</code>, linked to Storybook and guidelines:</p>'
            '<ul><li><strong>Shadows:</strong> four elevation levels (<code>small</code> for cards, <code>medium</code> for popovers, <code>large</code> for modals and offcanvas, <code>extraLarge</code> for drag &amp; drop), separate for light and dark;</li>'
            '<li><strong>Typography:</strong> headings in <code>SB Sans Display</code> and text in <code>SB Sans Text</code>, meeting <strong>WCAG 2.1 AA</strong> contrast;</li>'
            '<li><strong>Grid and spacing:</strong> 12 columns for <code>1024dp</code> to <code>2560dp</code> with and without the sidebar, and one rhythm on a <code>4px</code> module.</li></ul>'
            + F[3] + F[4]
            + '<p>Each complex component was documented so designers and engineers have no grey areas: from anatomy and “when to use / when not to” to responsive behaviour, header and footer variants, and scrolling.</p>'
            + F[5])
        more = features([
            ("Contribution process for product teams", "A core team of two designers and two engineers can’t cover the requests of 65+ services. We described a transparent process: product teams propose and build components, fix bugs and make improvements in the shared library themselves."),
            ("Design Gate quality control", "A mandatory check of mockups before development and of built screens before release. Over time it grew into a separate team, because it became a critical quality loop for the platform’s leadership."),
            ("Applied documentation", "The component lifecycle from idea to deprecation, guides for building local components, migration instructions for semantic tokens and review rules."),
            ("A different attitude to the system", "The open backlog, demos, training and contribution did their work: teams stopped seeing the system as an outside barrier and joined the discussion of architecture and the library’s growth."),
        ])
        metrics = (
            f'<p>We tracked the health of the system with three numbers: {U("CSI")} (Component Satisfaction Index, how satisfied teams are), {U("Adoption")} (share of interfaces built on system components) and {U("Custom Usage")} (share of custom solutions in products). Here is what stands behind them.</p>'
            + tbl)
        take = (
            cards([
                ("Adoption comes from the process", "The open backlog, demos, training and contribution worked together: apart they are activities, together they are why teams stopped seeing the system as a barrier."),
                ("Split core and local explicitly", "A rule for what goes into the shared library and what stays product-specific helps close the component gap without bloating the core."),
                ("Design and code ship together", "Releasing Figma and Storybook in sync and a regular DS Check up are needed so mockups don’t use components that aren’t built yet."),
                ("Quality is its own loop", "Design Gate grew into a separate team because checking mockups and built screens turned out to be critical for the platform’s leadership."),
            ], "tk plain")
            + '<p class="case-close">A system is measured not by the number of components but by how many interfaces teams build from them on their own.</p>'
            + note("Team", "Core: a product owner, two designers and two frontend engineers. Pulse product teams contributed components through the contribution process."))
        parts = [("about", "Overview", about), ("problems", "What got in the way", problems), ("solutions", "What we did", solutions),
                 ("architecture", "Tokens, foundations and specs", arch), ("initiatives", "What else we shipped", more),
                 ("metrics", "Results", metrics), ("takeaways", "Takeaways", take)]
    body = h + '  <div class="prose">' + cover("Pulse UI", "/img/gen/pulse-ui.jpg") + "".join(sec(*p) for p in parts) + "</div>"
    save("pulse-ui", lang, page, wrap(body))


# ──────────────────────────── Open Social ────────────────────────────
def social(lang):
    page, main, F, back = load("open-social", lang)
    ru = lang == "ru"
    if ru:
        h = head(back, "Open Social",
                 "Социальная сеть для частных инвесторов внутри «Открытие Брокер», где мнению можно доверять, потому что у автора видна его торговая история.",
                 '<div class="actions" style="justify-content:flex-start"></div>', "/img/gen/open-social.jpg",
                 "Открытие Брокер · iOS", "Senior Product Designer", "2020 — 2021")
        about = (
            '<p class="case-lead">Open — социальная сеть для частных инвесторов, встроенная в мобильное приложение «Открытие Брокер». Инвестор публикует идею по бумаге, обсуждает новости рынка и подписывается на авторов, тикеры и хэштеги — внутри брокера, рядом со счётом и портфелем, а не в стороннем канале.</p>'
            f'<p>Главное отличие от обычной соцсети: у автора {H("подтверждённая история торговли")}. В профиле видно, каким портфелем он управляет, какая у него доходность и сколько сделок он совершил. Это даёт читателю {U("основание доверять мнению")}, а автору — повод вести профиль.</p>'
            + stat("3", "экрана в ядре продукта: профиль, лента и публикация",
                   [("Онбординг", "от приветствия до первой публикации", "5 экранов"), ("Обучающие сторис", "после открытия счёта", "1 мысль · 1 кнопка"),
                    ("Размер портфеля", "диапазоном вместо суммы", "от 3 000 000 ₽")],
                   "Состав продукта по макетам кейса.")
            + facts([("Мой вклад", "Исследование · Проектирование · UI-дизайн · Контент и обучение"), ("Платформа", "Мобильное приложение (iOS)")])
            + F[0])
        problem = (
            f'<p>Для новой социальной сети главный риск — {R("пустая лента")}. А для инвестиционной ещё и вопрос, чьим мнениям верить. Нужно было решить четыре задачи сразу.</p>'
            + cards([
                ("Чему верить", "Идея по бумаге ничего не стоит без основания. У автора должна быть видна его торговля."),
                ("С первого входа не пусто", "Лента строится из данных, которые онбординг собирает сразу, и ведёт к первому посту."),
                ("Что делать новичку", "После открытия счёта нужен короткий путь к первому действию, а не длинная инструкция."),
                ("Деньги автора приватны", "Нужно показать масштаб портфеля, не раскрывая точную сумму."),
            ], "plain"))
        feed = (
            '<p>Ядро продукта — три экрана: профиль автора, лента по хэштегу или тикеру и отдельная публикация с обсуждением.</p>'
            + F[1]
            + features([
                ("Аналитика в профиле вместо одних подписчиков", f"Портфель, доходность и число сделок подтягиваются из брокерского счёта. Размер портфеля показан {U('диапазоном')} («от 3 000 000 ₽»), а не точной суммой: читатель понимает масштаб автора, а автор не раскрывает свои деньги."),
                ("Подписка на бумаги, а не только на людей", "Блок «Слежу за» собирает тикеры, которые интересны инвестору (SBER, GAZ, MEGA). На хэштег вроде #USD тоже можно подписаться и видеть все публикации по теме в одной ленте."),
                ("Тикеры прямо в тексте", "Бумага упоминается через знак доллара: $AAPL, $GAZ. Упоминание становится ссылкой, а под шапкой поста появляются карточки упомянутых бумаг с изменением цены. Пост можно отметить сразу несколькими тикерами."),
                ("Привычная механика соцсети", "Лайки и дизлайки, репосты с подписью «сделал(а) репост», ответы в комментариях. В поле комментария есть быстрые кнопки $ и @, чтобы упомянуть бумагу или человека без поиска по клавиатуре."),
            ]))
        onb = (
            '<p>Пустая лента — главный риск для новой соцсети, поэтому онбординг сразу собирает данные, из которых строится лента, и подводит человека к первому посту.</p>'
            + F[2]
            + features([
                ("Выбор бумаг пузырями", "Эмитенты показаны кружками с логотипами: Газпром, Сбербанк, ВТБ, Группа ПИК и другие. Выбор занимает пару касаний, а лента с первого входа заполнена публикациями по этим бумагам. Шаг можно пропустить."),
                ("Аватар без лишних усилий", "Можно выбрать готовый аватар или загрузить своё фото. Профиль без картинки выглядит пустым, и его реже читают."),
                ("Редактор публикации", "В посте могут быть текст, хэштеги, ссылка с превью и фото. Над клавиатурой — кнопки для тикера, упоминания, картинки и хэштега."),
            ]))
        stories = (
            '<p>Сразу после открытия брокерского счёта человек получает серию коротких сторис. Они объясняют, с чего начать, и ведут к первому действию в приложении.</p>'
            + F[3]
            + f'<p>У каждой сторис {H("одна мысль и одна кнопка")}: «Узнать подробнее» или «Пополнить счёт». Начать предлагается с простого: БПИФ, голубые фишки, ОФЗ, пополнение от 5000 рублей. Лайк, дизлайк и закладка внизу экрана показывают, какие темы новичкам понятны, а какие нужно переписать.</p>')
        crowd = (
            '<p>Для промо-материалов и обложек я собрал визуальный язык вокруг одной идеи: инвестора в сети узнают по аватару и доходности. Лучшие авторы выделяются цветом и размером, остальные сливаются в фон.</p>'
            + F[4])
        take = (
            cards([
                ("Доверие даёт история", "Портфель, доходность и число сделок в профиле дают читателю основание верить мнению автора, а не принимать его на слово."),
                ("Сначала наполнить ленту", "Выбор бумаг в онбординге превращает пустую ленту в живую с первого входа."),
                ("Приватность и польза совместимы", "Диапазон вместо точной суммы показывает масштаб автора и ничего не раскрывает о его деньгах."),
                ("Один шаг — одна мысль", "В обучающих сторис у каждой карточки одна идея и одна кнопка, а реакции подсказывают, что переписать."),
            ], "tk plain")
            + '<p class="case-close">Принцип продукта: за словами автора должна стоять его торговля.</p>')
        parts = [("about", "Обзор", about), ("problem", "Задача", problem), ("feed", "Профиль, лента и публикация", feed),
                 ("onboarding", "Онбординг и первая публикация", onb), ("stories", "Обучающие сторис для новичков", stories),
                 ("crowd", "Доходность как часть профиля", crowd), ("takeaways", "Что я вынес", take)]
    else:
        h = head(back, "Open Social",
                 "A social network for retail investors inside Otkritie Broker, where an opinion can be trusted because the author’s trading history is visible.",
                 '<div class="actions" style="justify-content:flex-start"></div>', "/img/gen/open-social.jpg",
                 "Otkritie Broker · iOS", "Senior Product Designer", "2020 — 2021")
        about = (
            '<p class="case-lead">Open is a social network for retail investors built into the Otkritie Broker mobile app. An investor posts an idea about a security, discusses market news and follows authors, tickers and hashtags, all inside the broker, next to the account and portfolio, not in an outside channel.</p>'
            f'<p>The main difference from an ordinary social network: the author has a {H("verified trading history")}. The profile shows which portfolio they manage, their return and how many trades they made. That gives the reader {U("a reason to trust the opinion")}, and the author a reason to keep the profile.</p>'
            + stat("3", "screens at the core of the product: profile, feed and post",
                   [("Onboarding", "from welcome to the first post", "5 screens"), ("Learning stories", "after opening an account", "1 idea · 1 button"),
                    ("Portfolio size", "a range instead of an amount", "from ₽3,000,000")],
                   "Product composition as shown in the case designs.")
            + facts([("My contribution", "Research · Design · UI design · Content and training"), ("Platform", "Mobile app (iOS)")])
            + F[0])
        problem = (
            f'<p>The main risk for a new social network is {R("an empty feed")}. For an investing one there is also the question of whose opinions to believe. Four problems had to be solved together.</p>'
            + cards([
                ("What to trust", "An idea about a security is worth little without a basis. The author’s trading must be visible."),
                ("Never empty at first login", "The feed is built from data that onboarding collects right away and leads to the first post."),
                ("What a newcomer does", "After opening an account they need a short path to a first action, not a long manual."),
                ("The author’s money is private", "Show the scale of the portfolio without revealing the exact amount."),
            ], "plain"))
        feed = (
            '<p>The core of the product is three screens: the author’s profile, a feed by hashtag or ticker, and a single post with its discussion.</p>'
            + F[1]
            + features([
                ("Analytics in the profile, not just followers", f"Portfolio, return and trade count come from the brokerage account. The portfolio size is shown as a {U('range')} (“from ₽3,000,000”), not an exact sum: the reader sees the author’s scale and the author doesn’t reveal their money."),
                ("Follow securities, not only people", "A “Watching” block collects the tickers an investor cares about (SBER, GAZ, MEGA). You can also follow a hashtag like #USD and see every post on the topic in one feed."),
                ("Tickers right in the text", "A security is mentioned with a dollar sign: $AAPL, $GAZ. The mention becomes a link, and cards of the mentioned securities with their price change appear under the post header. A post can carry several tickers."),
                ("Familiar social mechanics", "Likes and dislikes, reposts with a “reposted” line, replies in comments. The comment field has quick $ and @ buttons to mention a security or a person without hunting on the keyboard."),
            ]))
        onb = (
            '<p>An empty feed is the main risk for a new social network, so onboarding collects the data the feed is built from straight away and guides the person to a first post.</p>'
            + F[2]
            + features([
                ("Picking securities in bubbles", "Issuers appear as circles with logos: Gazprom, Sberbank, VTB, PIK Group and others. Choosing takes a couple of taps, and from the first login the feed is full of posts about those securities. The step can be skipped."),
                ("An avatar with no effort", "Pick a ready avatar or upload your own photo. A profile without a picture looks empty and gets read less."),
                ("Post editor", "A post can include text, hashtags, a link with preview and a photo. Above the keyboard are buttons for a ticker, a mention, an image and a hashtag."),
            ]))
        stories = (
            '<p>Right after opening a brokerage account a person gets a series of short stories. They explain where to start and lead to a first action in the app.</p>'
            + F[3]
            + f'<p>Each story has {H("one idea and one button")}: “Learn more” or “Top up”. The suggested start is simple: exchange-traded funds, blue chips, federal bonds, a top-up from 5,000 roubles. Like, dislike and bookmark at the bottom show which topics beginners understand and which need rewriting.</p>')
        crowd = (
            '<p>For promo materials and covers I built a visual language around one idea: investors are recognised by their avatar and return. The best authors stand out in colour and size, the rest blend into the background.</p>'
            + F[4])
        take = (
            cards([
                ("Trust comes from history", "Portfolio, return and trade count in the profile give the reader a reason to believe the author instead of taking them at their word."),
                ("Fill the feed first", "Choosing securities in onboarding turns an empty feed into a live one from the first login."),
                ("Privacy and usefulness can coexist", "A range instead of an exact sum shows the author’s scale and reveals nothing about their money."),
                ("One step, one idea", "In learning stories each card has one idea and one button, and reactions show what to rewrite."),
            ], "tk plain")
            + '<p class="case-close">The product principle: behind an author’s words there should be their trading.</p>')
        parts = [("about", "Overview", about), ("problem", "The problem", problem), ("feed", "Profile, feed and post", feed),
                 ("onboarding", "Onboarding and the first post", onb), ("stories", "Learning stories for newcomers", stories),
                 ("crowd", "Returns as part of the profile", crowd), ("takeaways", "Takeaways", take)]
    body = h + '  <div class="prose">' + cover("Open Social", "/img/gen/open-social.jpg") + "".join(sec(*p) for p in parts) + "</div>"
    save("open-social", lang, page, wrap(body))


# ──────────────────────────── Intent OS ────────────────────────────
def intent(lang):
    page, main, F, back = load("intent-os", lang)
    tbl = re.search(r"<table>.*?</table>", main, re.S).group(0)
    ru = lang == "ru"
    if ru:
        actions = '<div class="actions" style="justify-content:flex-start"><a class="btn mint" href="/demos/intent-os/">Открыть интерактивный прототип</a></div>'
        h = head(back, "Intent OS",
                 "Прототип операционной системы без приложений и папок: человек говорит, что ему нужно, а система собирает пространство под экран и контекст.",
                 actions, "/img/gen/intent-os.jpg", "Intent OS · интерактивный прототип", "Концепция, дизайн и прототип", "HTML · CSS · JS")
        about = (
            '<p class="case-lead">Человеку не нужно вспоминать, в какой программе решается задача. Он формулирует намерение, а система собирает под него рабочее пространство из нужного контента и действий.</p>'
            f'<p>Сегодня одна задача — например, договориться о поездке — {H("размазана по почте, мессенджеру, календарю, сайтам авиакомпаний, картам и заметкам")}. Каждый переход между приложениями сбивает фокус. В Intent OS задача живёт в одном пространстве, а интерфейс подстраивается под неё и под устройство, на котором человек сейчас работает.</p>'
            + stat("5", "границ, где модель «от намерения» упирается в реальные ограничения",
                   [("Устройства", "десктоп, телефон, автомобиль 1600×800", "3"), ("Состояние и реестр модулей", "общие для всех устройств", "1"),
                    ("Темы × акценты", "день и ночь", "2 × 4"), ("Языки", "интерфейс и данные", "RU / EN")],
                   "Прототип на моковых данных, а не продакшен-ОС.")
            + facts([("Формат", "Интерактивный прототип (HTML / CSS / JS, один файл без сборщиков)")])
            + features([
                ("Пространство из намерения", f"Фраза «Спланировать поездку в Лиссабон» собирает пространство с потоками рейсов, жилья, маршрута и сборов, а в шапке появляется полоса плана с прогрессом. {U('Чем конкретнее намерение, тем компактнее пространство')}: «Разбуди меня в 7:30, если не будет снега» превращается в один модуль."),
                ("Потоки и модули", "Поток — горизонтальная цепочка модулей, между потоками переходят стрелками ↑ ↓. Модуль описывается как предмет, действие и условие и сам генерирует нужный интерфейс: письмо, чат, календарь, живую карту с маршрутом, плеер, объявления, будильник с условиями, погоду, карточку товара."),
                ("Строка намерения у каждого модуля", "Командная строка, естественный язык и подсказки интерфейса в одном поле. Пока вы печатаете, фраза разбирается на предмет, действие и условие: «напомни собрать вещи, когда рейс забронирован» превращает модуль в напоминание с триггером."),
                ("Всё работает на моковых данных", "Каждая кнопка выполняет действие: бронирует рейс, создаёт событие, отправляет письмо по условию, прокладывает маршрут, управляет климатом и зарядкой в авто. Есть голосовой ввод с живой сферой, выделение текста в новый модуль и переключатель RU / EN."),
            ])
            + F[0])
        forms = (
            f'<p>Главная проверка архитектуры: переносится ли модель пространств и модулей за пределы десктопа {H("без переписывания сценариев")}. В прототипе одно состояние, один реестр модулей и один переключатель <strong>Вид</strong> (клавиши <code>1</code> / <code>2</code> / <code>3</code>): рамка устройства морфируется с сохранением пространства, а любой модуль можно перетащить на другое устройство через Handoff.</p>'
            + features([
                ("Десктоп — свободная плоскость", "Модули раскрыты полностью в горизонтальных потоках, работают шорткаты, выделение текста в новый модуль, переключатель пространств и системные окна."),
                ("Телефон — стек и шторки", "Пространство перестраивается в вертикальный стек компактных карточек с главным действием в один тап. Детали модуля открываются в шторке с двумя детентами, пункт управления тянется сверху, а пространства листаются живыми превью."),
                ("Автомобиль — плоский кокпит 1600×800", "Собран по эргономике автомобильных систем без теней и шума: слева рельс навигации, со стороны водителя манёвры, скорость, лимит и ETA, в центре карта на весь экран, справа заряд и запас хода, плеер и быстрые действия с удержанием, внизу постоянный док климата."),
            ])
            + F[1] + F[2] + F[3])
        inter = (
            tbl
            + f'<p>Участники — сервисы и люди — работают в песочнице: каждый видит только те модули, которые затрагивает, и может предложить новый. Через несколько секунд Weather предлагает поменять дни из-за дождя, а Calendar переносит встречу, чтобы она не пересекалась с критикой. Всё это приходит {U("как предложение")}, а не как перестройка без спроса.</p>'
            + F[4])
        visual = (
            '<p>Интерфейс собран на единой 8-точечной сетке с общей системой токенов, которая меняет плотность и контраст под контекст: на десктопе и телефоне работают мягкая глубина и фокус, а в автомобиле тени и размытие отключены ради мгновенной читаемости на ходу.</p>'
            + features([
                ("Фокус вместо шума", "Чётким остаётся только модуль в работе, соседние карточки уходят в мягкий туман: контраст появляется там, где человек принимает решение."),
                ("Системный слой без разрыва с пространством", "Пункт управления с погодой, фокусом, яркостью и громкостью, центр уведомлений, профиль с активностью, системные настройки и голосовой ввод."),
                ("Пространства адаптируются под форму экрана", "«Фоновая музыка» на десктопе — компактный модуль в потоке, а в автомобиле разворачивается в полноэкранную витрину с обложками, фильтрами и крупными тач-целями."),
                ("День и ночь на всех устройствах", "Три форм-фактора, карты и системные панели мгновенно переключаются между дневной и ночной темой с четырьмя акцентами."),
            ])
            + F[5])
        limits = (
            f'<p>Прогон многошаговых сценариев на десктопе, телефоне и в кокпите показал {R("пять границ")}, где чистая модель от намерения упирается в реальные ограничения.</p>'
            + cards([
                ("Холодный старт и пустая строка", "Когда цель узкая («купить утренний билет»), строка экономит шаги. Когда задача исследовательская, пустое поле заставляет заранее формулировать структуру, которую проще нащупать глазами по уже открытым артефактам."),
                ("Длинные цепочки теряют пространственную память", "До 4–5 модулей в потоке держать легче, чем переключать окна. Но когда карточек больше 8, туман скрывает статус соседних, и приходится выходить в обзор (O)."),
                ("Текст проигрывает прямому контролу", "Собрать модуль из фразы удобно. Но поправить один параметр («на два часа раньше и только в будни») текстом дольше, чем кликнуть в контрол, поэтому сгенерированному модулю нужны детерминированные элементы настройки."),
                ("Инициатива сервисов требует буфера", "Когда песочницы сами добавляют или переставляют модули, даже полезное действие ощущается как потеря контроля. Автономные изменения должны приходить как предлагаемый дифф."),
                ("В автомобиле мышечная память важнее генеративности", "Климат, обогревы, навигацию и заряд нельзя прятать за строкой намерения. Базовые приборы живут в фиксированных координатах, а намерения и пространства работают поверх этого каркаса."),
            ], "one")
            + '<p class="case-close">Прототип не доказывает, что приложения не нужны. Он показывает, где модель от намерения работает, а где ей нужен каркас из прямых контролов.</p>'
            + '<div class="actions" style="justify-content:flex-start;margin-top:28px"><a class="btn mint" href="/demos/intent-os/">Открыть прототип (Десктоп) →</a><a class="btn dark" href="/demos/intent-os/?device=phone">Телефон</a><a class="btn dark" href="/demos/intent-os/?device=car">Автомобиль</a></div>')
        parts = [("concept", "Идея", about), ("form-factors", "Одна ОС на трёх устройствах", forms),
                 ("architecture", "Как устроено взаимодействие", inter), ("visual", "Визуальный язык и системный слой", visual),
                 ("limits", "Где паттерн ломается", limits)]
    else:
        actions = '<div class="actions" style="justify-content:flex-start"><a class="btn mint" href="/demos/intent-os/?lang=en">Open the interactive prototype</a></div>'
        h = head(back, "Intent OS",
                 "A prototype of an operating system without apps and folders: you say what you need, and the system assembles a space for the screen and the context.",
                 actions, "/img/gen/intent-os.jpg", "Intent OS · interactive prototype", "Concept, design and prototype", "HTML · CSS · JS")
        about = (
            '<p class="case-lead">People shouldn’t have to remember which program solves a task. They state an intent, and the system assembles a workspace of the right content and actions around it.</p>'
            f'<p>Today one task, say arranging a trip, is {H("smeared across email, messengers, calendars, airline sites, maps and notes")}. Every switch between apps breaks focus. In Intent OS the task lives in one space, and the interface adapts to it and to the device in hand.</p>'
            + stat("5", "limits where the intent-first model meets real constraints",
                   [("Devices", "desktop, phone, 1600×800 car", "3"), ("State and module registry", "shared across devices", "1"),
                    ("Themes × accents", "day and night", "2 × 4"), ("Languages", "interface and data", "RU / EN")],
                   "A prototype on mock data, not a production OS.")
            + facts([("Format", "Interactive prototype (HTML / CSS / JS, a single file, no bundler)")])
            + features([
                ("A space from an intent", f"The phrase “Plan a trip to Lisbon” assembles a space with flows for flights, lodging, route and packing, and a plan strip with progress appears in the header. {U('The more specific the intent, the more compact the space')}: “Wake me at 7:30 if there’s no snow” becomes a single module."),
                ("Flows and modules", "A flow is a horizontal chain of modules; ↑ ↓ move between flows. A module is described as subject, action and condition and generates its own interface: mail, chat, calendar, a live map with a route, a player, listings, a conditional alarm, weather, a product card."),
                ("An intent line on every module", "Command line, natural language and interface hints in one field. As you type, the phrase is parsed into subject, action and condition: “remind me to pack when the flight is booked” turns the module into a reminder with a trigger."),
                ("Everything runs on mock data", "Every button does something: books a flight, creates an event, sends a conditional email, builds a route, controls climate and charging in the car. There is voice input with a live sphere, text selection into a new module and an RU / EN switch."),
            ])
            + F[0])
        forms = (
            f'<p>The main test of the architecture: does the model of spaces and modules carry beyond the desktop {H("without rewriting scenarios")}. The prototype has one state, one module registry and one <strong>View</strong> switch (keys <code>1</code> / <code>2</code> / <code>3</code>): the device frame morphs while keeping the open space, and any module can be dragged to another device through Handoff.</p>'
            + features([
                ("Desktop: a free plane", "Modules are fully open in horizontal flows; shortcuts, text selection into a new module, the space switcher and system windows all work."),
                ("Phone: stack and sheets", "The space rebuilds as a vertical stack of compact cards with the main action one tap away. Module detail opens in a two-detent sheet, the control centre pulls from the top, and spaces are flipped through as live previews."),
                ("Car: a flat 1600×800 cockpit", "Built to automotive ergonomics, no shadows or noise: a navigation rail on the left, manoeuvres, speed, limit and ETA on the driver’s side, a full-screen map in the centre, charge and range, a player and hold-to-confirm quick actions on the right, and a permanent climate dock below."),
            ])
            + F[1] + F[2] + F[3])
        inter = (
            tbl
            + f'<p>Participants, services and people, work in a sandbox: each sees only the modules it touches and can propose a new one. A few seconds in, Weather suggests moving days because of rain, and Calendar shifts a meeting so it doesn’t clash with a critique. All of it arrives {U("as a proposal")}, not as a rebuild without asking.</p>'
            + F[4])
        visual = (
            '<p>The interface sits on one 8-point grid with a shared token system that changes density and contrast with the context: soft depth and focus on desktop and phone, while in the car shadows and blur are switched off for instant legibility on the move.</p>'
            + features([
                ("Focus instead of noise", "Only the module in work stays sharp; neighbouring cards fade into soft fog, so contrast appears where the person decides."),
                ("A system layer that doesn’t break from the space", "Control centre with weather, focus, brightness and volume, a notification centre, a profile with activity, system settings and voice input."),
                ("Spaces adapt to the screen shape", "“Background music” is a compact module in a flow on desktop and unfolds into a full-screen showcase with covers, genre filters and large touch targets in the car."),
                ("Day and night on every device", "All three form factors, maps and system panels switch instantly between day and night with four accents."),
            ])
            + F[5])
        limits = (
            f'<p>Running multi-step scenarios on desktop, phone and in the cockpit showed {R("five limits")} where the pure intent-first model meets real constraints.</p>'
            + cards([
                ("Cold start and the empty line", "When the goal is narrow (“buy a morning ticket”) the line saves steps. For exploratory tasks an empty field forces you to articulate a structure that is easier to find by eye among already open artefacts."),
                ("Long chains lose spatial memory", "Up to 4–5 modules in a flow are easier to hold than window switching. Past 8 cards the fog around the active module hides neighbours’ status and you have to step out to the overview (O)."),
                ("Text loses to a direct control", "Building a module from a phrase is easy. But tweaking one parameter (“two hours earlier and weekdays only”) takes longer in text than a click, so generated modules still need deterministic settings controls."),
                ("Service initiative needs a buffer", "When sandboxes add or reorder modules themselves, even a helpful move feels like losing control. Autonomous changes should arrive as a proposed diff."),
                ("In the car, muscle memory beats generativity", "Climate, heating, navigation and charge can’t hide behind an intent line. Core instruments live at fixed coordinates, and intents and spaces work on top of that frame."),
            ], "one")
            + '<p class="case-close">The prototype doesn’t prove apps aren’t needed. It shows where the intent model works and where it needs a frame of direct controls.</p>'
            + '<div class="actions" style="justify-content:flex-start;margin-top:28px"><a class="btn mint" href="/demos/intent-os/?lang=en">Open the prototype (Desktop) →</a><a class="btn dark" href="/demos/intent-os/?device=phone&amp;lang=en">Phone</a><a class="btn dark" href="/demos/intent-os/?device=car&amp;lang=en">Car</a></div>')
        parts = [("concept", "The idea", about), ("form-factors", "One OS on three devices", forms),
                 ("architecture", "How interaction works", inter), ("visual", "Visual language and system layer", visual),
                 ("limits", "Where the pattern breaks", limits)]
    body = h + '  <div class="prose">' + cover("Intent OS", "/img/gen/intent-os.jpg") + "".join(sec(*p) for p in parts) + "</div>"
    save("intent-os", lang, page, wrap(body))


# ──────────────────────────── ds-eval ────────────────────────────
def dseval(lang):
    page, main, F, back = load("ds-eval", lang)
    ru = lang == "ru"
    prose = re.search(r'<div class="prose">(.*)</div>\s*</article>', main, re.S).group(1)
    # drop any previously injected overview/takeaways so the script stays idempotent
    prose = re.sub(r'<section id="about">.*?</section>\n?', "", prose, flags=re.S)
    prose = re.sub(r'<section id="takeaways">.*?</section>\n?', "", prose, flags=re.S)
    old_cover = re.search(r'<div class="pcover[^"]*">(?:<div class="bg".*?</div><span.*?</span>|<img[^>]*>)</div>', prose, re.S).group(0)
    cover_html = cover("ds-eval", "/img/gen/ds-eval.jpg")
    rest = prose.replace(old_cover, "", 1)
    gh = '<div class="actions" style="justify-content:flex-start"><a class="btn mint" href="https://github.com/AndrewAntoshkin/ds-eval" target="_blank" rel="noopener">' + ("Репозиторий на&nbsp;GitHub" if ru else "Repository on&nbsp;GitHub") + "</a></div>"
    if ru:
        h = head(back, "ds-eval",
                 "Как поймать ИИ-агента, который рисует кнопку сам, хотя в дизайн-системе уже есть готовый компонент.",
                 gh, "/img/gen/ds-eval.jpg", "ds-eval · бенчмарк, open source", "Автор", "GitHub")
        about = (
            '<p class="case-lead">Агент, который пишет интерфейс, часто рисует кнопку и цвет сам, хотя в дизайн-системе уже есть компонент. ds-eval нужен, чтобы это поймать: одна задача, два ответа и проверка, взял ли ответ компонент системы.</p>'
            + stat("100 → 10", "ось DS на двух файлах: ответ с компонентом системы и ответ со своими контролами",
                   [("Кейсов в smoke-наборе", "", "10"), ("Стоимость прогона", "заготовленные ответы", "$0"), ("Модельные судьи", "в опубликованном прогоне", "skipped")],
                   "Значения текущего разбора импорта (Babel AST). Архивный прогон записан старой версией проверки: ниже видно, чем она ошибалась.")
            + '<p>Ниже — один опубликованный прогон и то, каким его цифрам можно верить.</p>')
        take = (
            cards([
                ("Не запускалось — не измерение", "Если проверка не стартовала, её результат нельзя показывать как оценку. Нули с пометкой skipped — не вердикт об экране."),
                ("Правило — коду, суждение — судье", "Импорт, hex и нативный тег проверяются детерминированно: правило на одном файле отвечает одинаково, даже когда ошибается."),
                ("Ошибку не прячут", "Архивный прогон оставлен в том виде, в каком он был записан до фикса, а исправление закреплено тестом."),
            ], "tk plain")
            + '<p class="case-close">Бенчмарк полезен ровно настолько, насколько ясно он говорит, чего не измерил.</p>')
        about_title, take_title = "Обзор", "Что я вынес"
    else:
        h = head(back, "ds-eval",
                 "How to catch an AI agent that draws its own button when the design system already has a ready component.",
                 gh, "/img/gen/ds-eval.jpg", "ds-eval · benchmark, open source", "Author", "GitHub")
        about = (
            '<p class="case-lead">An agent that writes UI often draws a button and a colour itself when the design system already has the component. ds-eval exists to catch that: one task, two answers and a check on whether the answer used the system’s component.</p>'
            + stat("100 → 10", "DS axis on two files: an answer using the system component and an answer with its own controls",
                   [("Cases in the smoke suite", "", "10"), ("Cost of the run", "prepared answers", "$0"), ("Model judges", "in the published run", "skipped")],
                   "Values from the current import parser (Babel AST). The archived run was recorded by an older checker; below you can see how it was wrong.")
            + '<p>Below is one published run and which of its numbers can be trusted.</p>')
        take = (
            cards([
                ("Not run means not measured", "If a check didn’t start, its result must not be shown as a score. Zeros marked skipped are not a verdict about the screen."),
                ("Rules to code, judgement to a judge", "Imports, hex values and native tags are checked deterministically: a rule answers the same on the same file, even when it is wrong."),
                ("Don’t hide the error", "The archived run stays as it was recorded before the fix, and the fix is pinned by a test."),
            ], "tk plain")
            + '<p class="case-close">A benchmark is useful exactly as far as it says clearly what it did not measure.</p>')
        about_title, take_title = "Overview", "Takeaways"
    body = (h + '  <div class="prose">' + cover_html + sec("about", about_title, about) + rest.strip() + "\n"
            + sec("takeaways", take_title, take) + "</div>")
    save("ds-eval", lang, page, wrap(body))


if __name__ == "__main__":
    for lang in ("ru", "en"):
        pulse(lang)
        social(lang)
        intent(lang)
        dseval(lang)
    print("ok")
