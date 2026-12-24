import { useLayoutEffect, useRef, type ReactNode } from "react"

const SECONDS = 0.62 // one full dissolve
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
/** A repeatable random number for a cell, and optionally for a moment in its life. */
const hash = (a: number, b: number, c = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Hides a figure as dot-matrix dither. The digits break into their own pixels, a wave
 * scrambles them into a twinkling block, and revealing puts them back together.
 */
export function Pixels({ text, hidden, pitch = 4, children }: { text: string; hidden: boolean; pitch?: number; children: ReactNode }) {
  const root = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const progress = useRef(hidden ? 1 : 0) // 0 is the figure, 1 is the noise

  useLayoutEffect(() => {
    const node = root.current!
    const surface = canvas.current!
    if (!hidden && progress.current === 0) {
      node.classList.remove("is-dotted")
      return
    }
    const ink = node.firstElementChild as HTMLElement
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const style = getComputedStyle(ink)
    const width = ink.offsetWidth
    const height = ink.offsetHeight
    const bleed = 2 // spare columns each side, so the edges can fray
    const cols = Math.ceil(width / pitch) + bleed * 2
    const rows = Math.ceil(height / pitch)

    // Draw the figure one pixel per dot and read back which dots it covers.
    const sample = document.createElement("canvas")
    sample.width = cols
    sample.height = rows
    const pen = sample.getContext("2d", { willReadFrequently: true })!
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const metrics = pen.measureText(text)
    const rise = pen.measureText("0").actualBoundingBoxAscent
    pen.scale(1 / pitch, 1 / pitch)
    pen.translate(bleed * pitch, (height + rise) / 2)
    pen.scale(width / metrics.width, 1)
    pen.fillText(text, 0, 0)
    const pixels = pen.getImageData(0, 0, cols, rows).data
    const covered = (c: number, r: number) => pixels[(r * cols + c) * 4 + 3] > 96

    // The noise keeps to the band the digits occupied, give or take a ragged row.
    const top = Math.max(0, Math.floor((height - rise) / 2 / pitch) - 1)
    const bottom = Math.min(rows - 1, Math.ceil((height + rise) / 2 / pitch))

    const scale = window.devicePixelRatio || 1
    surface.width = cols * pitch * scale
    surface.height = rows * pitch * scale
    surface.style.width = `${cols * pitch}px`
    surface.style.height = `${rows * pitch}px`
    surface.style.left = `${-bleed * pitch}px`
    const paint = surface.getContext("2d")!
    paint.scale(scale, scale)
    node.classList.add("is-dotted")

    const dot = (c: number, r: number, radius: number, alpha: number) => {
      paint.globalAlpha = alpha
      paint.beginPath()
      paint.arc((c + 0.5) * pitch, (r + 0.5) * pitch, radius * pitch, 0, Math.PI * 2)
      paint.fill()
    }

    let frame = 0
    let last = performance.now()
    let painted = 0
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const before = progress.current
      progress.current = still ? Number(hidden) : clamp(before + (hidden ? dt : -dt) / SECONDS)
      const t = progress.current
      // Once settled it only needs to twinkle, not to run at full rate.
      if (before !== t || now - painted > 70) {
        painted = now
        const clock = still ? 0 : now / 1000
        paint.clearRect(0, 0, cols * pitch, rows * pitch)
        paint.fillStyle = getComputedStyle(ink).color
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            const seed = hash(c, r)
            const since = t - ((c / cols) * 0.55 + seed * 0.4) // this dot's own moment to flip
            if (since < 0 || t === 0) {
              if (covered(c, r)) dot(c, r, 0.46, 1)
              continue
            }
            if (r < top || r > bottom) continue
            if (since < 0.09 && t < 1) {
              dot(c, r, 0.52, 1) // the bright crest of the wave
              continue
            }
            // One clean grid of equal dots: solid at the heart, fraying outwards, with slow gaps passing through.
            const edge = Math.min(clamp((Math.min(c, cols - 1 - c) + 0.5) / (bleed + 7)), r === top || r === bottom ? 0.4 : 1)
            const swell = 0.2 * Math.sin(c * 0.24 - clock * 2 + r * 0.6)
            const life = Math.floor(clock * (0.7 + seed * 1.3) + seed * 9) // each dot blinks to its own beat
            if (hash(c, r, life) > 0.18 + 0.74 * edge + swell) continue
            dot(c, r, 0.4, hash(r, c, life) > 0.2 ? 1 : 0.3)
          }
        }
      }
      if (!hidden && t === 0) {
        node.classList.remove("is-dotted") // cross-fade back to real type
        return
      }
      frame = requestAnimationFrame(draw)
    }
    draw(last)
    return () => cancelAnimationFrame(frame)
  }, [hidden, text, pitch])

  return (
    <span ref={root} className="pixels">
      <span className="pixels-ink">{children}</span>
      <canvas ref={canvas} aria-hidden="true" />
    </span>
  )
}
