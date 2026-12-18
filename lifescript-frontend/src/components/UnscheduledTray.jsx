import { formatShortDate } from '../dates'
import { hintFor } from '../unscheduledHints'

// Amber rather than red: the plan isn't wrong, the week is just full.
function UnscheduledTray({ items }) {
  if (items.length === 0) return null
  return (
    <section className='mb-3 rounded-lg border border-amber-800/60 light:border-amber-200 bg-amber-950/30 light:bg-amber-50 px-3 py-2'>
      <h3 className='font-semibold text-amber-300 light:text-amber-700'>
        Couldn't fit {items.length === 1 ? '1 thing' : `${items.length} things`}
      </h3>
      <ul className='mt-1 space-y-1.5 text-amber-100/90 light:text-amber-900'>
        {items.map((u, i) => {
          const hint = hintFor(u.reason)
          return (
            <li key={i}>
              <span className='font-medium'>{u.name}</span>
              {u.date && ` (${formatShortDate(u.date)})`}: {u.reason}
              {hint && (
                <p className='text-xs text-amber-300/80 light:text-amber-700'>
                  💡 {hint}
                </p>
              )}
              {u.note && <p className='text-muted italic'>{u.note}</p>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default UnscheduledTray
