// Показывает страницу, когда шрифт загружен и все линии нарисованы.
// Подключается последним: page.js и sheet.js рисуют раньше, по тому же событию шрифта.
const frame = () => new Promise(requestAnimationFrame);

document.fonts
  .load('16px "Pangolin"', "Аяaz")
  .then(() => document.fonts.ready)
  .finally(async () => {
    await frame();
    await frame();
    // ResizeObserver перерисовывает поля под новый шрифт, стрелка дорисовывается следом
    await new Promise((done) => setTimeout(done, 400));
    reveal();
    document.documentElement.classList.remove("loading");
  });

// элементы первого экрана появляются по одному, каждый раз в новом порядке
function reveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const items = [...document.querySelectorAll(".hero .row > *, .hero .piece:not(.row), .brand > *, .top-link, .theme-toggle")];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  const show = (el, delay) =>
    el.animate(
      [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 420, delay, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
    );
  items.forEach((el, i) => show(el, i * 70));
  // стрелка ведёт от подсказки к кнопке, поэтому приходит последней
  document.querySelectorAll(".drawably-arrow").forEach((el) => show(el, items.length * 70));
}
