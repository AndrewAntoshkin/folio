/* UI Lab page: a list of studies on the left, and on the right the chosen study:
   - Examples: one to three live variants of the study, each tuned differently, side by side.
   - Playground: one live copy with every setting as a slider, and a Play button that restarts it.
   Every study is its own small page; a variant or a change of a setting only changes its address. */
(function () {
  'use strict';
  var LANG = document.documentElement.lang === 'ru' ? 'ru' : 'en';
  var T = {
    ru: { prev: 'Предыдущий пример', next: 'Следующий пример', examples: 'Примеры', play: 'Попробовать', replay: 'Запустить', reset: 'Сбросить',
          scene: 'Пример', feel: 'Отклик', feelHint: 'Меняет жёсткость и затухание сразу у всех пружин.',
          feels: ['Мягко', 'Норма', 'Резко'], adv: 'Пружины по отдельности', stiff: 'Жёсткость', damp: 'Затухание',
          none: 'Анимация запускается сама. Нажмите «Запустить», чтобы посмотреть её ещё раз.',
          open: 'Открыть', link: 'Копировать ссылку', copied: 'Скопировано', copyCode: 'Скопировать код' },
    en: { prev: 'Previous experiment', next: 'Next experiment', examples: 'Examples', play: 'Playground', replay: 'Play', reset: 'Reset',
          scene: 'Example', feel: 'Feel', feelHint: 'Changes stiffness and damping of every spring at once.',
          feels: ['Soft', 'Base', 'Snappy'], adv: 'Springs one by one', stiff: 'Stiffness', damp: 'Damping',
          none: 'This one has no settings and plays by itself. Play shows it from the start.',
          open: 'Open', link: 'Copy link', copied: 'Copied', copyCode: 'Copy code' }
  }[LANG];

  var sp = function (key, ru, en, def) { return { type: 'spring', key: key, label: { ru: ru, en: en }, def: def }; };
  var nm = function (key, ru, en, def, min, max, step, unit) { return { type: 'num', key: key, label: { ru: ru, en: en }, def: def, min: min, max: max, step: step, unit: unit || '' }; };

  var INFO = {
    'focus-mode': {
      ru: { what: 'Уведомления приходят по одному. Включите режим фокусировки, и они соберутся под панелью в стопку со счётчиком. Выключите — и снова увидите список.', how: 'Попробуйте переключить режим, когда придёт уведомление.' },
      en: { what: 'A focus mode. Notifications arrive one by one, and the switch collapses them into a stack under the bar with a count. Switch it off and they spread out again.', how: 'Plays by itself. Flip the switch yourself.' },
      settings: [sp('t.--spring-soft', 'Перестроение карточек', 'Cards settling', [260, 24]), sp('t.--spring-pop', 'Всплеск счётчика', 'Counter pop', [520, 16]),
                 sp('t.--spring-fade', 'Появление и исчезание', 'Fade in and out', [420, 32]), sp('t.--spring-settle', 'Посадка переключателя', 'Switch settle', [280, 22])]
    },
    'plan-switch': {
      ru: { what: 'Карточка тарифа. Переключатель «месяц / год» двигает подсветку, цена прокручивается, снизу появляется строка с бонусом. Кнопка сжимается в круг со спиннером и возвращается уже зелёной.', how: 'Играет само. Нажмите на переключатель или на кнопку.' },
      en: { what: 'A pricing card. The monthly / yearly switch moves the highlight, the price rolls over and a bonus row opens below. The button shrinks to a circle with a spinner and comes back green.', how: 'Plays by itself. Click the switch or the button.' },
      settings: [sp('t.--spring-lead', 'Ведущий край подсветки', 'Leading edge of the highlight', [620, 36]), sp('t.--spring-trail', 'Отстающий край', 'Trailing edge', [190, 19]),
                 sp('t.--spring-pop', 'Всплеск галочки и плашки', 'Check and chip pop', [520, 16]), sp('t.--spring-soft', 'Раскрытие строки и кнопки', 'Row and button resize', [260, 24])]
    },
    'morph-tooltip': {
      ru: { what: 'Одна подсказка на всю панель. Она переезжает от иконки к иконке и меняет ширину под новую надпись.', how: 'Наведите курсор на иконки. Нажатие выбирает инструмент.' },
      en: { what: 'One tooltip for the whole bar. It moves from icon to icon and resizes to fit the new label.', how: 'Hover the icons. A click picks the tool.' },
      settings: [sp('p.lead', 'Передний край', 'Leading edge', [620, 36]), sp('p.trail', 'Задний край', 'Trailing edge', [190, 19]), nm('p.walk', 'Шаг демо', 'Demo step', 1.05, .4, 3, .05, 's')]
    },
    'morph-island': {
      ru: { what: 'Чёрная пилюля меняет форму под состояние: пусто, таймер, экспорт, запрос на подтверждение. Ширина и высота на разных пружинах, поэтому сначала она расширяется, а потом оседает по высоте.', how: 'Играет сама. Кнопки снизу и сама пилюля переключают состояния.' },
      en: { what: 'A black pill that changes shape with its state: idle, timer, export, confirmation. Width and height run on separate springs, so it widens first and then settles in height.', how: 'Plays by itself. The buttons below, and the pill itself, switch states.' },
      settings: [sp('t.--island-w', 'Ширина', 'Width', [380, 24]), sp('t.--island-h', 'Высота', 'Height', [300, 22]), nm('t.--island-radius', 'Скругление', 'Corner radius', 32, 12, 40, 1, 'px'), nm('t.--island-cycle-ms', 'Шаг истории', 'Story step', 2800, 1200, 5000, 100, 'ms')]
    },
    'goo-menu': {
      ru: { what: 'Плюс, из которого выходят пузыри с действиями. Пока они рядом, фильтр SVG склеивает их, потом они отрываются как капли. Выбор действия сворачивает всё в уведомление.', how: 'Нажмите на плюс, потом на пузырь. Пузыри можно оттянуть и отпустить.' },
      en: { what: 'A plus button that releases bubbles with actions. An SVG filter merges them while they are close, then they separate like drops. Choosing an action folds everything into a notification.', how: 'Tap the plus, then a bubble. You can pull a bubble and let it go.' },
      settings: [sp('t.--goo-out', 'Вылет пузырей', 'Bubbles flying out', [230, 15]), sp('t.--goo-in', 'Возврат', 'Bubbles returning', [520, 34]), sp('t.--goo-release', 'Отскок после оттяжки', 'Snap back after a pull', [300, 12]),
                 sp('t.--goo-toast', 'Превращение в плашку', 'Morph into the toast', [260, 17]), nm('t.--goo-radius', 'Расстояние пузырей', 'Bubble distance', 112, 70, 150, 1, 'px'),
                 nm('t.--goo-stagger', 'Задержка между пузырями', 'Delay between bubbles', 45, 0, 120, 5, 'ms'), nm('t.--goo-toast-ms', 'Плашка висит', 'Toast stays', 2600, 1000, 5000, 100, 'ms'), nm('t.--goo-blur', 'Сила слияния', 'Goo strength', 10, 4, 16, 1)]
    },
    'jelly-slider': {
      ru: { what: 'Ползунок идёт за курсором с задержкой и растягивается, если двигать быстро. Над бегунком появляется капля со значением. У краёв шкалы бегунок упирается и отскакивает.', how: 'Тяните бегунок. Стрелки на клавиатуре тоже работают.' },
      en: { what: 'A slider that follows the pointer with a delay and stretches when you move fast. A drop with the value rises above the thumb. At the ends of the scale the thumb pushes against the limit and snaps back.', how: 'Drag the thumb. The arrow keys work too.' },
      settings: [sp('t.--slider-follow', 'Бегунок за курсором', 'Thumb following', [900, 50]), sp('t.--slider-bubble', 'Капля со значением', 'Value drop', [420, 22]), sp('t.--slider-release', 'Отскок от края', 'Snap back from the end', [300, 14]), nm('t.--slider-blur', 'Сила слияния', 'Goo strength', 8, 3, 14, 1)]
    },
    'hold-button': {
      ru: { what: 'Одного нажатия недостаточно для удаления. Пока вы удерживаете кнопку, она заполняется красным, а крышка корзины приоткрывается. Если отпустить раньше, заливка исчезнет. Если дождаться конца, появится галочка.', how: 'Удерживайте кнопку до галочки или отпустите её раньше, чтобы отменить действие.' },
      en: { what: 'A delete button you have to hold. Red fills in from the left and the lid of the bin lifts. Release early and the fill rolls back and the button shakes. Hold to the end and it becomes a red circle with a check.', how: 'Press the button and hold.' },
      settings: [nm('t.--hold-ms', 'Сколько держать', 'How long to hold', 1200, 500, 3000, 100, 'ms'), sp('t.--hold-release', 'Отскок заливки', 'Fill spring-back', [260, 14]), sp('t.--hold-morph', 'Превращение в круг', 'Morph into the circle', [320, 20]), nm('t.--hold-done-ms', 'Галочка висит', 'Check stays', 1700, 800, 4000, 100, 'ms')]
    },
    'swipe-deck': {
      ru: { what: 'Стопка карточек. Верхняя идёт за пальцем и наклоняется вокруг точки, за которую её взяли, нижние поднимаются. Если бросить далеко или быстро, карточка улетает в конец стопки.', how: 'Смахните карточку влево или вправо. Стрелки ← и → тоже работают.' },
      en: { what: 'A stack of cards. The top card follows your finger and tilts around the point you grabbed, and the cards below rise. Throw it far or fast enough and it goes to the back of the stack.', how: 'Swipe the card left or right. The ← and → keys work too.' },
      settings: [sp('t.--deck-drag', 'Карточка за курсором', 'Card following', [900, 50]), sp('t.--deck-return', 'Возврат на место', 'Return to the stack', [280, 16]), nm('t.--deck-threshold', 'Порог решения', 'Decision threshold', 110, 40, 200, 5, 'px')]
    },
    'rubber-dock': {
      ru: { what: 'Нижняя панель вкладок. Подсветка тянется между вкладками: передний край быстрый, задний отстаёт. Нажатие на активную вкладку раскрывает панель в карточку.', how: 'Нажмите на вкладку или перетащите подсветку. Повторное нажатие раскрывает карточку.' },
      en: { what: 'A bottom tab bar. The highlight stretches between tabs, with a quick front edge and a slower back edge. Tapping the active tab opens the bar into a card.', how: 'Click a tab or drag the highlight. Tap the active tab again to open the card.' },
      settings: [sp('t.--dock-lead', 'Передний край', 'Leading edge', [640, 38]), sp('t.--dock-trail', 'Задний край', 'Trailing edge', [150, 16]), sp('t.--dock-open-w', 'Раскрытие: ширина', 'Opening: width', [340, 21]),
                 sp('t.--dock-open-h', 'Раскрытие: высота', 'Opening: height', [230, 21]), sp('t.--dock-close', 'Закрытие', 'Closing', [420, 30]), sp('t.--dock-pop', 'Всплеск иконки', 'Icon pop', [520, 16])]
    },
    'glass-lens': {
      ru: { what: 'Лупа над листом. Внутри три копии листа с разным увеличением, поэтому края искривляются. Лупа немного отстаёт от курсора, а при нажатии увеличивает сильнее.', how: 'Водите курсором. Нажмите и держите для большего увеличения.' },
      en: { what: 'A magnifying lens over a sheet. Inside are three copies of the sheet at different zoom levels, so the edges bend. The lens trails the pointer slightly and zooms further when pressed.', how: 'Move the pointer. Press and hold to zoom in more.' },
      settings: [sp('t.--lens-follow', 'Погоня за курсором', 'Chasing the pointer', [180, 17]), nm('t.--lens-zoom', 'Увеличение', 'Zoom', 1.7, 1.1, 3, .1, '×'), nm('t.--lens-zoom-press', 'Увеличение при нажатии', 'Zoom when pressed', 2.4, 1.2, 4, .1, '×'), nm('t.--lens-size', 'Размер', 'Size', 150, 90, 220, 5, 'px')]
    },
    'pull-refresh': {
      ru: { what: 'Список, который тянется вниз с сопротивлением. Из шапки вытягивается капля, за порогом она отрывается и становится спиннером. Потом сверху появляется новая строка.', how: 'Потяните список вниз. Клавиша R обновляет без жеста.' },
      en: { what: 'A list you pull down against resistance. A drop stretches out of the header, separates past the threshold and becomes the spinner. Then a new row appears at the top.', how: 'Pull the list down. The R key refreshes without the gesture.' },
      settings: [nm('t.--pull-threshold', 'Порог обновления', 'Refresh threshold', 88, 40, 150, 2, 'px'), sp('t.--pull-return', 'Возврат списка', 'List returning', [260, 18]), nm('t.--pull-hold-ms', 'Сколько крутится спиннер', 'How long it spins', 1300, 500, 3500, 100, 'ms')]
    },
    'scramble-text': {
      ru: { what: 'Буквы мерцают случайными символами и по очереди встают на место слева направо. Моноширинный шрифт не даёт строке прыгать.', how: 'Играет само. Наведите курсор на строку, чтобы расшифровать заново.' },
      en: { what: 'Letters flicker through random characters and settle one by one from left to right. A monospace font keeps the line from jumping.', how: 'Plays by itself. Hover the line to decode again.' },
      settings: [nm('p.hold', 'Пауза на фразе', 'Pause on a phrase', 2.6, .8, 5, .1, 's'), nm('p.flicker', 'Скорость мерцания', 'Flicker interval', .055, .02, .15, .005, 's'), nm('p.step', 'Сдвиг между буквами', 'Delay between letters', .035, .01, .1, .005, 's')]
    },
    'magnetic-button': {
      ru: { what: 'Кнопка тянется к курсору, когда он рядом, а подпись тянется чуть дальше. Курсор ушёл, и они возвращаются на пружине. Пока курсора нет, его роль играет маленькая точка.', how: 'Подведите курсор к кнопке.' },
      en: { what: 'The button leans toward the pointer when it is near, and the label leans a bit further. When the pointer leaves they spring back. Until you bring your own pointer, a small dot plays that part.', how: 'Bring the pointer close to the button.' },
      settings: [nm('p.radius', 'Радиус притяжения', 'Pull radius', 130, 60, 240, 5, 'px'), nm('p.pull', 'Сила притяжения', 'Pull strength', .32, .05, .6, .01), sp('p.button', 'Кнопка', 'Button', [170, 13]), sp('p.label', 'Подпись', 'Label', [220, 15])]
    },
    'like-burst': {
      ru: { what: 'Звезда сжимается, заливается золотым и выбрасывает кольцо точек, а счётчик прибавляет единицу. Второй клик откатывает всё назад.', how: 'Нажмите на звезду.' },
      en: { what: 'The star squashes, fills with gold and throws out a ring of dots while the counter goes up by one. A second click undoes it.', how: 'Click the star.' },
      settings: [sp('p.pop', 'Всплеск звезды', 'Star pop', [520, 13]), sp('p.count', 'Счётчик', 'Counter', [260, 20]), nm('p.burst', 'Длина вспышки', 'Burst length', .55, .2, 1.2, .05, 's')]
    },
    'dynamic-menu': {
      ru: { what: 'Маленькая пилюля с двумя полосками. При открытии она растягивается в панель, полоски становятся крестиком, ссылки выезжают по очереди.', how: 'Нажмите на меню.' },
      en: { what: 'A small pill with two lines. On open it expands into a panel, the lines turn into a cross and the links slide in one by one.', how: 'Click the menu.' },
      settings: [sp('p.width', 'Ширина', 'Width', [320, 26]), sp('p.height', 'Высота', 'Height', [240, 22]), sp('p.toggle', 'Полоски в крестик', 'Lines into a cross', [380, 24]), nm('p.stagger', 'Задержка между ссылками', 'Delay between links', .05, 0, .2, .01, 's')]
    },
    'prompt-box': {
      ru: { what: 'Поле запроса с кнопкой отправки. Пока идёт ответ, стрелка превращается в квадрат «стоп», а над полем раскрывается строка состояния с меняющимися подписями.', how: 'Играет само. Напишите запрос и нажмите Enter или стрелку.' },
      en: { what: 'A prompt field with a send button. While a reply is running the arrow turns into a stop square, and a status row above the field cycles through captions.', how: 'Plays by itself. Type a prompt and press Enter or the arrow.' },
      settings: [sp('p.open', 'Раскрытие строки состояния', 'Status row opening', [260, 24]), sp('p.swap', 'Смена стрелки на стоп', 'Arrow to stop swap', [420, 26])]
    },
    'streaming-reply': {
      ru: { what: 'Вопрос, три точки ожидания и ответ, который появляется по словам: каждое проявляется из размытия и чуть поднимается. Пузыри вырастают на пружине.', how: 'Играет само. Нажмите, чтобы воспроизвести ответ заново.' },
      en: { what: 'A question, three waiting dots, then a reply that arrives word by word, each word coming out of a blur and rising slightly. The bubbles grow on a spring.', how: 'Plays by itself. Click to replay the reply.' },
      settings: [nm('p.rate', 'Слов в секунду', 'Words per second', 8, 2, 20, 1), sp('p.pop', 'Появление пузыря', 'Bubble pop', [420, 22]), sp('p.word', 'Появление слова', 'Word arrival', [300, 26])]
    },
    'ghost-suggestion': {
      ru: { what: 'Заметка сама предлагает продолжение: бледный текст появляется после последнего слова. Tab принимает его, Esc убирает.', how: 'Играет само. Нажмите Tab, чтобы принять подсказку, или Esc, чтобы убрать.' },
      en: { what: 'A note that suggests how to continue: pale text appears after the last word. Tab accepts it, Esc dismisses it.', how: 'Plays by itself. Press Tab to accept the suggestion or Esc to dismiss it.' },
      settings: [sp('p.ghost', 'Появление подсказки', 'Suggestion fade-in', [260, 26]), sp('p.accept', 'Принятие', 'Accepting', [420, 22])]
    },
    'command-palette': {
      ru: { what: 'Строка поиска раскрывается в палитру команд. Выделение переезжает между строками: передний край быстрый, задний отстаёт. При закрытии палитра сжимается обратно в строку.', how: 'Нажмите на строку или ⌘K (Ctrl+K). Стрелки двигают выделение, Enter запускает, Esc закрывает.' },
      en: { what: 'A search bar that opens into a command palette. The highlight moves between rows with a quick front edge and a lagging back edge. On close the palette shrinks back to the bar.', how: 'Click the bar or press ⌘K (Ctrl+K). Arrows move the highlight, Enter runs, Esc closes.' },
      settings: [sp('p.open', 'Раскрытие палитры', 'Palette opening', [300, 24]), sp('p.hl-lead', 'Передний край выделения', 'Leading edge of the highlight', [620, 36]), sp('p.hl-trail', 'Задний край', 'Trailing edge', [190, 19])]
    },
    'zip-confirm': {
      ru: { what: 'Подтверждение застёжкой-молнией. Зубцы за бегунком сцеплены, впереди раскрыты, и каждый на своей пружине, поэтому смыкаются волной. Дотянули до конца, и заказ оформлен. Отпустили раньше, и молния расстёгивается.', how: 'Играет само. Потяните бегунок вправо. С клавиатуры: стрелки, Home и End.' },
      en: { what: 'A confirmation built as a zipper. The teeth behind the tab are closed and those ahead are open, each on its own spring, so they close in a wave. Zip it all the way and the order goes through. Let go early and it opens again.', how: 'Plays by itself. Drag the tab to the right. Keys: arrows, Home and End.' },
      settings: [sp('p.follow', 'Бегунок за пальцем', 'Tab following', [900, 50]), sp('p.back', 'Возврат бегунка', 'Tab returning', [170, 16]), sp('p.teeth', 'Зубцы', 'Teeth', [560, 24])]
    },
    'slosh-level': {
      ru: { what: 'Стакан, где поверхность воды это ряд связанных пружин. Когда наливаете, середина прогибается, и волны бегут к стенкам и обратно. Уровень двигается вверх и вниз, а в стороны его можно расплескать. Отпустили, и он встаёт на ближайшие 250 мл.', how: 'Играет само. Нажмите «+ 250 мл» или потяните воду. Стрелки тоже работают.' },
      en: { what: 'A glass where the water surface is a row of connected springs. Pouring pushes the middle down and waves run to the walls and back. Drag up and down to set the level, sideways to slosh it. Let go and it settles on the nearest 250 ml.', how: 'Plays by itself. Press + 250 ml or drag the water. The arrow keys work too.' },
      settings: [sp('p.level', 'Уровень воды', 'Water level', [120, 15]), sp('p.sway', 'Качание у стенок', 'Sway at the walls', [38, 2.1]), nm('p.spread', 'Скорость волны', 'Wave speed', 1400, 400, 3000, 50)]
    },
    'ripple-field': {
      ru: { what: 'Сетка точек на простой модели волн: каждая точка стремится к среднему своих соседей, поэтому касание запускает кольцо, а кольца пересекаются и затухают. Точки меняют размер, цвет и наклон, и поле похоже на воду сверху.', how: 'Играет само. Коснитесь поля или проведите по нему пальцем.' },
      en: { what: 'A grid of dots on a simple wave model: each dot is pulled toward the average of its neighbours, so a tap sends out a ring, and rings cross and fade. The dots change size, colour and lean, which makes the field look like water from above.', how: 'Plays by itself. Tap the field or drag a finger through it.' },
      settings: [nm('p.speed', 'Скорость волны', 'Wave speed', .34, .1, .48, .02), nm('p.damp', 'Затухание', 'Damping', .991, .97, .999, .001), nm('p.lens', 'Наклон точек', 'Dot lean', 7, 0, 14, 1, 'px'), nm('p.cell', 'Шаг сетки', 'Grid step', 16, 10, 28, 1, 'px')]
    },
    'voice-room': {
      ru: { what: 'Одни и те же лица в двух раскладках. Закрытая комната это плашка: четыре лица внахлёст и «+3». Нажали, и плашка вырастает в карточку, лица по очереди переезжают на свои места в сетке, а скрытые выходят из «+3». Имена, заголовок и кнопка проявляются, когда лица уже на местах, а при закрытии пропадают сразу. У говорящего значок с полосками. Если присоединиться, вы займёте последнее место.', how: 'Играет само. Нажмите на плашку, потом «Join now». Закрывается крестиком или Esc.' },
      en: { what: 'The same faces in two layouts. Closed, the room is a pill with four overlapping faces and a +3. Tap it and the pill grows into a card, the faces move one by one to their seats in a grid, and the hidden ones come out of the +3. Names, header and button fade in once the faces are in place and disappear at once on close. Whoever is speaking gets a badge with moving bars. If you join, you take the last seat.', how: 'Plays by itself. Tap the pill, then Join now. Close with the cross or Esc.' },
      settings: [sp('p.morph', 'Перелёт лиц', 'Faces flying', [300, 26]), sp('p.box', 'Рост карточки', 'Card growing', [240, 26]), nm('p.stagger', 'Задержка между лицами', 'Delay between faces', .03, 0, .12, .005, 's')]
    },
    'flick-ruler': {
      ru: { what: 'Линейка веса с риской каждые 100 граммов. Пока тянете, лента идёт за пальцем. Бросили, и она сохраняет скорость, плавно тормозит и встаёт ровно на десятую. Риски у стрелки крупнее, к краям мельче. За краем шкалы лента тянется как резинка и возвращается.', how: 'Играет само. Смахните ленту в сторону. Стрелки двигают на 0,1, с Shift на целый килограмм, PageUp и PageDown на пять.' },
      en: { what: 'A weight ruler with a tick every 100 grams. While you drag, the tape follows your finger. Throw it and it keeps its speed, slows down smoothly and stops exactly on a tenth. Ticks are larger near the needle and smaller toward the edges. Past the end of the scale the tape stretches and comes back.', how: 'Plays by itself. Flick the tape sideways. Arrows move it by 0.1, Shift by a whole kilo, PageUp and PageDown by five.' },
      settings: [sp('p.settle', 'Остановка ленты', 'Tape settling', [120, 22]), nm('p.gap', 'Шаг рисок', 'Tick spacing', 10, 6, 18, 1, 'px'), nm('p.fisheye', 'Рост у стрелки', 'Growth near the needle', .55, 0, 1.2, .05)]
    },
    'sign-pad': {
      ru: { what: 'Кнопка раскрывается в поле для подписи, а потом складывается в зелёную плашку с маленькой копией того, что вы нарисовали. Линия сглаживается и становится тоньше, если рука идёт быстрее. Пустую подпись отправить нельзя, карточка качнётся.', how: 'Играет само. Нажмите «Start signing», распишитесь и нажмите «Finish signing». Кнопка с карандашом возвращает к подписи, стрелка сверху очищает поле.' },
      en: { what: 'The button opens into a signing area, then folds into a green pill with a small copy of what you drew. The line is smoothed and gets thinner when your hand moves faster. An empty signature cannot be sent, the card shakes instead.', how: 'Plays by itself. Press Start signing, sign, then Finish signing. The pencil button takes you back, the arrow at the top clears the pad.' },
      settings: [sp('p.box', 'Раскрытие карточки', 'Card opening', [260, 24]), nm('p.ink', 'Толщина линии', 'Line weight', 3.2, 1.5, 6, .1, 'px')]
    },
    'fm-tuner': {
      ru: { what: 'Карманное радио с маленьким слушателем. Шкалу можно бросить: она докатится и встанет на станцию, если та рядом, или на ближайшую десятую. Чем ближе стрелка к станции, тем сильнее сигнал. Без станции на экране шум, а человечек оглядывается. Поймали станцию, и он кивает в её темп, из наушников летят ноты. Рисунок 16×16 пикселей перерисовывается каждый кадр.', how: 'Играет само. Тяните шкалу, или жмите кнопки по краям, чтобы прыгнуть к соседней станции. Стрелки двигают на 0,1, PageUp и PageDown прыгают по станциям.' },
      en: { what: 'A pocket radio with a small listener. You can flick the scale: it coasts and stops on a station if one is near, or on the nearest tenth. The closer the needle is to a station, the stronger the signal. Without a station the screen shows static and the character looks around. Tune one in and he nods to its tempo while notes float from his headphones. The 16 by 16 pixel drawing is redrawn every frame.', how: 'Plays by itself. Drag the scale, or use the side buttons to jump to the next station. Arrows move by 0.1, PageUp and PageDown jump between stations.' },
      settings: [sp('p.settle', 'Остановка шкалы', 'Scale settling', [120, 22]), sp('p.sweep', 'Переход между станциями', 'Station sweep', [70, 16]), nm('p.gap', 'Шаг рисок', 'Tick spacing', 9, 6, 16, 1, 'px')]
    },
    'shape-filters': {
      ru: { what: 'Кнопки, у которых форма показывает состояние. Без нажатия кнопка круглая. Зажали, и углы стягиваются в скруглённый квадрат. Выбрали, и она остаётся квадратной, но мягче, поэтому выбор виден даже без цвета. Углами управляет отдельная пружина с небольшим перелётом. Кнопка Filter работает так же: пилюля, пока ничего не выбрано, и скруглённый прямоугольник, когда выбрано. Счётчик на ней ставится по текущему радиусу угла.', how: 'Играет само. Зажимайте и отпускайте кружки, затем нажмите Filter.' },
      en: { what: 'Buttons where the shape shows the state. Untouched, a button is a circle. Hold it and the corners pull into a rounded square. Select it and it stays square but softer, so the choice is visible even without colour. The corners run on their own spring with a slight overshoot. The Filter button works the same way: a pill while nothing is chosen, a rounded rectangle once something is. Its counter is positioned from the current corner radius.', how: 'Plays by itself. Hold and release the circles, then press Filter.' },
      settings: [sp('p.shape', 'Пружина формы', 'Shape spring', [300, 18]), sp('p.wobble', 'Покачивание', 'Wobble', [420, 9])]
    },
    'distortion-wave': {
      ru: { what: 'Цветная волна меняет содержимое одной и той же карточки. Нажимаете Proceed to Payment: волна выходит из кнопки, наклоняется в её сторону, оставляет цвет по краям и на ходу превращает счёт в квитанцию: «Subtotal» становится «Total», скидка уходит, появляется карта и «Paid». Кнопка лежит в overlay и не искажается, она только меняет подпись и цвет. Undo payment сворачивает волну обратно.', how: 'Играет само. Нажмите Proceed to Payment.' },
      en: { what: 'A colour wave changes the contents of one and the same card. Press Proceed to Payment: the wave starts at the button, leans toward it, leaves colour at the edges and turns the bill into a receipt on its way: Subtotal becomes Total, the discount goes, the card and Paid appear. The button sits in the overlay, so it is not distorted; it only changes its label and colour. Undo payment collapses the wave.', how: 'Plays by itself. Press Proceed to Payment.' },
      settings: [nm('p.amp', 'Высота волны', 'Wave height', 1, .2, 2, .05), nm('p.travel', 'Длительность', 'Travel', .95, .4, 2.2, .05, 's'), nm('p.lean', 'Крен к нажатию', 'Lean toward the press', .85, 0, 1.5, .05)]
    },
    'thinking-orbs': {
      ru: { what: 'Четыре состояния орба в одной карточке: Searching, Thinking, Solving и Listening. Каждый орб рисуется на canvas.', how: 'Играет само, когда карточка на экране.' },
      en: { what: 'Four orb states in one card: Searching, Thinking, Solving and Listening. Each orb is drawn on a canvas.', how: 'Plays by itself while the card is on screen.' },
      settings: []
    },
    'reorder-list': {
      ru: { what: 'Список, строки которого можно переставлять. Взятая строка идёт за пальцем и чуть наклоняется, если вести её в сторону, а остальные расступаются, каждая на своей пружине. Отпущенная строка садится в свой слот с небольшим отскоком.', how: 'Играет само. Перетащите строку вверх или вниз. С клавиатуры: стрелки вверх и вниз на выбранной строке.' },
      en: { what: 'A list with rows you can reorder. The row you hold follows your finger and leans a little when you move it sideways, and the other rows make room, each on its own spring. When you let go it lands in its slot with a small overshoot.', how: 'Plays by itself. Drag a row up or down. With the keyboard: the up and down arrows on a focused row.' },
      settings: [sp('t.--reorder-follow', 'Строка за пальцем', 'Row following', [900, 50]), sp('t.--reorder-slide', 'Остальные строки', 'Other rows', [260, 24]), sp('t.--reorder-settle', 'Посадка строки', 'Row landing', [300, 20]), nm('t.--reorder-tilt', 'Наклон', 'Tilt', 3, 0, 8, .5, '°')]
    },
    'peel-sticker': {
      ru: { what: 'Наклейка, которую отклеивают за уголок. Угол, за который тянете, и его исходное место задают линию сгиба: по одну сторону остаётся лицевая часть, другая отражается поверх и показывает оборот. Если оттянуть достаточно далеко, наклейка отлетает и открывает код. Если отпустить раньше, угол возвращается на пружине.', how: 'Играет само. Потяните за уголок. Если наклейка отлетела, нажмите на карточку, и она вернётся. С клавиатуры: Enter.' },
      en: { what: 'A sticker you peel by its corner. The corner you hold and its starting place define the fold line: the front stays on one side and the other side is mirrored over it to show the back. Pull far enough and the sticker comes off and shows the code. Let go early and the corner springs back.', how: 'Plays by itself. Pull the corner. If the sticker came off, click the card to put it back. Keyboard: Enter.' },
      settings: [sp('t.--peel-follow', 'Угол за пальцем', 'Corner following', [520, 34]), sp('t.--peel-back', 'Возврат угла', 'Corner returning', [240, 15]), sp('t.--peel-away', 'Отлёт наклейки', 'Sticker leaving', [90, 17]), nm('t.--peel-threshold', 'Порог отрыва', 'Tear-off distance', .62, .3, .9, .02)]
    },
    'image-fx': {
      ru: { what: 'Квадратная картинка, которая «генерируется» на глазах. Пока изображения нет, шейдер на WebGL гоняет мозаику из пикселей, потом она растворяется и проявляет настоящую картинку, а через пару секунд картинка снова рассыпается. Три вида мозаики переключаются таблетками под квадратом: Organic, Mechanic и Sweep.', how: 'Играет само. Выберите вид внизу. Нажмите на квадрат: если картинка видна, она рассыпется и проявится новая, если нет, проявится сразу.' },
      en: { what: 'A square picture that appears to be generated in front of you. While there is no image, a WebGL shader churns a mosaic of pixels, then the mosaic dissolves into a real picture, and a few seconds later the picture breaks apart again. Three mosaic styles switch with the pills under the square: Organic, Mechanic and Sweep.', how: 'Plays by itself. Pick a style below. Tap the square: if a picture is showing it breaks up and a new one comes in, otherwise one comes in right away.' },
      settings: []
    },
    'cursor-trail': {
      ru: { what: 'Фотографии, которые остаются за курсором. Каждые несколько пикселей на месте указателя появляется карточка: она выскакивает, наклоняется по направлению движения и чуть сдвигается вперёд, а через пару секунд уходит. Старые исчезают первыми.', how: 'Играет само, пока по карточке водит призрачный курсор. Проведите указателем или пальцем по полю.' },
      en: { what: 'Photos that stay behind the cursor. Every few pixels a card is dropped where the pointer is: it pops in, leans the way you are moving and slides a little further along it, then leaves after a couple of seconds. The oldest ones go first.', how: 'Plays by itself while a ghost cursor walks across the card. Move your pointer or finger over the field.' },
      settings: [nm('p.spacing', 'Шаг между фото', 'Distance between photos', 68, 30, 160, 2, 'px'), nm('p.keep', 'Сколько держится', 'Photos on screen', 7, 3, 12, 1), nm('p.life', 'Время жизни', 'Lifetime', 1.7, .6, 4, .1, 's'), sp('t.--trail-pop', 'Появление', 'Pop in', [380, 20]), sp('t.--trail-exit', 'Уход', 'Leaving', [260, 30])]
    }
  };

  // ---------------------------------------------------------------- helpers
  var V = (function () { var c = document.currentScript, m = c && c.src.match(/[?&]v=(\d+)/); return m ? m[1] : ''; })();
  var withV = function (u) { return V ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'v=' + V : u; };
  var el = function (tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  var app = document.querySelector('.lab-app');
  if (!app) return;
  var listEl = app.querySelector('.lab-rail');
  var view = app.querySelector('.lab-view');
  var items = [].slice.call(listEl.querySelectorAll('.lab-item'));
  var languageLink = document.querySelector('.lab-language');
  var dock = el('button', 'lab-dock');
  dock.type = 'button'; dock.setAttribute('aria-expanded', 'false'); dock.setAttribute('aria-controls', 'lab-rail');
  listEl.id = 'lab-rail';
  var dockIco = el('span', 'lab-ico'); var dockT = el('span', 'lab-dock-t');
  dock.append(dockIco, dockT);
  dock.insertAdjacentHTML('beforeend', '<svg class="lab-dock-c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 15L12 9L5 15"/></svg>');
  var scrim = el('div', 'lab-scrim');
  document.body.append(scrim, dock);
  var sheet = function (on) {
    document.body.classList.toggle('lab-open', on);
    dock.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { var cur = listEl.querySelector('.is-on'); if (cur) listEl.scrollTop = Math.max(0, cur.offsetTop - listEl.clientHeight / 2 + 20); }
  };
  dock.addEventListener('click', function () { sheet(!document.body.classList.contains('lab-open')); });
  scrim.addEventListener('click', function () { sheet(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') sheet(false); });
  matchMedia('(min-width: 861px)').addEventListener('change', function () { sheet(false); });
  var ICON = {
    prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M10 18L4 12L10 6"/></svg>',
    next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12H20M14 18L20 12L14 6"/></svg>',
    open: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path stroke-linejoin="round" d="M13 11L22 2M22 7.34375V2H16.6562"/><path d="M22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 22H15C17.8284 22 19.2426 22 20.1213 21.1213C21 20.2426 21 18.8284 21 16V11C21 8.17157 21 6.75736 20.1213 5.87868C19.2426 5 17.8284 5 15 5H12C9.17157 5 7.75736 5 6.87868 5.87868C6 6.75736 6 8.17157 6 11V16C6 18.8284 6 20.2426 6.87868 21.1213C7.75736 22 9.17157 22 12 22Z"/><path d="M6 19C4.34315 19 3 17.6569 3 16V10C3 6.22876 3 4.34315 4.17157 3.17157C5.34315 2 7.22876 2 11 2H15C16.6569 2 18 3.34315 18 5"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.9L10.1429 16.5L18 7.5"/></svg>',
    hand: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.20525 10.3494L8.19077 13.6919M8.20525 10.3494C8.20925 9.42643 7.36179 8.68193 6.31241 8.68653C5.26302 8.69114 4.40908 9.44311 4.40508 10.3661L4.38336 15.3798C4.36736 19.0718 7.75718 22.0498 11.9547 22.0313C16.1523 22.0129 19.568 19.005 19.584 15.3131L19.6166 7.79253C19.6206 6.86953 18.7732 6.12503 17.7238 6.12964C16.6744 6.13425 15.8204 6.88622 15.8164 7.80921M12.0054 10.3327L12.0271 5.31905C12.0311 4.39606 11.1837 3.65156 10.1343 3.65616C9.08491 3.66077 8.23097 4.41274 8.22697 5.33573L8.20525 10.3494M15.802 11.1517L15.8164 7.80921L15.8345 3.63114C15.8385 2.70815 14.9911 1.96365 13.9417 1.96825C12.8923 1.97286 12.0384 2.72483 12.0344 3.64782L12.0271 5.31905"/></svg>'
  };

  // ---------------------------------------------------------------- examples
  // Most studies are one scene. A few have real alternatives: another label, colour or icon, set by ?scene=.
  var SCENES = {
    'hold-button': [
      { n: ['Удаление', 'Delete'] },
      { id: 'send', n: ['Отправка', 'Send'], q: { 't.--red': '#8fb6ff' } },
      { id: 'pay', n: ['Оплата', 'Pay'], q: { 't.--red': '#bfe8a8' } }
    ],
    'like-burst': [
      { n: ['Звезда', 'Star'] },
      { id: 'heart', n: ['Сердце', 'Heart'], q: { 't.--yellow': '#f2708a' } }
    ],
    'magnetic-button': [
      { n: ['Заливка', 'Solid'] },
      { id: 'ghost', n: ['Контур', 'Outline'] },
      { id: 'blue', n: ['Цвет', 'Color'] }
    ]
  };
  var DARK_ONLY = { 'distortion-wave': 1, 'thinking-orbs': 1, 'image-fx': 1 };
  var NAME = function (o) { return o.n[LANG === 'ru' ? 0 : 1]; };

  // ---------------------------------------------------------------- the view, built once
  var arrows = el('div', 'lv-arrows');
  var prevB = el('button', 'lv-arrow', ICON.prev); prevB.type = 'button'; prevB.setAttribute('aria-label', T.prev);
  var nextB = el('button', 'lv-arrow', ICON.next); nextB.type = 'button'; nextB.setAttribute('aria-label', T.next);
  arrows.append(prevB, nextB);

  var head = el('header', 'lv-head');
  var iconBox = el('span', 'lv-icon');
  var h = el('h1', 'lv-title'); h.id = 'lv-title'; h.setAttribute('aria-live', 'polite');
  var lead = el('p', 'lv-sub');
  head.append(iconBox, h, lead);

  var row = el('div', 'lv-row');
  var how = el('p', 'lv-how');
  how.appendChild(el('span', 'lv-how-i', ICON.hand)); var howText = el('span', 'lv-how-t'); how.appendChild(howText);
  var actions = el('div', 'lv-actions');
  var linkB = el('button', 'lv-btn'); linkB.type = 'button'; linkB.innerHTML = ICON.copy + '<span>' + T.link + '</span>';
  actions.append(linkB);
  row.append(how, actions);

  var examples = el('div', 'lv-examples');
  var pgHead = el('p', 'lv-label', T.play);
  var pg = el('div', 'pg');
  var pgStage = el('div', 'pg-stage');
  var frame = document.createElement('iframe'); frame.setAttribute('aria-label', '');
  var playB = el('button', 'pg-play', T.replay); playB.type = 'button';
  pgStage.append(frame, playB);
  var panel = el('div', 'pg-controls');
  var controls = el('div', 'pg-fields');
  var reset = el('button', 'pg-tab pg-reset', T.reset); reset.type = 'button'; reset.hidden = true;
  var none = el('p', 'pg-none', T.none);
  panel.append(controls, reset, none);
  pg.append(pgStage, panel);
  var snip = el('div', 'lv-code');
  var code = el('code', 'lv-code-t');
  var copyB = el('button', 'lv-code-copy', ICON.copy); copyB.type = 'button'; copyB.setAttribute('aria-label', T.copyCode);
  snip.append(code, copyB);
  view.append(arrows, head, row, examples, pgHead, pg, snip);

  var flash = function (btn, html, back) {
    btn.innerHTML = html; clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.innerHTML = back; }, 1400);
  };
  var toClipboard = function (text, done) {
    var ok = function () { done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () {});
    else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} ta.remove(); }
  };
  linkB.addEventListener('click', function () {
    toClipboard(location.origin + location.pathname + '#' + current, function () {
      flash(linkB, ICON.check + '<span>' + T.copied + '</span>', ICON.copy + '<span>' + T.link + '</span>');
    });
  });
  copyB.addEventListener('click', function () {
    toClipboard(code.textContent, function () { flash(copyB, ICON.check, ICON.copy); });
  });

  // ---------------------------------------------------------------- theme: the stages follow the site
  var siteTheme = function () {
    var t = document.documentElement.dataset.theme;
    return t === 'light' || t === 'dark' ? t : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  };
  var themeFor = function () { return DARK_ONLY[current] ? 'dark' : siteTheme(); };
  function applyTheme() {
    var t = themeFor();
    view.dataset.stage = t;
    [].slice.call(view.querySelectorAll('iframe')).forEach(function (f) {
      try { f.contentWindow.postMessage({ type: 'motion:theme', theme: t }, '*'); } catch (e) {}
    });
  }
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  // ---------------------------------------------------------------- values and addresses
  var current = null, info = null, values = {}, scene = 0, inputs = [], timer = null, chips = [];
  var copy = function (d) { return d.slice ? d.slice() : d; };
  var same = function (s, v) { return s.type === 'spring' ? (v[0] === s.def[0] && v[1] === s.def[1]) : v === s.def; };
  var round = function (n) { return Math.round(n * 1000) / 1000; };
  var feelOf = function (d, mode) {
    if (mode === 0) return [Math.round(d[0] * .55 / 5) * 5, Math.max(4, round(d[1] * .75))];
    if (mode === 2) return [Math.round(d[0] * 1.7 / 5) * 5, round(d[1] * 1.3)];
    return d.slice();
  };
  var scenes = function () { return SCENES[current] || [{ n: ['Основной', 'Default'] }]; };

  function address(vals, sc) {
    var q = new URLSearchParams(), changed = false;
    info.settings.forEach(function (s) {
      var v = vals[s.key];
      if (!same(s, v)) { changed = true; q.set(s.key, s.type === 'spring' ? v[0] + ' ' + v[1] : String(v)); }
    });
    if (sc.id) q.set('scene', sc.id);
    if (sc.q) Object.keys(sc.q).forEach(function (k) { q.set(k, sc.q[k]); });
    q.set('theme', themeFor());
    return { url: withV('/ui-lab/' + current + '.html?' + q.toString()), changed: changed };
  }
  function defaults() { var o = {}; info.settings.forEach(function (s) { o[s.key] = copy(s.def); }); return o; }

  function buildExamples() {
    examples.textContent = '';
    var list = scenes();
    var multi = list.length > 1;
    examples.hidden = !multi;
    if (!multi) return;
    examples.dataset.n = list.length;
    list.forEach(function (sc) {
      var box = el('div', 'lv-card');
      var f = document.createElement('iframe');
      f.loading = 'lazy'; f.setAttribute('aria-label', h.textContent + ', ' + NAME(sc));
      f.src = address(defaults(), sc).url;
      box.appendChild(f);
      examples.appendChild(box);
    });
  }

  // ---------------------------------------------------------------- playground
  function reload() {
    var a = address(values, scenes()[scene]);
    reset.hidden = !a.changed && scene === 0;
    frame.src = a.url;
    var u = new URL(a.url, location.origin);
    u.searchParams.delete('v'); u.searchParams.delete('theme');
    code.textContent = '<iframe src="' + u.href + '" width="480" height="360" loading="lazy" style="border:0;border-radius:16px"></iframe>';
  }
  function later() { clearTimeout(timer); timer = setTimeout(reload, 280); }

  function chipGroup(label, names, get, put, hint) {
    var field = el('div', 'pg-field');
    var t = el('span', 'pg-label'); t.textContent = label; field.appendChild(t);
    var row = el('div', 'pg-tabs'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', label);
    var btns = names.map(function (name, k) {
      var b = el('button', 'pg-tab'); b.type = 'button'; b.textContent = name; b.setAttribute('role', 'radio');
      b.addEventListener('click', function () { put(k); sync(); });
      row.appendChild(b); return b;
    });
    function sync() { var on = get(); btns.forEach(function (b, k) { b.classList.toggle('is-active', k === on); b.setAttribute('aria-checked', k === on ? 'true' : 'false'); }); }
    field.appendChild(row);
    if (hint) { var p = el('p', 'pg-hint'); p.textContent = hint; field.appendChild(p); }
    sync(); inputs.push(sync);
    controls.appendChild(field);
  }

  function slider(host, s, label, min, max, step, get, put) {
    var wrap = el('label', 'pg-vs');
    var r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step;
    var l = el('span', 'pg-vs-l'); l.textContent = label;
    var o = el('output', 'pg-vs-v');
    r.setAttribute('aria-label', s.label[LANG] + (s.type === 'spring' ? ', ' + label : ''));
    var sync = function () {
      var v = get(); r.value = v;
      o.textContent = v + (s.unit ? ' ' + s.unit : '');
      wrap.style.setProperty('--fill', ((v - min) / (max - min) * 100) + '%');
    };
    r.addEventListener('input', function () { put(+r.value); sync(); inputs.forEach(function (f) { if (f !== sync) f(); }); later(); });
    wrap.append(r, l, o); host.appendChild(wrap);
    sync(); inputs.push(sync);
  }

  function buildControls() {
    controls.textContent = ''; inputs = [];
    var springs = info.settings.filter(function (s) { return s.type === 'spring'; });
    var nums = info.settings.filter(function (s) { return s.type !== 'spring'; });
    var list = scenes();
    if (list.length > 1) {
      chipGroup(T.scene, list.map(NAME), function () { return scene; }, function (k) { scene = k; reload(); });
    }
    if (springs.length) {
      chipGroup(T.feel, T.feels, function () {
        for (var m = 0; m < 3; m++) {
          if (springs.every(function (s) { var f = feelOf(s.def, m), v = values[s.key]; return v[0] === f[0] && v[1] === f[1]; })) return m === 1 ? 1 : m;
        }
        return -1;
      }, function (m) {
        springs.forEach(function (s) { values[s.key] = feelOf(s.def, m); });
        inputs.forEach(function (f) { f(); });
        clearTimeout(timer); reload();
      }, T.feelHint);
    }
    nums.forEach(function (s) {
      var field = el('div', 'pg-field');
      slider(field, s, s.label[LANG], s.min, s.max, s.step, function () { return round(values[s.key]); }, function (v) { values[s.key] = v; });
      controls.appendChild(field);
    });
    if (springs.length) {
      var adv = el('details', 'pg-adv'); var sm = el('summary'); sm.textContent = T.adv; adv.appendChild(sm);
      springs.forEach(function (s) {
        var field = el('div', 'pg-field');
        var t = el('span', 'pg-label'); t.textContent = s.label[LANG]; field.appendChild(t);
        slider(field, s, T.stiff, 40, 1200, 10, function () { return values[s.key][0]; }, function (v) { values[s.key][0] = v; });
        slider(field, s, T.damp, 4, 60, 1, function () { return values[s.key][1]; }, function (v) { values[s.key][1] = v; });
        adv.appendChild(field);
      });
      controls.appendChild(adv);
    }
  }

  reset.addEventListener('click', function () {
    values = defaults(); scene = 0;
    inputs.forEach(function (f) { f(); });
    clearTimeout(timer); reload();
  });
  playB.addEventListener('click', function () { clearTimeout(timer); reload(); });

  // ---------------------------------------------------------------- picking a study
  function select(slug, opts) {
    var i = -1;
    items.forEach(function (a, k) { if (a.dataset.slug === slug) i = k; });
    if (i < 0 || !INFO[slug]) { if (!current) select(items[0].dataset.slug, { quiet: true }); return; }
    if (slug === current) return;
    current = slug; info = INFO[slug]; scene = 0;
    values = defaults();
    dockIco.innerHTML = items[i].querySelector('.lab-ico').innerHTML;
    dockT.textContent = items[i].querySelector('.lab-title').textContent;
    sheet(false);
    if (languageLink) languageLink.hash = slug;

    items.forEach(function (a, k) {
      var on = k === i;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    var a = items[i], name = a.querySelector('.lab-title').textContent;
    iconBox.innerHTML = a.querySelector('.lab-ico').innerHTML;
    h.textContent = name;
    frame.setAttribute('aria-label', name + ', ' + T.play);
    lead.textContent = info[LANG].what;
    howText.textContent = info[LANG].how;
    prevB.disabled = i === 0; nextB.disabled = i === items.length - 1;
    var has = info.settings.length > 0 || scenes().length > 1;
    controls.hidden = !has; none.hidden = has; reset.hidden = true;
    panel.classList.toggle('is-empty', !has);
    applyTheme();
    buildExamples();
    buildControls();
    clearTimeout(timer); reload();

    // keep the picked name in sight inside the list without moving the page
    var box = listEl.getBoundingClientRect(), r = a.getBoundingClientRect();
    if (listEl.scrollHeight > listEl.clientHeight + 1) {
      if (r.top < box.top + 8) listEl.scrollTop += r.top - box.top - 8;
      else if (r.bottom > box.bottom - 8) listEl.scrollTop += r.bottom - box.bottom + 8;
    }
    if (listEl.scrollWidth > listEl.clientWidth + 1) listEl.scrollLeft += r.left - box.left - (box.width - r.width) / 2;

    if (!(opts && opts.quiet)) { if (window.scrollY > 0) window.scrollTo(0, 0); try { history.replaceState(null, '', '#' + slug); } catch (e) {} }
  }

  items.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault(); select(a.dataset.slug);
    });
  });
  function step(d) { var i = items.findIndex(function (a) { return a.dataset.slug === current; }); var n = items[i + d]; if (n) { select(n.dataset.slug); return n; } }
  prevB.addEventListener('click', function () { step(-1); });
  nextB.addEventListener('click', function () { step(1); });
  listEl.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    var n = step(d); if (n) n.focus({ preventScroll: true });
  });
  addEventListener('hashchange', function () { select(location.hash.slice(1)); });

  select(location.hash.slice(1) || items[0].dataset.slug, { quiet: true });
  app.classList.add('is-ready');
})();
