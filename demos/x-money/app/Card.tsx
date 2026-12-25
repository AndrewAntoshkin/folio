import { animate, AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import type { VirtualCard } from "./Cards"
import { MY_HANDLE, shortMoney } from "./data"
import { useSize } from "./fx"
import { buzz, Icon, spring, XMark } from "./ui"
import { phrase, t } from "./lang"

const tilt = { stiffness: 220, damping: 18, mass: 0.6 }

// iOS asks before sharing motion, and only in response to a tap.
export function useTiltPermission() {
  const ios = typeof DeviceOrientationEvent !== "undefined" ? (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }) : undefined
  const [allowed, setAllowed] = useState(() => !ios?.requestPermission || !matchMedia("(pointer: coarse)").matches)
  return { allowed, ask: () => void ios!.requestPermission!().then((r) => setAllowed(r === "granted")) }
}

function Card({ card, frozen, flipped, tiltOn, onFlip }: { card?: VirtualCard; frozen: boolean; flipped: boolean; tiltOn: boolean; onFlip: () => void }) {
  const reduced = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateY = useSpring(useTransform(px, [0, 1], [-11, 11]), tilt)
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), tilt)
  const glareX = useSpring(useTransform(px, [0, 1], [0, 100]), tilt)
  const glareY = useSpring(useTransform(py, [0, 1], [-40, 70]), tilt)
  const glare = useMotionTemplate`radial-gradient(120% 90% at ${glareX}% ${glareY}%, rgba(255,255,255,0.2), rgba(255,255,255,0.05) 34%, transparent 62%)`

  // Faces swap explicitly at the halfway point: backface-visibility alone is unreliable in WebKit.
  const turn = useMotionValue(0)
  const front = useTransform(turn, (deg) => (deg < 90 ? "visible" : "hidden"))
  const back = useTransform(turn, (deg) => (deg < 90 ? "hidden" : "visible"))
  useEffect(() => {
    const controls = animate(turn, flipped ? 180 : 0, reduced ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 20 })
    return () => controls.stop()
  }, [flipped])

  useEffect(() => {
    if (!tiltOn || reduced || !matchMedia("(pointer: coarse)").matches) return
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return
      px.set(Math.min(1, Math.max(0, 0.5 + e.gamma / 50)))
      py.set(Math.min(1, Math.max(0, 0.5 + (e.beta - 45) / 50)))
    }
    window.addEventListener("deviceorientation", onTilt)
    return () => window.removeEventListener("deviceorientation", onTilt)
  }, [tiltOn, reduced])

  const rest = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div
        className="card-stage"
        style={card && ({ "--hue": card.hue } as CSSProperties)}
        onPointerMove={(e) => {
          // A finger on the card is swiping, not tilting; phones tilt it with the gyroscope.
          if (reduced || e.pointerType === "touch") return
          const rect = e.currentTarget.getBoundingClientRect()
          px.set((e.clientX - rect.left) / rect.width)
          py.set((e.clientY - rect.top) / rect.height)
        }}
        onPointerLeave={rest}
        onPointerUp={(e) => e.pointerType !== "mouse" && rest()}
        onPointerCancel={rest}
      >
        <motion.button
          type="button"
          className="card-tilt"
          style={{ rotateX, rotateY }}
          whileTap={{ scale: 0.975 }}
          onClick={() => {
            buzz()
            onFlip()
          }}
          aria-label={flipped ? t().showFront : t().showDetails}
          aria-pressed={flipped}
        >
          <motion.span className="card-flip" style={{ rotateY: turn }}>
            <motion.span className={card ? "card-face card-front is-virtual" : "card-face card-front"} style={{ visibility: front }} aria-hidden={flipped}>
              <span className={frozen ? "card-ink is-frozen" : "card-ink"}>
                <span className="card-row">
                  <span className="card-mark">
                    <XMark size={30} />
                  </span>
                  <span className="card-product">{card ? phrase(card.label) : t().money}</span>
                </span>
                <span className="card-chip" />
                <span className="card-row card-bottom">
                  <span>{card ? `•••• ${card.last4}` : `@${MY_HANDLE}`}</span>
                  <span className="card-kind">{!card ? t().debit : card.once ? t().singleUse : t().aMonth(shortMoney(card.cents))}</span>
                </span>
              </span>
              <motion.span className="card-glare" style={{ background: glare }} />
              <Frost frozen={frozen} />
            </motion.span>
            <motion.span className={card ? "card-face card-back is-virtual" : "card-face card-back"} style={{ visibility: back, rotateY: 180 }} aria-hidden={!flipped}>
              <span className="card-stripe" />
              <span className={frozen ? "card-ink card-details is-frozen" : "card-ink card-details"}>
                <span className="card-number">{card ? `4921 60${card.last4.slice(0, 2)} ${card.last4.slice(2)}18 ${card.last4}` : "4921 8830 1175 0042"}</span>
                <span className="card-row">
                  <span>
                    <small>{t().expires}</small>09/30
                  </span>
                  <span>
                    <small>CVV</small>
                    {card ? card.last4.slice(1) : "731"}
                  </span>
                  <span className="card-kind">{t().demoCard}</span>
                </span>
              </span>
              <Frost frozen={frozen} />
            </motion.span>
          </motion.span>
        </motion.button>
      </div>
  )
}

/** All the cards side by side, full size. Swipe, two fingers on a trackpad or drag to move along. */
export function CardCarousel({ cards, current, frozen, flipped, tiltOn, onChange, onFlip }: { cards: (VirtualCard | undefined)[]; current: number; frozen: string[]; flipped: boolean; tiltOn: boolean; onChange: (index: number) => void; onFlip: () => void }) {
  // Moved from code: Safari's own scroll snapping could leave the track resting between two cards.
  const [track, size] = useSize<HTMLDivElement>({ width: 390, height: 240 })
  const step = size.width - 46 // one slide plus the gap, see .card-rail
  const x = useMotionValue(-current * step)
  const drag = useRef({ from: 0, scale: 1, moved: false })
  const wheel = useRef({ sum: 0, locked: false, quiet: 0 })
  useLayoutEffect(() => x.jump(-current * step), [step])

  const settle = (index: number, velocity = 0) => {
    const to = Math.max(0, Math.min(cards.length - 1, index))
    animate(x, -to * step, { type: "spring", stiffness: 380, damping: 38, velocity })
    if (to !== current) onChange(to)
  }

  return (
    <>
      <motion.div
        ref={track}
        className="card-track"
        onPointerDownCapture={() => (drag.current.moved = false)}
        onPanStart={() => {
          x.stop()
          drag.current.from = x.get()
          // The framed phone is scaled, so finger travel has to be converted back.
          drag.current.scale = track.current!.getBoundingClientRect().width / track.current!.offsetWidth || 1
        }}
        onPan={(_, info) => {
          const { from, scale } = drag.current
          if (Math.abs(info.offset.x) > 7) drag.current.moved = true
          const to = from + info.offset.x / scale
          const end = -(cards.length - 1) * step
          x.set(to > 0 ? to * 0.3 : to < end ? end + (to - end) * 0.3 : to)
        }}
        onPanEnd={(_, info) => {
          const travel = info.offset.x / drag.current.scale
          const speed = info.velocity.x / drag.current.scale
          const next = travel < -50 || (speed < -350 && travel < -10) ? 1 : travel > 50 || (speed > 350 && travel > 10) ? -1 : 0
          settle(current + next, speed)
        }}
        onClickCapture={(e) => e.detail !== 0 && drag.current.moved && e.stopPropagation()}
        onWheel={(e) => {
          const state = wheel.current
          window.clearTimeout(state.quiet)
          state.quiet = window.setTimeout(() => Object.assign(state, { sum: 0, locked: false }), 160)
          if (state.locked || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
          state.sum += e.deltaX
          if (Math.abs(state.sum) < 40) return
          state.locked = true
          settle(current + Math.sign(state.sum))
        }}
      >
        <motion.div className="card-rail" style={{ x }}>
          {cards.map((card, i) => (
            <div
              key={card?.id ?? "main"}
              className="card-slide"
              onFocus={(e) => i !== current && e.target.matches(":focus-visible") && settle(i)}
              // A tap on the card peeking in from the side brings it over instead of flipping it.
              onClickCapture={(e) => {
                if (i === current) return
                e.stopPropagation()
                settle(i)
              }}
            >
              <Card card={card} frozen={frozen.includes(card?.id ?? "main")} flipped={flipped && i === current} tiltOn={tiltOn && i === current} onFlip={onFlip} />
            </div>
          ))}
        </motion.div>
      </motion.div>
      <div className="card-dots" role="group" aria-label={t().chooseCard}>
        {cards.map((card, i) => (
          <button key={card?.id ?? "main"} type="button" aria-pressed={i === current} aria-label={t().cardNamed(phrase(card?.label ?? "Main"))} onClick={() => settle(i)} />
        ))}
      </div>
    </>
  )
}

/** Matte ice that spreads from the corner nearest the freeze button. */
function Frost({ frozen }: { frozen: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {frozen && (
        <motion.span
          className="frost"
          initial={{ clipPath: "circle(0% at 88% 108%)" }}
          animate={{ clipPath: "circle(150% at 88% 108%)" }}
          exit={{ clipPath: "circle(0% at 88% 108%)", transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
          transition={{ duration: 0.75, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <span className="frost-label">
            <Icon name="snow" size={18} />
            {t().frozen}
          </span>
        </motion.span>
      )}
    </AnimatePresence>
  )
}

/** Every card in miniature; tapping one opens it. */
export function CardShelf({ cards, frozen, onOpen }: { cards: VirtualCard[]; frozen: string[]; onOpen: (id: string) => void }) {
  const items = [{ id: "main", label: "Main", last4: "0042", hue: undefined }, ...cards]
  return (
    <section className="card-shelf" aria-label={t().yourCards}>
      <h2>{t().cards}</h2>
      <div className="card-strip">
        {items.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            className={`card-thumb${item.hue === undefined ? "" : " is-virtual"}${frozen.includes(item.id) ? " is-frozen" : ""}`}
            style={{ "--hue": item.hue } as CSSProperties}
            whileTap={{ scale: 0.94 }}
            aria-haspopup="dialog"
            aria-label={t().cardEnding(phrase(item.label), item.last4, frozen.includes(item.id))}
            onClick={() => {
              buzz()
              onOpen(item.id)
            }}
          >
            <span className="thumb-top">
              <XMark size={15} />
              {frozen.includes(item.id) && <Icon name="snow" size={15} />}
            </span>
            <span className="thumb-label">{phrase(item.label)}</span>
            <span>•••• {item.last4}</span>
          </motion.button>
        ))}
      </div>
    </section>
  )
}
