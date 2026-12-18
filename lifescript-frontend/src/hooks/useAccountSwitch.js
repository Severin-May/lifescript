import { useRef, useEffect } from 'react'

export function useAccountSwitch(user, onSwitch) {
  const lastId = useRef(null)

  useEffect(() => {
    if (!user) return
    if (lastId.current !== null && lastId.current !== user.id) onSwitch()
    lastId.current = user.id
  }, [user, onSwitch])

  return () => {
    lastId.current = null
  }
}
