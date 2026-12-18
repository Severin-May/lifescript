import { useState, useEffect } from 'react'

const pageOf = (hash) => (hash === '#about' ? 'about' : 'app')

export function useHashPage() {
  const [page, setPage] = useState(() => pageOf(window.location.hash))

  useEffect(() => {
    const onChange = () => setPage(pageOf(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const go = (next) => {
    window.location.hash = next === 'about' ? 'about' : ''
  }

  return [page, go]
}
