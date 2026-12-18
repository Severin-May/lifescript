import { useState } from 'react'
import { tokenColors } from '../language/syntax'

const storageKey = 'lifescript.theme'

export const loadTheme = () =>
  localStorage.getItem(storageKey) === 'light' ? 'light' : 'dark'

export function applyTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  for (const [token, color] of Object.entries(tokenColors[theme]))
    root.style.setProperty(`--token-${token}`, color)
}

export function useTheme() {
  const [theme, setTheme] = useState(loadTheme)

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(storageKey, next)
    applyTheme(next)
    setTheme(next)
  }

  return [theme, toggle]
}
