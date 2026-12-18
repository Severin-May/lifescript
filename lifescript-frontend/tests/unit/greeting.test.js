import { describe, it, expect } from 'vitest'
import { greetingFor } from '../../src/greeting'

const at = (hour) => new Date(2026, 11, 15, hour, 30)

describe('greetingFor', () => {
  it.each([
    [2, 'Up late?'],
    [5, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [17, 'Good afternoon'],
    [18, 'Good evening'],
    [23, 'Good evening']
  ])('at %i:30 says %s', (hour, start) => {
    expect(greetingFor(at(hour)).startsWith(start)).toBe(true)
  })

  it('always invites to plan the week', () => {
    for (let hour = 0; hour < 24; hour++) {
      expect(greetingFor(at(hour))).toMatch(/Let’s plan your week\.$/)
    }
  })
})
