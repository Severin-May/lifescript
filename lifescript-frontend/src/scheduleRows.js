import { minutesOf, endMinutes } from './scheduleTime'

// The scheduler's warnings for an entry, by its day and name.
export function warningsByEntry(warnings) {
  const byEntry = new Map()
  for (const w of warnings) {
    const key = `${w.date}|${w.name}`
    byEntry.set(key, [...(byEntry.get(key) ?? []), w.message])
  }
  return (date, name) => byEntry.get(`${date}|${name}`) ?? []
}

export const lengthOf = (entry) =>
  endMinutes(entry.end) - minutesOf(entry.start)

// One row per entry in day and time order. A break rides along with the entry before it, so sorting keeps them together.
export function scheduleRows(schedule) {
  const warningsOf = warningsByEntry(schedule.warnings)
  const rows = []
  for (const date of Object.keys(schedule.days).sort()) {
    for (const entry of schedule.days[date]) {
      const previous = rows.at(-1)
      if (entry.type === 'BREAK' && previous?.date === date && !previous.rest)
        previous.rest = entry
      else
        rows.push({
          date,
          entry,
          rest: null,
          warnings: entry.type === 'BREAK' ? [] : warningsOf(date, entry.name)
        })
    }
  }
  return rows
}

// The rows grouped by day, one group for every day of the period, free days included.
export function rowsByDay(schedule) {
  const rows = scheduleRows(schedule)
  return Object.keys(schedule.days)
    .sort()
    .map((date) => ({ date, rows: rows.filter((row) => row.date === date) }))
}
