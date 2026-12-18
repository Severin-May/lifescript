// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'

const celebrate = vi.fn()
vi.mock('../../../src/celebrate', () => ({ celebrate: () => celebrate() }))
const { useCelebration } = await import('../../../src/hooks/useCelebration')

const complete = () => ({ days: {}, unscheduled: [], warnings: [] })
const missing = () => ({
  days: {},
  unscheduled: [{ name: 'report', date: null, reason: 'no time' }],
  warnings: []
})

describe('useCelebration', () => {
  beforeEach(() => celebrate.mockClear())

  const run = (first) =>
    renderHook(({ schedule }) => useCelebration(schedule), {
      initialProps: { schedule: first }
    })

  it('celebrates the first schedule that fits everything', () => {
    run(complete())
    expect(celebrate).toHaveBeenCalledTimes(1)
  })

  it('does not celebrate again while schedules stay complete', () => {
    const { rerender } = run(complete())
    rerender({ schedule: complete() })
    rerender({ schedule: complete() })
    expect(celebrate).toHaveBeenCalledTimes(1)
  })

  it('celebrates when a schedule fits everything after one that did not', () => {
    const { rerender } = run(missing())
    expect(celebrate).not.toHaveBeenCalled()

    rerender({ schedule: complete() })
    expect(celebrate).toHaveBeenCalledTimes(1)

    rerender({ schedule: missing() })
    rerender({ schedule: complete() })
    expect(celebrate).toHaveBeenCalledTimes(2)
  })

  it('does nothing without a schedule', () => {
    run(null)
    expect(celebrate).not.toHaveBeenCalled()
  })
})
