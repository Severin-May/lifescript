export function minutesOf(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function endMinutes(end) {
  return end === '00:00' ? 24 * 60 : minutesOf(end)
}

export function formatEnd(end) {
  return end === '00:00' ? '24:00' : end
}

// Written like a LifeScript duration: 30m, 2h, 1h30m.
export function formatLength(start, end) {
  return formatMinutes(endMinutes(end) - minutesOf(start))
}

export function formatMinutes(total) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h ? `${h}h` : ''}${m || !h ? `${m}m` : ''}`
}

export const formatHour = (hour) => `${String(hour).padStart(2, '0')}:00`
