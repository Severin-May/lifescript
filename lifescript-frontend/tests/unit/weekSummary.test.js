import { describe, it, expect } from 'vitest'
import { weekSummary } from '../../src/weekSummary'

const entry = (type, start, end, name = 'x') => ({
  type,
  name,
  start,
  end,
  note: null
})

describe('weekSummary', () => {
  it('counts each kind by name, with all its time in parentheses', () => {
    const schedule = {
      days: {
        '2026-12-21': [
          entry('ROUTINE', '07:00', '07:30'),
          entry('TASK', '08:00', '10:00', 'report'),
          entry('BREAK', '10:00', '10:15')
        ],
        '2026-12-22': [
          entry('ROUTINE', '07:00', '07:30'),
          entry('TASK', '09:00', '09:30', 'email'),
          entry('EVENT', '14:00', '15:00')
        ]
      },
      unscheduled: [{ name: 'gym', date: null, reason: 'no time' }],
      warnings: []
    }

    expect(weekSummary(schedule)).toBe(
      '2 tasks (2h30m) · 1 routine (1h) · 1 event (1h) · 1 couldn’t fit'
    )
  })

  it('leaves out what the week does not have', () => {
    const schedule = {
      days: { '2026-12-21': [entry('TASK', '23:00', '00:00')] },
      unscheduled: [],
      warnings: []
    }

    expect(weekSummary(schedule)).toBe('1 task (1h)')
  })
})
