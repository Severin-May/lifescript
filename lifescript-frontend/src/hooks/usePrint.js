import { useState, useEffect } from 'react'
import { applyTheme } from './useTheme'

function addPageRule() {
  const style = document.createElement('style')
  style.textContent = '@page { size: landscape; }'
  document.head.append(style)
  return () => style.remove()
}

export function usePrint(theme) {
  const [target, setTarget] = useState(null)

  useEffect(() => {
    if (!target) return
    const removePageRule = addPageRule()
    const done = () => {
      removePageRule()
      applyTheme(theme)
      setTarget(null)
    }
    window.addEventListener('afterprint', done, { once: true })
    applyTheme('light')
    const frame = requestAnimationFrame(() => window.print())
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('afterprint', done)
      removePageRule()
    }
  }, [target, theme])

  return [target, setTarget]
}
