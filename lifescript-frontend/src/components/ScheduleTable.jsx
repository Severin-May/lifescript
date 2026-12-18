import { Fragment } from 'react'
import { formatWeekdayDate } from '../dates'
import { formatLength } from '../scheduleTime'
import { rowsByDay } from '../scheduleRows'
import { typeDots, warningText } from './entryStyles'
import UnscheduledTray from './UnscheduledTray'

// A week per table at most; longer periods continue in another table below.
const DAYS_PER_TABLE = 7

const lengthOf = (entry) => formatLength(entry.start, entry.end)

// Long names wrap after an underscore rather than mid-word.
const wrappable = (name) =>
  name.split('_').map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          _<wbr />
        </>
      )}
      {part}
    </Fragment>
  ))

function EntryCell({ row: { entry, rest, warnings } }) {
  return (
    <div className='grid grid-cols-[auto_1fr] gap-x-2'>
      <span className='font-mono text-xs leading-5 text-muted'>
        {entry.start}
      </span>
      <div className='min-w-0'>
        <p title={entry.type.toLowerCase()}>
          <span
            aria-hidden='true'
            className={`mr-1.5 inline-block size-2 rounded-full ${typeDots[entry.type]}`}
          />
          <span className='text-fg'>{wrappable(entry.name)}</span>{' '}
          <span className='text-xs text-muted'>{lengthOf(entry)}</span>
        </p>
        {entry.note && (
          <p className='text-xs italic text-muted'>{entry.note}</p>
        )}
        {warnings.map((w, i) => (
          <p key={i} className={`text-xs ${warningText}`}>
            ⚠ {w}
          </p>
        ))}
        {rest && (
          <p className='text-xs text-subtle'>+ break {lengthOf(rest)}</p>
        )}
      </div>
    </div>
  )
}

const cellLines = 'border border-line-soft px-2 py-1.5'

// Row n holds each day's nth entry, so every entry has a cell of its own.
function WeekTable({ days }) {
  const rowCount = Math.max(1, ...days.map((day) => day.rows.length))
  return (
    <table className='w-full table-fixed border-collapse text-left'>
      <thead>
        <tr>
          {days.map(({ date }) => (
            <th
              key={date}
              scope='col'
              className={`${cellLines} bg-panel text-xs font-medium text-fg-soft`}
            >
              {formatWeekdayDate(date)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rowCount }, (_, n) => (
          <tr key={n} className='align-top'>
            {days.map(({ date, rows }) => (
              <td key={date} className={cellLines}>
                {rows[n] ? (
                  <EntryCell row={rows[n]} />
                ) : (
                  n === 0 && <p className='text-xs italic text-subtle'>Free</p>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ScheduleTable({ schedule }) {
  const days = rowsByDay(schedule)
  const weeks = []
  for (let i = 0; i < days.length; i += DAYS_PER_TABLE)
    weeks.push(days.slice(i, i + DAYS_PER_TABLE))

  return (
    <div className='h-full overflow-auto px-4 pt-3 pb-4 text-sm print:overflow-visible print:p-0'>
      <UnscheduledTray items={schedule.unscheduled} />
      {days.every((day) => day.rows.length === 0) ? (
        <p className='text-muted'>Nothing scheduled</p>
      ) : (
        // On screen each day keeps a readable width and the table scrolls; on paper it fits the page.
        <div className='min-w-[60rem] space-y-4 print:min-w-0'>
          {weeks.map((week) => (
            <WeekTable key={week[0].date} days={week} />
          ))}
        </div>
      )}
    </div>
  )
}

export default ScheduleTable
