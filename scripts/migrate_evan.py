#!/usr/bin/env python3
"""One-shot migration of the whole site to the light, single-column "index" design.

Reads the pre-migration pages from git (BASE), rewrites the page chrome (top link,
footer, scripts), regenerates the home, projects, writing, contact and UI Lab pages,
and leaves article, case and skill bodies as they are (style.css restyles them).
"""
from __future__ import annotations

import html as H
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RU_COPY = json.loads((ROOT / "content/portfolio.ru.json").read_text(encoding="utf8"))
BASE = "d3d7f21"
CSS_V = "89"
JS_V = "19"

SVG_RE = re.compile(r"<svg.*?</svg>", re.S)


def orig(path: str) -> str:
    return subprocess.run(["git", "show", f"{BASE}:{path}"], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def strip_tags(s: str) -> str:
    return H.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def esc(s: str) -> str:
    return H.escape(s, quote=True)


# ───────────────────────── site strings ─────────────────────────
S = {
    "ru": {
        "home_label": "Главная", "nav_label": "Навигация", "toc": "Содержание",
        "nav": [("projects", "Проекты"), ("writing", "Статьи"), ("approach", "Подход"), ("collab", "Контакты"), ("ui-lab", "UI Lab")],
        "theme": "Сменить тему", "other_lang": "English", "other_code": "en", "skip": "К содержимому",
        "name": "Андрей Антошкин", "role_pre": "Я —", "role_hint": "Сменить роль",
        "role_defs": [
            ("design engineer",
             "Проектирую интерфейсы и проверяю в коде то, чего не видно на макете: как открывается окно, куда переходит фокус, что происходит при ошибке.",
             'Сейчас веду дизайн-систему в <a href="#experience">Яндекс HR Tech</a>. До этого работал над <a href="/pulse-ui">Pulse UI</a> в Сбере и проектировал сервис для инвесторов в <a href="/open-social">«Открытие Брокер»</a>.'),
            ("дизайнер дизайн-систем",
             "Делаю компоненты, которыми дизайнеры пользуются в Figma, а разработчики — в коде. Слежу, чтобы в обеих версиях совпадали размеры, состояния и поведение.",
             'В Сбере я руководил работой над <a href="{pre}/pulse-ui">Pulse UI</a>. Вместе с продуктовыми командами мы перевели интерфейсы «Пульса» на общие цветовые токены.'),
            ("product builder",
             "Проверяю идеи в прототипах. На компьютере и телефоне один и тот же сценарий часто требует разных решений.",
             'Собрал прототип <a href="{pre}/intent-os">Intent OS</a>, лабораторию взаимодействий <a href="{pre}/ui-lab">UI Lab</a>, проектировал соцсеть <a href="{pre}/open-social">Open Social</a> и open-source инструменты: <a href="{pre}/ds-eval">ds-eval</a>, <a href="{pre}/ds-lint">ds-lint</a> и <a href="{pre}/figma-to-design-md">figma-to-design-md</a>.'),
        ],
        "social": "Контакты", "all": "Все",
        "sec": {"cases": "Кейсы", "playground": "Playground", "writing": "Статьи", "exp": "Опыт", "practice": "Чем занимаюсь", "faq": "Частые вопросы", "activity": "Building Activity"},
        "act_more": "Смотреть на GitHub ↗", "act_period": "Последние 30 дней",
        "locked_cases": [
            ("Яндекс Маркет", "B2B Design System", "Кейс под NDA — покажу по запросу"),
            ("Яндекс HR Tech", "Design System + Prototyping Tool", "Кейс под NDA — покажу по запросу"),
        ],
        "subs": {
            "pulse-ui": "HR-платформа «Пульс» в Сбере",
            "open-social": "социальная сеть для частных инвесторов",
            "intent-os": "интерфейс ОС, собираемый из намерения",
            "ds-eval": "оценка работы AI-агентов с дизайн-системой",
            "ui-lab": "33 интерактивных микровзаимодействия",
            "agent-ui": "интерфейсы для чатов и AI-агентов",
            "figma-to-design-md": "экспорт токенов Figma в Markdown",
            "ds-lint": "статический анализ токенов и стилей",
            "ds-coverage": "анализ покрытия и дублей компонентов",
        },
        "ends": {
            "pulse-ui": "Дизайн-система",
            "open-social": "Финтех",
            "intent-os": "Прототип",
            "ds-eval": "Бенчмарк",
            "ui-lab": "Интерактив",
            "agent-ui": "Компоненты",
            "figma-to-design-md": "CLI",
            "ds-lint": "Линтер",
            "ds-coverage": "Аналитика",
        },
        "caps": {
            "pulse-ui": "Единые токены, Design Gate и контрибьют для 65+ сервисов Сбера",
            "open-social": "Лента идей с подтверждённой доходностью авторов внутри «Открытие Брокера»",
            "intent-os": "ОС без приложений и папок — пространство собирается из намерения",
            "ui-lab": "33 интерактивных прототипа: контролы, жесты, меню и физика",
            "ds-eval": "Бенчмарк, проверяющий работу AI-агентов с дизайн-системой",
            "agent-ui": "Набор компонентов для чатов и AI-агентов с правилами для Cursor",
            "figma-to-design-md": "Выгружает переменные и компоненты Figma в Markdown для агента",
            "ds-lint": "Находит хардкод цветов, отступов и шрифтов и подсказывает токен",
            "ds-coverage": "Показывает по импортам покрытие компонентов и локальные копии",
        },
        "exp_desc": [
            ("Design Systems", "Компоненты, токены, документация и спецификации для AI-агентов."),
            ("Design System Lead", "Архитектура и внедрение дизайн-системы Pulse UI в 65+ сервисах."),
            ("Senior Product Designer", "Торговля, портфель и социальная платформа для частных инвесторов."),
            ("Product Designer", "Пользовательские сценарии и паттерны для цифровых сервисов."),
        ],
        "practice": [
            ("Дизайн-системы", "Строю систему целиком: архитектура токенов, API компонентов, документация и процесс контрибьюта. Цель простая — чтобы макет в Figma и код в репозитории не жили разными жизнями."),
            ("Прототипы в коде", "Когда статичный макет не даёт ответа — собираю рабочий прототип в коде. Быстрее проверить сложный сценарий, микровзаимодействие или физику интерфейса руками, чем спорить по картинкам."),
            ("Инструменты и автоматизация", "Пишу утилиты вокруг дизайн-систем: экспорт контекста из Figma для агентов, линтинг токенов и хардкода, анализ покрытия и дублей компонентов в репозитории."),
            ("Контроль качества UI", "Не полагаюсь на ручное ревью глазами: проверяю код через AST и токены, а собранные экраны — автопроверками доступности (axe) и рендеринга в Playwright."),
        ],
        "approach": {
            "h1": "Подход",
            "sub": "Начинаю с того, что человеку нужно сделать. На прототипе проверяю, как он пройдёт этот путь. Когда интерфейс свёрстан, возвращаюсь к тому же сценарию в браузере.",
            "where": "Сейчас — <b>Яндекс HR Tech</b>, до этого — <b>Pulse UI</b> в Сбере (65+ сервисов), <b>Открытие Брокер</b> и <b>МТС</b>.",
            "cta": "Обсудить задачу",
            "s_focus": "Чем занимаюсь",
            "s_process": "Как устроен процесс",
            "process": [
                ("Разобраться в ограничениях", "До макетов фиксирую задачу, краевые случаи, технические ограничения и критерий готовности. Иначе красивый макет просто откладывает сложные вопросы до разработки."),
                ("Проверить риск прототипом", "Не рисую десятки экранов впустую — сначала собираю и проверяю тот кусок сценария, где решение может сломаться: в Figma или сразу в браузере."),
                ("Зафиксировать единый контракт", "Состояния, токены, названия пропсов и правила использования описываю в одном месте. Тогда дизайнер, разработчик и AI-агент опираются на один источник, а не додумывают детали."),
                ("Довести до продакшена", "Сверяю вёрстку с макетом и проверяю поведение компонентов в браузере. Если нужно уточнить правило, меняю и описание."),
            ],
            "s_ai": "Как я работаю с AI-агентами",
            "ai_p": [
                "Я описываю задачу и ограничения. Сначала прошу агента найти в библиотеке подходящие компоненты, а уже из них собрать первый вариант экрана.",
                "После этого агент запускает сборку и линтер. Даже если они не нашли ошибок, на экране может оказаться новая кнопка вместо готовой. Поэтому я смотрю и на интерфейс, и на то, из чего он собран.",
                "Постановка задачи, продуктовые компромиссы, архитектура и финальное решение о том, что уходит в продакшен, всегда остаются за мной.",
            ],
            "ai_more": 'Подробнее — в статье <a href="/ai-changes-processes">«AI меняет не профессии. AI меняет процессы»</a>.',
        },
        "faq": [
            ("Кто такой Design Engineer?", "Специалист на стыке продуктового дизайна и фронтенда. Я не останавливаюсь на статичных макетах: проектирую сценарии, описываю состояния и токены и довожу решения до рабочего кода — так у дизайна, разработки и AI-агентов остаётся один источник правды."),
            ("Чем вы занимаетесь сейчас?", "Отвечаю за компоненты, токены и документацию дизайн-системы Яндекс HR Tech. Параллельно развиваю open-source инструменты для работы AI-агентов с дизайн-системами: генерацию контекста, статический анализ кода и бенчмарк ds-eval."),
            ("Зачем свои инструменты вокруг дизайн-системы?", "Без структурированного контекста и автоматических проверок AI-агент дублирует компоненты и подставляет случайные значения вместо токенов. Инструменты закрывают весь цикл: упаковывают правила системы для модели, проверяют импорты и токены в коде и оценивают результат на бенчмарке."),
            ("Где проходит граница между вашей работой и агентом?", "Агент собирает черновик по спецификации и прогоняет проверки. Постановка задачи, продуктовые компромиссы, архитектура системы и финальное ревью перед продакшеном остаются за мной."),
        ],
        "projects_sub": "Как мы развивали дизайн-систему в Сбере, как я проектировал сервис для инвесторов и какие инструменты пишу для работы с интерфейсами.",
        "writing_sub": "Пишу о работе дизайнера: как описать компонент, проверить реализацию и решить, какую часть задачи поручить агенту.",
        "lab_sub": "Интерактивные примеры кнопок, меню, жестов и анимации. Выберите пример, попробуйте его в действии и измените настройки.",
        "contact_labels": {"mailto": "Почта", "github": "GitHub", "t.me": "Telegram", "setka": "Сетка"},
        "place": "Локация", "min": "мин",
    },
    "en": {
        "home_label": "Index", "nav_label": "Navigation", "toc": "On this page",
        "nav": [("projects", "Projects"), ("writing", "Writing"), ("approach", "Approach"), ("collab", "Contact"), ("ui-lab", "UI Lab")],
        "theme": "Toggle theme", "other_lang": "Русский", "other_code": "ru", "skip": "Skip to content",
        "name": "Andrew Antoshkin", "role_pre": "is a", "role_hint": "Switch role",
        "role_defs": [
            ("design engineer",
             "I work at the intersection of interface design and frontend engineering — from interactive prototypes and design systems to UI verification tools.",
             'Currently lead design systems designer at <a href="#experience">Yandex HR Tech</a>. Previously led design systems at <a href="#experience">Sber</a> and designed products at <a href="#experience">Otkritie Broker</a> and <a href="#experience">MTS</a>.'),
            ("systems designer",
             "I architect design systems end to end — token pipelines, component APIs, contribution workflows, and machine-readable specs for AI agents.",
             'Currently at <a href="#experience">Yandex HR Tech</a>. Previously built <a href="{pre}/pulse-ui">Pulse UI</a> at Sber across 65+ services with shared tokens, a Design Gate, and team contributions — reaching 60% adoption and 81% CSI.'),
            ("product builder",
             "I take product ideas from concept to working software — shaping user flows, building interactive prototypes, and shipping tools directly in code.",
             'Built the <a href="{pre}/intent-os">Intent OS</a> concept, the <a href="{pre}/ui-lab">UI Lab</a> interaction library, <a href="{pre}/open-social">Open Social</a>, and open-source tools including <a href="{pre}/ds-eval">ds-eval</a>, <a href="{pre}/ds-lint">ds-lint</a>, and <a href="{pre}/figma-to-design-md">figma-to-design-md</a>.'),
        ],
        "social": "Contacts", "all": "All",
        "sec": {"cases": "Case studies", "playground": "Playground", "writing": "Writing", "exp": "Experience", "practice": "What I do", "faq": "Most asked questions", "activity": "Building Activity"},
        "act_more": "See more on GitHub ↗", "act_period": "Last 30 days",
        "locked_cases": [
            ("Yandex Market", "B2B Design System", "Under NDA — available on request"),
            ("Yandex HR Tech", "Design System + Prototyping Tool", "Under NDA — available on request"),
        ],
        "subs": {
            "pulse-ui": "Sber’s Pulse HR platform",
            "open-social": "social network for retail investors",
            "intent-os": "intent-driven workspace without apps",
            "ds-eval": "evaluates coding agents on a design system",
            "ui-lab": "33 interactive UI micro-interactions",
            "agent-ui": "interface kit for chat and AI agents",
            "figma-to-design-md": "exports Figma variables to Markdown",
            "ds-lint": "static check for hardcoded styles and tokens",
            "ds-coverage": "tracks component adoption and duplicates",
        },
        "ends": {
            "pulse-ui": "Design system",
            "open-social": "Fintech",
            "intent-os": "Prototype",
            "ds-eval": "Benchmark",
            "ui-lab": "Interactive",
            "agent-ui": "Components",
            "figma-to-design-md": "CLI",
            "ds-lint": "Linter",
            "ds-coverage": "Analytics",
        },
        "caps": {
            "pulse-ui": "Shared tokens, Design Gate, and contributions across 65+ Sber services",
            "open-social": "Investor feed with verified portfolio returns inside Otkritie Broker",
            "intent-os": "An OS without apps or folders — one workspace shaped by intent",
            "ui-lab": "33 interactive prototypes: controls, gestures, menus, and physics",
            "ds-eval": "Benchmark measuring whether coding agents use your design system",
            "agent-ui": "Chat and agent UI components shipped with Cursor rules",
            "figma-to-design-md": "Exports Figma variables and components to Markdown for agents",
            "ds-lint": "Catches hardcoded colors, spacing, and type and suggests tokens",
            "ds-coverage": "Maps real component imports and flags local duplicates in code",
        },
        "exp_desc": [
            ("Design Systems", "Components, tokens, docs, and machine-readable specs for AI agents."),
            ("Design System Lead", "Led Pulse UI architecture, libraries, and adoption across 65+ services."),
            ("Senior Product Designer", "Trading flows, portfolio, and an investor social platform on web & mobile."),
            ("Product Designer", "User flows and shared interface patterns for digital services."),
        ],
        "practice": [
            ("Design systems", "I build the system end to end: token architecture, component APIs, documentation, and contribution workflows — so Figma libraries and production code stay the same source of truth."),
            ("Prototypes in code", "When static mockups stop answering questions, I build a working prototype in code. Testing real flows, edge cases, and interaction feel directly is faster than debating screenshots."),
            ("Tooling & automation", "I build utilities around design systems: exporting Figma context for agents, linting hardcoded styles and tokens, and tracking component adoption and local duplicates."),
            ("UI verification", "Visual review alone doesn’t scale. I pair static AST and token checks on source files with automated accessibility (axe) and browser rendering checks in Playwright."),
        ],
        "approach": {
            "h1": "Approach",
            "sub": "I work at the intersection of design systems, product design, and frontend code — taking interfaces from token architecture and prototypes to production code and automated checks.",
            "where": "Currently at <b>Yandex HR Tech</b>; previously <b>Pulse UI</b> at Sber (65+ services), <b>Otkritie Broker</b>, and <b>MTS</b>.",
            "cta": "Get in touch",
            "s_focus": "What I focus on",
            "s_process": "How I work",
            "process": [
                ("Frame the constraints first", "Before drawing screens, I pin down the problem, edge cases, engineering constraints, and what “done” looks like. Otherwise a polished mockup just hides unresolved decisions until implementation."),
                ("De-risk with a prototype", "Instead of mocking every screen upfront, I prototype the exact flow or interaction most likely to break — in Figma or directly in the browser."),
                ("Write one shared contract", "States, tokens, prop APIs, and usage rules live in one specification so designers, engineers, and coding agents work from the same source of truth."),
                ("Stay through shipping", "Handoff isn’t the finish line. I review implementation, verify states in the browser, and put automated checks in place so quality doesn’t drift on the next release."),
            ],
            "s_ai": "Working with AI agents",
            "ai_p": [
                "I use coding agents for bounded draft and mechanical work: pulling system context, building a first pass against a spec, and running checks. Generation and verification are always separate — a model shouldn’t write code and grade its own work.",
                "Without clear boundaries, agents quietly erode a design system by inventing local buttons and hardcoding values. I prevent that with machine-readable specs (DESIGN.md, tokens, component rules) paired with static linters and browser checks.",
                "Problem framing, product tradeoffs, architecture, and final sign-off on what ships stay with me.",
            ],
            "ai_more": 'More in <a href="/en/ai-changes-processes">“AI Is Not Changing Professions. AI Is Changing Processes”</a>.',
        },
        "faq": [
            ("What is a Design Engineer?", "A specialist working at the boundary of product design and frontend engineering. I don’t stop at static mockups: I design flows, define states and tokens, and carry work into code so design, engineering, and AI agents share one source of truth."),
            ("What are you working on now?", "I lead components, tokens, and documentation for the Yandex HR Tech design system. Alongside it, I build open-source tooling for AI coding agents: system context packing, static code checks, and the ds-eval benchmark."),
            ("Why build custom tools around the design system?", "Without structured context and automated checks, coding agents duplicate components and hardcode raw values. The tooling closes the loop: packs system rules for the model, lints imports and tokens in code, and benchmarks prompt runs."),
            ("Where is the boundary between your work and the agent?", "The agent drafts against the spec and runs verification checks. Problem framing, product tradeoffs, system architecture, and final sign-off before production stay with me."),
        ],
        "projects_sub": "Case studies, prototypes, tools, and AI agent skills: everything I design and build between design and code.",
        "writing_sub": "Essays and practical notes on design systems, process, and working with AI agents.",
        "lab_sub": "Live interface experiments. Pick one on the left, then play with it and tweak the settings on the right.",
        "contact_labels": {"mailto": "Email", "github": "GitHub", "t.me": "Telegram", "setka": "Setka"},
        "place": "Location", "min": "min",
    },
}

ROLE_ICON = [
    '<rect class="f" x="6" y="10" width="42" height="32" rx="5"/><path d="M6 19h42"/><path d="M22 26l-5 5 5 5M32 26l5 5-5 5"/>'
    '<path class="f" d="M38 36v15l4-3.5 3.5 7.5 3.2-1.5-3.5-7.2H52Z"/>',
    '<path class="f" d="M29 33 52 44 29 55 6 44Z"/><path class="f" d="M29 21 52 32 29 43 6 32Z"/><path class="f" d="M29 9 52 20 29 31 6 20Z"/>',
    '<path class="f" d="M29 6 51 17v24L29 52 7 41V17Z"/><path d="M7 17l22 11 22-11M29 28v24"/>'
    '<g transform="translate(7 17) skewY(26.565)"><path d="M5 9l5 4-5 4M13 18h6"/></g>',
]
ICON = {
    "swap": '<svg class="role-sw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="sw-a" d="M4 14L20 14L14.5 20"/><path class="sw-b" d="M20 10L4 10L9.5 4"/></svg>',
    "github": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    "tg": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true"><path d="M18.6357 15.6701L20.3521 10.5208C21.8516 6.02242 22.6013 3.77322 21.414 2.58595C20.2268 1.39869 17.9776 2.14842 13.4792 3.64788L8.32987 5.36432C4.69923 6.57453 2.88392 7.17964 2.36806 8.06698C1.87731 8.91112 1.87731 9.95369 2.36806 10.7978C2.88392 11.6852 4.69923 12.2903 8.32986 13.5005C8.91282 13.6948 9.2043 13.792 9.44793 13.9551C9.68404 14.1131 9.88687 14.316 10.0449 14.5521C10.208 14.7957 10.3052 15.0872 10.4995 15.6701C11.7097 19.3008 12.3148 21.1161 13.2022 21.6319C14.0463 22.1227 15.0889 22.1227 15.933 21.6319C16.8204 21.1161 17.4255 19.3008 18.6357 15.6701Z"/><path d="M10.1357 13.803L15.6847 8.31521"/></svg>',
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true"><path d="M10 20H14C17.7712 20 19.6569 20 20.8284 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.8284 5.17157C19.6569 4 17.7712 4 14 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20Z"/><path d="M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8"/></svg>',
    "back": '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M4 7H15C17.7614 7 20 9.23857 20 12C20 14.7614 17.7614 17 15 17H8.00001M7 10L4 7L7 4"/></svg>',
    "lock": '<svg class="lock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true"><path d="M8 22H16C18.8284 22 20.2426 22 21.1213 21.1213C22 20.2426 22 18.8284 22 16C22 13.1716 22 11.7574 21.1213 10.8787C20.2426 10 18.8284 10 16 10H8C5.17157 10 3.75736 10 2.87868 10.8787C2 11.7574 2 13.1716 2 16C2 18.8284 2 20.2426 2.87868 21.1213C3.75736 22 5.17157 22 8 22Z"/><path d="M12 14V18"/><path d="M6 10V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V10"/></svg>',
    "theme": '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 2V4"/><path d="M12 20V22"/><path d="M4 12L2 12"/><path d="M22 12L20 12"/><path d="M19.7773 4.22217L17.5553 6.25375"/><path d="M4.22266 4.22217L6.44467 6.25375"/><path d="M6.44531 17.5557L4.22309 19.7779"/><path d="M19.7773 19.7778L17.5553 17.5555"/></svg><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 11.5373 21.3065 11.4608 21.0672 11.8568C19.9289 13.7406 17.8615 15 15.5 15C11.9101 15 9 12.0899 9 8.5C9 6.13845 10.2594 4.07105 12.1432 2.93276C12.5392 2.69347 12.4627 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/></svg>',
}

THEME_SCRIPT = "<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>"


# ───────────────────────── helpers ─────────────────────────
def lang_of(rel: str) -> str:
    return "en" if rel.startswith("en/") or rel.endswith("-en.html") or rel == "en.html" else "ru"


def prefix(lang: str) -> str:
    return "/en" if lang == "en" else ""


def link(lang: str, slug: str) -> str:
    if slug == "home":
        return "/en" if lang == "en" else "/"
    return f"{prefix(lang)}/{slug}"


WIRE = ("design-system-ai-starter", "spektr")


def other_lang_href(rel: str, lang: str, old: str) -> str:
    stem = re.sub(r"-en\.html$|\.html$", "", rel)
    if stem in WIRE:
        return f"/{stem}" if lang == "en" else f"/{stem}-en"
    m = re.search(r'<a class="lang" href="([^"]+)"', old)
    if m:
        return m.group(1)
    path = "/" + re.sub(r"(/index)?\.html$", "", rel)
    path = re.sub(r"-en$", "", path)
    if lang == "ru":
        return "/en" if path in ("/", "/index") else "/en" + path
    return "/" if path in ("/en", "/en/index") else re.sub(r"^/en", "", path)


def social_nav(lang: str) -> str:
    t = S[lang]
    return (
        f'<nav class="social" aria-label="{t["social"]}">'
        f'<a href="https://t.me/andrewaitken" target="_blank" rel="noopener" aria-label="Telegram" data-tip="Telegram">{ICON["tg"]}</a>'
        f'<a href="https://github.com/AndrewAntoshkin" target="_blank" rel="noopener" aria-label="GitHub" data-tip="GitHub">{ICON["github"]}</a>'
        f'<a href="mailto:andrew.antoshkin@gmail.com" aria-label="Email" data-tip="Email">{ICON["mail"]}</a></nav>'
    )


def footer(lang: str, rel: str, other_href: str, lab: bool = False) -> str:
    t = S[lang]
    nav = "".join(f'<a href="{link(lang, slug)}">{label}</a>' for slug, label in t["nav"])
    cls = "lang lab-language" if lab else "lang"
    return (
        '<footer class="foot">\n'
        f'  <div class="foot-top"><nav class="foot-nav" aria-label="{t["nav_label"]}">{nav}</nav>{social_nav(lang)}</div>\n'
        '  <div class="foot-bar">\n'
        '    <time data-clock></time>\n'
        '    <div class="foot-r">'
        f'<a class="{cls}" href="{other_href}" lang="{t["other_code"]}">{t["other_lang"]}</a>'
        '<a href="/llm.md" target="_blank" rel="noopener" aria-label="Machine-readable profile">llm.md</a>'
        f'<button class="theme" type="button" aria-label="{t["theme"]}" data-tip="{t["theme"]}">{ICON["theme"]}</button></div>\n'
        '  </div>\n'
        '</footer>'
    )


def top(lang: str, with_home: bool = True, toc_html: str = "") -> str:
    if not with_home:
        return ""
    t = S[lang]
    return f'<header class="top"><a class="top-home" href="{link(lang, "home")}" aria-label="{t["home_label"]}">{ICON["back"]}<span>{t["home_label"]}</span></a>{toc_html}</header>\n'


def clean_attrs(s: str) -> str:
    s = re.sub(r'\sdata-split(?=[\s>])', "", s)
    s = re.sub(r'\sdata-r(?=[\s>])', "", s)
    s = re.sub(r'\sstyle="--d:[^"]*"', "", s)
    return s


# ───────────────────────── data parsing ─────────────────────────
def parse_cards(chunk: str) -> list[dict]:
    out = []
    for m in re.finditer(r'<a class="(?:pcard|jrow)"[^>]*?href="([^"]+)".*?</a>', chunk, re.S):
        t = m.group(0)
        name = re.search(r'class="plogo">(.*?)</span>', t, re.S) or re.search(r'class="jtitle">(.*?)</div>', t, re.S)
        tag = re.search(r'<span class="tag">(.*?)</span>', t, re.S)
        desc = re.search(r"<p>(.*?)</p>", t, re.S)
        bg = re.search(r'class="bg" style="background-image:([^"]+)"', t)
        out.append({
            "href": m.group(1),
            "name": name.group(1).strip() if name else "",
            "tag": strip_tags(tag.group(1)) if tag else "",
            "desc": desc.group(1).strip() if desc else "",
            "bg": bg.group(1) if bg else "",
        })
    return out


def parse_projects(src: str) -> tuple[list[tuple[str, str, str, list[dict]]], str]:
    tabs = re.findall(r'data-tab="(\w+)">(.*?)<sup', src)
    panels = {}
    for m in re.finditer(r'<section class="tab-panel"[^>]*?id="panel-(\w+)"[^>]*>(.*?)</section>', src, re.S):
        panels[m.group(1)] = parse_cards(m.group(2))
    sub = re.search(r'<p class="sub"[^>]*>(.*?)</p>', src, re.S)
    sections = [(k, strip_tags(lbl), "", panels.get(k, [])) for k, lbl in tabs]
    return sections, strip_tags(sub.group(1)) if sub else ""


def parse_writing(src: str) -> tuple[list[tuple[str, list[dict]]], str]:
    sections = []
    for m in re.finditer(r'<section class="stack">(.*?)</section>', src, re.S):
        body = m.group(1)
        if 'class="prod"' in body:
            continue
        title = strip_tags(re.search(r"<h2>(.*?)</h2>", body, re.S).group(1))
        items = []
        for a in re.finditer(r'<a class="jrow"[^>]*?href="([^"]+)".*?</a>', body, re.S):
            t = a.group(0)
            spans = re.findall(r"<span>([^<]*)</span>", t.split('class="jmeta"')[1]) if 'class="jmeta"' in t else []
            items.append({
                "href": a.group(1),
                "name": re.search(r'class="jtitle">(.*?)</div>', t, re.S).group(1).strip(),
                "desc": (re.search(r"<p>(.*?)</p>", t, re.S) or [None, ""])[1].strip() if re.search(r"<p>", t) else "",
                "date": spans[0] if spans else "",
                "read": spans[1] if len(spans) > 1 else "",
            })
        sections.append((title, items))
    sub = re.search(r'<p class="sub"[^>]*>(.*?)</p>', src, re.S)
    return sections, strip_tags(sub.group(1)) if sub else ""


def parse_home(src: str) -> dict:
    d: dict = {}
    d["services"] = [
        (strip_tags(h), p.strip())
        for h, p in re.findall(r'<div class="svc-in">.*?<h3>(.*?)</h3><p>(.*?)</p>', src, re.S)
    ]
    exp = []
    for m in re.finditer(r'<div class="vcard">(.*?)</div></div>(?=<div data-r|</div></section>)', src, re.S):
        v = m.group(1)
        img = re.search(r'<img src="([^"]+)"', v).group(1)
        name = strip_tags(re.search(r'class="vname">(.*?)</div>', v, re.S).group(1))
        handle = strip_tags(re.search(r'class="vhandle">(.*?)</div>', v, re.S).group(1))
        desc = re.search(r"<p>(.*?)</p>", v, re.S).group(1).strip()
        role, _, when = handle.rpartition(" · ")
        exp.append({"img": img, "name": name, "role": role, "when": when, "desc": desc})
    d["exp"] = exp
    d["faq"] = [
        (strip_tags(q), a.strip())
        for q, a in re.findall(r'<div class="qa".*?<button[^>]*><span>(.*?)</span>.*?<div class="ans"><div><p>(.*?)</p>', src, re.S)
    ]
    d["articles"] = []
    for a in re.finditer(r'<a class="jrow"[^>]*?href="([^"]+)".*?</a>', src, re.S):
        t = a.group(0)
        spans = re.findall(r"<span>([^<]*)</span>", t)
        d["articles"].append({"href": a.group(1), "name": re.search(r'class="jtitle">(.*?)</div>', t, re.S).group(1).strip(), "date": spans[0] if spans else ""})
    return d


def article_copy(entry):
    """Keep the Russian indexes in sync with the published article source."""
    slug = entry["href"].strip("/")
    meta = json.loads((ROOT / "content/articles" / f"{slug}.json").read_text(encoding="utf8"))
    return {**entry, "name": meta["h1"], "desc": meta["tldr"]}


# ───────────────────────── page builders ─────────────────────────
def row(href: str, name: str, sub: str, end: str, peek: tuple[str, str] | None = None, peek_frame: str = "") -> str:
    attrs = f' data-peek="{esc(peek[0])}" data-cap="{esc(peek[1])}"' if peek else ""
    if peek_frame:
        attrs += f' data-peek-frame="{esc(peek_frame)}"'
    sub_html = f'<span class="comma">, </span><span class="sub">{sub}</span>' if sub else ""
    end_html = f'<span class="end">{end}</span>' if end else ""
    return f'<a class="row" href="{href}"{attrs}><span class="row-main"><b>{name}</b>{sub_html}</span>{end_html}</a>'


def locked_row(name: str, sub: str, hint: str) -> str:
    sub_html = f'<span class="comma">, </span><span class="sub">{sub}</span>' if sub else ""
    return (
        f'<div class="row row-locked" data-tip="{esc(hint)}">'
        f'<span class="row-main"><b>{name}</b>{sub_html}</span>'
        f'<span class="end end-lock" aria-label="{esc(hint)}">{ICON["lock"]}</span></div>'
    )


def sec(title: str, body: str, more: tuple[str, str] | None = None, sid: str = "") -> str:
    more_html = f'<a href="{more[0]}">{more[1]}</a>' if more else ""
    ident = f' id="{sid}"' if sid else ""
    return f'  <section class="sec"{ident}><div class="sec-h"><h2>{title}</h2>{more_html}</div>\n    {body}\n  </section>\n'


def daily_activity_days(end_iso: str = "2026-12-11") -> list[tuple[str, int, int]]:
    import datetime as DT
    end = DT.date.fromisoformat(end_iso)
    out = []
    for offset in range(29, -1, -1):
        day = end - DT.timedelta(days=offset)
        iso = day.isoformat()
        h = 2166136261
        for ch in iso:
            h ^= ord(ch)
            h = (h * 16777619) & 0xFFFFFFFF
        u = (h % 1000) / 1000.0
        wknd = day.weekday() >= 5
        if wknd:
            n = 1 + (h % 4) if u < 0.55 else (5 + (h % 5) if u < 0.88 else 10 + (h % 6))
        else:
            n = 2 + (h % 4) if u < 0.16 else (6 + (h % 7) if u < 0.58 else (13 + (h % 8) if u < 0.80 else 21 + (h % 16)))
        lv = 1 if n <= 4 else (2 if n <= 11 else (3 if n <= 19 else 4))
        out.append((iso, n, lv))
    return out


def fmt_contribs(n: int, lang: str) -> str:
    if lang == "en":
        return f"{n} contribution" if n == 1 else f"{n} contributions"
    r10, r100 = n % 10, n % 100
    word = "контрибьюция" if r10 == 1 and r100 != 11 else ("контрибьюции" if 2 <= r10 <= 4 and not 12 <= r100 <= 14 else "контрибьюций")
    return f"{n} {word}"


def build_home(lang: str, rel: str) -> str:
    t = S[lang]
    src_rel = {"ru": "index.html", "en": "en.html"}[lang]
    src = orig(src_rel)
    data = parse_home(src)
    if lang == "ru":
        for entry in data["exp"]:
            entry["desc"] = RU_COPY["experience"][entry["name"]]
        data["articles"] = [article_copy(a) for a in data["articles"]]
    proj_src, _ = parse_projects(orig("projects.html" if lang == "ru" else "projects-en.html"))
    plist = {k: cards for k, _, _, cards in proj_src}
    by_slug = {c["href"].rstrip("/").split("/")[-1]: c for cards in plist.values() for c in cards}
    pre = prefix(lang)

    def project_row(slug: str) -> str:
        c = by_slug[slug]
        cap = RU_COPY["projects"][slug] if lang == "ru" else t["caps"].get(slug) or strip_tags(lab_count(c))
        peek = (f"url(/img/peek/{slug}.jpg?v=2)" if slug in ("pulse-ui", "open-social") else f"url(/img/peek/{slug}.jpg)", cap)
        peek_frame = {
            "pulse-ui": "/demos/pulse-ui/pillars.html?fast=1",
            "open-social": "/demos/open-social/profile.html",
        }.get(slug, "")
        end = t["ends"].get(slug) or esc(c["tag"])
        return row(c["href"], strip_tags(c["name"]), t["subs"].get(slug, ""), end, peek, peek_frame)

    cases = (
        '<div class="rows">'
        + "".join(project_row(s) for s in ["pulse-ui", "open-social"])
        + "".join(locked_row(n, sub, hint) for n, sub, hint in t["locked_cases"])
        + "</div>"
    )
    playground = '<div class="rows">' + "".join(
        project_row(s) for s in ["intent-os", "ui-lab", "ds-eval", "agent-ui", "figma-to-design-md", "ds-lint", "ds-coverage"]
    ) + "</div>"
    arts = '<div class="rows">' + "".join(
        row(a["href"], a["name"], "", a["date"], (f'url(/img/peek/{a["href"].rstrip("/").split("/")[-1]}.jpg)', ""))
        for a in data["articles"]
    ) + "</div>"
    exp = '<div class="exp-list">' + "".join(
        f'<div class="exp-item"><span class="exp-ico"><img src="{e["img"]}" alt=""></span><div class="exp-body">'
        f'<div class="exp-top"><div class="exp-title"><b>{e["name"]}</b>'
        f'<span class="exp-badge">{t["exp_desc"][i][0] if i < len(t["exp_desc"]) else e["role"]}</span></div>'
        f'<span class="exp-when">{e["when"]}</span></div>'
        f'<p class="exp-desc">{e["desc"] if lang == "ru" else t["exp_desc"][i][1] if i < len(t["exp_desc"]) else e["desc"]}</p></div></div>'
        for i, e in enumerate(data["exp"])
    ) + "</div>"
    practice = '<div class="items items-plain">' + "".join(
        f'<div class="item"><span class="item-n">{i + 1:02d}</span><div class="item-body"><div class="item-top"><b>{h}</b></div><p class="item-desc">{p}</p></div></div>'
        for i, (h, p) in enumerate(RU_COPY["services"] if lang == "ru" else t["practice"])
    ) + "</div>"
    faq = '<div class="faq">' + "".join(
        f'<details><summary><b>{esc(q)}</b><i aria-hidden="true"></i></summary><p>{a}</p></details>' for q, a in (RU_COPY["faq"] if lang == "ru" else t["faq"])
    ) + "</div>"

    act_days = daily_activity_days()
    act_total = sum(n for _, n, _ in act_days)
    act_bars = "".join(
        f'<button class="act-bar" type="button" data-d="{d}" data-n="{n}" data-l="{lv}" aria-label="{d}: {fmt_contribs(n, lang)}"></button>'
        for d, n, lv in act_days
    )
    activity = (
        f'  <section class="sec" id="activity" data-activity="daily">\n'
        f'    <div class="sec-h"><h2>{t["sec"]["activity"]}</h2><span class="sec-note">{t["act_period"]}</span></div>\n'
        f'    <div class="act-wrap"><div class="act-tip" role="status" aria-live="polite"></div><div class="act-bars">{act_bars}</div></div>\n'
        f'  </section>\n'
    )

    social = social_nav(lang)
    defs = t["role_defs"]
    icons = "".join(f'<svg viewBox="0 0 58 58" class="{"on" if k == 0 else ""}">{ROLE_ICON[k]}</svg>' for k in range(len(defs)))
    labels = "".join(f'<span class="rl{" on" if k == 0 else ""}">{d[0]}</span>' for k, d in enumerate(defs))
    variants = "".join(
        f'<div class="iv{" on" if k == 0 else ""}"><p class="lead">{d[1]}</p><p>{d[2].replace("{pre}", pre)}</p></div>'
        for k, d in enumerate(defs)
    )
    head = (
        '  <header class="who" data-role="0">\n'
        f'    <div class="who-ico" aria-hidden="true">{icons}</div>\n'
        f'    <div class="who-main"><div class="who-top"><h1 class="who-name">{t["name"]}</h1>{social}</div>'
        f'<p class="who-role"><span>{t["role_pre"]}</span><button class="role" type="button" aria-label="{t["role_hint"]}" data-tip="{t["role_hint"]}">'
        f'<span class="role-labels">{labels}</span>{ICON["swap"]}</button></p></div>\n'
        '  </header>\n'
        f'  <div class="intro" aria-live="polite">{variants}</div>\n'
    )
    body = (
        head
        + sec(t["sec"]["cases"], cases, (f"{pre}/projects#cases", t["all"]), "cases")
        + sec(t["sec"]["playground"], playground, (f"{pre}/projects#playground", t["all"]), "playground")
        + sec(t["sec"]["writing"], arts, (f"{pre}/writing", t["all"]), "writing")
        + sec(t["sec"]["exp"], exp, None, "experience")
        + activity
    )
    return f'<main id="main"><div class="col">\n{body}</div></main>\n<div class="peek" aria-hidden="true"><div class="peek-img"></div><p class="peek-cap"></p></div>'


def item(href: str, name: str, desc: str, end: str = "", meta: str = "", tag: str = "") -> str:
    tag_html = f'<span class="tag-sm">{esc(tag)}</span>' if tag else ""
    end_html = f'<span class="end">{end}</span>' if end else ""
    desc_html = f'<p class="item-desc">{desc}</p>' if desc else ""
    meta_html = f'<p class="item-meta">{meta}</p>' if meta else ""
    return f'<a class="item" href="{href}"><div class="item-body"><div class="item-top"><span><b>{name}</b>{tag_html}</span>{end_html}</div>{desc_html}{meta_html}</div></a>'


def lab_count(c: dict) -> str:
    n = len(lab_items(orig("ui-lab.html")))
    d = c["desc"]
    if c["href"].endswith("/ui-lab"):
        d = d.replace("двадцати", str(n)).replace("twenty", str(n))
    return d


def build_projects(lang: str, rel: str) -> tuple[str, str]:
    t = S[lang]
    pre = prefix(lang)
    h1 = "Projects" if lang == "en" else "Проекты"
    sub = t["projects_sub"]
    lock_svg = ICON["lock"].replace('class="lock-ico"', 'class="proj-lock-ico"')

    if lang == "en":
        cases_data = [
            {
                "href": f"{pre}/pulse-ui",
                "name": "Pulse UI",
                "end": "Design system",
                "img": "/img/peek/pulse-ui.jpg?v=2",
                "desc": "Design system for Sber’s Pulse HR platform across 65+ services: shared tokens, Design Gate, 60% adoption, 81% CSI.",
            },
            {
                "href": f"{pre}/open-social",
                "name": "Open Social",
                "end": "Fintech",
                "img": "/img/peek/open-social.jpg?v=2",
                "desc": "Social network for retail investors inside Otkritie Broker: idea feed, verified author returns, and onboarding.",
            },
            {
                "locked": True,
                "name": "Yandex Market",
                "end": "NDA",
                "hint": "Under NDA — available on request",
                "desc": "B2B Design System: component architecture and shared patterns for partner tools.",
            },
            {
                "locked": True,
                "name": "Yandex HR Tech",
                "end": "NDA",
                "hint": "Under NDA — available on request",
                "desc": "Design System + Prototyping Tool: tokens, component library, and interactive prototyping workflow.",
            },
        ]
        playground_data = [
            (f"{pre}/garry", "Garry", "Prototype", "Seven team workspace modules in one window: narrative Home, calls with summaries, tasks, files, mail, chats, calendar, and Garry"),
            (f"{pre}/intent-os", "Intent OS", "Prototype", "OS concept without apps or folders: one workspace assembled directly from intent."),
            (f"{pre}/ui-lab", "UI Lab", "Interactive", "33 interactive micro-interactions: controls, gestures, menus, physics, and text."),
            (f"{pre}/ds-eval", "ds-eval", "Benchmark", "Benchmark for coding agents measuring whether a model uses your design system or invents controls."),
            (f"{pre}/agent-ui", "agent-ui", "Components", "Component kit for chat and AI agent interfaces shipped with Cursor rules."),
            (f"{pre}/figma-to-design-md", "figma-to-design-md", "CLI", "Exports Figma variables and components into DESIGN.md specs and CSS tokens for agents."),
            (f"{pre}/ds-lint", "ds-lint", "Linter", "Scans and auto-fixes hardcoded colors, spacing, and type to design tokens with SARIF output."),
            (f"{pre}/ds-coverage", "ds-coverage", "Analytics", "Tracks design-system component adoption, baseline trends, native fallbacks, and local duplicates."),
            (f"{pre}/prompt-regress", "prompt-regress", "CLI", "Catches silent prompt and eval regressions across ds-eval, Promptfoo, and JSONL with flakiness stats and HTML/PR reports."),
            (f"{pre}/ds-health", "ds-health", "Audit", "Audits live websites for near-duplicate colors (CIELAB ΔE), typography, and spacing drift via web UI, CLI, or Markdown."),
            (f"{pre}/spektr", "spektr", "Overlay", "Token-aware React spec overlay: Alt+hover any element for spacing, typography, matched CSS tokens, and WCAG contrast."),
        ]
        skills_data = [
            (f"{pre}/skills/design-md", "design-md", "Generates a compact DESIGN.md contract that coding agents actually follow."),
            (f"{pre}/skills/ds-migrate", "ds-migrate", "Migrates an existing screen to design-system components without changing behavior."),
            (f"{pre}/skills/token-map", "token-map", "Replaces hardcoded colors, spacing, and radii in code with system tokens."),
            (f"{pre}/skills/component-adoption", "component-adoption", "Finds local duplicate components and swaps them for design-system primitives."),
            (f"{pre}/skills/ui-review", "ui-review", "Audits a live screen at 390 and 1280 px with keyboard nav and real data."),
            (f"{pre}/skills/a11y-pass", "a11y-pass", "Verifies contrast, focus order, accessible names, and readability in running UI."),
        ]
        sec_labels = [
            ("cases", "Case studies"),
            ("playground", "Playground"),
            ("skills", "Skills"),
        ]
        toc_label = "Sections"
    else:
        cases_data = [
            {
                "href": "/pulse-ui",
                "name": "Pulse UI",
                "end": "Дизайн-система",
                "img": "/img/peek/pulse-ui.jpg?v=2",
                "desc": "Дизайн-система HR-платформы «Пульс» в Сбере для 65+ сервисов: токены, Design Gate, adoption 60%, CSI 81%.",
            },
            {
                "href": "/open-social",
                "name": "Open Social",
                "end": "Финтех",
                "img": "/img/peek/open-social.jpg?v=2",
                "desc": "Соцсеть для инвесторов в «Открытие Брокере»: лента идей, подтверждённая доходность авторов и онбординг.",
            },
            {
                "locked": True,
                "name": "Яндекс Маркет",
                "end": "NDA",
                "hint": "Кейс под NDA — покажу по запросу",
                "desc": "B2B Design System: архитектура компонентов и паттерны для кабинета партнёров.",
            },
            {
                "locked": True,
                "name": "Яндекс HR Tech",
                "end": "NDA",
                "hint": "Кейс под NDA — покажу по запросу",
                "desc": "Design System + Prototyping Tool: токены, библиотека компонентов и среда прототипирования для команд.",
            },
        ]
        playground_data = [
            ("/garry", "Garry", "Прототип", "Семь рабочих разделов в одном окне: нарративная Главная, звонки с саммари, задачи, файлы, почта, чаты, календарь и ассистент Garry"),
            ("/intent-os", "Intent OS", "Прототип", "Концепт ОС без приложений и папок: рабочее пространство собирается из намерения."),
            ("/ui-lab", "UI Lab", "Интерактив", "33 интерактивных микровзаимодействия: контролы, жесты, меню, физика и типографика."),
            ("/ds-eval", "ds-eval", "Бенчмарк", "Бенчмарк для coding-агентов: проверяет, использует ли модель дизайн-систему или рисует своё."),
            ("/agent-ui", "agent-ui", "Компоненты", "Набор компонентов для чатов и AI-агентов вместе с правилами для Cursor."),
            ("/figma-to-design-md", "figma-to-design-md", "CLI", "Экспортирует переменные и компоненты Figma в DESIGN.md и CSS-токены для агента."),
            ("/ds-lint", "ds-lint", "Линтер", "Находит хардкод цветов, отступов и шрифтов в коде, автофиксит на токены и отдаёт SARIF."),
            ("/ds-coverage", "ds-coverage", "Аналитика", "Считает покрытие компонентов дизайн-системы, локальные дубли и нативные фолбэки в репозитории."),
            ("/prompt-regress", "prompt-regress", "CLI", "Ловит тихие регрессии промптов и эвалов (ds-eval, Promptfoo, JSONL) с детектором флейковости и HTML/PR-отчётами."),
            ("/ds-health", "ds-health", "Аудит", "Анализирует живой сайт на дрейф цветов (CIELAB ΔE), шрифтов и отступов: веб-интерфейс, CLI и Markdown-отчёт."),
            ("/spektr", "spektr", "Оверлей", "React-оверлей спеки: по Alt+hover показывает отступы, типографику, совпавшие CSS-токены и WCAG-контраст."),
        ]
        skills_data = [
            ("/skills/design-md", "design-md", "Собирает короткий DESIGN.md, по которому агент строит интерфейс."),
            ("/skills/ds-migrate", "ds-migrate", "Переводит экран на компоненты дизайн-системы, не ломая поведение."),
            ("/skills/token-map", "token-map", "Заменяет хардкод цветов, отступов и радиусов на токены системы."),
            ("/skills/component-adoption", "component-adoption", "Находит локальные копии компонентов и меняет их на компоненты системы."),
            ("/skills/ui-review", "ui-review", "Проверяет экран на 390 и 1280 px, с клавиатурой и реальными данными."),
            ("/skills/a11y-pass", "a11y-pass", "Проверяет контраст, фокус, имена элементов и читаемость в живом UI."),
        ]
        sec_labels = [
            ("cases", "Кейсы"),
            ("playground", "Playground"),
            ("skills", "Скиллы"),
        ]
        toc_label = "Разделы"

    if lang == "ru":
        for case in cases_data:
            if not case.get("locked"):
                case["desc"] = RU_COPY["projects"][case["href"].strip("/")]
        playground_data = [(h, n, e, RU_COPY["projects"][h.strip("/")]) for h, n, e, _ in playground_data]
        skills_data = [(h, n, RU_COPY["projects"][h.strip("/")]) for h, n, _ in skills_data]

    def case_card(c: dict) -> str:
        body = (
            f'<div class="item-body"><div class="item-top"><span><b>{c["name"]}</b></span>'
            f'<span class="end">{c["end"]}</span></div><p class="item-desc">{c["desc"]}</p></div>'
        )
        if c.get("locked"):
            thumb = f'<span class="proj-thumb is-locked" aria-hidden="true">{lock_svg}</span>'
            return f'<div class="item proj-case is-locked" data-tip="{esc(c["hint"])}">{thumb}{body}</div>'
        thumb = f'<span class="proj-thumb"><img src="{c["img"]}" alt="" loading="lazy"></span>'
        return f'<a class="item proj-case" href="{c["href"]}">{thumb}{body}</a>'

    def skill_item(href: str, slug: str, desc: str) -> str:
        return (
            f'<a class="item proj-skill" href="{href}">'
            f'<div class="item-body"><div class="item-top"><b class="skill-slug">{slug}</b></div>'
            f'<p class="item-desc">{desc}</p></div></a>'
        )

    cases_html = '<div class="items proj-cases">' + "".join(case_card(c) for c in cases_data) + "</div>"
    playground_html = '<div class="items">' + "".join(item(h, n, d, end=e) for h, n, e, d in playground_data) + "</div>"
    skills_html = '<div class="items proj-skills">' + "".join(skill_item(h, n, d) for h, n, d in skills_data) + "</div>"

    section_bodies = {
        "cases": cases_html,
        "playground": playground_html,
        "skills": skills_html,
    }
    parts = [sec(lbl, section_bodies[key], None, key) for key, lbl in sec_labels]
    toc_links = [f'<a href="#{key}"{" class=\"on\"" if i == 0 else ""}>{lbl}</a>' for i, (key, lbl) in enumerate(sec_labels)]
    toc_html = f'<nav class="toc" aria-label="{toc_label}">' + "".join(toc_links) + "</nav>"
    main_html = (
        f'<main id="main"><div class="col">\n  <header class="page-head"><h1>{h1}</h1><p class="sub">{sub}</p></header>\n'
        + "".join(parts)
        + "</div></main>"
    )
    return main_html, toc_html


def build_writing(lang: str, rel: str) -> str:
    t = S[lang]
    src = orig("writing.html" if lang == "ru" else "writing-en.html")
    sections, sub = parse_writing(src)
    if lang == "ru":
        sub = t["writing_sub"]
    h1 = strip_tags(re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S).group(1))
    parts = []
    for title, items in sections:
        if lang == "ru":
            items = [article_copy(a) for a in items]
        body = '<div class="items">' + "".join(item(a["href"], a["name"], a["desc"], a["date"], a["read"]) for a in items) + "</div>"
        parts.append(sec(title, body))
    return (
        f'<main id="main"><div class="col">\n  <header class="page-head"><h1>{h1}</h1><p class="sub">{sub}</p></header>\n'
        + "".join(parts)
        + "</div></main>"
    )


def build_approach(lang: str, rel: str) -> str:
    t = S[lang]
    ap = t["approach"]
    focus = '<div class="items items-plain">' + "".join(
        f'<div class="item"><span class="item-n">{i + 1:02d}</span><div class="item-body"><div class="item-top"><b>{h}</b></div><p class="item-desc">{p}</p></div></div>'
        for i, (h, p) in enumerate(RU_COPY["services"] if lang == "ru" else t["practice"])
    ) + "</div>"
    proc = '<div class="items items-plain">' + "".join(
        f'<div class="item"><span class="item-n">{i + 1:02d}</span><div class="item-body"><div class="item-top"><b>{h}</b></div><p class="item-desc">{p}</p></div></div>'
        for i, (h, p) in enumerate(ap["process"])
    ) + "</div>"
    ai = '<div class="prose">' + "".join(f"<p>{p}</p>" for p in ap["ai_p"]) + f'<p>{ap["ai_more"]}</p></div>'
    return (
        '<main id="main"><div class="col">\n'
        f'  <header class="page-head"><h1>{ap["h1"]}</h1><p class="sub">{ap["sub"]}</p>'
        f'<p class="where" style="margin-top:14px">{ap["where"]}</p>'
        f'<div class="actions" style="justify-content:flex-start"><a class="btn mint" href="https://t.me/andrewaitken" target="_blank" rel="noopener">{ap["cta"]}</a></div></header>\n'
        + sec(ap["s_focus"], focus, None, "focus")
        + sec(ap["s_process"], proc, None, "process")
        + sec(ap["s_ai"], ai, None, "ai")
        + "</div></main>"
    )


def build_contact(lang: str, rel: str) -> str:
    t = S[lang]
    src = orig(rel)
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S).group(1)
    label = strip_tags(re.search(r'class="contact-k">(.*?)</p>', src, re.S).group(1))
    links = re.findall(r'<a href="([^"]+)"([^>]*)>(.*?)</a>', re.search(r'class="contact-body">(.*?)</div>', src, re.S).group(1), re.S)
    labels = t["contact_labels"]

    def lab(href: str) -> str:
        for key, val in labels.items():
            if key in href:
                return val
        return ""

    clist = '<div class="contact-list">' + "".join(
        f'<a href="{h}"{attrs}><b>{txt}</b><span>{lab(h)}</span></a>' for h, attrs, txt in links
    ) + "</div>"
    place_k = strip_tags(re.findall(r'class="contact-k">(.*?)</p>', src, re.S)[1])
    place = strip_tags(re.search(r'class="contact-place">(.*?)</p>', src, re.S).group(1))
    form = re.search(r'<form[^>]*data-subject="([^"]*)"', src).group(1)
    f_h = strip_tags(re.search(r"<form.*?<h2>(.*?)</h2>", src, re.S).group(1))
    lead = strip_tags(re.search(r'class="contact-lead">(.*?)</p>', src, re.S).group(1))
    fields = re.findall(r'<(input|textarea) name="(\w+)"([^>]*)>', re.search(r'class="contact-fields">(.*?)</div>', src, re.S).group(1), re.S)
    field_html = ""
    for tag, name, attrs in fields:
        field_html += f"<{tag} name=\"{name}\"{attrs}>" + ("</textarea>" if tag == "textarea" else "")
    btn = strip_tags(re.search(r'<button type="submit">(.*?)</button>', src, re.S).group(1))
    if lang == "ru":
        h1, place_k, f_h = "Как со мной связаться", "Город", "Обсудить задачу"
        lead = "Расскажите, над чем работаете и в чём нужна помощь. Кнопка откроет черновик письма в вашей почте."
        btn = "Открыть письмо"
    return (
        f'<main id="main"><div class="col">\n  <header class="page-head"><h1>{h1}</h1></header>\n'
        + sec(label, clist)
        + sec(place_k, f'<p class="page-sub" style="margin:0">{place}</p>')
        + sec(f_h, f'<p class="page-sub" style="margin:0 0 4px">{lead}</p><form class="contact-form" data-subject="{esc(form)}">{field_html}<button type="submit">{btn}</button></form>')
        + "</div></main>"
    )


LAB_REMOVED = {
    "pull-cord", "parallax-ticket", "word-roll", "weight-wave", "goo-morph", "otp-code", "segmented-control",
    "step-progress", "stat-card", "detent-dial", "metronome-slide", "voice-memo", "goo-split",
}
LAB_ITEM = re.compile(r'<a class="lab-item" href="/ui-lab/([\w-]+)\.html" data-slug="[\w-]+"><span class="lab-num">\d+</span><span class="lab-title">([^<]*)</span></a>')


def lab_items(src: str) -> list[tuple[str, str]]:
    return [(slug, title) for slug, title in LAB_ITEM.findall(src) if slug not in LAB_REMOVED]


LAB_GROUPS = [
    ("Кнопки и переключатели", "Controls",
     ["hold-button", "magnetic-button", "like-burst", "plan-switch", "zip-confirm", "jelly-slider", "flick-ruler", "fm-tuner"]),
    ("Меню и навигация", "Menus and navigation",
     ["goo-menu", "dynamic-menu", "rubber-dock", "command-palette", "morph-island", "morph-tooltip", "focus-mode", "swipe-deck", "reorder-list", "pull-refresh"]),
    ("Текст и ввод", "Text and input",
     ["prompt-box", "streaming-reply", "ghost-suggestion", "scramble-text", "sign-pad"]),
    ("Эффекты", "Effects",
     ["glass-lens", "ripple-field", "slosh-level", "cursor-trail", "peel-sticker", "shape-filters", "voice-room", "distortion-wave", "thinking-orbs", "image-fx"]),
]
_G = lambda d: f'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{d}</svg>'
LAB_GLYPH = {
    'focus-mode': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"/><path d="M2 12L5 12"/><path d="M19 12L22 12"/><path d="M12 22L12 19"/><path d="M12 5L12 2"/><path stroke-linejoin="round" d="M10 12H12H14"/><path stroke-linejoin="round" d="M12 14L12 12L12 10"/></g>',
    'plan-switch': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M22 12C22 14.8284 22 16.2426 21.1213 17.1213C20.2426 18 18.8284 18 16 18H8C5.17157 18 3.75736 18 2.87868 17.1213C2 16.2426 2 14.8284 2 12C2 9.17157 2 7.75736 2.87868 6.87868C3.75736 6 5.17157 6 8 6L16 6C18.8284 6 20.2426 6 21.1213 6.87868C22 7.75736 22 9.17157 22 12Z"/><path d="M19.5 6C19.5 4.59987 19.5 3.8998 19.2275 3.36502C18.9878 2.89462 18.6054 2.51217 18.135 2.27248C17.6002 2 16.9001 2 15.5 2H8.5C7.09987 2 6.3998 2 5.86502 2.27248C5.39462 2.51217 5.01217 2.89462 4.77248 3.36502C4.5 3.8998 4.5 4.59987 4.5 6"/><path d="M19.5 18C19.5 19.4001 19.5 20.1002 19.2275 20.635C18.9878 21.1054 18.6054 21.4878 18.135 21.7275C17.6002 22 16.9001 22 15.5 22L8.5 22C7.09987 22 6.3998 22 5.86502 21.7275C5.39462 21.4878 5.01217 21.1054 4.77248 20.635C4.5 20.1002 4.5 19.4001 4.5 18"/></g>',
    'morph-tooltip': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M22 12C22 17.5228 17.5228 22 12 22C10.4003 22 8.88837 21.6244 7.54753 20.9565C7.19121 20.7791 6.78393 20.72 6.39939 20.8229L4.17335 21.4185C3.20701 21.677 2.32295 20.793 2.58151 19.8267L3.17712 17.6006C3.28001 17.2161 3.22094 16.8088 3.04346 16.4525C2.37562 15.1116 2 13.5997 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"/><path stroke-linejoin="round" d="M8 12H8.009M11.991 12H12M15.991 12H16"/></g>',
    'morph-island': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M6.5 21.5C4.61438 21.5 3.67157 21.5 3.08579 20.9142C2.5 20.3284 2.5 19.3856 2.5 17.5V6.5C2.5 4.61438 2.5 3.67157 3.08579 3.08579C3.67157 2.5 4.61438 2.5 6.5 2.5C8.38562 2.5 9.32843 2.5 9.91421 3.08579C10.5 3.67157 10.5 4.61438 10.5 6.5V17.5C10.5 19.3856 10.5 20.3284 9.91421 20.9142C9.32843 21.5 8.38562 21.5 6.5 21.5Z"/><path d="M17.5 21.5C15.6144 21.5 14.6716 21.5 14.0858 20.9142C13.5 20.3284 13.5 19.3856 13.5 17.5V15.5C13.5 13.6144 13.5 12.6716 14.0858 12.0858C14.6716 11.5 15.6144 11.5 17.5 11.5C19.3856 11.5 20.3284 11.5 20.9142 12.0858C21.5 12.6716 21.5 13.6144 21.5 15.5V17.5C21.5 19.3856 21.5 20.3284 20.9142 20.9142C20.3284 21.5 19.3856 21.5 17.5 21.5Z"/><path d="M16.5 8.5H18.5C19.4319 8.5 19.8978 8.5 20.2654 8.34776C20.7554 8.14477 21.1448 7.75542 21.3478 7.26537C21.5 6.89782 21.5 6.43188 21.5 5.5C21.5 4.56812 21.5 4.10218 21.3478 3.73463C21.1448 3.24458 20.7554 2.85523 20.2654 2.65224C19.8978 2.5 19.4319 2.5 18.5 2.5H16.5C15.5681 2.5 15.1022 2.5 14.7346 2.65224C14.2446 2.85523 13.8552 3.24458 13.6522 3.73463C13.5 4.10218 13.5 4.56812 13.5 5.5C13.5 6.43188 13.5 6.89782 13.6522 7.26537C13.8552 7.75542 14.2446 8.14477 14.7346 8.34776C15.1022 8.5 15.5681 8.5 16.5 8.5Z"/></g>',
    'goo-menu': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path stroke-linejoin="round" d="M8 12H8.00901M12.0045 12H12.0135M15.991 12H16"/><circle cx="12" cy="12" r="10"/></g>',
    'jelly-slider': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M9.5 14C11.1569 14 12.5 15.3431 12.5 17C12.5 18.6568 11.1569 20 9.5 20C7.84315 20 6.5 18.6568 6.5 17C6.5 15.3431 7.84315 14 9.5 14Z"/><path d="M14.5 3.99998C12.8431 3.99998 11.5 5.34312 11.5 6.99998C11.5 8.65683 12.8431 9.99998 14.5 9.99998C16.1569 9.99998 17.5 8.65683 17.5 6.99998C17.5 5.34312 16.1569 3.99998 14.5 3.99998Z"/><path d="M15 16.9585L22 16.9585"/><path d="M9 6.9585L2 6.9585"/><path d="M2 16.9585L4 16.9585"/><path d="M22 6.9585L20 6.9585"/></g>',
    'hold-button': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path stroke-linejoin="round" d="M12 8V12L14.5 14.5"/></g>',
    'swipe-deck': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M16.2127 10.8085L19.0212 9.68508C21.0071 8.89073 22 8.49355 22 8C22 7.50645 21.0071 7.10927 19.0212 6.31492L16.2127 5.19153C14.2268 4.39718 13.2339 4 12 4C10.7661 4 9.77318 4.39718 7.7873 5.19153L4.97883 6.31492C2.99294 7.10927 2 7.50645 2 8C2 8.49355 2.99294 8.89073 4.97883 9.68508L7.7873 10.8085C9.77318 11.6028 10.7661 12 12 12C13.2339 12 14.2268 11.6028 16.2127 10.8085Z"/><path d="M22 12C22 12 21.0071 12.8907 19.0212 13.6851L16.2127 14.8085C14.2268 15.6028 13.2339 16 12 16C10.7661 16 9.77318 15.6028 7.7873 14.8085L4.97883 13.6851C2.99294 12.8907 2 12 2 12"/><path d="M22 16C22 16 21.0071 16.8907 19.0212 17.6851L16.2127 18.8085C14.2268 19.6028 13.2339 20 12 20C10.7661 20 9.77318 19.6028 7.7873 18.8085L4.97883 17.6851C2.99294 16.8907 2 16 2 16"/></g>',
    'rubber-dock': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M17.5 21.5C15.6144 21.5 14.6716 21.5 14.0858 20.9142C13.5 20.3284 13.5 19.3856 13.5 17.5V15.5C13.5 13.6144 13.5 12.6716 14.0858 12.0858C14.6716 11.5 15.6144 11.5 17.5 11.5C19.3856 11.5 20.3284 11.5 20.9142 12.0858C21.5 12.6716 21.5 13.6144 21.5 15.5V17.5C21.5 19.3856 21.5 20.3284 20.9142 20.9142C20.3284 21.5 19.3856 21.5 17.5 21.5Z"/><path d="M6 2.5C4.11438 2.5 3.17157 2.5 2.58579 3.08579C2 3.67157 2 4.61438 2 6.5V8.5C2 10.3856 2 11.3284 2.58579 11.9142C3.17157 12.5 4.11438 12.5 6 12.5C7.88562 12.5 8.82843 12.5 9.41421 11.9142C10 11.3284 10 10.3856 10 8.5V6.5C10 4.61438 10 3.67157 9.41421 3.08579C8.82843 2.5 7.88562 2.5 6 2.5Z"/><path d="M16.5 8.5H18.5C19.4319 8.5 19.8978 8.5 20.2654 8.34776C20.7554 8.14477 21.1448 7.75542 21.3478 7.26537C21.5 6.89782 21.5 6.43188 21.5 5.5C21.5 4.56812 21.5 4.10218 21.3478 3.73463C21.1448 3.24458 20.7554 2.85523 20.2654 2.65224C19.8978 2.5 19.4319 2.5 18.5 2.5H16.5C15.5681 2.5 15.1022 2.5 14.7346 2.65224C14.2446 2.85523 13.8552 3.24458 13.6522 3.73463C13.5 4.10218 13.5 4.56812 13.5 5.5C13.5 6.43188 13.5 6.89782 13.6522 7.26537C13.8552 7.75542 14.2446 8.14477 14.7346 8.34776C15.1022 8.5 15.5681 8.5 16.5 8.5Z"/><path d="M5 15.5H7C7.93188 15.5 8.39782 15.5 8.76537 15.6522C9.25542 15.8552 9.64477 16.2446 9.84776 16.7346C10 17.1022 10 17.5681 10 18.5C10 19.4319 10 19.8978 9.84776 20.2654C9.64477 20.7554 9.25542 21.1448 8.76537 21.3478C8.39782 21.5 7.93188 21.5 7 21.5H5C4.06812 21.5 3.60218 21.5 3.23463 21.3478C2.74458 21.1448 2.35523 20.7554 2.15224 20.2654C2 19.8978 2 19.4319 2 18.5C2 17.5681 2 17.1022 2.15224 16.7346C2.35523 16.2446 2.74458 15.8552 3.23463 15.6522C3.60218 15.5 4.06812 15.5 5 15.5Z"/></g>',
    'glass-lens': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><circle cx="11.5" cy="11.5" r="9.5"/><path d="M18.2168 18.2178L21.9994 22.0004"/></g>',
    'pull-refresh': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M3.67981 13L3.67981 11.3333C3.67981 6.73096 7.4402 3 12.0789 3C15.1178 3 17.7799 4.60136 19.2545 7M2 11.3333L3.67981 13L5.35962 11.3333"/><path d="M20.3139 11V12.6667C20.3139 17.269 16.5391 21 11.8827 21C8.83213 21 6.15995 19.3986 4.67969 17M22.0001 12.6667L20.3139 11L18.6277 12.6667"/></g>',
    'scramble-text': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M12 3H8C6.11438 3 5.17157 3 4.58579 3.58579C4 4.17157 4 5.11438 4 7V7.95M12 3H16C17.8856 3 18.8284 3 19.4142 3.58579C20 4.17157 20 5.11438 20 7V7.95M12 3V21"/><path d="M7 21H17"/></g>',
    'magnetic-button': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path stroke-linejoin="round" d="M14.4444 3H16.5C17.3284 3 18 3.67157 18 4.5V6C18 6.82843 17.3284 7.5 16.5 7.5H14.4444M14.4444 3H11C6.02943 3 2 7.02944 2 12C2 16.9706 6.02944 21 11 21H14.4444M14.4444 3V7.5M14.4444 7.5H10.9444C8.45916 7.5 6.44444 9.51472 6.44444 12C6.44444 14.4853 8.45916 16.5 10.9444 16.5H14.4444M14.4444 16.5H16.5C17.3284 16.5 18 17.1716 18 18V19.5C18 20.3284 17.3284 21 16.5 21H14.4444M14.4444 16.5V21"/><path d="M21.5 6C21.5 6 23 7.8 23 12C23 16.2 21.5 18 21.5 18"/><path d="M19.5 9C19.5 9 20 9.9 20 12C20 14.1 19.5 15 19.5 15"/></g>',
    'like-burst': '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 5.50063C7.50016 0.825464 2 4.27416 2 9.1371C2 14 6.01943 16.5914 8.96173 18.9109C10 19.7294 11 20.5 12 20.5C13 20.5 14 19.7294 15.0383 18.9109C17.9806 16.5914 22 14 22 9.1371C22 4.27416 16.4998 0.825464 12 5.50063ZM12 5.50063L14 7.49991"/>',
    'dynamic-menu': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M20 7L4 7"/><path d="M20 12L4 12"/><path d="M20 17L4 17"/></g>',
    'prompt-box': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path stroke-linejoin="round" d="M9 8.5H7.925C7.05492 8.5 6.61989 8.5 6.33575 8.75249C6.30638 8.77858 6.27858 8.80638 6.25249 8.83575C6 9.11989 6 9.55492 6 10.425M9 8.5H10.075C10.9451 8.5 11.3801 8.5 11.6643 8.75249C11.6936 8.77858 11.7214 8.80638 11.7475 8.83575C12 9.11989 12 9.55492 12 10.425M9 8.5V15.5M9 15.5H7M9 15.5H11"/><path d="M12 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20H12M15 4.00093C18.1143 4.01004 19.7653 4.10848 20.8284 5.17157C22 6.34315 22 8.22876 22 12C22 15.7712 22 17.6569 20.8284 18.8284C19.7653 19.8915 18.1143 19.99 15 19.9991"/><path d="M15 2V22"/></g>',
    'streaming-reply': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M22 12C22 17.5228 17.5228 22 12 22C10.4003 22 8.88837 21.6244 7.54753 20.9565C7.19121 20.7791 6.78393 20.72 6.39939 20.8229L4.17335 21.4185C3.20701 21.677 2.32295 20.793 2.58151 19.8267L3.17712 17.6006C3.28001 17.2161 3.22094 16.8088 3.04346 16.4525C2.37562 15.1116 2 13.5997 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"/><path d="M8 10.5H16"/><path d="M8 14H13.5"/></g>',
    'ghost-suggestion': '<g fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="1.5" d="M22 12.3006V19.723C22 21.0453 20.649 21.9054 19.5008 21.314C18.5727 20.836 17.4672 20.9069 16.6039 21.4998C15.6326 22.1667 14.3674 22.1667 13.3961 21.4998L13.0435 21.2576C12.4116 20.8237 11.5884 20.8237 10.9565 21.2576L10.6039 21.4998C9.63264 22.1667 8.36736 22.1667 7.39614 21.4998C6.5328 20.9069 5.42726 20.836 4.4992 21.314C3.35098 21.9054 2 21.0453 2 19.723V12.3006C2 6.61173 6.47715 2 12 2C17.5228 2 22 6.61173 22 12.3006Z"/><path d="M15.5 10.5C15.5 11.0523 15.2761 11.5 15 11.5C14.7239 11.5 14.5 11.0523 14.5 10.5C14.5 9.94772 14.7239 9.5 15 9.5C15.2761 9.5 15.5 9.94772 15.5 10.5Z"/><ellipse cx="9" cy="10.5" rx=".5" ry="1"/></g>',
    'command-palette': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M8 8H16V16H8V8Z"/><path d="M16 16.001L19 16.0005C20.6569 16.0002 22.0002 17.3432 22.0005 19C22.0007 20.6569 20.6578 22.0002 19.0009 22.0005C17.3441 22.0007 16.0007 20.6578 16.0005 19.001L16 16.001Z"/><path d="M8.00145 16.001L5.00145 16.0005C3.34459 16.0002 2.00124 17.3432 2.00098 19C2.00072 20.6569 3.34365 22.0002 5.0005 22.0005C6.65736 22.0007 8.00072 20.6578 8.00098 19.001L8.00145 16.001Z"/><path d="M16 7.99999L19 8.00046C20.6569 8.00072 22.0002 6.65778 22.0005 5.00093C22.0007 3.34408 20.6578 2.00072 19.0009 2.00046C17.3441 2.0002 16.0007 3.34313 16.0005 4.99999L16 7.99999Z"/><path d="M8.00145 7.99999L5.00145 8.00046C3.34459 8.00072 2.00124 6.65778 2.00098 5.00093C2.00072 3.34408 3.34365 2.00072 5.0005 2.00046C6.65736 2.0002 8.00072 3.34313 8.00098 4.99999L8.00145 7.99999Z"/></g>',
    'zip-confirm': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V10C21 6.22876 21 4.34315 19.8284 3.17157C18.6569 2 16.7712 2 13 2H11C7.22876 2 5.34315 2 4.17157 3.17157C3 4.34315 3 6.22876 3 10V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22Z"/><path d="M9.5 15.375V15.5C9.5 16.8807 10.6193 18 12 18C13.3807 18 14.5 16.8807 14.5 15.5V15.375C14.5 14.8918 14.1082 14.5 13.625 14.5H10.375C9.89175 14.5 9.5 14.8918 9.5 15.375ZM10.5 4.5H11C11.4714 4.5 11.7071 4.5 11.8536 4.35355C12 4.20711 12 3.9714 12 3.5V3C12 2.5286 12 2.29289 11.8536 2.14645C11.7071 2 11.4714 2 11 2H10.5C10.0286 2 9.79289 2 9.64645 2.14645C9.5 2.29289 9.5 2.5286 9.5 3V3.5C9.5 3.9714 9.5 4.20711 9.64645 4.35355C9.79289 4.5 10.0286 4.5 10.5 4.5ZM10.5 9.5H11C11.4714 9.5 11.7071 9.5 11.8536 9.35355C12 9.20711 12 8.9714 12 8.5V8C12 7.5286 12 7.29289 11.8536 7.14645C11.7071 7 11.4714 7 11 7H10.5C10.0286 7 9.79289 7 9.64645 7.14645C9.5 7.29289 9.5 7.5286 9.5 8V8.5C9.5 8.9714 9.5 9.20711 9.64645 9.35355C9.79289 9.5 10.0286 9.5 10.5 9.5ZM13 7H13.5C13.9714 7 14.2071 7 14.3536 6.85355C14.5 6.70711 14.5 6.4714 14.5 6V5.5C14.5 5.0286 14.5 4.79289 14.3536 4.64645C14.2071 4.5 13.9714 4.5 13.5 4.5H13C12.5286 4.5 12.2929 4.5 12.1464 4.64645C12 4.79289 12 5.0286 12 5.5V6C12 6.4714 12 6.70711 12.1464 6.85355C12.2929 7 12.5286 7 13 7ZM13 12H13.5C13.9714 12 14.2071 12 14.3536 11.8536C14.5 11.7071 14.5 11.4714 14.5 11V10.5C14.5 10.0286 14.5 9.79289 14.3536 9.64645C14.2071 9.5 13.9714 9.5 13.5 9.5H13C12.5286 9.5 12.2929 9.5 12.1464 9.64645C12 9.79289 12 10.0286 12 10.5V11C12 11.4714 12 11.7071 12.1464 11.8536C12.2929 12 12.5286 12 13 12Z"/></g>',
    'slosh-level': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M20.589 13.0532C20.589 17.9944 16.7436 22 12.0001 22C7.25653 22 3.41113 17.9944 3.41113 13.0532C3.41113 9.96156 6.77355 5.83518 9.29075 3.17923C10.7809 1.60692 13.2192 1.60692 14.7094 3.17923C17.2266 5.83518 20.589 9.96156 20.589 13.0532Z"/><path d="M7.64355 10.7596C8.68575 9.27248 9.91823 7.84971 11.0098 6.68848"/></g>',
    'ripple-field': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M12 7L12 17"/><path d="M17 10L17 14"/><path d="M7 9L7 15"/><path d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22Z"/></g>',
    'voice-room': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M12 16C9.23858 16 7 13.7614 7 11V8C7 5.23858 9.23858 3 12 3C14.7614 3 17 5.23858 17 8V11C17 13.7614 14.7614 16 12 16Z"/><path d="M11 8H13"/><path d="M10 11L14 11"/><path d="M20 10V11C20 15.4183 16.4183 19 12 19C7.58172 19 4 15.4183 4 11V10"/><path d="M12 19V22"/></g>',
    'flick-ruler': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M11.2769 19.9546L19.9546 11.2769C21.3182 9.91327 22 9.23148 22 8.38426C22 7.53704 21.3182 6.85525 19.9546 5.49167L18.5083 4.04537C17.1448 2.68179 16.463 2 15.6157 2C14.7685 2 14.0867 2.68179 12.7231 4.04537L4.04537 12.7231C2.68179 14.0867 2 14.7685 2 15.6157C2 16.463 2.68179 17.1448 4.04537 18.5083L5.49167 19.9546C6.85525 21.3182 7.53704 22 8.38426 22C9.23148 22 9.91327 21.3182 11.2769 19.9546Z"/><path d="M8.46436 8.46448L9.87857 9.87869"/><path d="M12.707 4.2218L14.1212 5.63602"/><path d="M4.22192 12.7072L5.63614 14.1214"/><path d="M6.34326 10.5858L8.46458 12.7071"/><path d="M10.5857 6.34314L12.707 8.46446"/></g>',
    'sign-pad': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M4 22H20"/><path d="M13.8881 3.66293L14.6296 2.92142C15.8581 1.69286 17.85 1.69286 19.0786 2.92142C20.3071 4.14999 20.3071 6.14188 19.0786 7.37044L18.3371 8.11195M13.8881 3.66293C13.8881 3.66293 13.9807 5.23862 15.3711 6.62894C16.7614 8.01926 18.3371 8.11195 18.3371 8.11195M13.8881 3.66293L7.07106 10.4799C6.60933 10.9416 6.37846 11.1725 6.17992 11.4271C5.94571 11.7273 5.74491 12.0522 5.58107 12.396C5.44219 12.6874 5.33894 12.9972 5.13245 13.6167L4.25745 16.2417M4.25745 16.2417L4.04356 16.8833C3.94194 17.1882 4.02128 17.5243 4.2485 17.7515C4.47573 17.9787 4.81182 18.0581 5.11667 17.9564L5.75834 17.7426L8.38334 16.8675C9.00282 16.6611 9.31256 16.5578 9.60398 16.4189C9.94775 16.2551 10.2727 16.0543 10.5729 15.8201C10.8275 15.6215 11.0584 15.3907 11.5201 14.9289L18.3371 8.11195M5.75834 17.7426L4.25745 16.2417"/></g>',
    'fm-tuner': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M10 22H14C17.7712 22 19.6569 22 20.8284 20.8284C22 19.6569 22 17.7712 22 14C22 10.2288 22 8.34315 20.8284 7.17157C19.6569 6 17.7712 6 14 6H10C6.22876 6 4.34315 6 3.17157 7.17157C2 8.34315 2 10.2288 2 14C2 17.7712 2 19.6569 3.17157 20.8284C4.34315 22 6.22876 22 10 22Z"/><circle cx="8" cy="14" r="3"/><path d="M13.5 11H19"/><path d="M13.5 14H19"/><path d="M13.5 17H19"/><path d="M6.5 6L15 2"/></g>',
    'shape-filters': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M6 22C3.79086 22 2 20.2091 2 18V6C2 3.79086 3.79086 2 6 2C8.20914 2 10 3.79086 10 6V18C10 20.2091 8.20914 22 6 22Z"/><path d="M10 8.24268L13.3137 4.92902C14.8758 3.36692 17.4084 3.36692 18.9705 4.92902C20.5326 6.49112 20.5326 9.02378 18.9705 10.5859L9.3064 20.25"/><path d="M6 22L18 22C20.2091 22 22 20.2091 22 18C22 15.7909 20.2091 14 18 14H15.5"/><path d="M7 18C7 18.5523 6.55228 19 6 19C5.44772 19 5 18.5523 5 18C5 17.4477 5.44772 17 6 17C6.55228 17 7 17.4477 7 18Z"/></g>',
    'distortion-wave': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M12 4L12 20"/><path d="M16 7L16 17"/><path d="M8 7L8 17"/><path d="M20 11L20 13"/><path d="M4 11L4 13"/></g>',
    'thinking-orbs': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M19.9999 12.0002C22.1965 8.3355 22.6928 4.80814 20.9423 3.05768C19.1919 1.30722 15.6645 1.80354 11.9999 4.00012M19.9999 12.0002C19.0978 13.5052 17.909 15.0333 16.4712 16.4711C15.0333 17.9089 13.505 19.0979 11.9999 20M19.9999 12.0002C22.1963 15.6647 22.6925 19.1919 20.9421 20.9423C19.1917 22.6927 15.6645 22.1965 11.9999 20M19.9999 12.0002C19.0978 10.4951 17.9089 8.9668 16.471 7.52894C15.0332 6.09112 13.505 4.90222 11.9999 4.00012M11.9999 20C8.33539 22.1964 4.80826 22.6926 3.05787 20.9422C1.30749 19.1918 1.8037 15.6647 4.00004 12.0002M11.9999 20C10.4948 19.0979 8.9666 17.909 7.52879 16.4712C6.091 15.0334 4.90213 13.5052 4.00004 12.0002M4.00004 12.0002C4.90216 10.495 6.09109 8.9667 7.52899 7.5288C8.96673 6.09105 10.4949 4.9022 11.9999 4.00012M4.00004 12.0002C1.80353 8.33555 1.30724 4.80826 3.05768 3.05782C4.80809 1.3074 8.33532 1.80366 11.9999 4.00012"/><path d="M14.5 12C14.5 13.3807 13.3807 14.5 12 14.5C10.6193 14.5 9.5 13.3807 9.5 12C9.5 10.6193 10.6193 9.5 12 9.5C13.3807 9.5 14.5 10.6193 14.5 12Z"/></g>',
    'reorder-list': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M16 18L16 6M12 10.125L16 6L20 10.125"/><path d="M8 6L8 18M4 13.875L8 18L12 13.875"/></g>',
    'peel-sticker': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M15 22H12C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12V15C22 18.866 18.866 22 15 22Z"/><path d="M15 22C15 20.1387 15 19.2081 15.2447 18.4549C15.7393 16.9327 16.9327 15.7393 18.4549 15.2447C19.2081 15 20.1387 15 22 15"/></g>',
    'image-fx': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22Z"/><circle cx="16" cy="8" r="2"/><path d="M2 12.5001L3.75159 10.9675C4.66286 10.1702 6.03628 10.2159 6.89249 11.0721L11.1822 15.3618C11.8694 16.0491 12.9512 16.1428 13.7464 15.5839L14.0446 15.3744C15.1888 14.5702 16.7369 14.6634 17.7765 15.599L21 18.5001"/></g>',
    'cursor-trail': '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12.6361 15.2616L16.5744 19.1999C16.9821 19.6077 17.186 19.8116 17.4135 19.9058C17.7168 20.0314 18.0575 20.0314 18.3608 19.9058C18.5882 19.8116 18.7921 19.6077 19.1999 19.1999C19.6077 18.7921 19.8116 18.5882 19.9058 18.3608C20.0314 18.0575 20.0314 17.7168 19.9058 17.4135C19.8116 17.186 19.6077 16.9821 19.1999 16.5744L15.2616 12.6361L16.4643 11.4334C17.6955 10.2022 18.3111 9.58656 18.1658 8.92489C18.0204 8.26322 17.2035 7.96225 15.5696 7.3603L10.1205 5.35271C6.86106 4.15187 5.23136 3.55146 4.39141 4.39141C3.55146 5.23136 4.15187 6.86106 5.3527 10.1205L7.3603 15.5696C7.96225 17.2035 8.26322 18.0204 8.92489 18.1658C9.58656 18.3111 10.2022 17.6955 11.4334 16.4643L12.6361 15.2616Z"/>',
}


def build_lab(lang: str, rel: str) -> str:
    src = orig(rel)
    titles = dict(lab_items(src))
    groups = []
    for ru, en, slugs in LAB_GROUPS:
        label = ru if lang == "ru" else en
        links = "\n".join(
            f'<a class="lab-item" href="/ui-lab/{slug}.html" data-slug="{slug}"><span class="lab-ico">{_G(LAB_GLYPH[slug])}</span><span class="lab-title">{titles[slug]}</span></a>'
            for slug in slugs
        )
        groups.append(f'<div class="lab-group"><p class="lab-label">{label}</p>\n{links}\n</div>')
    label = "Эксперименты" if lang == "ru" else "Experiments"
    return (
        '<main id="main" class="lb"><div class="lab-app">\n'
        f'<aside class="lab-rail" aria-label="{label}">\n' + "\n".join(groups) + '\n</aside>\n'
        '<section class="lab-view"></section>\n</div></main>'
    )


# ───────────────────────── page rewrite ─────────────────────────
def rewrite_page(rel: str, kind: str) -> None:
    path = ROOT / rel
    cur = path.read_text(encoding="utf8")
    lang = lang_of(rel)
    base_src = orig(rel) if kind in ("home", "projects", "writing", "contact", "lab") else None
    old_for_lang = base_src or cur

    other = other_lang_href(rel, lang, orig(rel) if subprocess.run(["git", "cat-file", "-e", f"{BASE}:{rel}"], cwd=ROOT).returncode == 0 else cur)

    head_end = cur.index("<body")
    head = cur[:head_end]
    head = re.sub(r'<html lang="\w+"( class="nojs")?>', f'<html lang="{lang}">', head)
    head = re.sub(r"<script>document\.documentElement\.classList\.remove\('nojs'\).*?</script>", THEME_SCRIPT, head, flags=re.S)
    if THEME_SCRIPT not in head:
        head = re.sub(r'(\s*<link rel="stylesheet" href="/style\.css)', "\n  " + THEME_SCRIPT + r"\1", head, count=1)
    head = re.sub(r'href="/style\.css\?v=\d+"', f'href="/style.css?v={CSS_V}"', head)
    head = re.sub(r'lab\.css\?v=\d+', "lab.css?v=77", head)
    if lang == "ru" and kind in ("projects", "writing", "lab"):
        desc = S["ru"][kind + "_sub"]
        head = re.sub(r'(<meta (?:name="(?:twitter:)?description"|property="og:description") content=")[^"]*',
                      lambda m: m[1] + esc(desc), head)

    rest = cur[head_end:]
    scripts_keep = []
    if kind == "lab":
        scripts_keep.append('<script src="/ui-lab/lab.js?v=78" defer></script>')

    # main
    toc_html = ""
    if kind == "home":
        main = build_home(lang, rel)
    elif kind == "projects":
        main, toc_html = build_projects(lang, rel)
    elif kind == "writing":
        main = build_writing(lang, rel)
    elif kind == "approach":
        main = build_approach(lang, rel)
    elif kind == "contact":
        main = build_contact(lang, rel)
    elif kind == "lab":
        main = build_lab(lang, rel)
    else:
        m = re.search(r"<main[^>]*>.*?</main>", rest, re.S)
        main = clean_attrs(m.group(0))
        main = re.sub(r"<main[^>]*>", '<main id="main">', main, count=1)
        if lang == "ru" and rel.startswith("skills/"):
            slug = rel.removesuffix("/index.html")
            main = main.replace('href="/projects#skills">Скиллы', 'href="/projects#skills">Инструкции')
            main = main.replace('class="tag">Скилл для агента', 'class="tag">Инструкция для агента')
            main = re.sub(r'(<div class="art-intro"><p>).*?</p>',
                          lambda m: m[1] + RU_COPY["projects"][slug] + "</p>", main, count=1)
        main = re.sub(r'\s*<a class="back"[^>]*>.*?</a>', "", main, flags=re.S)
        main = re.sub(r'<span class="case-logo"[^>]*></span>', "", main)
        stem = re.sub(r"^(en/)?", "", re.sub(r"(-en)?\.html$", "", rel))
        case_meta = {
            "pulse-ui": (
                "/assets/logos/sber-icon.svg",
                "Sber" if lang == "en" else "Сбер",
                "Design System Lead",
                "2021 — 2025",
            ),
            "open-social": (
                "/assets/logos/otkritie-icon.svg",
                "Otkritie Broker" if lang == "en" else "Открытие Брокер",
                "Senior Product Designer",
                "2020 — 2021",
            ),
            "intent-os": (
                "",
                "Concept & prototype" if lang == "en" else "Концепция и прототип",
                "Personal project" if lang == "en" else "Личный проект",
                "HTML · CSS · JS",
            ),
            "garry": (
                "",
                "Concept & prototype" if lang == "en" else "Концепция и прототип",
                "Personal project" if lang == "en" else "Личный проект",
                "Figma · HTML · CSS · JS",
            ),
            "ds-eval": (
                "",
                "Open source",
                "Coding-agent benchmark" if lang == "en" else "Бенчмарк для coding-агентов",
                "Python · GitHub",
            ),
        }
        if stem in case_meta and 'class="case-id"' in main:
            ico_src, who_b, who_s, when = case_meta[stem]
            ico_html = f'<span class="case-ico"><img src="{ico_src}" alt=""></span>' if ico_src else ""
            new_cid = f'<div class="case-id">{ico_html}<span class="case-who"><b>{who_b}</b><span>{who_s}</span></span><time>{when}</time></div>'
            main = re.sub(r'<div class="case-id">.*?</div>', new_cid, main, count=1, flags=re.S)
        if stem == "pulse-ui":
            scripts_keep.append('<script src="/demos/pulse-ui/widgets.js?v=1" defer></script>')
        if stem == "garry":
            scripts_keep.append('<script src="/demos/garry/widgets.js?v=1" defer></script>')
        if stem in ("pulse-ui", "garry"):
            h2s = re.findall(r'<h2\s+id="([^"]+)">([^<]+)</h2>', main)
            if h2s:
                toc_lbl = "Sections" if lang == "en" else "Разделы"
                toc_html = (
                    f'<nav class="toc" aria-label="{toc_lbl}">'
                    + "".join(f'<a href="#{hid}">{htxt}</a>' for hid, htxt in h2s)
                    + "</nav>"
                )
        if "<article" in main:
            main = main.replace('<div class="col">', '<div class="col">', 1)

    is_art = "<article" in main
    body_cls = (
        "has-art" if is_art
        else ("lab-wide lab-page" if kind == "lab"
        else ("home" if kind == "home"
        else ("projects" if kind == "projects" else "")))
    )
    body_open = f'<body class="{body_cls}">' if body_cls else "<body>"

    # trailing leftovers after </main> that must survive (skill modal + scripts)
    tail = rest[rest.index("</main>") + len("</main>"):]
    tail = re.sub(r'\s*<section class="cta".*?</section>', "", tail, flags=re.S)
    tail = re.sub(r'\s*<footer class="foot">.*?</footer>', "", tail, flags=re.S)
    tail = re.sub(r'\s*<script src="/(motion\.js|site\.js)[^"]*"></script>', "", tail)
    tail = re.sub(r'\s*<script src="/ui-lab/lab\.js[^"]*" defer></script>', "", tail)
    tail = re.sub(r'\s*<script src="/demos/(?:pulse-ui|garry)/widgets\.js[^"]*" defer></script>', "", tail)
    tail = tail.replace("</body></html>", "").replace("</body>", "").replace("</html>", "").strip()
    tail = re.sub(r'<div class="peek".*?</p></div>', "", tail, flags=re.S)

    out = (
        head
        + body_open
        + f'\n<a class="skip" href="#main">{S[lang]["skip"]}</a>\n'
        + top(lang, kind != "home", toc_html)
        + main
        + "\n"
        + footer(lang, rel, other, lab=(kind == "lab"))
        + ("\n" + tail if tail else "")
        + "\n"
        + "".join(s + "\n" for s in scripts_keep)
        + f'<script src="/site.js?v={JS_V}"></script>\n</body>\n</html>\n'
    )
    path.write_text(out, encoding="utf8")


def convert_wireframe(rel: str) -> None:
    """Old wireframe-style project pages (assets/wireframe.css) become regular .art pages."""
    path = ROOT / rel
    src = path.read_text(encoding="utf8")
    if 'assets/wireframe.css' not in src:
        return
    lang = lang_of(rel)
    stem = re.sub(r"-en\.html$|\.html$", "", rel)
    pick = lambda pat: re.search(pat, src, re.S)
    title = pick(r"<title>(.*?)</title>").group(1)
    desc = pick(r'<meta name="description" content="(.*?)">').group(1)
    tag = strip_tags(pick(r'<p class="section-label">(.*?)</p>').group(1))
    h1 = pick(r'<h1 class="title">(.*?)</h1>').group(1)
    intro = pick(r'<p class="body-text">(.*?)</p>').group(1)
    prose = pick(r'<div class="prose prose--docs">(.*?)</div>\s*<nav class="article-nav"').group(1)
    pre = prefix(lang)

    def fix(m: re.Match) -> str:
        slug = re.sub(r"-en$", "", m.group(1))
        return f'href="{pre}/{slug}"'

    prose = re.sub(r'href="([\w-]+)\.html"', fix, prose)
    icon = re.search(r'<link rel="icon" href="[^"]+">', orig("index.html")).group(0)
    canon = f"https://antoshkin.tech/{stem}" + ("-en" if lang == "en" else "")
    back_label = "Projects" if lang == "en" else "Проекты"
    back_word = "Back" if lang == "en" else "Назад"
    page = f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <link rel="canonical" href="{canon}">
  {icon}
  <link rel="stylesheet" href="/style.css?v={CSS_V}">
</head>
<body>
<main><div class="col"><article class="art">
  <header class="art-top">
    <h1>{h1}</h1>
    <div class="tags"><span class="tag">{tag}</span></div>
  </header>
  <div class="art-intro"><p>{intro}</p></div>
  <div class="prose">{prose}</div>
</article></div></main>
</body></html>
"""
    path.write_text(page, encoding="utf8")


def classify(rel: str) -> str | None:
    name = rel
    if re.fullmatch(r"(index|en|en/index)\.html", name):
        return "home"
    if re.fullmatch(r"(en/)?projects(-en)?\.html", name):
        return "projects"
    if re.fullmatch(r"(en/)?writing(-en)?\.html", name):
        return "writing"
    if re.fullmatch(r"(en/)?approach(-en)?\.html", name):
        return "approach"
    if re.fullmatch(r"(en/)?collab(-en)?\.html", name):
        return "contact"
    if re.fullmatch(r"(en/)?ui-lab(-en)?\.html", name):
        return "lab"
    return "page"


def target_pages() -> list[str]:
    pages = []
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        if rel.startswith(("newww/", "newnew/", "content/", "demos/", "agent-ui/", "ds-eval/", "scripts/", "ui-lab/", "spektr/", "node_modules/")):
            continue
        if rel in ("index.backup.html",) or rel.startswith(("about",)):
            continue
        txt = p.read_text(encoding="utf8", errors="ignore")
        if 'http-equiv="refresh"' in txt[:1500]:
            continue
        if 'href="/style.css' not in txt:
            continue
        pages.append(rel)
    return pages


if __name__ == "__main__":
    for rel in ("design-system-ai-starter.html", "design-system-ai-starter-en.html", "spektr.html", "spektr-en.html"):
        convert_wireframe(rel)
    n = 0
    for rel in target_pages():
        rewrite_page(rel, classify(rel))
        n += 1
    print("rewrote", n, "pages")
