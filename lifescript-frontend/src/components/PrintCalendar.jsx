import { layoutWeek } from '../calendarLayout'
import { parseIsoDate } from '../dates'
import { endMinutes, minutesOf, formatEnd, formatHour } from '../scheduleTime'
import { typeStyles, typeEdges, breakStyle } from './entryStyles'
import { emojiFor } from '../entryEmoji'

const PAGE_HEIGHT = 520
const MAX_HOUR_HEIGHT = 72
const COMPACT_BELOW = 45

function hourRange(days) {
  const entries = days.flatMap((day) => day.blocks.map((b) => b.entry))
  if (entries.length === 0) return [8, 18]
  const first = Math.min(...entries.map((e) => minutesOf(e.start)))
  const last = Math.max(...entries.map((e) => endMinutes(e.end)))
  return [Math.floor(first / 60), Math.ceil(last / 60)]
}

function PrintCalendar({ schedule }) {
  const days = layoutWeek(schedule).days.filter((day) => day.inPeriod)
  const [from, to] = hourRange(days)
  const hourHeight = Math.min(MAX_HOUR_HEIGHT, PAGE_HEIGHT / (to - from))
  const px = (minutes) => ((minutes - from * 60) / 60) * hourHeight
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const columns = {
    gridTemplateColumns: `3rem repeat(${days.length}, minmax(0, 1fr))`
  }

  return (
    <div className='text-xs'>
      <div className='grid border-b border-line' style={columns}>
        <div />
        {days.map(({ date }) => (
          <div key={date} className='py-1 text-center font-medium'>
            {parseIsoDate(date).toLocaleDateString('en-US', {
              weekday: 'short'
            })}{' '}
            {parseIsoDate(date).getDate()}
          </div>
        ))}
      </div>
      <div className='grid' style={columns}>
        <div className='relative' style={{ height: px(to * 60) }}>
          {hours.map((h) => (
            <span
              key={h}
              className='absolute right-1.5 -translate-y-1/2 text-[10px] text-muted'
              style={{ top: px(h * 60) }}
            >
              {formatHour(h)}
            </span>
          ))}
        </div>
        {days.map((day) => (
          <div
            key={day.date}
            className='relative border-l border-line-soft'
            style={{ height: px(to * 60) }}
          >
            {hours.map((h) => (
              <div
                key={h}
                className='absolute inset-x-0 border-t border-line-soft'
                style={{ top: px(h * 60) }}
              />
            ))}
            {day.blocks.map(({ entry, top, length }, i) => {
              const style = { top: px(top), height: (length / 60) * hourHeight }
              if (entry.type === 'BREAK')
                return (
                  <div
                    key={i}
                    className={`absolute inset-x-0.5 ${breakStyle}`}
                    style={style}
                  />
                )
              const emoji = emojiFor(entry.name)
              return (
                <div
                  key={i}
                  className={`absolute inset-x-0.5 overflow-hidden rounded border-l-[3px] px-1 ${length < COMPACT_BELOW ? 'flex items-center gap-1 text-[9px] leading-none whitespace-nowrap' : 'leading-tight'} ${typeStyles[entry.type]} ${typeEdges[entry.type]}`}
                  style={style}
                >
                  <span className='font-medium'>
                    {emoji && `${emoji} `}
                    {entry.name}
                  </span>{' '}
                  <span className='opacity-80'>
                    {entry.start}–{formatEnd(entry.end)}
                  </span>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export default PrintCalendar
