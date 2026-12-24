import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react"
import { PHOTOS } from "./avatars"
import { money, PEOPLE, type Person } from "./data"
import { createFoil, TEAR } from "./foil"
import { useSize } from "./fx"
import { HoldToSend } from "./HoldToSend"
import { ToolPage } from "./ToolPage"
import { Avatar, buzz, spring, XMark } from "./ui"
import { t } from "./lang"

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
const foilSkin = (name: string, [a, b, c]: string[], ink: string, gloss = 1, tint = 1) => ({ name, ink, css: `linear-gradient(135deg, ${a}, ${b} 52%, ${c})`, skin: { tint, gloss, a: rgb(a), b: rgb(b), c: rgb(c) } })

const WRAPS = [
  { ...foilSkin("Holo", ["#f4b8e8", "#a9e4ff", "#d8ffc4"], "#15121f", 1, 0) },
  foilSkin("Gold", ["#fff0b8", "#d9a63e", "#f7d477"], "#2b1c02"),
  foilSkin("Rose", ["#ffe1d6", "#e58aa4", "#f8bcc0"], "#3d0d1c"),
  foilSkin("Aurora", ["#7dfbc6", "#4ea8ff", "#b98cff"], "#061a2b"),
  foilSkin("Midnight", ["#0b1026", "#35257a", "#0d5670"], "#ffffff", 0.55),
  foilSkin("Ember", ["#ff9a4d", "#d42a62", "#7b2390"], "#ffffff", 0.7),
]
type Wrapping = (typeof WRAPS)[number]
const AMOUNTS = [10, 25, 50]
const FROM = PEOPLE.find((p) => p.handle === "mayachen")!
export const GIFT_CENTS = 2000

export function Gift({ balance, opened, onClose, onOpen, onSend }: { balance: number; opened: boolean; onClose: () => void; onOpen: (from: Person, cents: number) => void; onSend: (to: Person, cents: number) => void }) {
  const [tab, setTab] = useState<"open" | "wrap">(opened ? "wrap" : "open")
  return (
    <ToolPage title={t().gifts} onClose={onClose}>
      <div className="segmented gift-tabs" role="group" aria-label={t().giftMode}>
        {(["open", "wrap"] as const).map((item) => (
          <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)}>
            {tab === item && <motion.span layoutId="gift-thumb" className="thumb" transition={spring} />}
            <span>{item === "open" ? t().forYou : t().wrapOne}</span>
          </button>
        ))}
      </div>
      {tab === "open" ? <Unwrap opened={opened} onOpen={() => onOpen(FROM, GIFT_CENTS)} onWrap={() => setTab("wrap")} /> : <Wrap balance={balance} onSend={onSend} />}
    </ToolPage>
  )
}

const INK = "#15121f"
const MARK = "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"

type Print = { ink: string; strip: string; who: string; photo: HTMLImageElement; amount?: number }

/** Everything printed on the foil, drawn once per change. */
function print(w: number, h: number, family: string, { ink, strip, who, photo, amount }: Print) {
  const canvas = document.createElement("canvas")
  canvas.width = w * 2
  canvas.height = h * 2
  const c = canvas.getContext("2d")!
  c.scale(2, 2)
  c.fillStyle = ink
  c.textBaseline = "middle"

  c.textAlign = "center"
  c.font = `700 14px ${family}`
  c.fillText(`${strip}  \u203a \u203a \u203a`, w / 2, TEAR / 2 + 1)

  c.textAlign = "left"
  c.font = `800 17px ${family}`
  c.fillText(t().giftCard, 20, TEAR + 30)
  if (amount) {
    c.textAlign = "right"
    c.font = `800 32px ${family}`
    c.fillText(`$${amount}`, w - 20, TEAR + 32)
  }

  const size = w * 0.42
  c.save()
  c.translate((w - size) / 2, (h - size) / 2 + 8)
  c.scale(size / 24, size / 24)
  c.fill(new Path2D(MARK))
  c.restore()

  c.save()
  c.beginPath()
  c.arc(38, h - 36, 18, 0, Math.PI * 2)
  c.clip()
  if (photo.complete && photo.naturalWidth) c.drawImage(photo, 20, h - 54, 36, 36)
  c.restore()
  c.textAlign = "left"
  c.font = `700 15px ${family}`
  c.fillText(who, 66, h - 35.5)
  return canvas
}

/** The pouch stays put. Its top edge tears off under your finger. */
function Unwrap({ opened, onOpen, onWrap }: { opened: boolean; onOpen: () => void; onWrap: () => void }) {
  const [open, setOpen] = useState(opened)
  const [flat, setFlat] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const pouch = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const tear = useRef({ to: opened ? 1 : 0, at: opened ? 1 : 0, speed: 0.4, lift: 0.55, liftTo: 0.55, offAt: opened ? -1e9 : 0, buzzed: 0 })
  const drag = useRef<{ x: number; from: number } | null>(null)
  const light = useRef<{ x: number; y: number; at: number }>({ x: 0, y: 0, at: -1e9 })
  const done = useRef(onOpen)
  done.current = onOpen

  useEffect(() => {
    const foil = createFoil(canvas.current!)
    if (!foil) return setFlat(true)
    const family = getComputedStyle(stage.current!).fontFamily
    const shown: [number, number] = [-0.2, -0.1]
    let printed = ""
    let frame = 0
    const photo = new Image()
    photo.onload = () => (printed = "") // print again, now with the face
    photo.src = PHOTOS[FROM.name]
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const box = pouch.current
      if (!box) return // a last frame can fire after the page has closed
      const w = box.offsetWidth
      const h = box.offsetHeight
      if (!w) return
      if (printed !== `${w}x${h}`) {
        printed = `${w}x${h}`
        foil.ink(print(w, h, family, { ink: INK, strip: t().dragTear, who: t().from(FROM.name), photo }))
      }
      const tearState = tear.current
      tearState.at += (tearState.to - tearState.at) * tearState.speed
      tearState.lift += (tearState.liftTo - tearState.lift) * 0.14
      if (tearState.at - tearState.buzzed > 0.04 && !tearState.offAt) {
        tearState.buzzed = tearState.at
        buzz(4)
      }
      if (!tearState.offAt && tearState.to === 1 && tearState.at > 0.975) {
        tearState.offAt = now
        tearState.at = 1
        setOpen(true)
        buzz([20, 50, 30, 50, 40])
        done.current()
      }
      // the light follows the pointer, and drifts when nobody is touching
      const idle = now - light.current.at > 1600
      const drift = reduced ? 0 : now / 1000
      const tx = idle ? Math.sin(drift * 0.55) * 0.55 - 0.1 : light.current.x
      const ty = idle ? Math.cos(drift * 0.41) * 0.4 : light.current.y
      shown[0] += (tx - shown[0]) * 0.07
      shown[1] += (ty - shown[1]) * 0.07
      foil.draw({ x: box.offsetLeft, y: box.offsetTop, w, h, front: tearState.at < 0.004 ? 0 : tearState.at * w, lift: tearState.lift, fall: tearState.offAt ? Math.max(0.001, (now - tearState.offAt) / 1000) : 0, light: shown, time: reduced ? 0 : now / 1000 })
    }
    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      foil.release()
    }
  }, [reduced])

  const shine = (e: PointerEvent) => {
    const rect = pouch.current!.getBoundingClientRect()
    const clamp = (v: number) => Math.max(-1, Math.min(1, v))
    light.current = { x: clamp(((e.clientX - rect.left) / rect.width) * 2 - 1), y: clamp(((e.clientY - rect.top) / rect.height) * 2 - 1), at: performance.now() }
  }

  const pull = (e: PointerEvent) => {
    const t = tear.current
    if (!drag.current || t.offAt || t.to === 1) return
    const rect = pouch.current!.getBoundingClientRect()
    const travel = (e.clientX - drag.current.x) / (rect.width * 0.86)
    t.to = Math.max(t.to, Math.min(1, drag.current.from + travel))
    const above = (rect.top + (TEAR / pouch.current!.offsetHeight) * rect.height - e.clientY) / 90
    t.liftTo = Math.max(0.3, Math.min(1.35, 0.55 + above))
    if (t.to > 0.86) t.to = 1
  }

  const release = () => {
    drag.current = null
    tear.current.liftTo = 0.55
  }

  const auto = () => {
    const t = tear.current
    if (t.offAt) return
    if (flat) {
      setOpen(true)
      return done.current()
    }
    t.speed = 0.07
    t.to = 1
  }

  return (
    <div ref={stage} className="gift-stage" data-flat={flat || undefined} onPointerMove={shine}>
      <motion.div className="pouch-note" initial={false} animate={{ y: open ? "-86%" : "0%" }} transition={{ type: "spring", stiffness: 110, damping: 17, delay: open && !opened ? 0.45 : 0 }} aria-hidden={!open}>
        <XMark size={16} />
        <strong>{money(GIFT_CENTS)}</strong>
        <span>{t().almost}</span>
      </motion.div>

      <canvas ref={canvas} className="pouch-foil" aria-hidden="true" />

      <div ref={pouch} className="pouch">
        {flat && <span className="pouch-flat">{t().giftFrom(FROM.name)}</span>}
        <div
          className="pouch-edge"
          role="button"
          tabIndex={open ? -1 : 0}
          aria-label={t().tearGift(FROM.name)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            tear.current.speed = 0.4
            drag.current = { x: e.clientX, from: tear.current.to }
          }}
          onPointerMove={pull}
          onPointerUp={release}
          onPointerCancel={release}
          onClick={() => flat && auto()}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return
            e.preventDefault()
            auto()
          }}
        />
      </div>

      <div className="gift-after">
        {open ? (
          <motion.div initial={opened ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <p>{t().inBalance(money(GIFT_CENTS))}</p>
            <button type="button" className="wide" onClick={onWrap}>
              {t().wrapBack}
            </button>
          </motion.div>
        ) : (
          <p className="gift-lead">{t().giftLead(FROM.name.split(" ")[0])}</p>
        )}
      </div>
    </div>
  )
}

const POUCH = { w: 248, h: 336 }

/** A still pouch wearing the chosen foil; colours melt from one to the next. */
function Pouch({ wrap, amount, to }: { wrap: Wrapping; amount: number; to: Person }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const props = useRef({ wrap, amount, to })
  props.current = { wrap, amount, to }
  const light = useRef({ x: 0, y: 0, at: -1e9 })

  useEffect(() => {
    const foil = createFoil(canvas.current!)
    if (!foil) {
      canvas.current!.dataset.flat = ""
      return
    }
    const family = getComputedStyle(canvas.current!).fontFamily
    const start = props.current.wrap.skin
    const skin = { ...start, a: [...start.a] as typeof start.a, b: [...start.b] as typeof start.b, c: [...start.c] as typeof start.c }
    const shown: [number, number] = [-0.2, -0.1]
    const photos = new Map<string, HTMLImageElement>()
    let printed = ""
    let frame = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const { wrap, amount, to } = props.current
      let photo = photos.get(to.name)
      if (!photo) {
        photo = new Image()
        photo.onload = () => (printed = "")
        photo.src = PHOTOS[to.name]
        photos.set(to.name, photo)
      }
      const key = `${wrap.name}|${amount}|${to.name}`
      if (printed !== key) {
        printed = key
        foil.ink(print(POUCH.w, POUCH.h, family, { ink: wrap.ink, strip: t().tearOpen, who: t().forName(to.name), photo, amount }))
      }
      const ease = reduced ? 1 : 0.12
      for (const key of ["a", "b", "c"] as const) for (let i = 0; i < 3; i++) skin[key][i] += (wrap.skin[key][i] - skin[key][i]) * ease
      skin.tint += (wrap.skin.tint - skin.tint) * ease
      skin.gloss += (wrap.skin.gloss - skin.gloss) * ease
      const idle = now - light.current.at > 1600
      const drift = reduced ? 0 : now / 1000
      shown[0] += ((idle ? Math.sin(drift * 0.55) * 0.55 - 0.1 : light.current.x) - shown[0]) * 0.07
      shown[1] += ((idle ? Math.cos(drift * 0.41) * 0.4 : light.current.y) - shown[1]) * 0.07
      foil.draw({ x: 0, y: 0, ...POUCH, front: 0, lift: 0, fall: 0, light: shown, time: drift, skin })
    }
    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      foil.release()
    }
  }, [reduced])

  return (
    <canvas
      ref={canvas}
      className="wrap-foil"
      style={{ "--foil": wrap.css } as CSSProperties}
      role="img"
      aria-label={t().wrapAria(wrap.name, amount, to.name)}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        light.current = { x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: ((e.clientY - rect.top) / rect.height) * 2 - 1, at: performance.now() }
      }}
    />
  )
}

function Wrap({ balance, onSend }: { balance: number; onSend: (to: Person, cents: number) => void }) {
  const [to, setTo] = useState(FROM) // wrapping one back
  const [amount, setAmount] = useState(AMOUNTS[1])
  const [wrap, setWrap] = useState(WRAPS[0])
  const [sealed, setSealed] = useState(false)
  const [room, size] = useSize<HTMLDivElement>({ width: 390, height: 300 })
  const fit = Math.min(1, Math.max(0.3, (size.height - 12) / POUCH.h))

  return (
    <div className="wrap">
      <div ref={room} className="wrap-preview">
        <motion.div className="wrap-pouch" style={{ width: POUCH.w * fit, height: POUCH.h * fit }} animate={sealed ? { scale: 0.2, y: -420, rotate: -14 } : { scale: 1, y: 0, rotate: 0 }} transition={{ duration: sealed ? 0.65 : 0.4, ease: [0.6, -0.1, 0.8, 0.5] }}>
          <div style={{ width: POUCH.w, height: POUCH.h, scale: fit, transformOrigin: "0 0" }}>
            <Pouch wrap={wrap} amount={amount} to={to} />
          </div>
        </motion.div>
      </div>

      <div className="friends">
        {PEOPLE.map((person) => (
          <motion.button key={person.handle} type="button" className={to.handle === person.handle ? "friend is-on" : "friend"} whileTap={{ scale: 0.86 }} onClick={() => setTo(person)} aria-pressed={to.handle === person.handle}>
            <Avatar name={person.name} hue={person.hue} size={46} />
            <span>{person.name.split(" ")[0]}</span>
          </motion.button>
        ))}
      </div>
      <div className="chips is-three">
        {AMOUNTS.map((value) => (
          <button key={value} type="button" className={value === amount ? "chip is-on" : "chip"} onClick={() => setAmount(value)}>
            ${value}
          </button>
        ))}
      </div>
      <div className="swatches" role="group" aria-label={t().paper}>
        {WRAPS.map((w) => (
          <button key={w.name} type="button" className={w === wrap ? "swatch is-on" : "swatch"} style={{ background: w.css }} onClick={() => setWrap(w)} aria-label={w.name} aria-pressed={w === wrap} />
        ))}
      </div>
      <HoldToSend
        stage={sealed ? "sent" : "idle"}
        disabled={amount * 100 > balance}
        label={amount * 100 > balance ? t().notEnough : t().holdWrap}
        sentLabel={t().wrapped}
        onComplete={() => {
          setSealed(true)
          window.setTimeout(() => onSend(to, amount * 100), 800)
        }}
      />
    </div>
  )
}
