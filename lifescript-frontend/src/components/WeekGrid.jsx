import { useRef, useState, useCallback, useLayoutEffect } from 'react'
import { DAY_MINUTES, layoutWeek, daysThatFit } from '../calendarLayout'
import { parseIsoDate, toIsoDate, formatDateRange } from '../dates'
import { useElementWidth } from '../hooks/useElementWidth'
import { useNow } from '../hooks/useNow'
import { formatEnd, formatLength, formatHour } from '../scheduleTime'
import { typeStyles, typeEdges, breakStyle, legend } from './entryStyles'
import { emojiFor } from '../entryEmoji'
import { weekSummary } from '../weekSummary'
import UnscheduledTray from './UnscheduledTray'
import BlockDetails from './BlockDetails'

const HOUR_HEIGHT = 56
// Minutes a block needs for each extra line; shorter blocks keep it in the tooltip.
const SHOW_TIME_FROM = 45
const SHOW_NOTE_FROM = 70
const LABEL_BREAK_FROM = 10
const COMPACT_BELOW = 30

const toPixels = (minutes) => (minutes / 60) * HOUR_HEIGHT
const px = (minutes) => `${toPixels(minutes)}px`

const warnedStyle = 'ring-2 ring-inset ring-yellow-400 light:ring-yellow-500'

// The block's exact size minus a sliver, so back-to-back entries don't merge into one.
const position = ({ top, length }) => ({
  top: px(top),
  height: `calc(${px(length)} - 2px)`
})

const arrowStyle =
  'px-2 rounded-md text-fg-soft hover:bg-raised disabled:text-faint disabled:hover:bg-transparent'

// Arrows only when the panel is too narrow for the whole week.
function DayNav({ from, to, canBack, canForward, onMove }) {
  const paged = canBack || canForward
  return (
    <div className='flex items-center gap-1'>
      {paged && (
        <button
          onClick={() => onMove(-1)}
          disabled={!canBack}
          aria-label='Earlier days'
          className={arrowStyle}
        >
          ‹
        </button>
      )}
      <h2 className='font-medium text-fg-soft px-1'>
        {formatDateRange(from, to)}
      </h2>
      {paged && (
        <button
          onClick={() => onMove(1)}
          disabled={!canForward}
          aria-label='Later days'
          className={arrowStyle}
        >
          ›
        </button>
      )}
    </div>
  )
}

function Legend() {
  return (
    <ul
      aria-label='Legend'
      className='flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted'
    >
      {legend.map(({ label, style }) => (
        <li key={label} className='flex items-center gap-1.5'>
          <span className={`inline-block w-3 h-3 rounded-sm ${style}`} />
          {label}
        </li>
      ))}
    </ul>
  )
}

function DayHeader({ date, inPeriod, isToday }) {
  const day = parseIsoDate(date)
  return (
    <div
      className={`flex items-center justify-center gap-1.5 py-1 ${inPeriod ? '' : 'opacity-40'}`}
    >
      <div
        className={`text-xs uppercase ${isToday ? 'text-blue-400 light:text-blue-600 font-semibold' : 'text-muted'}`}
      >
        {day.toLocaleDateString('en-US', { weekday: 'short' })}
      </div>
      <div
        aria-current={isToday ? 'date' : undefined}
        className={`text-sm font-medium size-6 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-fg'}`}
      >
        {day.getDate()}
      </div>
    </div>
  )
}

// The current time across today's column.
function NowLine({ minute }) {
  return (
    <div
      role='img'
      aria-label='Now'
      className='absolute inset-x-0 z-[5] h-0.5 bg-red-500 pointer-events-none'
      style={{ top: px(minute) }}
    >
      <span className='absolute -left-1 -top-[3px] w-2 h-2 rounded-full bg-red-500' />
    </div>
  )
}

function Block({ block, selected, onSelect }) {
  const { entry, length, warnings } = block
  const time = `${entry.start}–${formatEnd(entry.end)}`

  if (entry.type === 'BREAK') {
    return (
      <div
        className={`absolute inset-x-1 rounded-md flex items-center justify-center overflow-hidden ${breakStyle}`}
        style={position(block)}
        title={`Break after ${entry.name} · ${formatLength(entry.start, entry.end)}`}
      >
        {length >= LABEL_BREAK_FROM && (
          <span className='text-[8px] leading-none italic'>break</span>
        )}
      </div>
    )
  }

  const details = [
    `${entry.name} · ${time}`,
    entry.note,
    ...warnings.map((w) => `⚠ ${w}`)
  ]
    .filter(Boolean)
    .join('\n')
  const warned = warnings.length > 0
  const emoji = emojiFor(entry.name)
  const compact = length < COMPACT_BELOW
  return (
    <button
      data-block
      onClick={onSelect}
      aria-expanded={selected}
      className={`absolute inset-x-1 flex flex-col text-left rounded-lg border-l-[3px] shadow-sm shadow-black/20 px-1.5 overflow-hidden ${compact ? 'justify-center text-[10px] leading-none' : 'py-0.5 text-xs leading-tight'} cursor-pointer transition-transform hover:-translate-y-px ${typeStyles[entry.type] ?? 'bg-raised'} ${typeEdges[entry.type] ?? 'border-line'} ${warned ? warnedStyle : ''} ${selected ? 'outline-2 outline-blue-500' : ''}`}
      style={position(block)}
      title={details}
    >
      <div className='flex items-start gap-1'>
        <span className='font-medium truncate'>
          {emoji && <span aria-hidden='true'>{emoji} </span>}
          {entry.name}
        </span>
        {warned && (
          <span
            role='img'
            aria-label='Warning'
            className={`ml-auto shrink-0 rounded-full bg-yellow-400 light:bg-yellow-500 text-yellow-950 font-bold px-1 ${compact ? 'leading-none' : 'leading-4'}`}
          >
            ⚠
          </span>
        )}
      </div>
      {length >= SHOW_TIME_FROM && <div className='opacity-80'>{time}</div>}
      {length >= SHOW_NOTE_FROM && entry.note && (
        <div className='mt-auto pb-0.5 text-[10px] italic opacity-70 line-clamp-2'>
          {entry.note}
        </div>
      )}
    </button>
  )
}

// Identifies an entry across schedule updates, so an open card doesn't jump to whatever now sits at its index.
const keyOf = (date, entry) => `${date}|${entry.name}|${entry.start}`

// Beside the column, towards the middle of the grid; below the block when one day fills the width.
function placementOf(index, count) {
  if (count === 1) return 'below'
  return index < count / 2 ? 'right' : 'left'
}

function WeekGrid({ schedule, onShowInPlan }) {
  const { firstDay, days: week, openAt } = layoutWeek(schedule)
  const summary = weekSummary(schedule)
  const hours = Array.from({ length: 24 }, (_, h) => h * 60)
  const height = px(DAY_MINUTES)

  const now = useNow()
  const today = toIsoDate(now)
  const nowMinute = now.getHours() * 60 + now.getMinutes()

  const [selected, setSelected] = useState(null)
  const closeDetails = useCallback(() => setSelected(null), [])
  const toggle = (key) =>
    setSelected((current) => (current === key ? null : key))

  const scroller = useRef(null)
  const fitting = daysThatFit(useElementWidth(scroller))
  const [wantedStart, setWantedStart] = useState(0)
  const start = Math.min(wantedStart, week.length - fitting)
  const days = week.slice(start, start + fitting)
  const columns = {
    gridTemplateColumns: `3rem repeat(${fitting}, minmax(5.5rem, 1fr))`
  }
  const move = (step) => setWantedStart(Math.max(0, start + step * fitting))

  // Scrolls to the opening hour when a plan's week is first shown, not on every update while typing.
  const header = useRef(null)
  const body = useRef(null)
  const shownWeek = useRef(null)
  useLayoutEffect(() => {
    if (shownWeek.current === firstDay) return
    shownWeek.current = firstDay
    scroller.current.scrollTop =
      body.current.offsetTop + toPixels(openAt) - header.current.offsetHeight
  }, [firstDay, openAt])

  return (
    <div className='h-full flex flex-col text-sm'>
      <div className='px-4 pt-3'>
        <div className='flex flex-wrap items-center justify-between gap-2 mb-3'>
          <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <DayNav
              from={days[0].date}
              to={days.at(-1).date}
              canBack={start > 0}
              canForward={start + fitting < week.length}
              onMove={move}
            />
            {summary && <p className='text-xs text-muted'>{summary}</p>}
          </div>
          <Legend />
        </div>
        <UnscheduledTray items={schedule.unscheduled} />
      </div>

      <div
        ref={scroller}
        className='relative flex-1 min-h-0 overflow-auto px-4 pb-4'
      >
        <div className='min-w-fit'>
          <div
            ref={header}
            className='grid sticky top-0 z-10 bg-app border-b border-line'
            style={columns}
          >
            <div />
            {days.map((day) => (
              <DayHeader
                key={day.date}
                date={day.date}
                inPeriod={day.inPeriod}
                isToday={day.date === today}
              />
            ))}
          </div>

          <div ref={body} className='grid pt-2' style={columns}>
            <div className='relative' style={{ height }}>
              {hours.map((m) => (
                <span
                  key={m}
                  className='absolute right-2 -translate-y-1/2 text-xs text-subtle'
                  style={{ top: px(m) }}
                >
                  {formatHour(m / 60)}
                </span>
              ))}
            </div>
            {days.map((day, dayIndex) => (
              <div
                key={day.date}
                className={`relative border-l border-line-soft ${day.inPeriod ? '' : 'bg-panel/60'} ${day.date === today ? 'bg-blue-500/5' : ''}`}
                style={{ height }}
              >
                {hours.map((m) => (
                  <div
                    key={m}
                    className='absolute inset-x-0 border-t border-line-soft'
                    style={{ top: px(m) }}
                  />
                ))}
                {day.blocks.map((block, i) => {
                  const key = keyOf(day.date, block.entry)
                  return (
                    <Block
                      key={i}
                      block={block}
                      selected={key === selected}
                      onSelect={() => toggle(key)}
                    />
                  )
                })}
                {day.blocks.map(
                  (block, i) =>
                    keyOf(day.date, block.entry) === selected &&
                    block.entry.type !== 'BREAK' && (
                      <BlockDetails
                        key='details'
                        date={day.date}
                        entry={block.entry}
                        warnings={block.warnings}
                        rest={
                          day.blocks[i + 1]?.entry.type === 'BREAK'
                            ? day.blocks[i + 1].entry
                            : null
                        }
                        top={toPixels(block.top)}
                        bottom={toPixels(block.top + block.length) + 4}
                        placement={placementOf(dayIndex, days.length)}
                        onClose={closeDetails}
                        onShowInPlan={onShowInPlan}
                      />
                    )
                )}
                {day.date === today && <NowLine minute={nowMinute} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WeekGrid
