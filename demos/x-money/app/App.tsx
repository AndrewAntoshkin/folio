import { motion, MotionConfig } from "motion/react"
import { useEffect, useState } from "react"
import { about, t } from "./lang"
import { Icon, spring } from "./ui"
import { Disclaimer, Wallet } from "./Wallet"

type Theme = "dark" | "light"

/** Phones go full screen; everything else gets the 390×844 frame. */
function usePhone() {
  const query = "(max-width: 500px), (max-height: 500px) and (pointer: coarse)"
  const [phone, setPhone] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    // An on-screen keyboard shrinks the window; switching layouts then would restart the demo.
    const update = () => document.activeElement?.tagName !== "INPUT" && setPhone(media.matches)
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])
  return phone
}

export function App() {
  const phone = usePhone()
  const notes = about()
  const [theme, setTheme] = useState<Theme>("dark")
  const [run, setRun] = useState(0)
  // The theme belongs to the app, so the page around the phone stays dark.
  useEffect(() => {
    const light = phone && theme === "light"
    document.querySelector('meta[name="theme-color"]')!.setAttribute("content", light ? "#ffffff" : "#000000")
  }, [phone, theme])

  const controls = <Controls theme={theme} onTheme={setTheme} onReset={() => setRun((n) => n + 1)} />

  return (
    <MotionConfig reducedMotion="user">
      {phone ? (
        <main className="stage is-phone">
          <Wallet key={run} theme={theme} footer={controls} />
        </main>
      ) : (
        <main className="stage">
          <aside className="about" lang={notes.lang}>
            <h1>X Money</h1>
            <p>{notes.text}</p>
            <ul>
              {notes.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <a className="about-link" href={notes.href}>
              {notes.made}
            </a>
          </aside>
          <div className="device">
            <Wallet key={run} theme={theme} framed />
          </div>
          <aside className="side">
            {controls}
            <Disclaimer />
          </aside>
        </main>
      )}
    </MotionConfig>
  )
}

function Controls({
  theme,
  onTheme,
  onReset,
}: {
  theme: Theme
  onTheme: (t: Theme) => void
  onReset: () => void
}) {
  const copy = t()
  return (
    <div className="controls">
      <div className="segmented" role="group" aria-label={copy.theme}>
        {(["dark", "light"] as const).map((item) => (
          <button key={item} type="button" aria-pressed={theme === item} onClick={() => onTheme(item)}>
            {theme === item && <motion.span layoutId="theme-thumb" className="thumb" transition={spring} />}
            <Icon name={item === "dark" ? "moon" : "sun"} size={15} />
            <span>{item === "dark" ? copy.dark : copy.light}</span>
          </button>
        ))}
      </div>
      <button type="button" className="reset" onClick={onReset}>
        <Icon name="reset" size={15} />
        {copy.reset}
      </button>
    </div>
  )
}
