import { animate, AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import type { VirtualCard } from "./Cards"
import { MY_HANDLE, shortMoney } from "./data"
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
          if (reduced) return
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

/** All the cards side by side, full size. Swipe, trackpad or drag to move along. */
export function CardCarousel({ cards, current, frozen, flipped, tiltOn, onChange, onFlip }: { cards: (VirtualCard | undefined)[]; current: number; frozen: string[]; flipped: boolean; tiltOn: boolean; onChange: (index: number) => void; onFlip: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const step = () => {
    const slides = track.current!.children as HTMLCollectionOf<HTMLElement>
    return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 1
  }
  const goTo = (index: number) => track.current!.scrollTo({ left: step() * Math.max(0, Math.min(cards.length - 1, index)), behavior: "smooth" })
  useLayoutEffect(() => {
    track.current!.scrollLeft = step() * current
  }, [])

  // Touch and trackpads scroll on their own; a mouse needs a hand.
  const grab = (down: React.PointerEvent) => {
    dragged.current = false
    if (down.pointerType !== "mouse" || down.button !== 0) return
    const node = track.current!
    const from = { x: down.clientX, left: node.scrollLeft, index: current }
    const move = (e: PointerEvent) => {
      const travel = e.clientX - from.x
      if (!dragged.current && Math.abs(travel) < 7) return
      dragged.current = true
      node.style.scrollSnapType = "none"
      node.scrollLeft = from.left - travel
    }
    const up = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      if (!dragged.current) return
      const travel = e.clientX - from.x
      goTo(from.index + (travel < -40 ? 1 : travel > 40 ? -1 : 0))
      window.setTimeout(() => (node.style.scrollSnapType = ""), 450)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  return (
    <>
      <div
        ref={track}
        className="card-track"
        onPointerDown={grab}
        onClickCapture={(e) => dragged.current && e.stopPropagation()}
        onScroll={() => {
          const index = Math.max(0, Math.min(cards.length - 1, Math.round(track.current!.scrollLeft / step())))
          if (index === current) return
          onChange(index)
        }}
      >
        {cards.map((card, i) => (
          <div
            key={card?.id ?? "main"}
            className="card-slide"
            // A tap on the card peeking in from the side brings it over instead of flipping it.
            onClickCapture={(e) => {
              if (i === current) return
              e.stopPropagation()
              goTo(i)
            }}
          >
            <Card card={card} frozen={frozen.includes(card?.id ?? "main")} flipped={flipped && i === current} tiltOn={tiltOn && i === current} onFlip={onFlip} />
          </div>
        ))}
      </div>
      <div className="card-dots" role="group" aria-label={t().chooseCard}>
        {cards.map((card, i) => (
          <button key={card?.id ?? "main"} type="button" aria-pressed={i === current} aria-label={t().cardNamed(phrase(card?.label ?? "Main"))} onClick={() => goTo(i)} />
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
