const buttonStyle = 'w-12 h-12 flex items-center justify-center border-l-2'
const idleStyle = 'border-transparent text-subtle hover:text-fg-soft'

// Panels at the top toggle; actions at the bottom (tour, about) just run.
function ActivityBar({ views, activeId, onToggle, actions = [] }) {
  return (
    <nav
      className='w-12 flex flex-col items-center gap-1 py-2 bg-bar border-r border-line-soft'
      aria-label='Side views'
    >
      {views.map(({ id, label, Icon }) => {
        const active = id === activeId
        return (
          <button
            key={id}
            onClick={() => onToggle(id)}
            title={label}
            aria-label={label}
            aria-pressed={active}
            data-tour={`sidebar-${id}`}
            className={`${buttonStyle} ${active ? 'border-fg text-fg' : idleStyle}`}
          >
            <Icon />
          </button>
        )
      })}
      <div className='mt-auto flex flex-col gap-1'>
        {actions.map(({ id, label, Icon, onClick }) => (
          <button
            key={id}
            onClick={onClick}
            title={label}
            aria-label={label}
            className={`${buttonStyle} ${idleStyle}`}
          >
            <Icon />
          </button>
        ))}
      </div>
    </nav>
  )
}

export default ActivityBar
