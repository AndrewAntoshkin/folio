import { AnimatePresence, motion } from "motion/react"
import { Icon, spring, useEscape } from "./ui"
import { phrase, rangeName, t } from "./lang"

export type Tool = "split" | "gift" | "cards" | "subscriptions"

// Top to bottom; the last one sits next to the plus button.
const toolLabel = (id: Tool) => {
  const copy = t()
  return id === "subscriptions" ? copy.subs : id === "cards" ? copy.cards : id === "gift" ? copy.gift : copy.split
}

const TOOLS: { id: Tool; icon: "split" | "gift" | "cards" | "bubbles" }[] = [
  { id: "subscriptions", icon: "bubbles" },
  { id: "cards", icon: "cards" },
  { id: "gift", icon: "gift" },
  { id: "split", icon: "split" },
]

/** A stack of pills that springs out of the plus button. */
export function ToolMenu({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (tool: Tool) => void }) {
  useEscape(onClose, open)

  return (
    <>
      <AnimatePresence>
        {open && (
          // The wrapper must stay unstyled: opacity or a mask on it would stop its layers blurring the screen.
          <motion.div className="menu-scrim" initial="closed" animate="open" exit="closed" onClick={onClose}>
            {Array.from({ length: 6 }, (_, i) => (
              <motion.span key={i} variants={{
                  closed: { opacity: 0, transition: { duration: 0.35, ease: "easeInOut" } },
                  open: { opacity: 1, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } },
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="tool-menu">
        <AnimatePresence>
          {open &&
            TOOLS.map((tool, i) => {
              const above = TOOLS.length - 1 - i // how many pills sit between it and the button
              const tucked = { opacity: 0, scale: 0.4, y: 40 + above * 58 }
              return (
                <motion.button
                  key={tool.id}
                  type="button"
                  className="tool-drop"
                  initial={tucked}
                  animate={{ opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 30, delay: above * 0.035 } }}
                  exit={{ ...tucked, transition: { duration: 0.18, ease: [0.4, 0, 1, 1], delay: i * 0.025 } }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onPick(tool.id)}
                >
                  <Icon name={tool.icon} size={22} />
                  {toolLabel(tool.id)}
                </motion.button>
              )
            })}
        </AnimatePresence>
      </div>
    </>
  )
}

export function PlusButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <motion.button type="button" className="dock-plus" whileTap={{ scale: 0.88 }} onClick={onClick} aria-expanded={open} aria-label={t().more}>
      <motion.span initial={false} animate={{ rotate: open ? 135 : 0 }} transition={spring}>
        <Icon name="plus" size={24} />
      </motion.span>
    </motion.button>
  )
}
