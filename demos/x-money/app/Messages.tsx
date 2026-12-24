import { AnimatePresence, motion } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { money, sinceShort, type Message, type Person, type Threads } from "./data"
import { Avatar, buzz, Icon, spring, XMark, useEscape } from "./ui"
import { phrase, rangeName, t } from "./lang"

function preview(message?: Message) {
  const copy = t()
  if (!message) return copy.sayHi
  if (message.money) {
    const amount = money(message.money.cents)
    if (message.money.kind === "request") return message.mine ? copy.youAsked(amount) : copy.asked(amount)
    if (message.money.kind === "gift") return message.mine ? copy.youGifted(amount) : copy.gifted(amount)
    return message.mine ? copy.youSent(amount) : copy.sentAmount(amount)
  }
  return `${message.mine ? copy.youSaid : ""}${phrase(message.text ?? "")}`
}

export function Inbox({
  people,
  threads,
  unread,
  onOpen,
  onBack,
}: {
  people: Record<string, Person>
  threads: Threads
  unread: string[]
  onOpen: (handle: string) => void
  onBack: () => void
}) {
  const back = useRef<HTMLButtonElement>(null)
  useEscape(onBack)
  useEffect(() => back.current?.focus({ preventScroll: true }), [])
  const order = Object.keys(threads).sort((a, b) => (threads[b].at(-1)?.at ?? 0) - (threads[a].at(-1)?.at ?? 0))

  return (
    <div className="page-body">
      <header className="page-head">
        <button ref={back} type="button" className="icon-button" onClick={onBack} aria-label={t().backWallet}>
          <Icon name="back" size={22} />
        </button>
        <h2>{t().messages}</h2>
      </header>
      <ul className="inbox">
        {order.map((handle) => {
          const person = people[handle]
          const last = threads[handle].at(-1)
          return (
            <li key={handle}>
              <motion.button type="button" className="person" whileTap={{ scale: 0.97 }} onClick={() => onOpen(handle)}>
                <Avatar name={person.name} hue={person.hue} size={48} />
                <span className="person-text">
                  <strong>{person.name}</strong>
                  <span className={unread.includes(handle) ? "is-unread" : undefined}>{preview(last)}</span>
                </span>
                <span className="inbox-meta">
                  {last && <small>{sinceShort(last.at)}</small>}
                  {unread.includes(handle) && <span className="dot" aria-label={t().unreadDot} />}
                </span>
              </motion.button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Thread({
  person,
  messages,
  typing,
  onBack,
  onSay,
  onMoney,
  onPay,
}: {
  person: Person
  messages: Message[]
  typing: boolean
  onBack: () => void
  onSay: (text: string) => void
  onMoney: (mode: "send" | "request") => void
  onPay: (request: Message) => void
}) {
  const [text, setText] = useState("")
  const list = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const seen = useRef(false)
  useEscape(onBack)

  useEffect(() => back.current?.focus({ preventScroll: true }), [])
  useLayoutEffect(() => {
    list.current!.scrollTo({ top: list.current!.scrollHeight, behavior: seen.current ? "smooth" : "auto" })
    seen.current = true
  }, [messages.length, typing])

  const submit = () => {
    if (!text.trim()) return
    buzz()
    onSay(text.trim())
    setText("")
  }

  return (
    <div className="page-body">
      <header className="page-head">
        <button ref={back} type="button" className="icon-button" onClick={onBack} aria-label={t().backMessages}>
          <Icon name="back" size={22} />
        </button>
        <Avatar name={person.name} hue={person.hue} size={36} />
        <h2>
          {person.name}
          <span>@{person.handle}</span>
        </h2>
      </header>

      <div className="messages" ref={list} role="log" aria-label={t().conversation(person.name)}>
        {!messages.length && <p className="empty">{t().noMessages}</p>}
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              className={message.mine ? "message is-mine" : "message"}
              initial={{ opacity: 0, y: 18, scale: 0.86 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={spring}
            >
              {message.money ? <MoneyCard message={message} onPay={onPay} /> : <p className="bubble">{phrase(message.text ?? "")}</p>}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" className="message" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
              <p className="bubble typing" aria-label={t().typing(person.name)}>
                <i />
                <i />
                <i />
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="composer">
        <motion.button type="button" className="composer-money" whileTap={{ scale: 0.88 }} onClick={() => onMoney("send")} aria-label={t().sendMoney}>
          <Icon name="dollar" size={20} />
        </motion.button>
        <motion.button type="button" className="composer-request" whileTap={{ scale: 0.92 }} onClick={() => onMoney("request")}>
          {t().request}
        </motion.button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && submit()}
          placeholder={t().message}
          aria-label={t().message}
          enterKeyHint="send"
          maxLength={200}
        />
        <AnimatePresence>
          {text.trim() && (
            <motion.button type="button" className="composer-send" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} onClick={submit} aria-label={t().sendMessage}>
              <Icon name="up" size={18} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function MoneyCard({ message, onPay }: { message: Message; onPay: (request: Message) => void }) {
  const { kind, cents, note, paid, pending } = message.money!
  const request = kind === "request"
  const gift = kind === "gift"
  const copy = t()
  const status = gift
    ? message.mine
      ? copy.yourGift
      : copy.giftForYou
    : request
    ? paid
      ? copy.paid
      : pending
        ? copy.sending
        : message.mine
        ? copy.waiting
        : copy.requestsYou
    : message.mine
      ? copy.youSentStatus
      : copy.sentToYou

  return (
    <div className={gift ? "money-card is-gift" : "money-card"}>
      <span className="money-head">
        <XMark size={13} />
        {t().money}
      </span>
      <strong>{money(cents)}</strong>
      {note && <span className="money-note">{phrase(note)}</span>}
      <span className="money-status">
        {gift ? <Icon name="gift" size={14} /> : paid && <Icon name="check" size={14} />}
        {status}
      </span>
      {request && !paid && !pending && !message.mine && (
        <motion.button type="button" className="money-pay" whileTap={{ scale: 0.95 }} onClick={() => onPay(message)}>
          {t().pay(money(cents))}
        </motion.button>
      )}
    </div>
  )
}
