import { motion } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"
import { Icon, useEscape } from "./ui"
import { phrase, rangeName, t } from "./lang"

/** Full-screen tool that floods out from the plus button. */
export function ToolPage({ title, subtitle, onClose, children }: { title: string; subtitle?: ReactNode; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEscape(onClose)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <motion.div
      ref={ref}
      className="tool-page"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      initial={{ clipPath: "circle(3% at 88% 95%)" }}
      animate={{ clipPath: "circle(150% at 88% 95%)", transitionEnd: { clipPath: "none" } }}
      exit={{ clipPath: ["circle(150% at 88% 95%)", "circle(0% at 88% 95%)"] }}
      transition={{ duration: 0.55, ease: [0.65, 0, 0.25, 1] }}
    >
      <header className="tool-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" className="round" onClick={onClose} aria-label={t().close}>
          <Icon name="close" size={16} />
        </button>
      </header>
      {children}
    </motion.div>
  )
}
