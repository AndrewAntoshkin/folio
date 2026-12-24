import { animate, AnimatePresence, motion, useAnimate, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { buzz, Icon, spring } from "./ui"
import { phrase, rangeName, t } from "./lang"

const HOLD_SECONDS = 1.05

export type SendStage = "idle" | "sending" | "sent"

export function HoldToSend({
  stage,
  disabled,
  label,
  sentLabel,
  instant,
  onComplete,
}: {
  stage: SendStage
  disabled: boolean
  label: string
  sentLabel: string
  /** Asking for money is harmless, so a tap is enough. */
  instant?: boolean
  onComplete: () => void
}) {
  const progress = useMotionValue(0)
  const clip = useTransform(progress, (p) => `inset(0 ${(1 - p) * 100}% 0 0)`)
  const controls = useRef<ReturnType<typeof animate>>(null)
  const [holding, setHolding] = useState(false)
  const [nudge, setNudge] = useState(false)
  const [wrap, shake] = useAnimate<HTMLDivElement>()
  const reduced = useReducedMotion()

  useEffect(() => () => controls.current?.stop(), [])
  // The amount can change mid-hold, so completion reads the newest handler.
  const complete = useRef(onComplete)
  complete.current = onComplete

  const start = () => {
    if (instant || disabled || stage !== "idle" || holding) return
    setHolding(true)
    setNudge(false)
    buzz()
    controls.current?.stop()
    controls.current = animate(progress, 1, {
      duration: HOLD_SECONDS * (1 - progress.get()),
      ease: "linear",
      onComplete: () => {
        setHolding(false)
        buzz([12, 50, 24])
        complete.current()
      },
    })
  }

  const release = () => {
    if (!holding) return
    setHolding(false)
    // A quick tap means the gesture isn't understood yet.
    if (progress.get() < 0.25) {
      setNudge(true)
      if (!reduced) shake(wrap.current, { x: [0, -9, 8, -5, 3, 0] }, { duration: 0.4 })
    }
    controls.current?.stop()
    controls.current = animate(progress, 0, spring)
  }

  const copy = t()
  const text = holding ? copy.keepHolding : nudge && !disabled ? copy.pressHold : label
  const busy = stage !== "idle"

  return (
    <div ref={wrap} className="hold-wrap">
      <motion.button
        type="button"
        className={`hold is-${stage}`}
        disabled={disabled}
        aria-disabled={busy}
        initial={false}
        animate={{
          width: stage === "sending" ? "52%" : "100%",
          scale: holding ? 0.97 : 1,
        }}
        transition={spring}
        onClick={() => instant && stage === "idle" && onComplete()}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          start()
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (!instant && (e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault()
            start()
          }
        }}
        onKeyUp={(e) => (e.key === " " || e.key === "Enter") && release()}
        onBlur={release}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={busy ? stage : "idle"}
            className="hold-label"
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
            transition={{ duration: 0.22 }}
          >
            {stage === "sending" && (
              <>
                <span className="spinner" /> {copy.sending}
              </>
            )}
            {stage === "sent" && (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <motion.path
                    d="M5 12.5 10 17.5 19 7"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.12, duration: 0.3 }}
                  />
                </svg>
                {sentLabel}
              </>
            )}
            {stage === "idle" && (
              <>
                <Icon name={instant ? "receive" : "send"} size={18} />
                {text}
              </>
            )}
          </motion.span>
        </AnimatePresence>
        {!busy && !instant && (
          <motion.span className="hold-fill" style={{ clipPath: clip }} aria-hidden="true">
            <span className="hold-label">
              <Icon name="send" size={18} />
              {text}
            </span>
          </motion.span>
        )}
      </motion.button>
      <span className="sr-only" role="status">
        {stage === "sending" ? copy.sendingShort : stage === "sent" ? sentLabel : ""}
      </span>
    </div>
  )
}
