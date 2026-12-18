import { useState, useLayoutEffect } from 'react'

export function useElementWidth(ref) {
  const [width, setWidth] = useState(Infinity)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return width
}
