import PrintCalendar from './PrintCalendar'
import ScheduleTable from './ScheduleTable'
import { formatDateRange } from '../dates'

// Only on paper: the chosen schedule view under a title, with nothing else of the app.
function PrintView({ target, schedule, planName }) {
  if (!target || !schedule) return null
  const dates = Object.keys(schedule.days).sort()
  return (
    <div className='hidden print:block bg-white text-fg'>
      <h1 className='text-lg font-semibold'>{planName || 'Untitled plan'}</h1>
      {dates.length > 0 && (
        <p className='mb-3 text-sm text-muted'>
          {formatDateRange(dates[0], dates.at(-1))}
        </p>
      )}
      {target === 'calendar' ? (
        <PrintCalendar schedule={schedule} />
      ) : (
        <ScheduleTable schedule={schedule} />
      )}
    </div>
  )
}

export default PrintView
