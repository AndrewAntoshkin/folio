import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { useSize } from "./fx"
import { createGoo } from "./goo"
import { buzz } from "./ui"

const R = 12 // the thumb centre travels this far in from either end
const CY = 16
const RISE = 38
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Past either end the thumb gives like rubber, up to 18px. */
const rubber = (x: number, min: number, max: number) =>
  x < min ? min - (1 - 1 / (((min - x) * 0.55) / 18 + 1)) * 18 : x > max ? max + (1 - 1 / (((x - max) * 0.55) / 18 + 1)) * 18 : x

/**
 * The Jelly Slider from UI Lab: the thumb stretches with its speed and a value drop peels off it
 * like liquid. It moves over a list of values, so small amounts get as much room as large ones.
 */
export function JellySlider({ steps, value, label, format, onChange }: { steps: number[]; value: number; label: string; format: (value: number) => string; onChange: (value: number) => void }) {
  const [ref, size] = useSize<HTMLDivElement>({ width: 350, height: 32 })
  const [dragging, setDragging] = useState(false)
  const [keyed, setKeyed] = useState(false)
  const reduced = useReducedMotion()
  const span = Math.max(size.width - 2 * R, 1)
  const index = Math.max(0, steps.indexOf(value))
  const rest = R + (index / (steps.length - 1)) * span
  const up = dragging || keyed

  const x = useMotionValue(rest)
  const speed = useVelocity(x)
  const lag = useSpring(x, { stiffness: 260, damping: 18 }) // the drop trails behind, so it leans
  const lift = useSpring(0, { stiffness: 420, damping: 22 })
  const press = useSpring(1, { stiffness: 520, damping: 16 })
  useEffect(() => {
    lift.set(up ? 1 : 0)
    press.set(dragging ? 1.16 : 1)
  }, [up, dragging])

  const width = useRef(0)
  useEffect(() => {
    if (dragging) return
    // A pill or a key glides there; a resize just puts it in place.
    if (width.current !== size.width || reduced) x.jump(rest)
    else animate(x, rest, { type: "spring", stiffness: 300, damping: 18 })
    width.current = size.width
  }, [rest, size.width, dragging])

  const stretch = useTransform(speed, (v) => (reduced ? 1 : 1 + Math.min(Math.abs(v) / 2400, 0.4)))
  const rx = useTransform(() => 14 * stretch.get() * press.get())
  const ry = useTransform(() => (14 * press.get()) / stretch.get())
  const dropY = useTransform(lift, (l) => CY - RISE * l)
  const dropR = useTransform(lift, (l) => 18 * Math.max(0, 0.5 + 0.5 * l))
  const inkX = useTransform(lag, (v) => v - 22)
  const inkY = useTransform(lift, (l) => CY - RISE * l - 18)
  const tilt = useTransform(() => clamp((lag.get() - x.get()) * 0.9, -28, 28))
  const inkScale = useTransform(lift, (l) => Math.max(0, 0.5 + 0.5 * l))
  const inkShown = useTransform(lift, [0.4, 0.9], [0, 1])
  const fill = useTransform(x, (v) => clamp(v, 0, size.width) * clamp((v - R) / R, 0, 1))

  // The thumb and its drop are one liquid, so both are painted together on the graphics chip.
  const canvas = useRef<HTMLCanvasElement>(null)
  const goo = useRef<ReturnType<typeof createGoo> | null>(null)
  const painted = useRef("")
  useEffect(() => {
    const made = createGoo(canvas.current!)
    goo.current = made
    painted.current = ""
    return made.release
  }, [])
  useAnimationFrame(() => {
    const color = getComputedStyle(canvas.current!).color
    const drops = [
      { x: lag.get(), y: dropY.get(), r: dropR.get(), color },
      { x: x.get(), y: CY, r: rx.get(), ry: ry.get(), color },
    ]
    const key = `${size.width} ${color} ${drops.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)},${d.r.toFixed(1)}`).join(" ")} ${ry.get().toFixed(1)}`
    if (!goo.current || key === painted.current) return
    painted.current = key
    goo.current.paint({ width: size.width, height: 34, sigma: 8, drops, top: 48, side: 36 })
  })

  const pick = (i: number) => {
    const next = steps[clamp(i, 0, steps.length - 1)]
    if (next === value) return
    buzz(4)
    onChange(next)
  }
  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    // The phone may be scaled down to fit the window, so convert to its own pixels.
    const local = rubber((e.clientX - box.left) * (e.currentTarget.offsetWidth / box.width), R, size.width - R)
    if (reduced) x.jump(local)
    else animate(x, local, { type: "spring", stiffness: 900, damping: 50 })
    pick(Math.round(clamp((local - R) / span, 0, 1) * (steps.length - 1)))
  }
  const release = () => setDragging(false)

  return (
    <div
      ref={ref}
      className="jelly"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={steps[0]}
      aria-valuemax={steps.at(-1)}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDragging(true)
        setKeyed(false)
        follow(e)
      }}
      onPointerMove={(e) => dragging && follow(e)}
      onPointerUp={release}
      onPointerCancel={release}
      onBlur={() => setKeyed(false)}
      onKeyDown={(e) => {
        const to = { ArrowRight: index + 1, ArrowUp: index + 1, ArrowLeft: index - 1, ArrowDown: index - 1, PageUp: index + 4, PageDown: index - 4, Home: 0, End: steps.length - 1 }[e.key]
        if (to === undefined) return
        e.preventDefault()
        setKeyed(true)
        pick(to)
      }}
    >
      <div className="jelly-track">
        <motion.div className="jelly-fill" style={{ width: fill }} />
      </div>
      <canvas ref={canvas} className="goo-canvas jelly-goo" aria-hidden="true" />
      <motion.span className="jelly-ink" style={{ x: inkX, y: inkY, rotate: tilt, scale: inkScale, opacity: inkShown }} aria-hidden="true">
        {format(value)}
      </motion.span>
      <div className="jelly-marks" aria-hidden="true">
        {steps.map((step, i) => (
          <i key={step} className={i <= index && index > 0 ? "is-on" : undefined} style={{ left: `calc(${R}px + (100% - ${2 * R}px) * ${i / (steps.length - 1)})` }} />
        ))}
      </div>
    </div>
  )
}
