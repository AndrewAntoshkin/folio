import { AnimatePresence, motion } from "motion/react"
import { signed } from "./data"

const roll = { type: "spring", stiffness: 210, damping: 28, mass: 0.8 } as const
const quick = { type: "spring", stiffness: 700, damping: 52 } as const

/** Money where every digit is a reel. Columns are keyed from the right so they keep their place. */
export function Odometer({ cents, fast }: { cents: number; fast?: boolean }) {
  const chars = signed(cents).split("")
  return (
    <span className="odometer" role="img" aria-label={signed(cents)}>
      <AnimatePresence initial={false} mode="popLayout">
        {chars.map((char, i) => {
          const key = chars.length - i
          return (
            <motion.span
              key={/\d/.test(char) ? `d${key}` : `${char}${key}`}
              className="odo-col"
              aria-hidden="true"
              initial={{ opacity: 0, y: "-0.4em" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "0.4em" }}
              transition={fast ? quick : roll}
            >
              {/\d/.test(char) ? (
                <>
                  <span className="odo-ghost">0</span>
                  <motion.span
                    className="odo-reel"
                    initial={false}
                    animate={{ y: `${-Number(char) * 10}%` }}
                    transition={fast ? quick : { ...roll, delay: Math.min(key, 5) * 0.035 }}
                  >
                    {"0123456789".split("").map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </motion.span>
                </>
              ) : (
                char
              )}
            </motion.span>
          )
        })}
      </AnimatePresence>
    </span>
  )
}
