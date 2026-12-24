import { AnimatePresence, motion } from "motion/react"
import { useEffect, useId, useRef, useState } from "react"
import { money, shortMoney } from "./data"
import type { Subscription } from "./forecast"
import { GooFilter, useSize } from "./fx"
import { Odometer } from "./Odometer"
import { ToolPage } from "./ToolPage"
import { buzz, Icon } from "./ui"
import { phrase, rangeName, t } from "./lang"

type Body = { x: number; y: number; vx: number; vy: number; r: number; eaten: number; flung: number }

const radius = (cents: number) => 20 + Math.sqrt(cents) * 0.68

// The half-circle on the bottom edge that swallows subscriptions.
const POOL = 88
const GROWN = 116
const NEAR = 33 // how close an orb's edge gets before the pool starts reaching for it
const ARM = 12 // closer than this, letting go cancels
const REACH = 48

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** A half-disc whose rim can stretch towards one direction like a tongue of liquid. */
function poolPath(cx: number, cy: number, r: number, reach: number, angle: number) {
  const steps = 56
  let d = ""
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI + (Math.PI * i) / steps
    const bulge = reach * Math.exp(-(((a - angle) / 0.34) ** 2)) * Math.min(1, Math.sin((Math.PI * i) / steps) * 2.5)
    const length = r + bulge
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * length).toFixed(1)} ${(cy + Math.sin(a) * length).toFixed(1)}`
  }
  // Run well below the edge so the goo blur cannot thin the flat side.
  return `${d}L${cx + r} ${cy + 40}L${cx - r} ${cy + 40}Z`
}

/** A small physics world: bigger bills are bigger orbs, and the pool at the bottom swallows them. */
export function Bubbles({ subscriptions, cancelled, onClose, onCancel, onRestore }: { subscriptions: Subscription[]; cancelled: Subscription[]; onClose: () => void; onCancel: (id: string) => void; onRestore: (id: string) => void }) {
  const [ref, size] = useSize<HTMLDivElement>({ width: 390, height: 600 })
  const [armed, setArmed] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const id = useId()
  const bodies = useRef(new Map<string, Body>())
  const orbs = useRef(new Map<string, HTMLButtonElement>())
  const blobs = useRef(new Map<string, SVGCircleElement>())
  const pool = useRef<SVGPathElement>(null)
  const collar = useRef<SVGCircleElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const shape = useRef({ r: POOL, vr: 0, reach: 0, vreach: 0, angle: -Math.PI / 2 })
  const held = useRef<{ id: string; dx: number; dy: number; lastX: number; lastY: number; moved: number } | null>(null)

  const hx = size.width / 2
  const live = useRef({ subscriptions, hx, width: size.width, height: size.height, onCancel })
  live.current = { subscriptions, hx, width: size.width, height: size.height, onCancel }

  useEffect(() => {
    let frame = 0
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    const step = () => {
      const { subscriptions, hx, width, height } = live.current
      const list: [string, Body][] = []
      subscriptions.forEach((s, i) => {
        let body = bodies.current.get(s.id)
        if (!body) {
          const angle = i * 2.4
          body = { x: width / 2 + Math.cos(angle) * 150, y: height * 0.42 + Math.sin(angle) * 190, vx: 0, vy: 0, r: radius(s.cents), eaten: 0, flung: 0 }
          bodies.current.set(s.id, body)
        }
        list.push([s.id, body])
      })

      for (const [key, b] of list) {
        if (held.current?.id === key) continue
        if (b.eaten) {
          b.eaten += 0.055
          b.x += (hx - b.x) * 0.18
          b.y += (height - 34 - b.y) * 0.18
          continue
        }
        // A gentle pull towards the middle, plus a slow drift so the field never looks frozen.
        const t = performance.now() / 1000 + b.r
        b.vx += (width / 2 - b.x) * 0.0012 + (calm ? 0 : Math.cos(t * 0.8) * 0.018)
        b.vy += (height * 0.4 - b.y) * 0.0009 + (calm ? 0 : Math.sin(t) * 0.018)
        b.vx *= 0.94
        b.vy *= 0.94
        b.x += b.vx
        b.y += b.vy
        // An orb you flung counts; one that merely got bumped bounces off the rim.
        b.flung = Math.max(0, b.flung - 1)
        const away = Math.hypot(hx - b.x, height - b.y) || 1
        if (b.flung && away < POOL + b.r * 0.3) b.eaten = 0.01
        else if (!b.flung && away < POOL + b.r + 10) {
          const push = ((POOL + b.r + 10 - away) / away) * 0.2
          b.x -= (hx - b.x) * push
          b.y -= (height - b.y) * push
        }
      }

      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const [ak, a] = list[i]
          const [bk, b] = list[j]
          if (a.eaten || b.eaten) continue
          const dx = b.x - a.x
          const dy = b.y - a.y
          const gap = Math.hypot(dx, dy) || 1
          const overlap = a.r + b.r + 5 - gap
          if (overlap <= 0) continue
          const nx = dx / gap
          const ny = dy / gap
          const aHeld = held.current?.id === ak
          const bHeld = held.current?.id === bk
          const share = aHeld ? 0 : bHeld ? 1 : b.r / (a.r + b.r)
          a.x -= nx * overlap * share * 0.6
          a.y -= ny * overlap * share * 0.6
          b.x += nx * overlap * (1 - share) * 0.6
          b.y += ny * overlap * (1 - share) * 0.6
          if (!aHeld) {
            a.vx -= nx * overlap * 0.03
            a.vy -= ny * overlap * 0.03
          }
          if (!bHeld) {
            b.vx += nx * overlap * 0.03
            b.vy += ny * overlap * 0.03
          }
        }
      }

      // The pool watches the orb in your hand, or the one it is in the middle of swallowing.
      const target = (held.current && bodies.current.get(held.current.id)) || list.find(([, b]) => b.eaten)?.[1]
      const distance = target ? Math.hypot(target.x - hx, target.y - height) : Infinity
      const gap = target ? distance - target.r - POOL : Infinity
      const near = target ? (target.eaten ? 1 : clamp((NEAR - gap) / NEAR, 0, 1)) : 0

      const s = shape.current
      const wantR = POOL + (GROWN - POOL) * near
      const wantReach = target && near ? clamp(distance - wantR - target.r * 0.6, 0, REACH) * Math.min(1, near * 2) : 0
      s.vr = (s.vr + (wantR - s.r) * 0.2) * 0.68
      s.r += s.vr
      s.vreach = (s.vreach + (wantReach - s.reach) * 0.24) * 0.66
      s.reach += s.vreach
      if (target) s.angle += (clamp(Math.atan2(target.y - height, target.x - hx), -Math.PI + 0.35, -0.35) - s.angle) * 0.4

      pool.current?.setAttribute("d", poolPath(hx, height, s.r, s.reach, s.angle))
      pool.current?.style.setProperty("--p", near.toFixed(3))
      collar.current?.style.setProperty("--p", near.toFixed(3))
      // A hidden drop under the orb gives the goo something to grab, which draws the neck.
      const scale = target ? Math.max(0, 1 - target.eaten) : 0
      collar.current?.setAttribute("cx", String(target?.x ?? hx))
      collar.current?.setAttribute("cy", String(target?.y ?? height))
      collar.current?.setAttribute("r", String(target ? Math.max(0, target.r - 3) * Math.min(1, near * 1.5) * scale : 0))
      if (label.current) {
        label.current.style.top = `${height - s.r * 0.46}px`
        label.current.style.setProperty("--p", near.toFixed(3))
      }
      setArmed(gap <= ARM && !!held.current)

      for (const [key, b] of list) {
        if (!b.eaten) {
          b.x = clamp(b.x, b.r, width - b.r)
          b.y = clamp(b.y, b.r, height - b.r)
        }
        const size = b.r * Math.max(0, 1 - b.eaten) * (held.current?.id === key ? 1.06 : 1)
        const blob = blobs.current.get(key)
        blob?.setAttribute("cx", b.x.toFixed(1))
        blob?.setAttribute("cy", b.y.toFixed(1))
        blob?.setAttribute("r", size.toFixed(1))
        const orb = orbs.current.get(key)
        if (orb) {
          const inHand = held.current?.id === key
          orb.dataset.held = String(inHand)
          orb.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) scale(${Math.max(0, 1 - b.eaten) * (inHand ? 1.06 : 1)})`
        }
        if (b.eaten >= 1) {
          bodies.current.delete(key)
          s.vr += 9 // gulp
          buzz([14, 40, 14])
          live.current.onCancel(key)
        }
      }

      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  const total = subscriptions.reduce((sum, s) => sum + s.cents, 0)
  const saved = cancelled.reduce((sum, s) => sum + s.cents, 0)
  const chosen = subscriptions.find((s) => s.id === picked)

  const eat = (key: string) => {
    const body = bodies.current.get(key)
    if (body) body.eaten = 0.01
    setPicked(null)
  }

  return (
    <ToolPage title={t().subscriptions} onClose={onClose}>
      <div className="subs-total">
        <Odometer cents={total} />
        <span>
          {t().month}{saved > 0 && <b>{t().yearSaved(money(saved * 12))}</b>}
        </span>
      </div>
      <div ref={ref} className="subs-stage">
        <svg width={size.width} height={size.height} aria-hidden="true">
          <GooFilter id={id} blur={9} />
          <g filter={`url(#${id})`}>
            <path ref={pool} className="pool" />
            <circle ref={collar} className="pool" r="0" />
          </g>
          <g filter={`url(#${id})`}>
            {subscriptions.map((s) => (
              <circle key={s.id} ref={(node) => void (node ? blobs.current.set(s.id, node) : blobs.current.delete(s.id))} fill={s.color} />
            ))}
          </g>
        </svg>

        <span ref={label} className={armed ? "pool-label is-armed" : "pool-label"} style={{ left: hx }} aria-hidden="true">
          {armed ? t().letGo : t().drop}
        </span>

        {subscriptions.map((s) => (
          <button
            key={s.id}
            ref={(node) => void (node ? orbs.current.set(s.id, node) : orbs.current.delete(s.id))}
            type="button"
            className={picked === s.id ? "orb is-picked" : "orb"}
            style={{ width: radius(s.cents) * 2, height: radius(s.cents) * 2 }}
            aria-label={t().perMonth(s.name, money(s.cents))}
            onPointerDown={(e) => {
              const body = bodies.current.get(s.id)!
              const frame = ref.current!.getBoundingClientRect()
              e.currentTarget.setPointerCapture(e.pointerId)
              held.current = { id: s.id, dx: body.x - (e.clientX - frame.left), dy: body.y - (e.clientY - frame.top), lastX: e.clientX, lastY: e.clientY, moved: 0 }
            }}
            onPointerMove={(e) => {
              const grip = held.current
              if (grip?.id !== s.id) return
              const body = bodies.current.get(s.id)!
              const frame = ref.current!.getBoundingClientRect()
              body.vx = (e.clientX - grip.lastX) * 0.9
              body.vy = (e.clientY - grip.lastY) * 0.9
              grip.moved += Math.abs(e.clientX - grip.lastX) + Math.abs(e.clientY - grip.lastY)
              grip.lastX = e.clientX
              grip.lastY = e.clientY
              body.x = e.clientX - frame.left + grip.dx
              body.y = e.clientY - frame.top + grip.dy
            }}
            onPointerUp={() => {
              const grip = held.current
              held.current = null
              if (!grip) return
              const body = bodies.current.get(s.id)!
              if (grip.moved < 6) setPicked((current) => (current === s.id ? null : s.id))
              else if (Math.hypot(live.current.hx - body.x, live.current.height - body.y) - body.r - POOL <= ARM) eat(s.id)
              else if (Math.hypot(body.vx, body.vy) > 7) body.flung = 45
            }}
            onPointerCancel={() => (held.current = null)}
            onClick={(e) => e.detail === 0 && setPicked(s.id)}
          >
            <strong>{s.name}</strong>
            <span>{shortMoney(s.cents)}</span>
          </button>
        ))}

        <AnimatePresence>
          {chosen ? (
            <motion.div key="picked" className="subs-bar" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
              <span>
                {t().nextCharge(chosen.name, chosen.day)}
              </span>
              <button type="button" onClick={() => eat(chosen.id)}>
                {t().cancelIt}
              </button>
            </motion.div>
          ) : (
            cancelled.length > 0 && (
              <motion.div key="undo" className="subs-bar" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
                <span>{t().cancelled(cancelled.at(-1)!.name)}</span>
                <button type="button" onClick={() => onRestore(cancelled.at(-1)!.id)}>
                  <Icon name="reset" size={14} /> {t().restore}
                </button>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </ToolPage>
  )
}
