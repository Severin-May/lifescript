import TemplateCards from './TemplateCards'
import PlannerIllustration from './PlannerIllustration'

function TemplatePicker({ onPick, onTour }) {
  return (
    <div className='absolute inset-0 flex flex-col items-center justify-center-safe gap-3 min-[480px]:gap-4 p-4 min-[480px]:p-6 pointer-events-none'>
      <PlannerIllustration />
      <p className='text-fg-dim'>Start from a template</p>
      <TemplateCards onPick={onPick} />
      <p className='text-sm text-subtle'>
        or just start typing
        {onTour && (
          <>
            {' · '}
            <button
              onClick={onTour}
              className='pointer-events-auto text-blue-400 light:text-blue-600 hover:underline'
            >
              Take the tour
            </button>
          </>
        )}
      </p>
    </div>
  )
}

export default TemplatePicker
