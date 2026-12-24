import { AnimatePresence, motion } from "motion/react"
import { useId } from "react"
import { money, type Person } from "./data"
import { GooFilter, useSize } from "./fx"
import { Avatar, Icon, spring } from "./ui"
import { phrase, rangeName, t } from "./lang"

export const UNDO_SECONDS = 5

export type IslandState =
  | { key: string; kind: "pending"; person: Person; cents: number; gift?: boolean }
  | { key: string; kind: "incoming"; person: Person; cents: number }
  | { key: string; kind: "done"; text: string }

const liquid = { type: "spring", stiffness: 260, damping: 24, mass: 0.9 } as const

/** The black pill at the top swells into notifications; the undo button pinches off it like a drop. */
export function Island({ state, framed, onUndo, onOpen }: { state: IslandState | null; framed: boolean; onUndo: () => void; onOpen: (handle: string) => void }) {
  const [ref, { width }] = useSize<HTMLDivElement>()
  const id = useId()
  const copy = t()
  const top = framed ? 7 : 6
  const rest = { attrX: width / 2 - 59, attrY: top, width: 118, height: 33, rx: 16.5 }

  const pending = state?.kind === "pending"
  const done = state?.kind === "done" ? Math.max(200, 76 + state.text.length * 7.6) : 200
  const pill = !state
    ? rest
    : pending
      ? { attrX: 10, attrY: top, width: width - 96, height: 62, rx: 31 }
      : state.kind === "incoming"
        ? { attrX: 10, attrY: top, width: width - 20, height: 62, rx: 31 }
        : { attrX: width / 2 - done / 2, attrY: top, width: done, height: 40, rx: 20 }
  const dropX = width - 41
  const dropY = top + 31

  return (
    <div ref={ref} className={framed ? "island-layer is-framed" : "island-layer"}>
      <AnimatePresence>
        {state && (
          <motion.svg key="shape" className="island-goo" width={width} height="110" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { delay: 0.3 } }} aria-hidden="true">
            <GooFilter id={id} blur={8} />
            <g filter={`url(#${id})`}>
              <motion.rect className="island-fill" initial={rest} animate={pill} exit={rest} transition={liquid} />
              <motion.circle
                className="island-fill"
                initial={{ cx: width / 2, cy: top + 17, r: 10 }}
                animate={pending ? { cx: dropX, cy: dropY, r: 31 } : { cx: width / 2, cy: top + 17, r: 10 }}
                transition={liquid}
              />
            </g>
          </motion.svg>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {state && (
          <motion.div
            key={state.key + state.kind}
            className="island-content"
            style={{ top, left: pill.attrX, width: pill.width, height: pill.height }}
            initial={{ opacity: 0, scale: 0.85, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { delay: 0.14 } }}
            exit={{ opacity: 0, filter: "blur(8px)", transition: { duration: 0.12 } }}
          >
            {state.kind === "pending" && (
              <motion.div
                className="island-row"
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={(_, info) => info.offset.y > 50 && onUndo()}
              >
                <Avatar name={state.person.name} hue={state.person.hue} size={42} />
                <span className="row-text">
                  <strong>
                    {state.gift ? copy.gifting : copy.sendingShort} {money(state.cents)}
                  </strong>
                  <span>{copy.toName(state.person.name)}</span>
                </span>
              </motion.div>
            )}
            {state.kind === "incoming" && (
              <button type="button" className="island-row" onClick={() => onOpen(state.person.handle)}>
                <Avatar name={state.person.name} hue={state.person.hue} size={42} />
                <span className="row-text">
                  <strong>{state.person.name}</strong>
                  <span>{copy.sentYou}</span>
                </span>
                <b>+{money(state.cents)}</b>
              </button>
            )}
            {state.kind === "done" && (
              <span className="island-row island-done">
                <Icon name="check" size={17} />
                {state.text}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pending && (
          <motion.button
            type="button"
            className="island-undo"
            style={{ left: dropX - 31, top: dropY - 31 }}
            initial={{ opacity: 0, x: -(dropX - width / 2) }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={spring}
            whileTap={{ scale: 0.86 }}
            onClick={onUndo}
            aria-label={copy.undoTransfer}
          >
            <svg width="62" height="62" viewBox="0 0 62 62" aria-hidden="true">
              <motion.circle
                key={state.key}
                cx="31"
                cy="31"
                r="26"
                fill="none"
                stroke="var(--blue)"
                strokeWidth="3"
                strokeLinecap="round"
                transform="rotate(-90 31 31)"
                initial={{ pathLength: 1 }}
                animate={{ pathLength: 0 }}
                transition={{ duration: UNDO_SECONDS, ease: "linear" }}
              />
            </svg>
            <span>{copy.undo}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
