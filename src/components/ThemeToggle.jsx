import { useState } from 'react'
import { buttonStyles } from './ui/buttonStyles.js'

const STORAGE_KEY = 'eduassign-theme'

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light')
  const next = theme === 'dark' ? 'light' : 'dark'

  const toggle = () => {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be blocked; the choice then lasts until reload.
    }
    setTheme(next)
  }

  return (
    <button type="button" onClick={toggle} aria-label={`Use ${next} theme`} className={buttonStyles('outline', 'w-11 !px-0')}>
      <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
    </button>
  )
}
