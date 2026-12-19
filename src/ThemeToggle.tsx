import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

const THEME_KEY = 'codnbots-theme'

function readTheme() {
  try {
    return { dark: localStorage.getItem(THEME_KEY) === 'dark', issue: '' }
  } catch {
    return { dark: false, issue: 'Theme preference could not be loaded.' }
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme.dark ? 'dark' : 'light'
  }, [theme.dark])

  function toggleTheme() {
    const dark = !theme.dark
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    setTheme({ dark, issue: '' })
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      setTheme({ dark, issue: 'Theme changed, but could not be saved for your next visit.' })
    }
  }

  const Icon = theme.dark ? Sun : Moon
  const label = theme.dark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <>
      <button
        className="theme-toggle"
        type="button"
        aria-label={label}
        aria-pressed={theme.dark}
        title={label}
        onClick={toggleTheme}
      >
        <Icon size={16} aria-hidden="true" />
        <span>{theme.dark ? 'Light' : 'Dark'}</span>
      </button>
      {theme.issue && <span className="theme-status" role="status">{theme.issue}</span>}
    </>
  )
}
