import { useEffect, useRef } from 'react'

export const SCHEDULE_DELAY_MS = 1000

export function useAutoSchedule({ compiler, content, active, whileTyping }) {
  const needed =
    active && content.trim() !== '' && !compiler.output && !compiler.running

  // compile is a new function on every render; only the text should restart the delay.
  const compile = useRef(compiler.compile)
  useEffect(() => {
    compile.current = compiler.compile
  })

  useEffect(() => {
    if (!needed) return
    const timer = setTimeout(
      () => compile.current(true),
      whileTyping ? SCHEDULE_DELAY_MS : 0
    )
    return () => clearTimeout(timer)
  }, [needed, content, whileTyping])
}
