// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import {
  useAutoSchedule,
  SCHEDULE_DELAY_MS
} from '../../../src/hooks/useAutoSchedule'

function setup(props) {
  const compile = vi.fn()
  const initialProps = {
    content: 'plan',
    active: true,
    whileTyping: false,
    output: null,
    running: false,
    ...props
  }
  const hook = renderHook(
    ({ content, active, whileTyping, output, running }) =>
      useAutoSchedule({
        compiler: { compile, output, running },
        content,
        active,
        whileTyping
      }),
    { initialProps }
  )
  return {
    compile,
    update: (changes) => hook.rerender({ ...initialProps, ...changes })
  }
}

describe('useAutoSchedule', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('schedules right away when only the calendar is open', () => {
    const { compile } = setup()
    vi.advanceTimersByTime(0)

    expect(compile).toHaveBeenCalledWith(true)
  })

  it('waits for typing to pause while the plan is open too', () => {
    const { compile, update } = setup({ whileTyping: true })
    vi.advanceTimersByTime(SCHEDULE_DELAY_MS - 100)
    update({ content: 'plan, edited' })
    vi.advanceTimersByTime(SCHEDULE_DELAY_MS - 100)
    expect(compile).not.toHaveBeenCalled()

    vi.advanceTimersByTime(100)
    expect(compile).toHaveBeenCalledTimes(1)
  })

  it('does nothing while the calendar is closed, the plan is empty, a result exists or one is running', () => {
    for (const props of [
      { active: false },
      { content: '  ' },
      { output: { diagnostics: [] } },
      { running: true }
    ]) {
      const { compile } = setup(props)
      vi.advanceTimersByTime(SCHEDULE_DELAY_MS)
      expect(compile).not.toHaveBeenCalled()
    }
  })
})
