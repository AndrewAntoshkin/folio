import { AnimatePresence, motion } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { findPeople, money, MORE_CONTACTS, MY_HANDLE, PEOPLE, type Activity, type Person } from "./data"
import { useSize } from "./fx"
import { createGoo } from "./goo"
import { Sheet } from "./Sheet"
import { ToolPage } from "./ToolPage"
import { Avatar, buzz, Icon } from "./ui"
import { phrase, t } from "./lang"

const bud = { type: "spring", stiffness: 120, damping: 15, mass: 0.9 } as const
const slide = { type: "spring", stiffness: 260, damping: 28 } as const
const MAX = 7
/** Size of the neighbouring payments waiting at the edges. */
const PEEK = 74

/** Swipe to the payment, then its shares pinch off like drops; tap one to let it flow back. */
export function Split({
  bill,
  payments,
  details,
  onClose,
  onRequest,
}: {
  bill: Activity
  payments: Activity[]
  /** The bottom sheet for one payment. */
  details: (item: Activity, close: () => void) => ReactNode
  onClose: () => void
  onRequest: (people: Person[], cents: number, note: string) => void
}) {
  // Frozen on open, so a payment arriving meanwhile cannot shift what is being split.
  const [bills] = useState(() => {
    const seen = new Set([bill.title])
    const others = payments.filter((a) => a.method === "card" && a.cents <= -1500 && !seen.has(a.title) && seen.add(a.title))
    return [bill, ...others.slice(0, 7)].sort((a, b) => b.at - a.at)
  })
  const [index, setIndex] = useState(() => bills.indexOf(bill))
  const [drag, setDrag] = useState(0)
  const [chosen, setChosen] = useState<Person[]>([])
  /** People brought in through search join the front of the row and stay there. */
  const [added, setAdded] = useState<Person[]>([])
  const [searching, setSearching] = useState(false)
  const [viewing, setViewing] = useState<Activity | null>(null)
  const [sent, setSent] = useState(false)
  const [ref, size] = useSize<HTMLDivElement>({ width: 390, height: 440 })
  // The circles in the SVG are only the moving model; the canvas is what you see.
  const model = useRef<SVGSVGElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const timer = useRef(0)
  const row = useRef<HTMLDivElement>(null)
  const panned = useRef(false)
  /** Whether people are hidden past either end of the row. */
  const [more, setMore] = useState({ left: false, right: false })
  const measure = () => {
    const el = row.current!
    setMore({ left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 })
  }
  useLayoutEffect(measure, [added.length, size.width])

  const wrap = (k: number) => ((k % bills.length) + bills.length) % bills.length
  const current = bills[wrap(index)]
  const total = Math.abs(current.cents)
  const share = Math.floor(total / (chosen.length + 1))
  const mine = total - share * chosen.length
  const split = chosen.length > 0
  const cx = size.width / 2
  const cy = size.height / 2
  // On short or narrow phones the drops shrink, so they never pile onto each other or the bill.
  const room = Math.min(size.width / 2 - 5, size.height / 2 - 18)
  const spread = chosen.length > 1 ? Math.sin(Math.PI / chosen.length) : 1
  const drop = Math.floor(Math.min(47, (room * spread) / (1 + spread) - (chosen.length > 1 ? 4 : 0), (room - 54) / 2))
  const orbit = Math.min(room - drop, 142)
  // Keep a clear gap on narrow phones, or the shares never visibly part from the bill.
  const core = split ? Math.min(Math.max(60, 92 - chosen.length * 8), Math.max(46, orbit - drop - 20)) : Math.min(100, size.height / 2 - 14)

  const place = (i: number) => {
    // Spread evenly, starting at the top; two friends sit side by side rather than in a column.
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / chosen.length + (chosen.length === 2 ? Math.PI / 2 : 0)
    return { x: cx + Math.cos(angle) * orbit, y: cy + Math.sin(angle) * orbit }
  }

  const sigma = drop < 42 ? 6 : 11
  const look = useRef({ sigma, size })
  look.current = { sigma, size }
  useEffect(() => {
    const { paint, release } = createGoo(canvas.current!)
    let frame = 0
    let last = ""
    const step = () => {
      const { sigma, size } = look.current
      const circles = [...model.current!.querySelectorAll("circle")]
      const color = getComputedStyle(circles[0]).fill
      // motion animates these as CSS properties once it starts, and as attributes before that
      const read = (c: SVGCircleElement, key: "cx" | "cy" | "r") => parseFloat(c.style.getPropertyValue(key) || c.getAttribute(key) || "0")
      const drops = circles.map((c) => ({ x: read(c, "cx"), y: read(c, "cy"), r: read(c, "r"), color }))
      // nothing is repainted while the drops sit still
      const next = `${size.width} ${size.height} ${sigma} ${color} ${drops.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)},${d.r.toFixed(1)}`).join(" ")}`
      if (next !== last) {
        last = next
        paint({ width: size.width, height: size.height, sigma, drops, top: 120 })
      }
      frame = requestAnimationFrame(step)
    }
    step()
    return () => {
      cancelAnimationFrame(frame)
      release()
    }
  }, [])

  const go = (step: number) => {
    if (sent || bills.length < 2 || !step) return
    buzz()
    setIndex((i) => i + step)
  }

  const toggle = (person: Person) => {
    if (sent) return
    buzz()
    const on = chosen.some((p) => p.handle === person.handle)
    if (!on && chosen.length >= MAX) return
    setChosen((list) => (on ? list.filter((p) => p.handle !== person.handle) : [...list, person]))
    if (!on && ![...added, ...PEOPLE].some((p) => p.handle === person.handle)) {
      setAdded((list) => [person, ...list])
      row.current?.scrollTo({ left: 0 })
    }
  }

  const request = () => {
    if (sent || !split) return
    setSent(true)
    buzz([10, 40, 16])
    timer.current = window.setTimeout(() => onRequest(chosen, share, current.title), 900)
  }

  return (
    <ToolPage title={t().splitBill} subtitle={split ? `${phrase(current.title)}, ${money(total)}` : t().swipeToPick} onClose={() => !sent && onClose()}>
      <motion.div
        ref={ref}
        className={split ? "split-stage is-split" : "split-stage"}
        role="group"
        aria-label={t().pickPayment}
        tabIndex={0}
        inert={searching || viewing !== null}
        onKeyDown={(e) => (e.key === "ArrowLeft" ? go(-1) : e.key === "ArrowRight" ? go(1) : undefined)}
        onPointerDown={() => (panned.current = false)}
        onPanStart={() => (panned.current = true)}
        onPan={(_, info) => !sent && setDrag(info.offset.x)}
        onPanEnd={(_, info) => {
          setDrag(0)
          if (Math.abs(info.offset.x) > 50 || Math.abs(info.velocity.x) > 400) go(info.offset.x < 0 ? 1 : -1)
        }}
      >
        <canvas ref={canvas} className="goo-canvas" aria-hidden="true" />
        <svg ref={model} className="goo-model" width={size.width} height={size.height} aria-hidden="true">
          <g className="goo-fill">
            <motion.circle className="split-hub" cx={cx} cy={cy} animate={{ r: core }} transition={bud} initial={{ r: core }} />
            <AnimatePresence>
              {chosen.map((person, i) => (
                <motion.circle
                  key={person.handle}
                  r={drop}
                  initial={{ cx, cy }}
                  animate={sent ? { cx, cy: -84, r: 14 } : { cx: place(i).x, cy: place(i).y, r: drop }}
                  exit={{ cx, cy, r: 20 }}
                  transition={sent ? { duration: 0.7, delay: i * 0.08, ease: [0.55, 0, 0.8, 0.4] } : bud}
                />
              ))}
            </AnimatePresence>
          </g>
        </svg>

        {(bills.length > 1 ? [-2, -1, 0, 1, 2] : [0]).map((offset) => {
          const k = index + offset
          const item = bills[wrap(k)]
          const active = offset === 0
          const d = active ? core * 2 : PEEK
          const shown = active || (!split && Math.abs(offset) === 1)
          return (
            <motion.button
              key={k}
              type="button"
              className={active ? "split-bill is-active" : "split-bill"}
              initial={false}
              animate={{ x: cx + offset * (cx - 22) + drag - d / 2, y: cy - d / 2, width: d, height: d, opacity: shown ? 1 : 0 }}
              transition={drag ? { duration: 0 } : slide}
              style={{ pointerEvents: shown ? "auto" : "none" }}
              tabIndex={shown ? 0 : -1}
              aria-hidden={!shown}
              aria-label={active ? t().openDetails(phrase(item.title), money(total)) : phrase(item.title)}
              whileTap={active ? { scale: 0.96 } : undefined}
              // A swipe ends in a click too; a keyboard press (detail 0) is never one.
              onClick={(e) => {
                if (panned.current && e.detail !== 0) return
                if (!active) return go(offset)
                if (sent) return
                buzz()
                setViewing(item)
              }}
            >
              <Avatar name={item.title} hue={item.hue} size={active ? (split ? (core < 56 ? 22 : 30) : 48) : 40} />
              {active && (
                <>
                  <strong>{money(split ? mine : total)}</strong>
                  <small>{split ? t().yourShare : phrase(item.title)}</small>
                </>
              )}
            </motion.button>
          )
        })}

        <AnimatePresence>
          {chosen.map((person, i) => (
            <motion.button
              key={person.handle}
              type="button"
              className="split-drop"
              style={{ width: drop * 2, height: drop * 2, marginLeft: -drop, marginTop: -drop }}
              initial={{ x: cx, y: cy, opacity: 0 }}
              animate={sent ? { x: cx, y: -84, opacity: 0, scale: 0.3 } : { x: place(i).x, y: place(i).y, opacity: 1, scale: 1 }}
              exit={{ x: cx, y: cy, opacity: 0 }}
              transition={sent ? { duration: 0.7, delay: i * 0.08, ease: [0.55, 0, 0.8, 0.4] } : bud}
              onClick={() => toggle(person)}
              aria-label={t().remove(person.name)}
            >
              <Avatar name={person.name} hue={person.hue} size={drop < 42 ? 24 : 30} />
              <span>{money(share)}</span>
            </motion.button>
          ))}
        </AnimatePresence>

        {bills.length > 1 && (
          <div className="split-dots">
            {bills.map((item, i) => (
              <button key={item.id} type="button" aria-label={phrase(item.title)} aria-current={i === wrap(index)} onClick={() => go(i - wrap(index))} />
            ))}
          </div>
        )}
      </motion.div>

      <div className="tool-foot" inert={searching || viewing !== null}>
        <p className="hint">{sent ? t().requestsWay : split ? t().takeBack : t().pullShare}</p>
        <div className="split-people">
          <motion.button type="button" className="friend split-search" whileTap={{ scale: 0.86 }} onClick={() => !sent && setSearching(true)}>
            <span className="friend-lens">
              <Icon name="search" size={20} />
            </span>
            <span>{t().find}</span>
          </motion.button>
          <div className="split-row" ref={row} onScroll={measure}>
            {[...added, ...PEOPLE].map((person) => {
              const on = chosen.some((p) => p.handle === person.handle)
              return (
                <motion.button key={person.handle} type="button" className={on ? "friend is-on" : "friend"} whileTap={{ scale: 0.86 }} onClick={() => toggle(person)} aria-pressed={on}>
                  <Avatar name={person.name} hue={person.hue} size={46} />
                  <span>{person.name.split(" ")[0]}</span>
                </motion.button>
              )
            })}
          </div>
          {more.left && <EdgeBlur side="left" />}
          {more.right && <EdgeBlur side="right" />}
        </div>
        <motion.button type="button" className="wide" whileTap={{ scale: 0.97 }} disabled={!split || sent} onClick={request}>
          {split ? t().requestSum(money(share * chosen.length)) : t().pickWho}
        </motion.button>
      </div>

      <AnimatePresence>{searching && <Contacts added={added} chosen={chosen} onToggle={toggle} onClose={() => setSearching(false)} />}</AnimatePresence>
      <AnimatePresence>{viewing && details(viewing, () => setViewing(null))}</AnimatePresence>
    </ToolPage>
  )
}

/** Progressive blur: each layer is stronger and reaches less far from the edge. */
function EdgeBlur({ side }: { side: "left" | "right" }) {
  return (
    <div className={`edge-blur is-${side}`} aria-hidden="true">
      {[1.5, 2.5, 4, 6, 10].map((blur, i) => (
        <span key={blur} style={{ "--blur": `${blur}px`, "--reach": `${100 - i * 9}%` } as CSSProperties} />
      ))}
    </div>
  )
}

function Contacts({ added, chosen, onToggle, onClose }: { added: Person[]; chosen: Person[]; onToggle: (person: Person) => void; onClose: () => void }) {
  const [query, setQuery] = useState("")
  const known = [...PEOPLE, ...MORE_CONTACTS]
  const { handle, custom, list } = findPeople(query, [...added.filter((a) => !known.some((p) => p.handle === a.handle)), ...known])
  const isOn = (person: Person) => chosen.some((p) => p.handle === person.handle)
  const full = chosen.length >= MAX

  const pick = (person: Person) => {
    onToggle(person)
    setQuery("")
  }

  return (
    <Sheet title={t().whoWasThere} onClose={onClose} tall>
      <div className="recipients">
        <label className="search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handle && list[0] && !isOn(list[0]) && pick(list[0])}
            placeholder={t().nameOrHandle}
            aria-label={t().search}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <ul>
          {list.map((person) => (
            <li key={person.handle}>
              <button type="button" className="person" aria-pressed={isOn(person)} disabled={full && !isOn(person)} onClick={() => pick(person)}>
                <Avatar name={person.name} hue={person.hue} size={44} />
                <span className="person-text">
                  <strong>{person === custom ? t().addHandle(person.handle) : person.name}</strong>
                  <span>@{person.handle}</span>
                </span>
                <span className="person-check">
                  <Icon name="check" size={14} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {!list.length && <p className="empty">{handle === MY_HANDLE ? t().thatsYou : t().handleHint}</p>}
      </div>
      <div className="contacts-foot">
        <button type="button" className="wide" onClick={onClose}>
          {chosen.length ? t().splitWith(chosen.length) : t().done}
        </button>
      </div>
    </Sheet>
  )
}
