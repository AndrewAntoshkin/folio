#!/usr/bin/env python3
"""Generate the Munkin concept page (munkin.html, munkin-en.html, en/munkin.html).

Chrome (header, language link, toc, footer) is lifted from the Garry page, as for SberQ.
Copy comes from the author's own "Про концепт" text in the Figma file; screens are 3x
exports composed into /img/munkin/. Idempotent."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://antoshkin.tech"
CSS_V = "28"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


# (file, w, h, ru title, ru caption, en title, en caption, ru alt, en alt)
FIGS = {
    "dash": ("dashboard_transactions", 1320, 1358,
             "Дашборд и транзакции", "Слева остаток бюджета с прогнозом, блок «На проверку» и бюджеты кольцами. Справа поиск, итоги за период и операции по дням.",
             "Dashboard and transactions", "On the left: the remaining budget with a forecast, a Review block and budgets as rings. On the right: search, totals for the period and operations by day.",
             "Munkin: дашборд и список транзакций", "Munkin: the dashboard and the transaction list"),
    "detail": ("detail_explain", 1320, 1358,
               "Карточка и объяснение", "Заказ Dodo Pizza открывается карточкой с кнопкой «Объяснить». Помощник отвечает прямо в ней: почему вышло дороже обычного, с переходом в чат.",
               "Card and explanation", "A Dodo Pizza order opens as a card with an Explain button. The assistant answers right in it: why it cost more than usual, with a way into the chat.",
               "Munkin: карточка транзакции и объяснение помощника", "Munkin: a transaction card and the assistant’s explanation"),
    "chat": ("txchat_chat", 1320, 1358,
             "Чат по транзакции и общий чат", "Слева чат по заказу: помощник сравнивает его с прошлыми, раскладывает чек и предлагает разделить с Анной. Справа общий чат, например про остаток до конца месяца.",
             "Transaction chat and general chat", "On the left, the chat about an order: the assistant compares it with past ones, breaks down the receipt and offers to split it with Anna. On the right, the general chat, for example about what is left until the end of the month.",
             "Munkin: чат по транзакции и общий чат с помощником", "Munkin: the transaction chat and the general assistant chat"),
    "tabs": ("tabs", 1320, 900,
             "Повторы, инвестиции, счета", "Три отдельные вкладки: платежи месяца с прогрессом, стоимость портфеля с графиком и лидерами дня, чистый капитал с картами и накоплениями.",
             "Recurring, investments, accounts", "Three separate tabs: the month’s payments with progress, portfolio value with a chart and the day’s leaders, and net worth with cards and savings.",
             "Munkin: вкладки повторов, инвестиций и счетов", "Munkin: the recurring, investments and accounts tabs"),
}

# walkthrough: (screen ru, screen en, action ru, action en, tap [x%, y%] on this screen, how the next frame enters)
DEMO = [
    ("Дашборд", "Dashboard", "Вкладка «Транзакции»", "Tab “Transactions”", [79.5, 16.4], "left"),
    ("Транзакции", "Transactions", "Открыть операцию", "Open the operation", [49.9, 74.8], "up"),
    ("Детали транзакции", "Transaction details", "Нажать «Объяснить»", "Tap “Explain”", [33.7, 93.9], "fade"),
    ("Объяснение помощника", "Assistant explanation", "Обсудить в чате", "Discuss in chat", [33, 92.2], "left"),
    ("Чат по транзакции", "Transaction chat", "Закрыть, вкладка «Повторы»", "Close, tab “Recurring”", [10.8, 10.4], "fade"),
    ("Повторы", "Recurring", "Вкладка «Инвестиции»", "Tab “Investments”", None, "left"),
    ("Инвестиции", "Investments", "Вкладка «Счета»", "Tab “Accounts”", None, "left"),
    ("Счета", "Accounts", "Кнопка помощника", "Assistant button", [15.2, 92.8], "up"),
    ("Чат с помощником", "Assistant chat", "Снова с дашборда", "Back to the dashboard", None, "fade"),
]


def demo_html(ru, caption, aria, play, pause):
    src = "/demos/munkin/index.html" if ru else "/demos/munkin/index.html?lang=en"
    return (f'<figure class="fig app-demo">\n'
            f'  <iframe src="{src}" title="{esc(aria)}" loading="lazy" style="--ar:409/920"></iframe>\n'
            f'  <figcaption>{esc(caption)}</figcaption>\n</figure>')


COPY = {
    "ru": {
        "title": "Munkin — Андрей Антошкин",
        "desc": "Munkin — личные финансы, которые приятно открывать. Концепт мобильного приложения: дашборд, транзакции, повторы, инвестиции, счета и помощник, который объясняет траты.",
        "meta": "Концепт · Мобильное приложение · Figma",
        "h1": "Munkin",
        "hero_alt": "Munkin — концепт мобильного приложения для личных финансов: дашборд, объяснение транзакции и чат с помощником",
        "s1": "Обзор",
        "p1": ["<strong>Munkin</strong> — личные финансы, которые приятно открывать.",
               "Концепт мобильного приложения с одним каркасом и помощником, который объясняет траты там, где возникает вопрос."],
        "stat_big": "Один вопрос",
        "stat_label": "Сколько осталось, что проверить, где перерасход: без таблиц на весь экран и красных предупреждений",
        "stat": [("Платформа", "Мобильное приложение"),
                 ("Каркас", "Шапка, вкладки, плавающая панель"),
                 ("Помощник", "В трёх местах"),
                 ("Разделы", "Дашборд, транзакции, повторы, инвестиции, счета")],
        "s2": "Откуда это взялось",
        "p2": "Мне нравится, как Munkin говорит про деньги: нет таблиц на весь экран и красных предупреждений на каждом шаге. На экране один вопрос — сколько осталось, что проверить, где перерасход.",
        "s3": "Как смотреть",
        "p3": "Сюжет сквозной: открываем дашборд, идём в транзакции и открываем заказ Dodo Pizza. Просим помощника объяснить, почему вышло дороже, и уходим в чат по этой транзакции. Дальше — повторы, инвестиции и счета, а по кнопке помощника открывается общий чат.",
        "demo_caption": "Прототип собран в HTML по макетам Figma. Сценарий идёт сам — коснитесь экрана, чтобы управлять самому: вкладки листаются свайпом, транзакции открываются, помощник отвечает.",
        "demo_aria": "Интерактивный прототип Munkin: дашборд, транзакции, объяснение помощника, чат, повторы, инвестиции и счета",
        "play": "Продолжить", "pause": "Пауза",
        "s4": "Мой вижен по визуалу",
        "visual": [("Шапка", "Один градиент, без цветных пятен. Дальше белые карточки с тонкой тенью."),
                   ("Liquid Glass", "Только там, где он есть в оригинале: выбранная вкладка и плавающие кнопки снизу."),
                   ("Шрифт и шкала", "Один шрифт, Wix Madefor Display, и короткая шкала: 24–34 для сумм, 16 для заголовков, 11 капсом для меток. Знак ₽ того же размера и цвета, что число. Иконки — Phosphor Duotone."),
                   ("Цвет несёт смысл", "Красный — перерасход, оранжевый — на грани, зелёный — в норме и доходы, синий — действия.")],
        "s5": "Мой вижен по функционалу",
        "func": [("Один каркас", "Шапка, вкладки и плавающая панель снизу. Меняется только содержимое."),
                 ("Помощник в трёх местах", "Предложения прямо на дашборде, объяснение в карточке транзакции с переходом в чат по ней и общий чат по кнопке слева внизу."),
                 ("Отдельные вкладки", "Повторы, инвестиции и счета — отдельные вкладки, а не пункты в настройках.")],
        "s6": "Что я вынес",
        "learn": [("Спокойный экран", "Один вопрос на экране лучше, чем вся картина сразу: сколько осталось, что проверить, где перерасход."),
                  ("Цвет всегда значит одно", "Красный, оранжевый, зелёный и синий закреплены за перерасходом, краем, нормой и действиями, поэтому цвет читается без подписей."),
                  ("Помощник там, где возник вопрос", "Предложение на дашборде, объяснение в карточке транзакции и чат по ней: подробный разговор открывается рядом, а не вместо экрана."),
                  ("Один каркас на всё", "Шапка, вкладки и панель не меняются, поэтому повторы, инвестиции и счета ощущаются частью одного приложения.")],
        "learn_end": "Финансовый экран хорош, когда отвечает на один вопрос, а не показывает всё сразу.",
        "prev": ("Назад", "Intent OS", "/intent-os"),
        "lang_href": "/en/munkin", "lang_label": "English", "lang_code": "en",
        "canon": f"{BASE}/munkin",
    },
    "en": {
        "title": "Munkin — Andrew Antoshkin",
        "desc": "Munkin is personal finance that is a pleasure to open. A mobile app concept: dashboard, transactions, recurring payments, investments, accounts and an assistant that explains spending.",
        "meta": "Concept · Mobile app · Figma",
        "h1": "Munkin",
        "hero_alt": "Munkin, a personal finance mobile app concept: the dashboard, a transaction explanation and a chat with the assistant",
        "s1": "Overview",
        "p1": ["<strong>Munkin</strong> is personal finance that is a pleasure to open.",
               "A mobile app concept with one frame and an assistant that explains spending where the question comes up."],
        "stat_big": "One question",
        "stat_label": "How much is left, what to check, where I overspent: no full-screen tables and no red warnings at every step",
        "stat": [("Platform", "Mobile app"),
                 ("Frame", "Header, tabs, floating bar"),
                 ("Assistant", "In three places"),
                 ("Sections", "Dashboard, transactions, recurring, investments, accounts")],
        "s2": "Where this came from",
        "p2": "I like how Munkin talks about money: no full-screen tables and no red warnings at every step. The screen asks one question: how much is left, what to check, where I overspent.",
        "s3": "How to read it",
        "p3": "The story runs end to end: open the dashboard, go to transactions and open the Dodo Pizza order. Ask the assistant to explain why it cost more, and move into the chat about that transaction. Then come recurring payments, investments and accounts, and the assistant button opens the general chat.",
        "demo_caption": "A prototype rebuilt in HTML from the Figma screens. The scenario plays on its own — touch the screen to take over: tabs swipe, transactions open, the assistant replies.",
        "demo_aria": "An interactive Munkin prototype: dashboard, transactions, the assistant’s explanation, chat, recurring, investments and accounts",
        "play": "Play", "pause": "Pause",
        "s4": "My vision for the visuals",
        "visual": [("Header", "One gradient, no colour blotches. Below it, white cards with a thin shadow."),
                   ("Liquid Glass", "Only where the original has it: the selected tab and the floating buttons at the bottom."),
                   ("Type and scale", "One typeface, Wix Madefor Display, and a short scale: 24–34 for amounts, 16 for headings, 11 caps for labels. The ₽ sign matches the number in size and colour. Icons are Phosphor Duotone."),
                   ("Colour carries meaning", "Red is overspending, orange is on the edge, green is on track and income, blue is actions.")],
        "s5": "My vision for the functionality",
        "func": [("One frame", "A header, tabs and a floating bar at the bottom. Only the content changes."),
                 ("An assistant in three places", "Suggestions right on the dashboard, an explanation in the transaction card with a way into its chat, and a general chat from the button at the bottom left."),
                 ("Separate tabs", "Recurring payments, investments and accounts are separate tabs, not items in settings.")],
        "s6": "What I took away",
        "learn": [("A calm screen", "One question on the screen beats the whole picture at once: how much is left, what to check, where I overspent."),
                  ("Colour always means one thing", "Red, orange, green and blue are tied to overspending, the edge, on track and actions, so colour reads without labels."),
                  ("The assistant where the question comes up", "A suggestion on the dashboard, an explanation in the transaction card and a chat about it: the longer conversation opens alongside, not instead of the screen."),
                  ("One frame for everything", "The header, tabs and bar do not change, so recurring payments, investments and accounts feel like one app.")],
        "learn_end": "A finance screen works when it answers one question instead of showing everything at once.",
        "prev": ("Back", "Intent OS", "/en/intent-os"),
        "lang_href": "/munkin", "lang_label": "Русский", "lang_code": "ru",
        "canon": f"{BASE}/en/munkin",
    },
}


def figure(key, ru):
    f, w, h, tru, dru, ten, den, altru, alten = FIGS[key]
    t, d, a = (tru, dru, altru) if ru else (ten, den, alten)
    return (f'<figure class="fig">\n  <img src="/img/munkin/{f}.jpg" alt="{esc(a)}" width="{w}" height="{h}" loading="lazy">\n'
            f'  <figcaption><strong>{esc(t)}:</strong> {esc(d)}</figcaption>\n</figure>')


def items(pairs):
    return "<ul>" + "".join(f"<li><strong>{esc(k)}</strong> <span>{esc(v)}</span></li>" for k, v in pairs) + "</ul>"


def build_main(lang):
    ru = lang == "ru"
    c = COPY[lang]
    toc, out = [], []
    out.append(
        f'<main id="main" class="pg case">\n<article>\n<header class="art-h">\n<h1>{c["h1"]}</h1>\n'
        f'<p class="meta">{esc(c["meta"])}</p>\n<p class="lead">{esc(c["desc"])}</p>\n</header>\n\n'
        f'<div class="intro"><img src="/img/munkin/cover.jpg" alt="{esc(c["hero_alt"])}" width="1920" height="1080"></div>\n')
    n = 0

    def sec(title, body):
        nonlocal n
        n += 1
        toc.append((f"s{n}", title))
        out.append(f'<section id="s{n}"><h2>{esc(title)}</h2>\n{body}\n</section>\n')

    rows = "\n".join(f"    <dt>{esc(k)}</dt><dd>{esc(v)}</dd>" for k, v in c["stat"])
    sec(c["s1"], f'<p>{c["p1"][0]}</p>\n<p>{esc(c["p1"][1])}</p>\n\n<div class="stat">\n'
                 f'  <div class="stat-big word"><strong>{esc(c["stat_big"])}</strong> <span>{esc(c["stat_label"])}</span></div>\n'
                 f'  <dl class="stat-rows">\n{rows}\n  </dl>\n</div>')
    sec(c["s2"], f'<p>{esc(c["p2"])}</p>')
    sec(c["s3"], f'<p>{esc(c["p3"])}</p>\n' + demo_html(ru, c["demo_caption"], c["demo_aria"], c["play"], c["pause"]))
    sec(c["s4"], items(c["visual"]) + "\n" + figure("dash", ru))
    sec(c["s5"], items(c["func"]) + "\n" + figure("detail", ru) + "\n" + figure("chat", ru) + "\n" + figure("tabs", ru))
    sec(c["s6"], items(c["learn"]) + f"\n<p>{esc(c['learn_end'])}</p>")
    lab, name, href = c["prev"]
    out.append(f'\n</article>\n<footer class="next"><div class="prev"><span>{lab}</span><a href="{href}">{name}</a></div><div></div></footer>\n</main>')
    toc_html = ('<nav class="toc" aria-label="' + ("Оглавление" if ru else "Contents") + '"><ol>'
                + "".join(f'<li><a href="#{i}" aria-label="{esc(t)}" data-label="{esc(t)}"><span></span></a></li>' for i, t in toc)
                + "</ol></nav>")
    return "".join(out), toc_html


def build(lang):
    ru = lang == "ru"
    tpl = (ROOT / ("garry.html" if ru else "garry-en.html")).read_text()
    c = COPY[lang]
    main, toc = build_main(lang)
    img = f"{BASE}/og/munkin.jpg"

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
    s = sub(r'<script src="/page\.js\?v=\d+"></script>', '<script src="/page.js?v=21"></script>', s)
    return s


def main():
    ru, en = build("ru"), build("en")
    (ROOT / "munkin.html").write_text(ru)
    (ROOT / "munkin-en.html").write_text(en)
    (ROOT / "en" / "munkin.html").write_text(en)
    print("wrote munkin.html, munkin-en.html, en/munkin.html")


if __name__ == "__main__":
    main()
