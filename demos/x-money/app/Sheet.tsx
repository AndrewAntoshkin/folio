import { motion, useDragControls } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"
import { Icon, spring, useEscape } from "./ui"
import { phrase, rangeName, t } from "./lang"

export function Sheet({
  title,
  onClose,
  locked,
  tall,
  children,
}: {
  title: string
  onClose: () => void
  /** Blocks dismissal while money is on its way. */
  locked?: boolean
  tall?: boolean
  children: ReactNode
}) {
  const drag = useDragControls()
  const ref = useRef<HTMLDivElement>(null)
  const close = () => !locked && onClose()
  useEscape(close)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    return () => opener?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <motion.div
        className="scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
      />
      <motion.div
        ref={ref}
        className={tall ? "sheet sheet-tall" : "sheet"}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        exit={{ y: "105%" }}
        transition={spring}
        drag={locked ? false : "y"}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.02, bottom: 0.7 }}
        onDragEnd={(_, info) => (info.offset.y > 120 || info.velocity.y > 600) && close()}
      >
        <div className="sheet-head" onPointerDown={(e) => drag.start(e)}>
          <span className="grabber" />
          <h2>{title}</h2>
          <button type="button" className="round" onClick={close} disabled={locked} aria-label={t().close}>
            <Icon name="close" size={16} />
          </button>
        </div>
        {children}
      </motion.div>
    </>
  )
}
