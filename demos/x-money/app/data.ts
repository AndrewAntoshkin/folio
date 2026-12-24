import { locale, t } from "./lang"

export const DEMO_URL = "https://antoshkin.tech/demos/x-money/"
export const MY_HANDLE = "antoshkin_tech"
export const START_CENTS = 248065

export type Person = {
  handle: string
  name: string
  hue: number
  /** Only invented contacts write back. Real people never get words put in their mouths. */
  replies?: boolean
}

export const PEOPLE: Person[] = [
  { handle: "benjitaylor", name: "Benji Taylor", hue: 212 },
  { handle: "nikitabier", name: "Nikita Bier", hue: 14 },
  { handle: "mayachen", name: "Maya Chen", hue: 330, replies: true },
  { handle: "theo_park", name: "Theo Park", hue: 156, replies: true },
  { handle: "linaortiz", name: "Lina Ortiz", hue: 266, replies: true },
]

/** Contacts that only turn up in search. Invented, so they can answer. */
export const MORE_CONTACTS: Person[] = [
  { handle: "priya_nair", name: "Priya Nair", hue: 28, replies: true },
  { handle: "jonas_weber", name: "Jonas Weber", hue: 200, replies: true },
  { handle: "sofia_marino", name: "Sofia Marino", hue: 345, replies: true },
  { handle: "marcus_bell", name: "Marcus Bell", hue: 130, replies: true },
  { handle: "aiko_tanaka", name: "Aiko Tanaka", hue: 285, replies: true },
]

/** Matches by name or handle, and offers any other valid handle as a new person. */
export function findPeople(query: string, known: Person[]) {
  const handle = query.trim().replace(/^@/, "").toLowerCase()
  const matches = known.filter((p) => p.handle.includes(handle) || p.name.toLowerCase().includes(handle))
  const custom: Person | null =
    /^[a-z0-9_]{2,15}$/.test(handle) && handle !== MY_HANDLE && !(handle in {}) && !known.some((p) => p.handle === handle)
      ? { handle, name: handle, hue: (handle.charCodeAt(0) * 47) % 360 }
      : null
  return { handle, custom, list: custom ? [...matches, custom] : matches }
}

export type Activity = {
  id: string
  title: string
  note: string
  at: number
  cents: number
  hue: number
  method: "transfer" | "card" | "payout"
  handle?: string
  /** Brand entries show the X mark instead of initials. */
  brand?: boolean
}

const HOUR = 3_600_000
const ago = (hours: number) => Date.now() - hours * HOUR

/** A local clock time. Clamped into the past so a morning open never shows a future charge. */
function atClock(daysAgo: number, hour: number, minute = 0) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  const stamp = date.getTime()
  const latest = Date.now() - 8 * 60_000
  return stamp > latest ? latest - daysAgo * HOUR : stamp
}

export const START_ACTIVITY: Activity[] = [
  { id: "a1", title: "Maya Chen", note: "Dinner on Friday", at: ago(2), cents: 4200, hue: 330, method: "transfer", handle: "mayachen" },
  { id: "a7", title: "Starbucks", note: "X Money Card", at: atClock(0, 9, 12), cents: -645, hue: 150, method: "card" },
  { id: "a8", title: "Uber", note: "X Money Card", at: atClock(0, 8, 4), cents: -1240, hue: 0, method: "card" },
  { id: "a0", title: "Nopa", note: "X Money Card", at: atClock(1, 20, 42), cents: -12600, hue: 190, method: "card" },
  { id: "a2", title: "Creator payout", note: "X revenue sharing", at: atClock(1, 11, 6), cents: 31240, hue: 0, method: "payout", brand: true },
  { id: "a9", title: "Spotify", note: "X Money Card", at: atClock(1, 8, 18), cents: -1199, hue: 140, method: "card" },
  { id: "a3", title: "Blue Bottle Coffee", note: "X Money Card", at: atClock(1, 7, 46), cents: -675, hue: 28, method: "card" },
  { id: "a10", title: "Whole Foods", note: "X Money Card", at: atClock(2, 18, 22), cents: -5418, hue: 150, method: "card" },
  { id: "a4", title: "Theo Park", note: "Concert tickets", at: atClock(2, 16, 10), cents: -8600, hue: 156, method: "transfer", handle: "theo_park" },
  { id: "a11", title: "Apple", note: "X Money Card", at: atClock(2, 9, 4), cents: -299, hue: 0, method: "card" },
  { id: "a12", title: "Lina Ortiz", note: "From @linaortiz", at: atClock(3, 19, 40), cents: 2800, hue: 266, method: "transfer", handle: "linaortiz" },
  { id: "a13", title: "Whole Foods", note: "X Money Card", at: atClock(3, 12, 2), cents: -3286, hue: 150, method: "card" },
  { id: "a14", title: "Amazon", note: "X Money Card", at: atClock(3, 10, 28), cents: -3872, hue: 30, method: "card" },
  { id: "a5", title: "Cash back", note: "X Money Card", at: atClock(3, 8, 15), cents: 1418, hue: 0, method: "payout", brand: true },
  { id: "a15", title: "Target", note: "X Money Card", at: atClock(4, 17, 50), cents: -2615, hue: 0, method: "card" },
  { id: "a16", title: "Shell", note: "X Money Card", at: atClock(4, 13, 8), cents: -4890, hue: 48, method: "card" },
  { id: "a17", title: "Lyft", note: "X Money Card", at: atClock(4, 8, 36), cents: -1640, hue: 320, method: "card" },
  { id: "a18", title: "YouTube", note: "X Money Card", at: atClock(5, 21, 14), cents: -1399, hue: 0, method: "card" },
  { id: "a6", title: "Uber", note: "X Money Card", at: atClock(5, 18, 26), cents: -1820, hue: 0, method: "card" },
  { id: "a19", title: "Airbnb", note: "X Money Card", at: atClock(6, 11, 20), cents: -18600, hue: 4, method: "card" },
  { id: "a20", title: "Starbucks", note: "X Money Card", at: atClock(6, 8, 52), cents: -725, hue: 150, method: "card" },
]
START_ACTIVITY.sort((a, b) => b.at - a.at)

export function activityDay(at: number) {
  const date = new Date(at)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

/** Today keeps the relative clock. Older rows show the time, because the day is already in the header. */
export function activityWhen(at: number) {
  if (activityDay(at) === activityDay(Date.now())) return since(at)
  return new Date(at).toLocaleTimeString(locale(), { hour: "numeric", minute: "2-digit" })
}

export function activityDayLabel(at: number) {
  const copy = t()
  const start = (value: number) => {
    const date = new Date(value)
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  }
  const day = start(at)
  const today = start(Date.now())
  if (day === today) return copy.today
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  if (day === yesterday.getTime()) return copy.yesterday
  return new Date(at).toLocaleDateString(locale(), { day: "numeric", month: "short" })
}

const charge = (id: string, title: string, card: string, days: number, hour: number, minute: number, cents: number, hue: number): Activity => ({ id, title, note: `${card} card`, at: atClock(days, hour, minute), cents: -cents, hue, method: "card" })

/** What each extra card has been charged, newest first. */
export const START_CHARGES: Record<string, Activity[]> = {
  v1: Array.from({ length: 12 }, (_, i) => charge(`n${i}`, "Netflix", "Netflix", 9 + i * 30, 6, 4, 1549, 356)),
  v2: [
    charge("tr1", "Alaska Airlines", "Travel", 9, 14, 36, 21400, 212),
    charge("tr2", "Hotel Zephyr", "Travel", 12, 11, 8, 16800, 262),
    charge("tr3", "Alaska Airlines", "Travel", 58, 19, 52, 9600, 212),
    charge("tr4", "Hotel Zephyr", "Travel", 131, 16, 20, 32000, 262),
    charge("tr5", "Alaska Airlines", "Travel", 236, 8, 45, 18800, 212),
  ],
  v3: [
    charge("mk1", "Vintage lamp", "Marketplace", 10, 20, 14, 3800, 150),
    charge("mk2", "Camera strap", "Marketplace", 37, 13, 37, 2400, 172),
    charge("mk3", "Used keyboard", "Marketplace", 84, 18, 2, 6500, 128),
    charge("mk4", "Desk chair", "Marketplace", 190, 10, 51, 8200, 150),
  ],
}

const monthStart = (at: number) => new Date(new Date(at).getFullYear(), new Date(at).getMonth(), 1).getTime()

/** What was left on a card at a moment: monthly limits refill on the 1st. */
export function leftAt(limit: number, once: boolean, charges: Activity[], at: number) {
  const from = once ? 0 : monthStart(at)
  const spent = charges.reduce((sum, c) => (c.at > from && c.at <= at ? sum - c.cents : sum), 0)
  return Math.max(0, limit - spent)
}

export type Message = {
  id: string
  at: number
  mine: boolean
  text?: string
  /** `pending` is a request whose payment is still inside the undo window. */
  money?: { kind: "payment" | "request" | "gift"; cents: number; note: string; paid?: boolean; pending?: boolean }
}

export type Threads = Record<string, Message[]>

const when = (id: string) => START_ACTIVITY.find((a) => a.id === id)!.at
const MINUTE = 60_000

export const START_THREADS: Threads = {
  mayachen: [
    { id: "m1", at: ago(3), mine: false, text: "That ramen place was unreal" },
    { id: "m2", at: ago(2.6), mine: true, text: "Already planning the next visit" },
    { id: "m4", at: when("a1"), mine: false, money: { kind: "payment", cents: 4200, note: "Dinner on Friday", paid: true } },
    { id: "m3", at: ago(0.3), mine: false, money: { kind: "request", cents: 1450, note: "Your half of the cab" } },
  ],
  theo_park: [
    { id: "t1", at: when("a4") - 60 * MINUTE, mine: false, text: "Got the seats, row 8" },
    { id: "t2", at: when("a4"), mine: true, money: { kind: "payment", cents: 8600, note: "Concert tickets", paid: true } },
    { id: "t3", at: when("a4") + 4 * MINUTE, mine: false, text: "Perfect. See you there" },
  ],
  linaortiz: [
    { id: "l2", at: when("a12"), mine: false, money: { kind: "payment", cents: 2800, note: "", paid: true } },
    { id: "l1", at: when("a12") + 6 * MINUTE, mine: false, text: "Are you in for the ski trip?" },
  ],
  benjitaylor: [],
  nikitabier: [],
}

export const REPLIES = ["Sounds good", "On it", "Ha, love that", "Talk soon"]

export function since(at: number) {
  const copy = t()
  const minutes = Math.floor((Date.now() - at) / 60_000)
  if (minutes < 1) return copy.justNow
  if (minutes < 60) return copy.mAgo(minutes)
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? copy.hAgo(hours) : copy.dAgo(Math.floor(hours / 24))
}

export function sinceShort(at: number) {
  const text = since(at)
  return text.replace(" ago", "")
}

export type Range = "1W" | "1M" | "3M" | "1Y"
export const RANGES: Range[] = ["1W", "1M", "3M", "1Y"]
export const POINTS = 64

const SPAN_DAYS: Record<Range, number> = { "1W": 7, "1M": 30, "3M": 91, "1Y": 365 }
/** Where each range starts; a week is covered by the activity itself. */
const START_RATIO: Partial<Record<Range, number>> = { "1M": 0.79, "3M": 0.66, "1Y": 0.34 }
const SEED: Record<Range, number> = { "1W": 7, "1M": 31, "3M": 97, "1Y": 211 }

function random(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

// The recent end of every chart is the activity list read backwards. Before that,
// a balance moves in steps: money arrives in lumps and leaks out slowly.
function history(range: Range) {
  const next = random(SEED[range])
  const now = Date.now()
  const times = Array.from({ length: POINTS }, (_, i) => now - SPAN_DAYS[range] * 86_400_000 * (1 - i / (POINTS - 1)))
  const oldest = START_ACTIVITY.at(-1)!.at
  const balanceAt = (at: number) => START_ACTIVITY.reduce((sum, a) => (a.at > at ? sum - a.cents : sum), START_CENTS)
  const before = balanceAt(oldest - 1)
  const made = times.filter((time) => time < oldest).length
  const ratio = START_RATIO[range]
  const start = ratio ? START_CENTS * ratio : before

  const raw: number[] = []
  let drift = 0
  for (let i = 0; i < made; i++) {
    drift += (next() - 0.56) * START_CENTS * 0.018
    if (next() > 0.9) drift += START_CENTS * (0.035 + next() * 0.05)
    raw.push(drift)
  }
  return times.map((time, i) => {
    if (i >= made) return balanceAt(time)
    const step = i / Math.max(1, made - 1)
    const noise = raw[i] - raw[0] - (raw[made - 1] - raw[0]) * step
    return Math.round(start + (before - start) * step + (ratio ? noise : 0))
  })
}

const HISTORY = Object.fromEntries(RANGES.map((r) => [r, history(r)])) as Record<Range, number[]>

/** History for a range, with every balance change made during the demo appended at the end. */
export function series(range: Range, changes: number[]) {
  const recent = changes.slice(-12)
  // Each change holds for two samples so a small transfer still reads as a step.
  const tail = recent.flatMap((cents) => [cents, cents])
  const history = HISTORY[range]
  return tail.length ? [history[0], ...history.slice(tail.length + 1), ...tail] : history
}

export function pointDate(range: Range, index: number) {
  const daysAgo = SPAN_DAYS[range] * (1 - index / (POINTS - 1))
  const date = new Date(Date.now() - daysAgo * 86_400_000)
  if (index === POINTS - 1) return t().today
  return date.toLocaleDateString(locale(), {
    month: "short",
    day: "numeric",
    ...(range === "1W" ? { weekday: "short" } : {}),
    ...(range === "1Y" ? { year: "numeric" } : {}),
  })
}

export const rangeLabel = (range: Range) => {
  const copy = t()
  return range === "1W" ? copy.pastWeek : range === "1M" ? copy.pastMonth : range === "3M" ? copy.past3 : copy.pastYear
}

export function money(cents: number) {
  return (Math.abs(cents) / 100).toLocaleString(locale(), { style: "currency", currency: "USD" })
}

/** For balances, which can dip below zero in the forecast. */
export const signed = (cents: number) => `${cents < 0 ? "−" : ""}${money(cents)}`

/** "$25" for round amounts, "$25.50" otherwise. */
export function shortMoney(cents: number) {
  return cents % 100 === 0 ? `$${(cents / 100).toLocaleString(locale())}` : money(cents)
}
