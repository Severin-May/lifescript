import AlgorithmMenu from './AlgorithmMenu'
import { primaryFill } from './buttonStyles'

function ScheduleButton({ onSchedule, running, algorithm, onAlgorithmChange }) {
  return (
    <div className={`flex items-stretch rounded-full ${primaryFill}`}>
      <button
        onClick={onSchedule}
        disabled={running}
        aria-busy={running}
        data-tour='schedule'
        className='group flex items-center gap-2 rounded-l-full py-1 pl-4 pr-3.5 text-sm font-semibold hover:bg-white/25 disabled:cursor-wait disabled:opacity-60'
      >
        {running ? (
          <span
            aria-hidden='true'
            className='size-3 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin'
          />
        ) : (
          <span
            aria-hidden='true'
            className='text-xs transition-transform group-hover:scale-125'
          >
            ▶
          </span>
        )}
        {running ? 'Scheduling…' : 'Schedule'}
      </button>
      <span aria-hidden='true' className='my-1.5 w-px bg-current opacity-20' />
      <AlgorithmMenu
        value={algorithm}
        onChange={onAlgorithmChange}
        buttonClassName='flex items-center gap-1.5 rounded-r-full py-1 pl-2.5 pr-3 text-xs font-medium hover:bg-white/25'
      />
    </div>
  )
}

export default ScheduleButton
