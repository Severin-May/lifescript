export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function toIsoDate(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-')
}

export function parseIsoDate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function weekdayName(date) {
  return date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
}

export function formatShortDate(iso) {
  return parseIsoDate(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

export function formatWeekdayDate(iso) {
  return parseIsoDate(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}

export function formatDateRange(from, to) {
  const [start, end] = [parseIsoDate(from), parseIsoDate(to)]
  const year = end.getFullYear()
  if (from === to) return `${formatShortDate(from)}, ${year}`
  if (start.getFullYear() !== year)
    return `${formatShortDate(from)}, ${start.getFullYear()} – ${formatShortDate(to)}, ${year}`
  const sameMonth = start.getMonth() === end.getMonth()
  return `${formatShortDate(from)} – ${sameMonth ? end.getDate() : formatShortDate(to)}, ${year}`
}
