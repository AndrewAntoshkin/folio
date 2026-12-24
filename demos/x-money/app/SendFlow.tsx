import { AnimatePresence, LayoutGroup, motion, useAnimate, useReducedMotion } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { findPeople, money, MORE_CONTACTS, MY_HANDLE, PEOPLE, shortMoney, type Person } from "./data"
import { HoldToSend, type SendStage } from "./HoldToSend"
import { Pixels } from "./Pixels"
import { Sheet } from "./Sheet"
import { Avatar, buzz, Icon, softSpring, spring } from "./ui"
import { locale, t } from "./lang"

const CHIPS = [10, 25, 50, 100]
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "erase"]

/** Returns the next amount string, or null when the key would make it invalid. */
function type(amount: string, key: string) {
  if (key === "erase") return amount.slice(0, -1)
  if (key === ".") return amount.includes(".") ? null : `${amount || "0"}.`
  if (amount === "0") return key === "0" ? null : key
  const [whole, fraction] = amount.split(".")
  if (fraction !== undefined) return fraction.length < 2 ? amount + key : null
  return whole.length < 5 ? amount + key : null
}

export type Draft = {
  mode: "send" | "request"
  person?: Person
  cents?: number
  note?: string
  /** Set when paying a request from a conversation. */
  requestId?: string
}

export function SendFlow({
  draft,
  balance,
  hidden,
  onClose,
  onDone,
}: {
  draft: Draft
  balance: number
  hidden: boolean
  onClose: () => void
  onDone: (person: Person, cents: number, note: string) => void
}) {
  const asking = draft.mode === "request"
  const [person, setPerson] = useState<Person | null>(draft.person ?? null)
  const [amount, setAmount] = useState(() => (draft.cents ? (draft.cents / 100).toFixed(draft.cents % 100 ? 2 : 0) : ""))
  const [note, setNote] = useState(draft.note ?? "")
  const [stage, setStage] = useState<SendStage>("idle")
  const [refused, setRefused] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const cents = Math.round(Number(amount || 0) * 100)
  const tooMuch = !asking && cents > balance
  const locked = stage !== "idle"

  const press = (key: string) => {
    if (locked) return
    setAmount((current) => {
      const next = type(current, key)
      if (next === null) {
        setRefused((n) => n + 1)
        return current
      }
      return next
    })
    buzz()
  }

  useEffect(() => {
    if (!person) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT" || e.metaKey || e.ctrlKey) return
      if (/^[0-9.]$/.test(e.key)) press(e.key)
      else if (e.key === ",") press(".")
      else if (e.key === "Backspace") press("erase")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const send = () => {
    if (!person) return
    // Sending hands over to the island's undo window; a request is confirmed right here.
    setStage(asking ? "sending" : "sent")
    timers.current = [
      window.setTimeout(() => setStage("sent"), asking ? 500 : 0),
      window.setTimeout(() => onDone(person, cents, note.trim()), asking ? 1400 : 520),
    ]
  }

  return (
    <Sheet title={asking ? (person ? t().requestMoney : t().requestFrom) : person ? t().sendMoney : t().sendTo} onClose={onClose} locked={locked} tall>
      <LayoutGroup>
        {!person ? (
          <Recipients onPick={setPerson} />
        ) : (
          <div className="compose">
            <motion.button
              layoutId={`person-${person.handle}`}
              className="chip-person"
              type="button"
              disabled={locked}
              onClick={() => setPerson(null)}
              transition={spring}
              aria-label={asking ? t().requesting(person.handle) : t().sendingTo(person.handle)}
            >
              <motion.span layoutId={`avatar-${person.handle}`}>
                <Avatar name={person.name} hue={person.hue} size={28} />
              </motion.span>
              <motion.span layout="position">@{person.handle}</motion.span>
              <span className="chip-change">{t().change}</span>
            </motion.button>

            <Amount amount={amount} tooMuch={tooMuch} refused={refused} />

            <p className={tooMuch ? "available is-error" : "available"} aria-live="polite">
              {asking ? (
                t().inMessages
              ) : tooMuch ? (
                t().overBalance(hidden ? "" : money(balance))
              ) : (
                <>
                  <Pixels text={money(balance)} hidden={hidden} pitch={2.5}>
                    {money(balance)}
                  </Pixels>
                  {t().available("")}
                </>
              )}
            </p>

            <motion.div className="compose-controls" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={softSpring}>
              <div className="chips">
                {CHIPS.map((value) => (
                  <motion.button
                    key={value}
                    type="button"
                    className={amount === String(value) ? "chip is-on" : "chip"}
                    whileTap={{ scale: 0.92 }}
                    disabled={locked}
                    onClick={() => {
                      buzz()
                      setAmount(String(value))
                    }}
                  >
                    ${value}
                  </motion.button>
                ))}
              </div>

              <input
                className="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                placeholder={t().forWhat}
                aria-label={t().note}
                maxLength={60}
                disabled={locked}
              />

              <div className="keypad">
                {KEYS.map((key) => (
                  <Key key={key} value={key} disabled={locked} onPress={press} onClear={() => setAmount("")} />
                ))}
              </div>

              <HoldToSend
                stage={stage}
                disabled={cents === 0 || tooMuch}
                instant={asking}
                label={cents === 0 ? t().enterAmount : asking ? t().requestAmount(shortMoney(cents)) : t().holdSend(shortMoney(cents))}
                sentLabel={asking ? t().requestedFrom(shortMoney(cents), person.handle) : t().onWay(person.handle)}
                onComplete={send}
              />
            </motion.div>
          </div>
        )}
      </LayoutGroup>
    </Sheet>
  )
}

function Recipients({ onPick }: { onPick: (person: Person) => void }) {
  const [query, setQuery] = useState("")
  // The short list to start with; typing searches everyone.
  const { handle, custom, list } = findPeople(query, query.trim() ? [...PEOPLE, ...MORE_CONTACTS] : PEOPLE)

  return (
    <div className="recipients">
      <label className="search">
        <Icon name="search" size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && list[0] && onPick(list[0])}
          placeholder={t().nameOrHandle}
          aria-label={t().search}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
      <ul>
        {list.map((p, i) => (
          <motion.li key={p.handle} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...softSpring, delay: i * 0.035 }}>
            <motion.button
              layoutId={`person-${p.handle}`}
              type="button"
              className="person"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                buzz()
                onPick(p)
              }}
              transition={spring}
            >
              <motion.span layoutId={`avatar-${p.handle}`}>
                <Avatar name={p.name} hue={p.hue} size={44} />
              </motion.span>
              <motion.span layout="position" className="person-text">
                <strong>{p === custom ? t().sendToHandle(p.handle) : p.name}</strong>
                <span>@{p.handle}</span>
              </motion.span>
            </motion.button>
          </motion.li>
        ))}
      </ul>
      {!list.length && <p className="empty">{handle === MY_HANDLE ? t().thatsYou : t().handleHint}</p>}
    </div>
  )
}

/** The number grows from the keypad and shrinks to fit, so long amounts never jump a line. */
function Amount({ amount, tooMuch, refused }: { amount: string; tooMuch: boolean; refused: number }) {
  const [box, shake] = useAnimate<HTMLDivElement>()
  const reduced = useReducedMotion()
  const text = useRef<HTMLSpanElement>(null)
  const [scale, setScale] = useState(1)

  const [whole = "", fraction] = amount.split(".")
  const grouped = Number(whole || 0).toLocaleString(locale())
  const shown = fraction === undefined ? grouped : `${grouped}.${fraction}`

  useLayoutEffect(() => {
    // offsetWidth ignores transforms, so this stays correct mid-animation.
    const natural = [...text.current!.children].reduce((sum, child) => sum + (child as HTMLElement).offsetWidth, 0)
    setScale(Math.min(1, (box.current!.offsetWidth - 40) / natural))
  }, [shown])

  useEffect(() => {
    if (refused && !reduced) shake(box.current, { x: [0, -10, 8, -5, 0] }, { duration: 0.35 })
  }, [refused])

  return (
    <div
      ref={box}
      className={tooMuch ? "amount is-error" : amount ? "amount" : "amount is-empty"}
      role="status"
      aria-label={t().amountAria(shown)}
    >
      <motion.span ref={text} className="amount-text" animate={{ scale }} transition={spring} aria-hidden="true">
        <motion.span layout="position" transition={spring}>
          $
        </motion.span>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.split("").map((char, i) => (
            <motion.span
              key={`${i}-${char}`}
              layout="position"
              initial={{ opacity: 0, y: 26, scale: 0.6 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.6 }}
              transition={spring}
            >
              {char}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.span>
    </div>
  )
}

function Key({
  value,
  disabled,
  onPress,
  onClear,
}: {
  value: string
  disabled: boolean
  onPress: (key: string) => void
  onClear: () => void
}) {
  const hold = useRef(0)
  const stop = () => clearTimeout(hold.current)
  return (
    <motion.button
      type="button"
      className="key"
      disabled={disabled}
      whileTap={{ scale: 0.86, backgroundColor: "var(--press)" }}
      transition={{ type: "spring", stiffness: 600, damping: 22 }}
      // pointerdown, not click: fast typing must never drop a digit.
      onPointerDown={() => {
        onPress(value)
        if (value === "erase") hold.current = window.setTimeout(onClear, 500)
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClick={(e) => e.detail === 0 && onPress(value)}
      aria-label={value === "erase" ? t().del : value === "." ? t().decimal : value}
    >
      {value === "erase" ? <Icon name="erase" size={24} /> : value}
    </motion.button>
  )
}
