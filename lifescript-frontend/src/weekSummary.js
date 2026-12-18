import { lengthOf } from './scheduleRows'
import { formatMinutes } from './scheduleTime'

const kinds = [
  { type: 'TASK', word: 'task' },
  { type: 'ROUTINE', word: 'routine' },
  { type: 'EVENT', word: 'event' }
]

export function weekSummary(schedule) {
  const entries = Object.values(schedule.days).flat()
  const parts = kinds.map(({ type, word }) => {
    const ofType = entries.filter((entry) => entry.type === type)
    if (ofType.length === 0) return null
    const count = new Set(ofType.map((entry) => entry.name)).size
    const minutes = ofType.reduce((sum, entry) => sum + lengthOf(entry), 0)
    return `${count} ${word}${count === 1 ? '' : 's'} (${formatMinutes(minutes)})`
  })
  const missing = schedule.unscheduled?.length ?? 0
  return [...parts, missing > 0 && `${missing} couldn’t fit`]
    .filter(Boolean)
    .join(' · ')
}
