// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useResizableWidth } from '../../../src/hooks/useResizableWidth'

const options = {
  storageKey: 'test.width',
  defaultWidth: 240,
  min: 180,
  max: 480,
  edge: 'right'
}
const setup = (overrides) =>
  renderHook(() => useResizableWidth({ ...options, ...overrides }))

const key = (result, name) =>
  act(() =>
    result.current.handleProps.onKeyDown({ key: name, preventDefault() {} })
  )

const drag = (result, fromX, toX) => {
  const target = { setPointerCapture() {} }
  act(() =>
    result.current.handleProps.onPointerDown({
      clientX: fromX,
      pointerId: 1,
      currentTarget: target,
      preventDefault() {}
    })
  )
  act(() => result.current.handleProps.onPointerMove({ clientX: toX }))
  act(() => result.current.handleProps.onPointerUp())
}

describe('useResizableWidth', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts at the default width, or the saved one', () => {
    expect(setup().result.current.width).toBe(240)

    localStorage.setItem('test.width', '300')
    expect(setup().result.current.width).toBe(300)
  })

  it('widens a left panel when its right-edge handle is dragged right', () => {
    const { result } = setup()
    drag(result, 100, 150)

    expect(result.current.width).toBe(290)
    expect(localStorage.getItem('test.width')).toBe('290')
  })

  it('widens a right panel when its left-edge handle is dragged left', () => {
    const { result } = setup({ edge: 'left' })
    drag(result, 500, 450)

    expect(result.current.width).toBe(290)
  })

  it('stays within the limits', () => {
    const { result } = setup()
    drag(result, 0, 1000)
    expect(result.current.width).toBe(480)

    drag(result, 1000, 0)
    expect(result.current.width).toBe(180)
  })

  it('moves with the arrow keys', () => {
    const { result } = setup()
    key(result, 'ArrowRight')
    expect(result.current.width).toBe(256)

    key(result, 'ArrowLeft')
    key(result, 'ArrowLeft')
    expect(result.current.width).toBe(224)
  })

  it('resets to the default width on double-click', () => {
    const { result } = setup()
    drag(result, 100, 200)
    act(() => result.current.handleProps.onDoubleClick())

    expect(result.current.width).toBe(240)
  })
})
