import { describe, it, expect } from 'vitest'
import { screenSize, maxOpenViews } from '../../src/screen'

describe('screenSize', () => {
  it.each([
    [1440, 'wide'],
    [1000, 'wide'],
    [999, 'narrow'],
    [768, 'narrow'],
    [767, 'tablet'],
    [480, 'tablet'],
    [479, 'phone'],
    [320, 'phone']
  ])('calls %i px %s', (width, size) => {
    expect(screenSize(width)).toBe(size)
  })
})

describe('maxOpenViews', () => {
  it('fits two views only on a wide screen', () => {
    expect(maxOpenViews('wide')).toBe(2)
    expect(['narrow', 'tablet', 'phone'].map(maxOpenViews)).toEqual([1, 1, 1])
  })
})
