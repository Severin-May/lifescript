// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useHashPage } from '../../../src/hooks/useHashPage'

const hashChange = () => window.dispatchEvent(new HashChangeEvent('hashchange'))

describe('useHashPage', () => {
  beforeEach(() => {
    window.location.hash = ''
  })

  it('starts in the app', () => {
    const { result } = renderHook(() => useHashPage())
    expect(result.current[0]).toBe('app')
  })

  it('opens the landing page from #about and goes back', () => {
    const { result } = renderHook(() => useHashPage())

    act(() => {
      result.current[1]('about')
      hashChange()
    })
    expect(window.location.hash).toBe('#about')
    expect(result.current[0]).toBe('about')

    act(() => {
      result.current[1]('app')
      hashChange()
    })
    expect(result.current[0]).toBe('app')
  })

  it('follows the browser back and forward buttons', () => {
    const { result } = renderHook(() => useHashPage())

    act(() => {
      window.location.hash = '#about'
      hashChange()
    })

    expect(result.current[0]).toBe('about')
  })
})
