import { useLayoutEffect, useRef, useState } from "react"

/** Metaball filter. Lives inside SVG so it renders the same in every engine; keep text outside it. */
export function GooFilter({ id, blur = 9 }: { id: string; blur?: number }) {
  return (
    <defs>
      <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
      </filter>
    </defs>
  )
}

export function useSize<T extends HTMLElement>(initial = { width: 390, height: 700 }) {
  const ref = useRef<T>(null)
  const [size, setSize] = useState(initial)
  useLayoutEffect(() => {
    const node = ref.current!
    const read = () => setSize({ width: node.offsetWidth, height: node.offsetHeight })
    const observer = new ResizeObserver(read)
    observer.observe(node)
    read()
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}
