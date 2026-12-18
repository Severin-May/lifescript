import { minutesOf } from './scheduleTime'
import { warningsByEntry, lengthOf } from './scheduleRows'
import { addDays, parseIsoDate, toIsoDate } from './dates'

export const DAY_MINUTES = 24 * 60
const EMPTY_WEEK_OPENING = 7 * 60

function openingMinute(days) {
  const starts = days.flatMap((d) => d.blocks.map((b) => b.top))
  if (starts.length === 0) return EMPTY_WEEK_OPENING
  return Math.max(0, Math.floor(Math.min(...starts) / 60) * 60 - 60)
}

export function layoutWeek(schedule) {
  const firstDay = Object.keys(schedule.days).sort()[0] ?? toIsoDate(new Date())

  const warningsOf = warningsByEntry(schedule.warnings)

  const dates = Array.from({ length: 7 }, (_, n) =>
    toIsoDate(addDays(parseIsoDate(firstDay), n))
  )
  const days = dates.map((date) => ({
    date,
    inPeriod: date in schedule.days,
    blocks: (schedule.days[date] ?? []).map((entry) => ({
      entry,
      top: minutesOf(entry.start),
      length: lengthOf(entry),
      warnings: entry.type === 'BREAK' ? [] : warningsOf(date, entry.name)
    }))
  }))

  return { firstDay, days, openAt: openingMinute(days) }
}

const DAY_MIN_WIDTH = 88
const HOURS_WIDTH = 48

export function daysThatFit(width) {
  return [7, 3].find((n) => HOURS_WIDTH + n * DAY_MIN_WIDTH <= width) ?? 1
}
