import { useRef, useEffect } from 'react'
import { formatWeekdayDate } from '../dates'
import { formatEnd, formatLength } from '../scheduleTime'
import { typeStyles, warningText } from './entryStyles'

const placements = {
  right: (top) => ({ top, left: 'calc(100% + 4px)' }),
  left: (top) => ({ top, right: 'calc(100% + 4px)' }),
  below: (top, bottom) => ({ top: bottom, left: 4, right: 4 })
}

// Clicks on another block are left to that block, which switches the card instead of closing it.
function useCloseOutside(cardRef, onClose) {
  useEffect(() => {
    const onPointerDown = (e) => {
      if (
        !cardRef.current.contains(e.target) &&
        !e.target.closest('[data-block]')
      )
        onClose()
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [cardRef, onClose])
}

function BlockDetails({
  date,
  entry,
  warnings,
  rest,
  top,
  bottom,
  placement,
  onClose,
  onShowInPlan
}) {
  const card = useRef(null)
  useCloseOutside(card, onClose)

  return (
    <div
      ref={card}
      role='dialog'
      aria-label={entry.name}
      className={`absolute z-20 ${placement === 'below' ? '' : 'w-64'} bg-app border border-line rounded-lg shadow-2xl p-3 text-sm`}
      style={placements[placement](top, bottom)}
    >
      <div className='flex items-start gap-2'>
        <h3 className='font-semibold text-fg break-words min-w-0'>
          {entry.name}
        </h3>
        <span
          className={`shrink-0 text-xs px-1.5 rounded-md ${typeStyles[entry.type] ?? 'bg-raised'}`}
        >
          {entry.type.toLowerCase()}
        </span>
        <button
          onClick={onClose}
          aria-label='Close'
          className='ml-auto -mt-1 px-1 text-muted hover:text-fg'
        >
          ×
        </button>
      </div>
      <p className='text-fg-dim mt-1'>
        {formatWeekdayDate(date)} · {entry.start}–{formatEnd(entry.end)} ·{' '}
        {formatLength(entry.start, entry.end)}
      </p>
      {entry.note && <p className='mt-2 text-muted italic'>{entry.note}</p>}
      {warnings.length > 0 && (
        <ul className={`mt-2 space-y-1 ${warningText}`}>
          {warnings.map((w, i) => (
            <li key={i}>⚠ {w}</li>
          ))}
        </ul>
      )}
      {rest && (
        <p className='mt-2 text-xs text-subtle'>
          Then a {formatLength(rest.start, rest.end)} break
        </p>
      )}
      {onShowInPlan && (
        <button
          onClick={() => {
            onClose()
            onShowInPlan(entry)
          }}
          className='mt-3 text-sm text-blue-400 light:text-blue-600 hover:underline'
        >
          Show in plan
        </button>
      )}
    </div>
  )
}

export default BlockDetails
