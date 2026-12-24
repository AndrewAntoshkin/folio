import { AnimatePresence, motion } from "motion/react"
import qrcode from "qrcode-generator"
import { useEffect, useRef, useState } from "react"
import { DEMO_URL, MY_HANDLE } from "./data"
import { Sheet } from "./Sheet"
import { Avatar, buzz, Icon, spring } from "./ui"
import { phrase, rangeName, t } from "./lang"

// A real, scannable code: rounded dots, with the middle left clear for the mark.
function qrPath() {
  const qr = qrcode(0, "H")
  qr.addData(DEMO_URL)
  qr.make()
  const size = qr.getModuleCount()
  const finder = (r: number, c: number) => (r < 7 && (c < 7 || c >= size - 7)) || (r >= size - 7 && c < 7)
  const centre = (n: number) => Math.abs(n - (size - 1) / 2) < 4
  let dots = ""
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++)
      if (qr.isDark(r, c) && !finder(r, c) && !(centre(r) && centre(c)))
        dots += `M${c + 0.5} ${r}a.5.5 0 1 1-.01 0Z`
  return { size, dots, eyes: [[0, 0], [size - 7, 0], [0, size - 7]] }
}

const QR = qrPath()

export function Receive({ onClose, onRequest }: { onClose: () => void; onRequest: () => void }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copyLink = async () => {
    buzz()
    try {
      await navigator.clipboard.writeText(DEMO_URL)
      setCopied("yes")
    } catch {
      setCopied("failed")
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(null), 2200)
  }

  return (
    <Sheet title={t().receiveMoney} onClose={onClose}>
      <div className="receive">
        <motion.div className="qr" initial={{ scale: 0.86, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: 0.08 }}>
          <svg viewBox={`0 0 ${QR.size} ${QR.size}`} role="img" aria-label={t().qr}>
            <path d={QR.dots} fill="#000" />
            {QR.eyes.map(([x, y]) => (
              <g key={`${x}-${y}`} fill="none" stroke="#000">
                <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.8" strokeWidth="1" />
                <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.9" fill="#000" stroke="none" />
              </g>
            ))}
          </svg>
          <span className="qr-mark">
            <Avatar name="Andrew Antoshkin" hue={205} size={46} />
          </span>
        </motion.div>
        <p className="receive-handle">@{MY_HANDLE}</p>
        <p className="hint">{t().scan}</p>
        <motion.button type="button" className={copied === "yes" ? "wide is-done" : "wide"} whileTap={{ scale: 0.97 }} transition={spring} onClick={copyLink}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={copied ?? "copy"}
              initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
              transition={{ duration: 0.2 }}
            >
              <Icon name={copied === "yes" ? "check" : "link"} size={18} />
              {copied === "yes" ? t().copied : copied === "failed" ? t().copyFail : t().copyLink}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <motion.button type="button" className="wide wide-quiet" whileTap={{ scale: 0.97 }} transition={spring} onClick={onRequest}>
          {t().requestMoney}
        </motion.button>
      </div>
    </Sheet>
  )
}
