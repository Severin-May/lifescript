import { useEffect } from 'react'

export function useDismiss(ref, open, close) {
  useEffect(() => {
    if (!open) return
    const onOutsideClick = (e) => {
      if (!ref.current.contains(e.target)) close()
    }
    const onEscape = (e) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onOutsideClick)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onOutsideClick)
      document.removeEventListener('keydown', onEscape)
    }
  }, [ref, open, close])
}
