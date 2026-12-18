import { describe, it, expect } from 'vitest'
import { hintFor } from '../../src/unscheduledHints'

describe('hintFor', () => {
  it.each([
    [
      'its deadline (2026-12-01 17:00) has already passed',
      'Move the deadline to a date that hasn’t passed.'
    ],
    [
      "it had to end by 2026-12-01 17:00 so that 'essay' (which depends on it) could meet its deadline, and that time has passed",
      'Move the deadline to a date that hasn’t passed.'
    ],
    [
      "depends on 'research', which couldn't be scheduled",
      'Make room for that one first.'
    ],
    [
      "moved out to make room for 'exam' (higher priority), and no other slot was free",
      'Give it a higher priority, or free up some time.'
    ],
    [
      'no free slot long enough ending by 2026-12-20 17:00',
      'Try a later deadline or a shorter duration.'
    ],
    [
      'no free slot long enough for it and its 10m break on 2026-12-21',
      'Try a shorter duration or more free time that day.'
    ],
    [
      "no free slot long enough after 'research' ends",
      'Try giving the tasks before it less time.'
    ],
    [
      'no free slot long enough in the period',
      'Try a shorter duration, a longer period or more free time.'
    ]
  ])('%s', (reason, hint) => {
    expect(hintFor(reason)).toBe(hint)
  })

  it('gives no hint for a reason it does not know', () => {
    expect(hintFor('something new')).toBeNull()
  })
})
