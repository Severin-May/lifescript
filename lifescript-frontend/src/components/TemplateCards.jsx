import { templates } from '../templates'

// On phones each card is one line; the description stays in the tooltip.
function TemplateCards({ onPick, vertical = false }) {
  return (
    <div
      className={
        vertical
          ? 'flex flex-col gap-1.5'
          : 'flex flex-wrap justify-center gap-2 min-[480px]:gap-3 w-full'
      }
    >
      {templates.map((template) => (
        <button
          key={template.id}
          onClick={() => onPick(template)}
          title={template.description}
          className={`pointer-events-auto text-left bg-panel hover:bg-raised border border-line hover:border-blue-500 rounded-lg px-3 py-1.5 min-[480px]:py-2 ${vertical ? 'w-full' : 'w-full min-[480px]:w-56'}`}
        >
          <p className='font-semibold'>
            {template.icon} {template.title}
          </p>
          <p className='hidden min-[480px]:block text-sm text-muted leading-snug'>
            {template.description}
          </p>
        </button>
      ))}
    </div>
  )
}

export default TemplateCards
