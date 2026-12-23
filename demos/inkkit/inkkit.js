// inkkit public API. Stroke engine: drawably (MIT, © Daniel Belyi), see LICENSE.drawably.txt.
import * as d from "./vendor/index.js";
import { drawIcon } from "./icons.js?v=6";

export const ink = {
  icon: drawIcon,
  button: d.drawablyButton, checkbox: d.drawablyCheckbox, radio: d.drawablyRadio, toggle: d.drawablyToggle,
  chip: d.drawablyChip, select: d.drawablySelect, input: d.drawablyInput, textarea: d.drawablyTextarea,
  badge: d.drawablyBadge, card: d.drawablyCard, list: d.drawablyList, alert: d.drawablyAlert,
  quote: d.drawablyQuote, steps: d.drawablySteps, kbd: d.drawablyKbd, tooltip: d.drawablyTooltip,
  underline: d.drawablyUnderline, highlight: d.drawablyHighlight, circle: d.drawablyCircle,
  arrow: d.drawablyArrow, divider: d.drawablyDivider, tabs: d.drawablyTabs, pager: d.drawablyPager,
};
