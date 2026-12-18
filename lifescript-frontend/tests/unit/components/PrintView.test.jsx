// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import PrintView from '../../../src/components/PrintView'
import PdfMenu from '../../../src/components/PdfMenu'

const entry = (type, name, start, end) => ({
  type,
  name,
  start,
  end,
  note: null
})
const schedule = {
  days: {
    '2026-12-21': [
      entry('ROUTINE', 'morning_run', '07:00', '07:30'),
      entry('TASK', 'report', '09:00', '11:00')
    ],
    '2026-12-22': [entry('EVENT', 'dentist', '14:00', '15:00')]
  },
  unscheduled: [],
  warnings: []
}

describe('PrintView', () => {
  afterEach(cleanup)

  it('prints nothing until a view is chosen', () => {
    const { container } = render(
      <PrintView target={null} schedule={schedule} planName='my_week' />
    )
    expect(container.innerHTML).toBe('')
  })

  it('prints the calendar under the plan name and dates', () => {
    render(
      <PrintView target='calendar' schedule={schedule} planName='my_week' />
    )

    expect(screen.getByText('my_week')).toBeTruthy()
    expect(screen.getByText('Dec 21 – 22, 2026')).toBeTruthy()
    expect(screen.getByText('Mon 21')).toBeTruthy()
    expect(screen.getByText(/report/)).toBeTruthy()
  })

  it('shows only the hours that have something in them', () => {
    render(
      <PrintView target='calendar' schedule={schedule} planName='my_week' />
    )

    expect(screen.getByText('07:00')).toBeTruthy()
    expect(screen.getByText('15:00')).toBeTruthy()
    expect(screen.queryByText('06:00')).toBeNull()
    expect(screen.queryByText('16:00')).toBeNull()
  })

  it('prints the table of day columns', () => {
    render(<PrintView target='table' schedule={schedule} planName='my_week' />)
    expect(
      screen.getByRole('columnheader', { name: 'Tue, Dec 22' })
    ).toBeTruthy()
  })

  it('names a plan that has no name yet', () => {
    render(<PrintView target='table' schedule={schedule} planName={null} />)
    expect(screen.getByText('Untitled plan')).toBeTruthy()
  })
})

describe('PdfMenu', () => {
  afterEach(cleanup)

  it('offers the calendar and the table', () => {
    const onPick = vi.fn()
    render(<PdfMenu onPick={onPick} />)

    fireEvent.click(screen.getByRole('button', { name: /PDF/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Table' }))

    expect(onPick).toHaveBeenCalledWith('table')
    expect(screen.queryByRole('button', { name: 'Calendar' })).toBeNull()
  })

  it('is off without a schedule', () => {
    render(<PdfMenu onPick={() => {}} disabled />)
    expect(screen.getByRole('button', { name: /PDF/ }).disabled).toBe(true)
  })
})
