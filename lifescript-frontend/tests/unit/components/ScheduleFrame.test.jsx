// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import ScheduleFrame from '../../../src/components/ScheduleFrame'

const error = (message, stage = 'SEMANTIC') => ({
  stage,
  severity: 'ERROR',
  message
})
const week = {
  days: {
    '2026-11-27': [
      {
        type: 'TASK',
        name: 'research',
        start: '09:00',
        end: '11:00',
        note: null
      }
    ]
  },
  unscheduled: [],
  warnings: []
}
const setup = (props) =>
  render(
    <ScheduleFrame
      empty={false}
      schedule={null}
      stale={false}
      diagnostics={[]}
      planOpen={false}
      onShowPlan={() => {}}
      onRetry={() => {}}
      {...props}
    >
      {(schedule) => <p>{schedule.days['2026-11-27'][0].name}</p>}
    </ScheduleFrame>
  )

describe('ScheduleFrame', () => {
  afterEach(cleanup)

  it('points to the Plan view when there is no plan', () => {
    setup({ empty: true })
    expect(screen.getByText(/Write it in the Plan view/)).toBeTruthy()
  })

  it('shows progress before the first schedule arrives', () => {
    setup()
    expect(screen.getByText('Scheduling…')).toBeTruthy()
  })

  it('shows the schedule', () => {
    setup({ schedule: week })
    expect(screen.getByText('research')).toBeTruthy()
    expect(screen.queryByText('Updating…')).toBeNull()
  })

  it('keeps the last week visible while it updates', () => {
    setup({ schedule: week, stale: true })
    expect(screen.getByText('research')).toBeTruthy()
    expect(screen.getByText('Updating…')).toBeTruthy()
  })

  it('keeps the last week with a notice when the plan has errors', () => {
    setup({
      schedule: week,
      stale: true,
      diagnostics: [error('a'), error('b')]
    })

    expect(
      screen.getByText(/The plan has 2 errors\. Fix them to update the week\./)
    ).toBeTruthy()
    expect(screen.getByText('research')).toBeTruthy()
  })

  it('offers the Plan view only while it is closed', () => {
    const onShowPlan = vi.fn()
    setup({ diagnostics: [error('a')], onShowPlan })

    expect(
      screen.getByText(/The plan has 1 error\. Fix it to see your week\./)
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Fix in Plan view' }))
    expect(onShowPlan).toHaveBeenCalled()
    cleanup()

    setup({ diagnostics: [error('a')], planOpen: true })
    expect(
      screen.queryByRole('button', { name: 'Fix in Plan view' })
    ).toBeNull()
  })

  it('offers a retry when the request itself failed', () => {
    const onRetry = vi.fn()
    setup({
      diagnostics: [
        error("Compilation failed: Couldn't reach the server", 'CLIENT')
      ],
      onRetry
    })

    expect(screen.getByRole('alert').textContent).toContain(
      "Couldn't reach the server"
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalled()
  })
})
