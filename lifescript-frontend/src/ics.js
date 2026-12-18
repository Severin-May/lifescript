import { parseIsoDate } from './dates'
import { warningsByEntry } from './scheduleRows'

const categories = { TASK: 'Task', ROUTINE: 'Routine', EVENT: 'Event' }
const encoder = new TextEncoder()

function localTime(isoDate, time, dayOffset = 0) {
  const date = parseIsoDate(isoDate)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + dayOffset,
    hours,
    minutes
  )
}

const utc = (date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')

const escapeText = (text) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')

function fold(line) {
  const parts = []
  let current = ''
  let size = 0
  for (const char of line) {
    const bytes = encoder.encode(char).length
    if (size + bytes > (parts.length ? 74 : 75)) {
      parts.push(current)
      current = ''
      size = 0
    }
    current += char
    size += bytes
  }
  parts.push(current)
  return parts.join('\r\n ')
}

function eventLines(date, entry, warnings, stamp) {
  const end =
    entry.end === '00:00'
      ? localTime(date, '00:00', 1)
      : localTime(date, entry.end)
  const description = [entry.note, warnings.map((w) => `⚠ ${w}`).join('\n')]
    .filter(Boolean)
    .join('\n\n')
  return [
    'BEGIN:VEVENT',
    `UID:${date}T${entry.start.replace(':', '')}-${encodeURIComponent(entry.name)}@lifescript`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utc(localTime(date, entry.start))}`,
    `DTEND:${utc(end)}`,
    `SUMMARY:${escapeText(entry.name)}`,
    ...(description ? [`DESCRIPTION:${escapeText(description)}`] : []),
    ...(categories[entry.type] ? [`CATEGORIES:${categories[entry.type]}`] : []),
    'END:VEVENT'
  ]
}

export function toIcs(schedule, now = new Date()) {
  const stamp = utc(now)
  const warningsOf = warningsByEntry(schedule.warnings)
  const events = Object.keys(schedule.days)
    .sort()
    .flatMap((date) =>
      schedule.days[date]
        .filter((entry) => entry.type !== 'BREAK')
        .flatMap((entry) =>
          eventLines(date, entry, warningsOf(date, entry.name), stamp)
        )
    )
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LifeScript//Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR'
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

export function icsFileName(planName) {
  const slug = (planName ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return `${slug || 'lifescript-plan'}.ics`
}
