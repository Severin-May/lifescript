const stageIcons = { SYNTAX: '✏️', VALIDATION: '🧩' }

function OutputPanel({ data, onSelect }) {
  if (!data) return null

  if (data.valid) {
    return (
      <div className='bg-panel px-4 py-3 border-t border-line text-sm'>
        <p className='text-green-400 light:text-green-700 font-semibold'>
          <span className='inline-block motion-safe:animate-pop'>✓</span> Your
          plan looks good
        </p>
        <p className='text-fg-dim'>
          Open Calendar to see when everything happens.
        </p>
      </div>
    )
  }

  const problems = data.diagnostics ?? []
  return (
    <div className='bg-panel p-4 border-t border-line max-h-48 overflow-y-auto'>
      <p className='text-amber-300 light:text-amber-700 font-semibold mb-2'>
        Almost there!{' '}
        {problems.length === 1
          ? '1 thing to fix'
          : `${problems.length} things to fix`}
      </p>
      <ul className='space-y-1.5 text-sm'>
        {problems.map((d, i) => {
          const message =
            d.stage === 'INTERNAL'
              ? 'Something went wrong on our side. Please try again.'
              : d.message
          const icon = stageIcons[d.stage]
          const card =
            'w-full text-left rounded-md border border-line border-l-4 border-l-amber-400 light:border-l-amber-500 bg-app px-3 py-1.5 text-fg-soft'
          return (
            <li key={i}>
              {d.startLineNumber > 0 ? (
                <button
                  onClick={() => onSelect(d)}
                  title='Show in the plan'
                  className={`${card} hover:bg-raised`}
                >
                  <span className='text-xs text-subtle mr-1'>
                    Line {d.startLineNumber}
                  </span>{' '}
                  {icon && <span aria-hidden='true'>{icon} </span>}
                  {message}
                </button>
              ) : (
                <p className={card}>
                  {icon && <span aria-hidden='true'>{icon} </span>}
                  {message}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default OutputPanel
