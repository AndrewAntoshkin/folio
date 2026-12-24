import { motion, useDragControls } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"
import { money, type Activity } from "./data"
import { Icon, spring, useEscape } from "./ui"
import { locale, phrase, t } from "./lang"

function details(item: Activity) {
  const copy = t()
  const when = new Date(item.at).toLocaleString(locale(), { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
  const rows: [string, string][] = [
    [copy.status, copy.completed],
    [copy.date, when],
    [item.cents > 0 ? copy.addedTo : copy.paidWith, item.method === "card" ? copy.cardMask : copy.balanceName],
  ]
  if (item.method === "card") rows.push([copy.cashBack, money(Math.round(Math.abs(item.cents) * 0.03))])
  else rows.push([copy.note, phrase(item.note)])
  return rows
}

/** Transaction details rise as a bottom sheet and can be dragged away. */
export function Receipt({
  item,
  line,
  onClose,
  onRepeat,
  onMessage,
  onSplit,
}: {
  item: Activity
  line: ReactNode
  onClose: () => void
  /** Without these the sheet is details only, as when opened from a split. */
  onRepeat?: (item: Activity) => void
  onMessage?: (handle: string) => void
  onSplit?: (item: Activity) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useDragControls()
  useEscape(onClose)
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    return () => opener?.focus({ preventScroll: true })
  }, [])

  const actions = item.handle && onRepeat && onMessage ? "transfer" : item.method === "card" && onSplit ? "card" : null

  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        ref={ref}
        className="sheet receipt"
        role="dialog"
        aria-modal="true"
        aria-label={t().receipt(phrase(item.title))}
        tabIndex={-1}
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        exit={{ y: "105%" }}
        transition={spring}
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.02, bottom: 0.7 }}
        onDragEnd={(_, info) => (info.offset.y > 120 || info.velocity.y > 600) && onClose()}
      >
        <div className="receipt-head" onPointerDown={(e) => drag.start(e)}>
          <span className="grabber" />
          <div className="receipt-line">{line}</div>
          <button type="button" className="round" onClick={onClose} aria-label={t().close}>
            <Icon name="close" size={16} />
          </button>
        </div>
        <strong className={item.cents > 0 ? "receipt-amount is-in" : "receipt-amount"}>
          {item.cents > 0 ? "+" : "−"}
          {money(item.cents)}
        </strong>
        <div className="receipt-body">
          <dl>
            {details(item).map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {actions === "transfer" && (
            <div className="receipt-actions">
              <button type="button" onClick={() => onMessage!(item.handle!)}>
                {t().message}
              </button>
              <button type="button" className="is-primary" onClick={() => onRepeat!(item)}>
                {item.cents < 0 ? t().sendAgain : t().sendMoney}
              </button>
            </div>
          )}
          {actions === "card" && (
            <div className="receipt-actions">
              <button type="button" className="is-primary is-wide" onClick={() => onSplit!(item)}>
                {t().splitIt}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </>
  )
}
