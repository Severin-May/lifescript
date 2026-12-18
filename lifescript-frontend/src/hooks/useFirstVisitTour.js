import { useEffect } from 'react'
import { startTour, tourDone } from '../tour'

export function useFirstVisitTour(appShown = true) {
  useEffect(() => {
    if (!appShown || tourDone()) return
    const frame = requestAnimationFrame(startTour)
    return () => cancelAnimationFrame(frame)
  }, [appShown])
}
