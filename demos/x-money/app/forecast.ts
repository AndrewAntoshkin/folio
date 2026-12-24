import { POINTS, series } from "./data"
import { locale, phrase, t } from "./lang"

export type Subscription = { id: string; name: string; cents: number; day: number; color: string }

export const SUBSCRIPTIONS: Subscription[] = [
  { id: "netflix", name: "Netflix", cents: 1549, day: 21, color: "#c4252f" },
  { id: "figma", name: "Figma", cents: 1500, day: 5, color: "#7b4dd6" },
  { id: "spotify", name: "Spotify", cents: 1199, day: 29, color: "#18a153" },
  { id: "icloud", name: "iCloud", cents: 299, day: 28, color: "#2a8fd6" },
  { id: "adobe", name: "Adobe", cents: 5499, day: 12, color: "#d9462b" },
  { id: "chatgpt", name: "ChatGPT", cents: 2000, day: 14, color: "#14856f" },
  { id: "gym", name: "Gym", cents: 4500, day: 16, color: "#d98a1f" },
  { id: "premium", name: "Premium", cents: 800, day: 20, color: "#4a5561" },
  { id: "nyt", name: "NYT", cents: 400, day: 22, color: "#77715f" },
]

export type Event = { day: number; name: string; cents: number }

const PAST_DAYS = 14
const AHEAD_DAYS = 30
export const TODAY_INDEX = Math.round((PAST_DAYS / (PAST_DAYS + AHEAD_DAYS)) * (POINTS - 1))

export const dayAt = (index: number) =>
  index <= TODAY_INDEX
    ? -PAST_DAYS * (1 - index / TODAY_INDEX)
    : (AHEAD_DAYS * (index - TODAY_INDEX)) / (POINTS - 1 - TODAY_INDEX)

export const indexOfDay = (day: number) => Math.round(TODAY_INDEX + (day / AHEAD_DAYS) * (POINTS - 1 - TODAY_INDEX))

export function upcoming(balance: number, subscriptions: Subscription[]): Event[] {
  return [
    ...subscriptions.map((s) => ({ day: s.day, name: s.name, cents: -s.cents })),
    // 6% APY, credited monthly.
    { day: 8, name: phrase("Interest"), cents: Math.round((balance * 0.06) / 12) },
    { day: 9, name: phrase("Rent"), cents: -195000 },
    { day: 13, name: phrase("Salary"), cents: 240000 },
    { day: 18, name: phrase("Creator payout"), cents: 31240 },
  ].sort((a, b) => a.day - b.day)
}

export function forecast(balance: number, changes: number[], events: Event[]) {
  const month = series("1M", changes)
  return Array.from({ length: POINTS }, (_, i) => {
    if (i < TODAY_INDEX) return month[Math.round((POINTS - 1) * (1 + dayAt(i) / 30))]
    // An event shows from the sample that stands for its day, so scrubbing and markers agree.
    return events.reduce((sum, e) => (indexOfDay(e.day) <= i ? sum + e.cents : sum), balance)
  })
}

export function dayLabel(day: number) {
  const rounded = Math.round(day)
  if (rounded === 0) return t().today
  return new Date(Date.now() + rounded * 86_400_000).toLocaleDateString(locale(), { month: "short", day: "numeric", weekday: "short" })
}
