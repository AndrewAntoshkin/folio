import { AnimatePresence, motion } from "motion/react"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { Bubbles } from "./Bubbles"
import { CardCarousel, CardShelf, useTiltPermission } from "./Card"
import { Cards, type VirtualCard } from "./Cards"
import { Chart } from "./Chart"
import {
  leftAt,
  money,
  PEOPLE,
  pointDate,
  rangeLabel,
  RANGES,
  REPLIES,
  series,
  shortMoney,
  signed,
  START_ACTIVITY,
  START_CENTS,
  START_CHARGES,
  START_THREADS,
  activityDay,
  activityDayLabel,
  activityWhen,
  type Activity,
  type Message,
  type Person,
  type Range,
} from "./data"
import { dayAt, dayLabel, forecast, indexOfDay, SUBSCRIPTIONS, TODAY_INDEX, upcoming } from "./forecast"
import { Gift } from "./Gift"
import { Island, UNDO_SECONDS, type IslandState } from "./Island"
import { Inbox, Thread } from "./Messages"
import { Odometer } from "./Odometer"
import { Pixels } from "./Pixels"
import { Profile } from "./Profile"
import { Receipt } from "./Receipt"
import { Receive } from "./Receive"
import { SendFlow, type Draft } from "./SendFlow"
import { Sheet } from "./Sheet"
import { Split } from "./Split"
import { PlusButton, ToolMenu, type Tool } from "./ToolMenu"
import { Avatar, buzz, Icon, softSpring, spring, XMark } from "./ui"
import { phrase, rangeName, t } from "./lang"

type SheetState = Draft | { mode: "receive" } | { mode: "profile" } | null
type ToolState = { id: Exclude<Tool, "split"> } | { id: "split"; bill: Activity } | null
type View = Range | "Ahead"
type Pending = { person: Person; cents: number; timer: number; requestId?: string; commit: () => void }

let serial = 0
const uid = () => `n${Date.now()}-${serial++}`

export function Disclaimer() {
  return (
    <p className="disclaimer">
      {t().disclaimer}{" "}
      <a href="https://antoshkin.tech/">antoshkin.tech</a>
    </p>
  )
}

export function Wallet({ theme, framed, footer }: { theme: "dark" | "light"; framed?: boolean; footer?: ReactNode }) {
  const [balance, setBalance] = useState(START_CENTS)
  const [changes, setChanges] = useState<number[]>([])
  const [activity, setActivity] = useState(START_ACTIVITY)
  const [threads, setThreads] = useState(START_THREADS)
  const [people, setPeople] = useState(() => Object.fromEntries(PEOPLE.map((p) => [p.handle, p])))
  const [unread, setUnread] = useState<string[]>(["mayachen"])
  const [typing, setTyping] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const [view, setView] = useState<View>("1M")
  const [scrub, setScrub] = useState<number | null>(null)
  const [scrolled, setScrolled] = useState<"top" | "stuck" | "tucked">("top")
  const [hidden, setHidden] = useState(false)
  const [frozen, setFrozen] = useState<string[]>([])
  const [detail, setDetail] = useState<string | null>(null)
  const [sheet, setSheet] = useState<SheetState>(null)
  const [tool, setTool] = useState<ToolState>(null)
  const [menu, setMenu] = useState(false)
  const [chat, setChat] = useState<string | null>(null)
  const [inbox, setInbox] = useState(false)
  const [receipt, setReceipt] = useState<Activity | null>(null)
  const [island, setIsland] = useState<IslandState | null>(null)
  const [cards, setCards] = useState<VirtualCard[]>([
    { id: "v1", label: "Netflix", cents: 2000, last4: "7731", once: false, hue: 356 },
    { id: "v2", label: "Travel", cents: 50000, last4: "3318", once: false, hue: 212 },
    { id: "v3", label: "Marketplace", cents: 10000, last4: "9046", once: false, hue: 158 },
  ])
  const [cancelled, setCancelled] = useState<string[]>([])
  const [giftOpened, setGiftOpened] = useState(false)

  const screen = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const timers = useRef(new Set<number>())
  const running = useRef(START_CENTS)
  const pending = useRef<Pending | null>(null)
  const waiting = useRef<IslandState[]>([])

  const later = useCallback((ms: number, run: () => void) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      run()
    }, ms)
    timers.current.add(id)
    return id
  }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const copy = t()
  const subscriptions = useMemo(() => SUBSCRIPTIONS.filter((s) => !cancelled.includes(s.id)), [cancelled])
  const events = useMemo(() => upcoming(balance, subscriptions), [balance, subscriptions])
  const ahead = view === "Ahead"
  const data = useMemo(() => (ahead ? forecast(balance, changes, events) : series(view, changes)), [ahead, view, balance, changes, events])
  const marks = useMemo(() => (ahead ? events.map((e) => ({ index: indexOfDay(e.day), up: e.cents > 0 })) : undefined), [ahead, events])
  const shown = scrub === null ? balance : data[scrub]
  const delta = shown - data[0]

  const tight = useMemo(() => {
    if (!ahead) return null
    let index = TODAY_INDEX
    for (let i = TODAY_INDEX; i < data.length; i++) if (data[i] < data[index]) index = i
    return { index, cents: data[index] }
  }, [ahead, data])

  const pointName = (i: number) => (ahead ? `${dayLabel(dayAt(i))}${i > TODAY_INDEX ? copy.expected : ""}` : pointDate(view, i))

  // Timers outlive renders, so they read the latest state from refs.
  const open = useRef(chat)
  open.current = chat
  const idle = useRef(true)
  idle.current = !sheet && !tool && !menu && !chat && !inbox && !receipt && !island && !detail && scrub === null

  const post = (handle: string, message: Omit<Message, "id" | "at">, id = uid()) => {
    setThreads((all) => ({ ...all, [handle]: [...(all[handle] ?? []), { ...message, id, at: Date.now() }] }))
    if (!message.mine && open.current !== handle) setUnread((list) => (list.includes(handle) ? list : [...list, handle]))
  }

  /** The one place money moves: balance, chart and activity always change together. */
  const settle = (person: Person, cents: number, note: string) => {
    running.current += cents
    const next = running.current
    const id = uid()
    setBalance(next)
    setChanges((list) => [...list, next])
    setActivity((list) => [
      { id, title: person.name, note: note || (cents < 0 ? `To @${person.handle}` : `From @${person.handle}`), at: Date.now(), cents, hue: person.hue, method: "transfer", handle: person.handle },
      ...list,
    ])
    setFresh(id)
  }

  const reply = (person: Person, text: string) => {
    if (!person.replies) return
    later(600, () => setTyping(person.handle))
    later(1900, () => {
      setTyping(null)
      post(person.handle, { mine: false, text })
    })
  }

  const markRequest = (handle: string, messageId: string, state: { paid?: boolean; pending?: boolean }) =>
    setThreads((all) => ({
      ...all,
      [handle]: all[handle].map((m) => (m.id === messageId && m.money ? { ...m, money: { ...m.money, ...state } } : m)),
    }))

  /** Shows a notification in the island. An open undo window is never covered. */
  const notify = (state: IslandState, ms = 3600) => {
    if (pending.current) {
      waiting.current.push(state)
      return
    }
    setIsland(state)
    later(ms, () => {
      setIsland((current) => (current?.key === state.key ? null : current))
      const next = waiting.current.shift()
      if (next) later(300, () => notify(next))
    })
  }

  /** Someone pays you, either out of the blue or to settle your request. */
  const incoming = (person: Person, cents: number, note: string, requestId?: string) => {
    settle(person, cents, note)
    if (requestId) markRequest(person.handle, requestId, { paid: true })
    post(person.handle, { mine: false, money: { kind: "payment", cents, note, paid: true } })
    buzz([10, 60, 14])
    notify({ key: uid(), kind: "incoming", person, cents })
  }

  /** Money leaves only after the undo window closes. */
  const queue = (person: Person, cents: number, note: string, options: { requestId?: string; gift?: boolean } = {}) => {
    pending.current?.commit()
    const key = uid()
    const commit = () => {
      clearTimeout(pending.current?.timer)
      pending.current = null
      settle(person, -cents, options.gift ? "A gift" : note)
      if (options.requestId) markRequest(person.handle, options.requestId, { paid: true, pending: false })
      post(person.handle, { mine: true, money: { kind: options.gift ? "gift" : "payment", cents, note, paid: true } })
      reply(person, options.gift ? "A present? You shouldn't have!" : "Got it, thank you!")
      notify({ key: uid(), kind: "done", text: t().sentNotify(shortMoney(cents)) }, 1800)
    }
    pending.current = { person, cents, commit, requestId: options.requestId, timer: later(UNDO_SECONDS * 1000, commit) }
    setIsland({ key, kind: "pending", person, cents, gift: options.gift })
  }

  const undo = () => {
    if (!pending.current) return
    const { timer, person, requestId } = pending.current
    clearTimeout(timer)
    pending.current = null
    if (requestId) markRequest(person.handle, requestId, { pending: false })
    buzz([30, 40, 10])
    notify({ key: uid(), kind: "done", text: t().stopped }, 2000)
  }

  // One unprompted payment, so the balance is seen rolling up. It waits for a quiet moment.
  const latest = useRef(incoming)
  latest.current = incoming
  useEffect(() => {
    const loaded = Date.now()
    let busy = loaded
    const tick = () => {
      if (!idle.current) busy = Date.now()
      // Never on the heels of the visitor's own action: that balance roll is theirs.
      if (Date.now() - loaded < 14000 || Date.now() - busy < 6000) return void later(500, tick)
      latest.current(PEOPLE.find((p) => p.handle === "linaortiz")!, 1800, "Last night's pizza")
    }
    later(500, tick)
  }, [])

  const askFor = (targets: Person[], cents: number, note: string) => {
    targets.forEach((person, i) => {
      const id = uid()
      later(350 + i * 120, () => post(person.handle, { mine: true, money: { kind: "request", cents, note } }, id))
      // Real people never get money or words put in their name: their request just waits.
      if (person.replies) later(3200 + i * 2400, () => latest.current(person, cents, note, id))
    })
    later(300, () => notify({ key: uid(), kind: "done", text: t().requestsSent(targets.length) }, 1700))
  }

  const done = (draft: Draft, person: Person, cents: number, note: string) => {
    setPeople((all) => ({ ...all, [person.handle]: person }))
    setSheet(null)
    if (!open.current) scroller.current?.scrollTo({ top: 0, behavior: "smooth" })
    if (draft.mode === "request") return askFor([person], cents, note)
    // A different amount or person is an ordinary transfer, and the request stays open.
    const requestId = draft.person?.handle === person.handle && draft.cents === cents ? draft.requestId : undefined
    if (requestId) markRequest(person.handle, requestId, { pending: true })
    later(260, () => queue(person, cents, note, { requestId }))
  }

  const say = (person: Person, text: string) => {
    post(person.handle, { mine: true, text })
    const count = threads[person.handle]?.filter((m) => m.mine && m.text).length ?? 0
    reply(person, REPLIES[count % REPLIES.length])
  }

  const openChat = (handle: string) => {
    setIsland((current) => (current?.kind === "incoming" ? null : current))
    setTool(null)
    setMenu(false)
    setSheet(null)
    setReceipt(null)
    setDetail(null)
    setInbox(true)
    setChat(handle)
    setUnread((list) => list.filter((h) => h !== handle))
  }

  const openTool = (next: Tool) => {
    setMenu(false)
    if (next === "split") {
      const bill = activity.find((a) => a.method === "card" && a.cents <= -4000) ?? activity.find((a) => a.method === "card")!
      setTool({ id: "split", bill })
    } else setTool({ id: next })
  }

  const openReceipt = (item: Activity) => {
    buzz()
    setReceipt(item)
  }

  const closeSheet = useCallback(() => setSheet(null), [])
  const covered = sheet !== null || detail !== null || receipt !== null
  const closeDetail = useCallback(() => setDetail(null), [])
  const available = balance - (island?.kind === "pending" ? island.cents : 0)

  const summary = () => {
    if (!ahead) {
      return (
        <p className={delta < 0 ? "delta is-down" : "delta"}>
          <Pixels text={`${delta < 0 ? "−" : "+"}${money(delta)}`} hidden={hidden} pitch={2.5}>
            {delta < 0 ? "−" : "+"}
            {money(delta)}
          </Pixels>{" "}
          <span className="delta-range">{rangeLabel(view as Range)}</span>
        </p>
      )
    }
    if (scrub !== null) {
      const due = events.filter((e) => indexOfDay(e.day) === scrub)
      return (
        <p className="delta events">
          {due.length ? (
            due.slice(0, 2).map((e) => (
              <b key={e.name} className={e.cents > 0 ? "is-up" : "is-down"}>
                {e.name}{" "}
                <Pixels text={`${e.cents > 0 ? "+" : "−"}${shortMoney(Math.abs(e.cents))}`} hidden={hidden} pitch={2.5}>
                  {e.cents > 0 ? "+" : "−"}
                  {shortMoney(Math.abs(e.cents))}
                </Pixels>
              </b>
            ))
          ) : (
            <span>{scrub > TODAY_INDEX ? copy.nothing : copy.happened}</span>
          )}
        </p>
      )
    }
    return (
      <p className={tight!.cents < 0 ? "delta is-down" : "delta is-warn"}>
        {tight!.cents < 0 ? copy.short("") : copy.tight("")}
        <Pixels text={money(tight!.cents)} hidden={hidden} pitch={2.5}>
          {money(tight!.cents)}
        </Pixels>{" "}
        <span>{copy.onDay(dayLabel(dayAt(tight!.index)))}</span>
      </p>
    )
  }

  return (
    <div className="screen" data-theme={theme} data-island={island?.kind === "pending" || island?.kind === "incoming" || undefined} ref={screen}>
      <motion.div className="stack" inert={covered || tool !== null} animate={{ scale: covered ? 0.93 : 1, borderRadius: covered ? 28 : 0, y: covered ? 8 : 0 }} transition={spring}>
        <motion.div className="app" inert={inbox} animate={{ x: inbox ? "-24%" : "0%" }} transition={spring}>
          {framed && <StatusBar />}
          <div
            className="scroller"
            ref={scroller}
            onScroll={(e) => {
              // "tucked": the big balance has slid under the header, so the header takes it over
              const top = e.currentTarget.scrollTop
              setScrolled(top > 90 ? "tucked" : top > 4 ? "stuck" : "top")
            }}
          >
            <header className={scrolled === "top" ? "topbar" : "topbar is-stuck"}>
              <motion.button type="button" className="me" whileTap={{ scale: 0.88 }} onClick={() => setSheet({ mode: "profile" })} aria-label={copy.profile}>
                <Avatar name="Andrew Antoshkin" hue={205} size={32} />
              </motion.button>
              <span className="topbar-middle">
                <AnimatePresence initial={false} mode="popLayout">
                  {scrolled === "tucked" ? (
                    <motion.button key="balance" type="button" className="topbar-balance" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 18, opacity: 0 }} transition={spring} onClick={() => scroller.current?.scrollTo({ top: 0, behavior: "smooth" })}>
                      <small>{copy.cash}</small>
                      <strong>
                        <Pixels text={money(balance)} hidden={hidden} pitch={2}>
                          {money(balance)}
                        </Pixels>
                      </strong>
                    </motion.button>
                  ) : (
                    <motion.span key="brand" className="brand" initial={{ y: -18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={spring}>
                      <XMark size={17} />
                      {copy.money}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <motion.button type="button" className="icon-button" whileTap={{ scale: 0.88 }} onClick={() => setInbox(true)} aria-label={unread.length ? copy.unread(unread.length) : copy.messages}>
                <Icon name="chat" size={22} />
                <AnimatePresence>
                  {unread.length > 0 && (
                    <motion.span className="badge" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}>
                      {unread.length}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </header>

            <section className="balance" aria-label={copy.balance}>
              <p className="balance-label">{scrub === null ? copy.cash : pointName(scrub)}</p>
              <button
                type="button"
                className="balance-value"
                onClick={() => {
                  buzz()
                  setHidden((v) => !v)
                }}
                aria-label={hidden ? copy.showBalance : copy.hideBalance}
                aria-pressed={hidden}
              >
                <Pixels text={signed(shown)} hidden={hidden}>
                  <Odometer cents={shown} fast={scrub !== null} />
                </Pixels>
              </button>
              {summary()}
            </section>

            <Chart
              data={data}
              active={scrub}
              onScrub={setScrub}
              today={ahead ? TODAY_INDEX : undefined}
              marks={marks}
              label={(i) => `${pointName(i)}, ${signed(data[i])}`}
            />

            <div className="ranges" role="group" aria-label={copy.range}>
              {([...RANGES, "Ahead"] as View[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={r === view}
                  className={r === "Ahead" ? "is-ahead" : undefined}
                  onClick={() => {
                    setScrub(null)
                    setView(r)
                  }}
                >
                  {r === view && <span className="thumb" />}
                  <span>{rangeName(r)}</span>
                </button>
              ))}
            </div>

            <CardShelf cards={cards} frozen={frozen} onOpen={setDetail} />

            <section className="activity" aria-label={copy.recent}>
              <h2>{copy.activity}</h2>
              <ul>
                <AnimatePresence initial={false}>
                  {activity.flatMap((item, index) => {
                    const day = activityDay(item.at)
                    const headed = index === 0 || activityDay(activity[index - 1].at) !== day
                    const rows = []
                    if (headed) {
                      rows.push(
                        <li key={`day-${day}`} className="activity-day">
                          {activityDayLabel(item.at)}
                        </li>,
                      )
                    }
                    rows.push(
                      <motion.li key={item.id} className={item.id === fresh ? "is-fresh" : undefined} initial={{ height: 0, opacity: 0, y: -24 }} animate={{ height: "auto", opacity: 1, y: 0 }} transition={{ ...softSpring, delay: 0.15 }}>
                        <button type="button" className="row" onClick={() => openReceipt(item)}>
                          <ActivityLine item={item} hidden={hidden} />
                        </button>
                      </motion.li>,
                    )
                    return rows
                  })}
                </AnimatePresence>
              </ul>
            </section>

            {footer && (
              <footer className="phone-footer">
                {footer}
                <Disclaimer />
              </footer>
            )}
          </div>

          <div className="dock-fade" aria-hidden="true" />

          <ToolMenu open={menu} onClose={() => setMenu(false)} onPick={openTool} />

          <nav className="dock-bar" aria-label={copy.actions}>
            <div className="dock">
              <motion.button type="button" className="dock-secondary" whileTap={{ scale: 0.95 }} transition={spring} onClick={() => (setMenu(false), setSheet({ mode: "receive" }))}>
                <Icon name="receive" size={18} />
                {copy.receive}
              </motion.button>
              <motion.button type="button" className="dock-primary" whileTap={{ scale: 0.95 }} transition={spring} onClick={() => (setMenu(false), setSheet({ mode: "send" }))}>
                <Icon name="send" size={18} />
                {copy.send}
              </motion.button>
            </div>
            <span className="dock-side">
              <PlusButton open={menu} onClick={() => setMenu((v) => !v)} />
            </span>
          </nav>
        </motion.div>

        <AnimatePresence>
          {inbox && (
            <motion.div key="inbox" className="page" inert={chat !== null} initial={{ x: "100%" }} animate={{ x: chat ? "-24%" : "0%" }} exit={{ x: "100%" }} transition={spring}>
              {framed && <StatusBar />}
              <Inbox people={people} threads={threads} unread={unread} onOpen={openChat} onBack={() => setInbox(false)} />
            </motion.div>
          )}
          {chat && (
            <motion.div key="thread" className="page" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={spring}>
              {framed && <StatusBar />}
              <Thread
                person={people[chat]}
                messages={threads[chat] ?? []}
                typing={typing === chat}
                onBack={() => setChat(null)}
                onSay={(text) => say(people[chat], text)}
                onMoney={(mode) => setSheet({ mode, person: people[chat] })}
                onPay={(m) => setSheet({ mode: "send", person: people[chat], cents: m.money!.cents, note: m.money!.note, requestId: m.id })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {tool?.id === "split" && (
          <Split
            key="split"
            bill={tool.bill}
            payments={activity}
            details={(item, close) => <Receipt key="details" item={item} line={<ActivityLine item={item} bare />} onClose={close} />}
            onClose={() => setTool(null)}
            onRequest={(targets, cents, note) => {
              setTool(null)
              scroller.current?.scrollTo({ top: 0, behavior: "smooth" })
              // Someone found through search needs a place in messages.
              setPeople((all) => ({ ...all, ...Object.fromEntries(targets.map((p) => [p.handle, p])) }))
              askFor(targets, cents, note)
            }}
          />
        )}
        {tool?.id === "cards" && (
          <Cards
            key="cards"
            cards={cards}
            onClose={() => setTool(null)}
            onCreate={(card) => setCards((list) => [{ ...card, id: uid(), last4: String(1000 + Math.floor(Math.random() * 9000)) }, ...list])}
            onUpdate={(card) => setCards((list) => list.map((c) => (c.id === card.id ? card : c)))}
            onDestroy={(card) => {
              setCards((list) => list.filter((c) => c.id !== card.id))
              notify({ key: uid(), kind: "done", text: t().destroyed(phrase(card.label)) }, 2200)
            }}
          />
        )}
        {tool?.id === "subscriptions" && (
          <Bubbles
            key="subscriptions"
            subscriptions={subscriptions}
            cancelled={cancelled.map((id) => SUBSCRIPTIONS.find((s) => s.id === id)!)}
            onClose={() => setTool(null)}
            onCancel={(id) => setCancelled((list) => (list.includes(id) ? list : [...list, id]))}
            onRestore={(id) => setCancelled((list) => list.filter((x) => x !== id))}
          />
        )}
        {tool?.id === "gift" && (
          <Gift
            key="gift"
            balance={available}
            opened={giftOpened}
            onClose={() => setTool(null)}
            onOpen={(from, cents) => {
              setGiftOpened(true)
              settle(from, cents, "A gift")
              post(from.handle, { mine: false, money: { kind: "gift", cents, note: "Happy almost New Year", paid: true } })
            }}
            onSend={(person, cents) => {
              setTool(null)
              scroller.current?.scrollTo({ top: 0, behavior: "smooth" })
              later(400, () => queue(person, cents, "A gift", { gift: true }))
            }}
          />
        )}
      </AnimatePresence>
      {framed && tool && <StatusBar floating />}

      <AnimatePresence>
        {receipt && (
          <Receipt
            key="receipt"
            item={receipt}
            line={<ActivityLine item={receipt} bare />}
            onClose={() => setReceipt(null)}
            onRepeat={(item) => {
              setReceipt(null)
              setSheet({ mode: "send", person: people[item.handle!], cents: Math.abs(item.cents), note: item.cents < 0 && !item.note.startsWith("To @") ? item.note : "" })
            }}
            onMessage={(handle) => {
              setReceipt(null)
              openChat(handle)
            }}
            onSplit={(item) => {
              setReceipt(null)
              setTool({ id: "split", bill: item })
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sheet && sheet.mode !== "receive" && sheet.mode !== "profile" && <SendFlow key="send" draft={sheet} balance={available} hidden={hidden} onClose={closeSheet} onDone={(...args) => done(sheet, ...args)} />}
        {sheet?.mode === "receive" && <Receive key="receive" onClose={closeSheet} onRequest={() => setSheet({ mode: "request" })} />}
        {sheet?.mode === "profile" && <Profile key="profile" hidden={hidden} onToggleHidden={() => setHidden((v) => !v)} onQr={() => setSheet({ mode: "receive" })} onClose={closeSheet} />}
        {detail && (
          <CardDetail
            key="card"
            cards={cards}
            id={detail}
            onSelect={setDetail}
            paymentsFor={(id) => (id === "main" ? activity.filter((a) => a.method === "card") : (START_CHARGES[id] ?? []))}
            hidden={hidden}
            frozen={frozen}
            onFreeze={(id) => setFrozen((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))}
            onClose={closeDetail}
          />
        )}
      </AnimatePresence>

      <Island state={island} framed={!!framed} onUndo={undo} onOpen={openChat} />
      <span className="sr-only" role="status">
        {island?.kind === "incoming"
          ? copy.sentYouAmount(island.person.name, money(island.cents))
          : island?.kind === "pending"
            ? copy.sendingIn(money(island.cents), island.person.name, UNDO_SECONDS)
            : island?.kind === "done"
              ? island.text
              : ""}
      </span>
    </div>
  )
}

function CardDetail({ cards, id, onSelect, paymentsFor, hidden, frozen, onFreeze, onClose }: { cards: VirtualCard[]; id: string; onSelect: (id: string) => void; paymentsFor: (id: string) => Activity[]; hidden: boolean; frozen: string[]; onFreeze: (id: string) => void; onClose: () => void }) {
  const all = [undefined, ...cards]
  const current = Math.max(0, all.findIndex((c) => (c?.id ?? "main") === id))
  const card = all[current]
  const [flipped, setFlipped] = useState(false)
  const tilt = useTiltPermission()
  const payments = paymentsFor(id)
  const spent = card ? card.cents - leftAt(card.cents, card.once, payments, Date.now()) : 0
  const iced = frozen.includes(id)
  const copy = t()
  return (
    <Sheet title={card ? copy.cardNamed(phrase(card.label)) : copy.mainCard} onClose={onClose} tall>
      <div className="card-detail">
        <CardCarousel
          cards={all}
          current={current}
          frozen={frozen}
          flipped={flipped}
          tiltOn={tilt.allowed}
          onChange={(i) => {
            setFlipped(false)
            onSelect(all[i]?.id ?? "main")
          }}
          onFlip={() => setFlipped((v) => !v)}
        />
        <div className="card-actions">
          {tilt.allowed ? (
            <span className="hint">{flipped ? copy.flipBack : copy.seeNumber}</span>
          ) : (
            <button type="button" className="pill" onClick={tilt.ask}>
              {copy.tilt}
            </button>
          )}
          <motion.button
            type="button"
            className={iced ? "pill pill-ice is-on" : "pill pill-ice"}
            whileTap={{ scale: 0.95 }}
            transition={spring}
            onClick={() => {
              buzz([6, 40, 10])
              onFreeze(id)
            }}
            aria-pressed={iced}
          >
            <Icon name="snow" size={16} />
            {iced ? copy.unfreeze : copy.freeze}
          </motion.button>
        </div>
        {card && (
          <div key={id} className="card-meter" style={{ "--hue": card.hue } as CSSProperties}>
            <p>
              <Pixels text={money(card.cents - spent)} hidden={hidden} pitch={2.5}>
                {money(card.cents - spent)}
              </Pixels>
              {copy.left("")} <span className="meter-of">{copy.ofLimit(shortMoney(card.cents), card.once)}</span>
            </p>
            <i>
              <motion.b initial={{ width: 0 }} animate={{ width: `${(spent / card.cents) * 100}%` }} transition={softSpring} />
            </i>
          </div>
        )}
        <section className="activity" aria-label={copy.onCard}>
          <h2>{copy.payments}</h2>
          {!payments.length && <p className="hint">{copy.noPayments}</p>}
          <ul>
            {payments.flatMap((item, index) => {
              const day = activityDay(item.at)
              const headed = index === 0 || activityDay(payments[index - 1].at) !== day
              const rows = []
              if (headed) {
                rows.push(
                  <li key={`day-${day}`} className="activity-day">
                    {activityDayLabel(item.at)}
                  </li>,
                )
              }
              rows.push(
                <li key={item.id}>
                  <div className="row">
                    <ActivityLine item={item} hidden={hidden} />
                  </div>
                </li>,
              )
              return rows
            })}
          </ul>
        </section>
      </div>
    </Sheet>
  )
}

/** `bare` leaves the amount out, for the receipt that shows it large. */
function ActivityLine({ item, hidden, bare }: { item: Activity; hidden?: boolean; bare?: boolean }) {
  return (
    <>
      <Avatar name={item.title} hue={item.hue} brand={item.brand} />
      <span className="row-text">
        <strong>{phrase(item.title)}</strong>
        <span>
          {phrase(item.note)}, {activityWhen(item.at)}
        </span>
      </span>
      {!bare && (
        <span className={item.cents > 0 ? "row-amount is-in" : "row-amount"}>
          <Pixels text={`${item.cents > 0 ? "+" : "−"}${money(item.cents)}`} hidden={!!hidden} pitch={3}>
            {item.cents > 0 ? "+" : "−"}
            {money(item.cents)}
          </Pixels>
        </span>
      )}
    </>
  )
}

function StatusBar({ floating }: { floating?: boolean }) {
  return (
    <div className={floating ? "statusbar is-floating" : "statusbar"} aria-hidden="true">
      <span>9:41</span>
      <span className="island" />
      <svg width="66" height="12" viewBox="0 0 66 12" fill="currentColor">
        <path d="M0 8h3v4H0zM5 6h3v6H5zM10 3h3v9h-3zM15 0h3v12h-3z" />
        <path d="M31 2c2.600 0 5 1 6.700 2.700l-1.400 1.400A7.500 7.500 0 0 0 31 3.900a7.500 7.500 0 0 0-5.300 2.200l-1.400-1.400A9.400 9.400 0 0 1 31 2Zm0 3.800c1.500 0 2.900.6 3.900 1.600L31 11.300l-3.900-3.900a5.500 5.500 0 0 1 3.9-1.6Z" />
        <rect x="43.5" y="0.5" width="20" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4" />
        <rect x="45" y="2" width="17" height="8" rx="1.8" />
        <path d="M65 4v4a2 2 0 0 0 0-4Z" opacity=".4" />
      </svg>
    </div>
  )
}
