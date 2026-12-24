import { MERCHANTS, PHOTOS, SILHOUETTE } from "./avatars"
import { LOGOS } from "./logos"
import { MORE_CONTACTS } from "./data"
import { useEffect, useRef, type CSSProperties } from "react"

export const spring = { type: "spring", stiffness: 420, damping: 36, mass: 0.9 } as const
export const softSpring = { type: "spring", stiffness: 260, damping: 30 } as const

export function buzz(pattern: number | number[] = 8) {
  // Chrome blocks vibration before the first tap, so wait for one.
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern)
}

export function XMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

const paths = {
  send: "M7 17 17 7M8 7h9v9",
  chat: "M4 5.500h16v11H10l-4.500 3.500v-3.500H4z",
  dollar: "M12 3v18M16.500 7c-.8-1.300-2.400-2-4.500-2-2.600 0-4.300 1.300-4.300 3.300 0 4.600 9 2.700 9 7.300 0 2.100-1.900 3.400-4.700 3.400-2.200 0-4-.8-4.800-2.300",
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  split: "M12 21v-7L5 6m7 8 7-8M5 11V6h5m9 5V6h-5",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-7-3-5 0m5 0c2-4 7-3 5 0",
  cards: "M3 8h14v11H3zM7 8V5h14v11h-4M3 12h14",
  bubbles: "M9 19a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm9-7a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Zm-1 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  receive: "M17 7 7 17M16 17H7V8",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5 10 17.5 19 7",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  back: "M14.5 5 8 12l6.5 7",
  erase: "M9 5h11v14H9l-6-7 6-7Zm3.5 4.5 5 5m0-5-5 5",
  link: "M10 14a4 4 0 0 0 6 .4l2.5-2.5a4 4 0 0 0-5.7-5.7L11.5 7.5M14 10a4 4 0 0 0-6-.4l-2.500 2.500a4 4 0 0 0 5.7 5.7l1.300-1.300",
  snow: "M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 6.500l2.500-2M9.500 19.500l2.500-2 2.500 2",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-13v2m0 14v2M3 12h2m14 0h2M5.600 5.600 7 7m10 10 1.400 1.400m0-12.800L17 7M7 17l-1.400 1.400",
  moon: "M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z",
  reset: "M4 5v5h5M4.500 10a8 8 0 1 1 .3 5",
}

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Avatar({ name, hue, size = 40, brand }: { name: string; hue: number; size?: number; brand?: boolean }) {
  const photo = PHOTOS[name]
  const logo = !brand && !photo ? LOGOS[name] : undefined
  // Contacts without a photo get their initials, like anywhere else.
  const initials = !photo && MORE_CONTACTS.some((p) => p.name === name) ? name.split(" ").map((word) => word[0]).join("") : ""
  return (
    <span
      className={brand ? "avatar avatar-brand" : logo ? `avatar avatar-logo${logo.fit === "contain" ? " is-contain" : ""}` : "avatar"}
      style={{ width: size, height: size, "--hue": hue, background: logo?.bg } as CSSProperties}
      aria-hidden="true"
    >
      {brand ? (
        <XMark size={size * 0.42} />
      ) : photo ? (
        <img src={photo} alt="" draggable={false} />
      ) : logo ? (
        <img src={logo.src} alt="" draggable={false} />
      ) : initials ? (
        <span style={{ fontSize: size * 0.36 }}>{initials}</span>
      ) : (
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={MERCHANTS[name] ?? SILHOUETTE} />
        </svg>
      )}
    </span>
  )
}

const layers: { close: () => void }[] = []
window.addEventListener("keydown", (e) => e.key === "Escape" && layers.at(-1)?.close())

/** Escape closes the layer opened last, even if focus has moved or been removed. */
export function useEscape(close: () => void, active = true) {
  const latest = useRef(close)
  latest.current = close
  useEffect(() => {
    if (!active) return
    const layer = { close: () => latest.current() }
    layers.push(layer)
    return () => void layers.splice(layers.indexOf(layer), 1)
  }, [active])
}
