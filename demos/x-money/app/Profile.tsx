import { MY_HANDLE } from "./data"
import { Sheet } from "./Sheet"
import { Avatar, Icon } from "./ui"
import { phrase, rangeName, t } from "./lang"

export function Profile({ hidden, onToggleHidden, onQr, onClose }: { hidden: boolean; onToggleHidden: () => void; onQr: () => void; onClose: () => void }) {
  return (
    <Sheet title={t().profileTitle} onClose={onClose}>
      <div className="profile">
        <Avatar name="Andrew Antoshkin" hue={205} size={88} />
        <h3>Andrew Antoshkin</h3>
        <p>@{MY_HANDLE}</p>
        <div className="profile-list">
          <button type="button" onClick={onQr}>
            {t().myQr}
            <Icon name="receive" size={18} />
          </button>
          <button type="button" className={hidden ? "switch is-on" : "switch"} role="switch" aria-checked={hidden} onClick={onToggleHidden}>
            <span>{t().hideBalance}</span>
            <i />
          </button>
          <a href="https://antoshkin.tech/" target="_blank" rel="noreferrer">
            antoshkin.tech
            <Icon name="send" size={18} />
          </a>
          <a href={`https://x.com/${MY_HANDLE}`} target="_blank" rel="noreferrer">
            {t().follow}
            <Icon name="send" size={18} />
          </a>
        </div>
      </div>
    </Sheet>
  )
}
