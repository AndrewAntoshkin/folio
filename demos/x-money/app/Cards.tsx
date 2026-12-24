import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react"
import { useId, useRef, useState } from "react"
import { shortMoney } from "./data"
import { useSize } from "./fx"
import { JellySlider } from "./JellySlider"
import { ToolPage } from "./ToolPage"
import { buzz, Icon, spring, useEscape, XMark } from "./ui"
import { phrase, t } from "./lang"

export type VirtualCard = { id: string; label: string; cents: number; last4: string; once: boolean; hue: number }

/** One tap fills the name in; each keeps its own colour. */
const PRESETS: Record<string, number> = { "Free trial": 190, Netflix: 356, Spotify: 141, Travel: 212, Marketplace: 150, Gym: 28, Amazon: 36 }
const LIMITS = [10, 25, 100]
const STEPS = [5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500]

const W = 228
const H = 138
const R = 18
const TOP = 8
const SNAP = 182 // the copy tears free here
const REST = 156 // and settles here
const PULL = 1.15 // the copy runs slightly ahead of the finger

// A typed name is coloured by its first letter, so the card does not flicker with every key.
const hueOf = (name: string) => PRESETS[name] ?? (name ? (name.toLowerCase().charCodeAt(0) * 47) % 360 : 190)
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** A card outline whose top or bottom edge can still be wobbling from the tear. */
function outline(x: number, y: number, bulgeTop = 0, bulgeBottom = 0) {
  const mid = x + W / 2
  const bottom = y + H
  return (
    `M${x + R} ${y}` +
    `C${x + W * 0.36} ${y} ${x + W * 0.42} ${y - bulgeTop} ${mid} ${y - bulgeTop}S${x + W * 0.64} ${y} ${x + W - R} ${y}` +
    `A${R} ${R} 0 0 1 ${x + W} ${y + R}V${bottom - R}A${R} ${R} 0 0 1 ${x + W - R} ${bottom}` +
    `C${x + W * 0.64} ${bottom} ${x + W * 0.58} ${bottom + bulgeBottom} ${mid} ${bottom + bulgeBottom}S${x + W * 0.36} ${bottom} ${x + R} ${bottom}` +
    `A${R} ${R} 0 0 1 ${x} ${bottom - R}V${y + R}A${R} ${R} 0 0 1 ${x + R} ${y}Z`
  )
}

/** One card stretching into two: a single skin with a waist that narrows until it gives. */
function stretched(x: number, pull: number) {
  if (pull < 1) return outline(x, TOP)
  const bottom = TOP + pull + H
  const k = clamp((pull - 92) / (SNAP - 92), 0, 1)
  const depth = k * k * (3 - 2 * k) * (W / 2 - 5)
  const waist = (TOP + H + TOP + pull) / 2
  const h = clamp((pull - H) / 2 + 30, 30, 50)
  const right = x + W
  return (
    `M${x + R} ${TOP}H${right - R}A${R} ${R} 0 0 1 ${right} ${TOP + R}` +
    `V${waist - h}C${right} ${waist - h * 0.35} ${right - depth} ${waist - h * 0.55} ${right - depth} ${waist}` +
    `C${right - depth} ${waist + h * 0.55} ${right} ${waist + h * 0.35} ${right} ${waist + h}` +
    `V${bottom - R}A${R} ${R} 0 0 1 ${right - R} ${bottom}H${x + R}A${R} ${R} 0 0 1 ${x} ${bottom - R}` +
    `V${waist + h}C${x} ${waist + h * 0.35} ${x + depth} ${waist + h * 0.55} ${x + depth} ${waist}` +
    `C${x + depth} ${waist - h * 0.55} ${x} ${waist - h * 0.35} ${x} ${waist - h}` +
    `V${TOP + R}A${R} ${R} 0 0 1 ${x + R} ${TOP}Z`
  )
}

/** The main card's face. The copy that wells out of it wears exactly the same one. */
function Face() {
  return (
    <span className="pinch-ink">
      <span className="card-row">
        <XMark size={24} />
        <small>{t().mainCard}</small>
      </span>
      <span className="card-chip" />
      <span className="card-row">
        <span>•••• 0042</span>
        <Icon name="down" size={18} />
      </span>
    </span>
  )
}

/** Pull the card and a copy of it wells out, necks, and tears free as a new card. */
export function Cards({
  cards,
  onClose,
  onCreate,
  onUpdate,
  onDestroy,
}: {
  cards: VirtualCard[]
  onClose: () => void
  onCreate: (card: Omit<VirtualCard, "id" | "last4">) => void
  onUpdate: (card: VirtualCard) => void
  onDestroy: (card: VirtualCard) => void
}) {
  const [ref, size] = useSize<HTMLDivElement>({ width: 390, height: 640 })
  const [setup, setSetup] = useState(false)
  const [name, setName] = useState("")
  const [limit, setLimit] = useState(LIMITS[1])
  const [once, setOnce] = useState(true)
  /** The saved card whose settings are open, if this is not a new one. */
  const [editing, setEditing] = useState<VirtualCard | null>(null)
  const id = useId()
  const pull = useMotionValue(0)
  const torn = useMotionValue(0)
  const recoil = useMotionValue(0)
  const start = useRef(0)
  const free = useRef(false)

  const x = (size.width - W) / 2
  const label = name.trim()
  const hue = editing?.label === label ? editing.hue : hueOf(label)

  const body = useTransform(() => {
    const v = Math.max(0, pull.get())
    const wobble = recoil.get() * 20
    return torn.get() ? `${outline(x, TOP, 0, wobble)}${outline(x, TOP + v, wobble)}` : stretched(x, v)
  })
  const childOutline = useTransform(() => outline(x, TOP + pull.get(), recoil.get() * 20))
  // Until it is free, the copy only shows where it has cleared the original.
  const clip = useTransform(() => {
    const hidden = Math.max(0, H - pull.get())
    return `inset(${torn.get() ? 0 : hidden}px 0px 0px 0px)`
  })
  const listFade = useTransform(pull, [0, 40], [1, 0])

  const tear = () => {
    // A freshly torn card starts blank, whatever was open before it.
    setName("")
    setLimit(LIMITS[1])
    setOnce(true)
    free.current = true
    torn.set(1)
    recoil.set(1)
    animate(recoil, 0, { type: "spring", stiffness: 420, damping: 11 })
    animate(pull, REST, { type: "spring", stiffness: 380, damping: 17 })
    buzz([8, 30, 20])
    setSetup(true)
  }

  const retract = () => {
    free.current = false
    torn.set(0)
    recoil.set(0)
    setSetup(false)
    setEditing(null)
    animate(pull, 0, spring)
  }

  /** A saved card comes back out of the main one, with the same settings it was made with. */
  const edit = (card: VirtualCard) => {
    buzz()
    setEditing(card)
    setName(card.label)
    setLimit(card.cents / 100)
    setOnce(card.once)
    free.current = true
    torn.set(1)
    animate(pull, REST, { type: "spring", stiffness: 380, damping: 22 })
    setSetup(true)
    ref.current?.scrollTo({ top: 0 })
  }
  useEscape(retract, setup)

  const save = () => {
    const card = { label, cents: limit * 100, once, hue }
    if (editing) onUpdate({ ...editing, ...card })
    else onCreate(card)
    // The copy leaves for the list, so the original is simply whole again.
    free.current = false
    pull.jump(0)
    torn.set(0)
    recoil.set(0)
    setSetup(false)
    setEditing(null)
  }

  return (
    <ToolPage title={t().oneTime} subtitle={editing ? t().editCard : t().pullClone} onClose={onClose}>
      <div ref={ref} className="cards-stage">
        <div className="pinch">
          <svg width={size.width} height="348" aria-hidden="true">
            {/* Horizontal on purpose: original and copy must be painted identically. */}
            <linearGradient id={`${id}metal`} gradientUnits="userSpaceOnUse" x1={x} y1="0" x2={x + W} y2="0">
              <stop offset="0" stopColor="#3b414b" />
              <stop offset="0.34" stopColor="#2b2e36" />
              <stop offset="0.47" stopColor="#3f3040" />
              <stop offset="0.6" stopColor="#273948" />
              <stop offset="0.74" stopColor="#1d2026" />
              <stop offset="1" stopColor="#2a3039" />
            </linearGradient>
            <linearGradient id={`${id}tint`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={`hsl(${hue} 46% 34%)`} />
              <stop offset="1" stopColor={`hsl(${hue + 30} 50% 14%)`} />
            </linearGradient>
            <motion.path d={body} className="pinch-body" fill={`url(#${id}metal)`} />
            <motion.path d={childOutline} className="pinch-body" fill={`url(#${id}tint)`} initial={{ opacity: 0 }} animate={{ opacity: setup ? 1 : 0 }} transition={{ duration: setup ? 0.45 : 0 }} />
          </svg>

          <motion.div className="pinch-face is-child" style={{ left: x, y: pull, clipPath: clip }} aria-hidden={!setup}>
            <AnimatePresence initial={false}>
              {setup ? (
                <motion.span key="new" className="pinch-ink" initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)", transition: { delay: 0.16 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
                  <span className="card-row">
                    <XMark size={24} />
                    <small>{once ? t().singleUse : t().monthlyLimit}</small>
                  </span>
                  <strong className={label ? undefined : "is-empty"}>{label || t().newCard}</strong>
                  <span>{t().max(limit)}</span>
                </motion.span>
              ) : (
                <motion.span key="copy" className="pinch-copy" exit={{ opacity: 0, filter: "blur(8px)", transition: { duration: 0.2 } }}>
                  <Face />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          <button
            type="button"
            className="pinch-face is-parent"
            style={{ left: x }}
            aria-label={t().clone}
            onPointerDown={(e) => {
              if (setup) return
              e.currentTarget.setPointerCapture(e.pointerId)
              pull.stop()
              start.current = e.clientY - pull.get() / PULL
              free.current = false
            }}
            onPointerMove={(e) => {
              if (setup || free.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
              const value = clamp((e.clientY - start.current) * PULL, 0, SNAP)
              pull.set(value)
              if (value >= SNAP) tear()
            }}
            onPointerUp={() => !free.current && !setup && retract()}
            onPointerCancel={() => !free.current && !setup && retract()}
            onClick={(e) => e.detail === 0 && !setup && void animate(pull, SNAP, { duration: 0.6, ease: "easeIn" }).then(tear)}
          >
            <Face />
          </button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {setup ? (
            <motion.div key="setup" className="card-setup" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30, transition: { duration: 0.12 } }}>
              <input
                className="note card-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                placeholder={t().cardName}
                aria-label={t().cardName}
                maxLength={18}
                autoComplete="off"
              />
              <div className="presets">
                {Object.keys(PRESETS).map((preset) => (
                  <button key={preset} type="button" className={preset === label ? "chip is-on" : "chip"} aria-pressed={preset === label} onClick={() => setName(preset)}>
                    {preset}
                  </button>
                ))}
              </div>
              <div className="limit-head">
                <span>{t().limit}</span>
                <strong>${limit}</strong>
              </div>
              <JellySlider steps={STEPS} value={limit} label={t().limit} format={(value) => `$${value}`} onChange={setLimit} />
              <div className="chips is-three">
                {LIMITS.map((value) => (
                  <button key={value} type="button" className={value === limit ? "chip is-on" : "chip"} onClick={() => setLimit(value)}>
                    ${value}
                  </button>
                ))}
              </div>
              <button type="button" className={once ? "switch is-on" : "switch"} role="switch" aria-checked={once} onClick={() => setOnce((v) => !v)}>
                <span>{t().burn}</span>
                <i />
              </button>
              <div className="pair">
                <button type="button" className="wide wide-quiet" onClick={retract}>
                  {t().cancel}
                </button>
                <button type="button" className="wide" onClick={save} disabled={!label}>
                  {!label ? t().nameCard : editing ? t().save : t().create}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="list" className="card-list-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
              <motion.ul className="card-list" style={{ opacity: listFade }}>
                <AnimatePresence>
                  {cards.map((item) => (
                    <SavedCard key={item.id} card={item} onOpen={edit} onDestroy={onDestroy} />
                  ))}
                </AnimatePresence>
                <motion.li layout="position" className="hint">
                  {cards.length ? t().swipeAway : t().noCards}
                </motion.li>
              </motion.ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToolPage>
  )
}

/** Follows the finger; let go far or fast enough and it leaves for good. */
function SavedCard({ card, onOpen, onDestroy }: { card: VirtualCard; onOpen: (card: VirtualCard) => void; onDestroy: (card: VirtualCard) => void }) {
  const x = useMotionValue(0)
  const opacity = useTransform(x, [-300, -90, 0, 90, 300], [0, 0.8, 1, 0.8, 0])
  const rotate = useTransform(x, [-300, 300], [-8, 8])
  const gone = useRef(false)
  const dragged = useRef(false)

  const destroy = (direction: number) => {
    if (gone.current) return
    gone.current = true
    buzz([14, 30, 14])
    void animate(x, direction * 460, { duration: 0.24, ease: [0.4, 0, 1, 1] }).then(() => onDestroy(card))
  }

  return (
    <motion.li layout initial={{ opacity: 0, y: -40, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, height: 0, marginBottom: -10 }} transition={spring}>
      <motion.div
        className="mini-card"
        style={{ "--hue": card.hue, x, opacity, rotate } as never}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={1}
        whileDrag={{ scale: 1.03, cursor: "grabbing" }}
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={(_, info) => {
          const far = Math.abs(info.offset.x) > 100
          const flicked = Math.abs(info.velocity.x) > 600 && Math.abs(info.offset.x) > 30
          if (far || flicked) destroy(Math.sign(info.offset.x))
        }}
      >
        {/* a swipe ends in a click too; a keyboard press (detail 0) is never one */}
        <button type="button" className="mini-open" onClick={(e) => (!dragged.current || e.detail === 0) && !gone.current && onOpen(card)}>
          <strong>{phrase(card.label)}</strong>
          <small>{t().upTo(card.last4, card.once ? t().onePayment : t().monthly, shortMoney(card.cents))}</small>
        </button>
        <button type="button" className="round" aria-label={t().destroy(phrase(card.label))} onClick={() => destroy(1)}>
          <Icon name="close" size={14} />
        </button>
      </motion.div>
    </motion.li>
  )
}
