import { useState, useRef } from 'react'

const KEY_STEP = 16

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

function load(storageKey, fallback) {
  const saved = Number(localStorage.getItem(storageKey))
  return saved > 0 ? saved : fallback
}

// edge: the panel side the handle sits on. A handle on the right edge widens the panel when dragged right.
export function useResizableWidth({
  storageKey,
  defaultWidth,
  min,
  max,
  edge
}) {
  const [stored, setStored] = useState(() => load(storageKey, defaultWidth))
  const drag = useRef(null)
  const width = clamp(stored, min, max)
  const direction = edge === 'right' ? 1 : -1

  const setWidth = (next) => {
    const value = clamp(Math.round(next), min, max)
    setStored(value)
    localStorage.setItem(storageKey, String(value))
  }

  const stopDrag = () => {
    drag.current = null
  }

  const handleProps = {
    role: 'separator',
    tabIndex: 0,
    'aria-orientation': 'vertical',
    'aria-valuenow': width,
    'aria-valuemin': min,
    'aria-valuemax': max,
    onPointerDown: (e) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { x: e.clientX, width }
    },
    onPointerMove: (e) => {
      if (drag.current)
        setWidth(drag.current.width + direction * (e.clientX - drag.current.x))
    },
    onPointerUp: stopDrag,
    onLostPointerCapture: stopDrag,
    onDoubleClick: () => setWidth(defaultWidth),
    onKeyDown: (e) => {
      const step = { ArrowRight: KEY_STEP, ArrowLeft: -KEY_STEP }[e.key]
      if (!step) return
      e.preventDefault()
      setWidth(width + direction * step)
    }
  }

  return { width, handleProps }
}
