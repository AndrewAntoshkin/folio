import { animate } from "motion/react"
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { POINTS } from "./data"
import { buzz } from "./ui"
import { phrase, rangeName, t } from "./lang"

const HEIGHT = 124
const PAD_TOP = 14
const PAD_BOTTOM = 12
const PAD_RIGHT = 16

/** Interpolates the whole series so range switches and new transfers reshape the line. */
function useMorph(target: number[]) {
  const [values, setValues] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    const controls = animate(0, 1, {
      type: "spring",
      stiffness: 170,
      damping: 24,
      onUpdate: (t) => {
        current.current = target.map((to, i) => from[i] + (to - from[i]) * t)
        setValues(current.current)
      },
    })
    return () => controls.stop()
  }, [target])
  return values
}

export function Chart({
  data,
  active,
  onScrub,
  label,
  today,
  marks,
}: {
  data: number[]
  active: number | null
  onScrub: (index: number | null) => void
  label: (index: number) => string
  /** When set, everything after this sample is a forecast. */
  today?: number
  marks?: { index: number; up: boolean }[]
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(390)
  const scaled = useMemo(() => {
    const min = Math.min(...data)
    const span = Math.max(...data) - min || 1
    return data.map((v) => (v - min) / span)
  }, [data])
  const values = useMorph(scaled)
  const id = useId()

  useLayoutEffect(() => {
    const node = ref.current!
    const observer = new ResizeObserver(() => setWidth(node.offsetWidth))
    observer.observe(node)
    setWidth(node.offsetWidth)
    return () => observer.disconnect()
  }, [])

  const inner = width - PAD_RIGHT
  const x = (i: number) => (i / (POINTS - 1)) * inner
  const y = (v: number) => PAD_TOP + (1 - v) * (HEIGHT - PAD_TOP - PAD_BOTTOM)

  // Horizontal tangents at the midpoints keep the curve smooth without overshooting a balance.
  const line = values
    .map((v, i) => {
      if (i === 0) return `M0 ${y(v)}`
      const mid = (x(i - 1) + x(i)) / 2
      return `C${mid} ${y(values[i - 1])} ${mid} ${y(v)} ${x(i)} ${y(v)}`
    })
    .join("")

  const index = active ?? today ?? POINTS - 1
  const now = today === undefined ? width : x(today)
  const dotX = x(index)
  const dotY = y(values[index])

  const scrubTo = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect()
    const ratio = (clientX - rect.left) / ((rect.width * inner) / width)
    const next = Math.round(Math.min(1, Math.max(0, ratio)) * (POINTS - 1))
    if (next !== active) {
      buzz(3)
      onScrub(next)
    }
  }

  return (
    <div
      ref={ref}
      className={active === null ? "chart" : "chart is-scrubbing"}
      role="slider"
      tabIndex={0}
      aria-label={t().chart}
      aria-valuemin={0}
      aria-valuemax={POINTS - 1}
      aria-valuenow={index}
      aria-valuetext={label(index)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        scrubTo(e.clientX)
      }}
      onPointerMove={(e) => scrubTo(e.clientX)}
      onPointerUp={(e) => e.pointerType !== "mouse" && onScrub(null)}
      onPointerCancel={() => onScrub(null)}
      onPointerLeave={() => onScrub(null)}
      onBlur={() => onScrub(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault()
          onScrub(Math.min(POINTS - 1, Math.max(0, index + (e.key === "ArrowLeft" ? -1 : 1))))
        }
        if (e.key === "Escape") onScrub(null)
      }}
    >
      <svg width={width} height={HEIGHT} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--positive)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--positive)" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}past`}>
            <rect x="-4" y="0" width={Math.min(dotX, now) + 4} height={HEIGHT} />
          </clipPath>
          <clipPath id={`${id}ahead`}>
            <rect x={now} y="0" width={width} height={HEIGHT} />
          </clipPath>
        </defs>
        {today === undefined ? (
          <path d={line} className="chart-future" />
        ) : (
          <g clipPath={`url(#${id}ahead)`}>
            <path d={line} className="chart-forecast" />
          </g>
        )}
        <g clipPath={`url(#${id}past)`}>
          <path d={`${line}L${inner} ${HEIGHT}L0 ${HEIGHT}Z`} fill={`url(#${id}fill)`} />
          <path d={line} className="chart-line" />
        </g>
        {today !== undefined && <line className="chart-today" x1={now} x2={now} y1="0" y2={HEIGHT} />}
        {marks?.map((mark, i) => (
          <circle key={i} className={mark.up ? "chart-mark is-up" : "chart-mark"} cx={x(mark.index)} cy={y(values[mark.index])} r="3.5" />
        ))}
        <line className="chart-cursor" x1={dotX} x2={dotX} y1="0" y2={HEIGHT} />
        {active === null && <circle className="chart-pulse" cx={dotX} cy={dotY} r="5" />}
        <circle className="chart-dot" cx={dotX} cy={dotY} r="5" />
      </svg>
    </div>
  )
}
