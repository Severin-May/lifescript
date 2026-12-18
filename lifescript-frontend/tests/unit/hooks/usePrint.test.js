// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePrint } from '../../../src/hooks/usePrint'

describe('usePrint', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame'] })
    vi.stubGlobal('print', vi.fn())
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('prints in the light theme and goes back to dark afterwards', () => {
    document.documentElement.dataset.theme = 'dark'
    const { result } = renderHook(() => usePrint('dark'))

    act(() => result.current[1]('calendar'))
    expect(result.current[0]).toBe('calendar')
    expect(document.documentElement.dataset.theme).toBe('light')

    act(() => vi.advanceTimersToNextFrame())
    expect(window.print).toHaveBeenCalledTimes(1)

    act(() => window.dispatchEvent(new Event('afterprint')))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(result.current[0]).toBeNull()
  })

  it.each(['calendar', 'table'])(
    'prints the %s on landscape pages, only for that print',
    (target) => {
      const { result } = renderHook(() => usePrint('light'))
      const pageRule = () =>
        [...document.head.querySelectorAll('style')].find((s) =>
          s.textContent.includes('@page')
        )?.textContent

      act(() => result.current[1](target))
      expect(pageRule()).toBe('@page { size: landscape; }')

      act(() => window.dispatchEvent(new Event('afterprint')))
      expect(pageRule()).toBeUndefined()
    }
  )
})
