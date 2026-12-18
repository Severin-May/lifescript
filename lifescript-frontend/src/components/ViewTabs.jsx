import { views } from '../views'
import { brandText } from './brand'

function ViewTabs({ openIds, onToggle }) {
  return (
    <div
      role='tablist'
      aria-label='Views'
      aria-multiselectable='true'
      data-tour='views'
      className='flex items-center gap-0.5 rounded-full border border-line bg-panel p-0.5'
    >
      {views.map(({ id, label }) => {
        const open = openIds.includes(id)
        return (
          <button
            key={id}
            role='tab'
            aria-selected={open}
            onClick={() => onToggle(id)}
            title={open ? `Hide ${label}` : `Show ${label}`}
            className={`flex items-center gap-2 rounded-full px-3.5 py-0.5 text-sm font-medium ${open ? 'bg-raised light:bg-app shadow-sm' : 'opacity-50 hover:opacity-90'}`}
          >
            <span className={brandText}>{label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ViewTabs
