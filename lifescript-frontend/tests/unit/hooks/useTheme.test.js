// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTheme, applyTheme, loadTheme } from '../../../src/hooks/useTheme'

const root = document.documentElement

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    applyTheme('dark')
  })

  it('starts dark', () => {
    expect(loadTheme()).toBe('dark')
    expect(renderHook(() => useTheme()).result.current[0]).toBe('dark')
  })

  it('switches to light, applies it to the page and remembers it', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current[1]())

    expect(result.current[0]).toBe('light')
    expect(root.dataset.theme).toBe('light')
    expect(root.style.getPropertyValue('--token-keyword')).toBe('#0000ff')
    expect(loadTheme()).toBe('light')
  })

  it('switches back to dark', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current[1]())
    act(() => result.current[1]())

    expect(result.current[0]).toBe('dark')
    expect(root.dataset.theme).toBe('dark')
    expect(root.style.getPropertyValue('--token-keyword')).toBe('#569cd6')
  })
})
