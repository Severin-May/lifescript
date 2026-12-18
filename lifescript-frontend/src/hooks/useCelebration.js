import { useEffect, useRef } from 'react'
import { celebrate } from '../celebrate'

export const fitsEverything = (schedule) =>
  (schedule.unscheduled ?? []).length === 0

export function useCelebration(schedule) {
  const wasComplete = useRef(false)

  useEffect(() => {
    if (!schedule) return
    const complete = fitsEverything(schedule)
    if (complete && !wasComplete.current) celebrate()
    wasComplete.current = complete
  }, [schedule])
}
