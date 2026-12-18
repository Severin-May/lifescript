// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/react'
import ScheduleTable from '../../../src/components/ScheduleTable'

const entry = (overrides) => ({
  type: 'TASK',
  name: 'research',
  start: '09:00',
  end: '11:00',
  note: null,
  ...overrides
})
const rest = (overrides) =>
  entry({ type: 'BREAK', start: '11:00', end: '11:30', ...overrides })

const setup = (schedule) =>
  render(
    <ScheduleTable
      schedule={{ days: {}, unscheduled: [], warnings: [], ...schedule }}
    />
  )
const text = () => document.body.textContent
// The filled cells under a day's header, top to bottom.
const column = (day) => {
  const headers = screen.getAllByRole('columnheader')
  const at = headers.findIndex((h) => h.textContent === day)
  return within(headers[at].closest('table'))
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.cells[at])
    .filter((cell) => cell.textContent)
}
describe('ScheduleTable', () => {
  afterEach(cleanup)

  let originalTimeZone
  beforeAll(() => {
    originalTimeZone = process.env.TZ
    process.env.TZ = 'America/Los_Angeles'
  })
  afterAll(() => {
    process.env.TZ = originalTimeZone
  })

  it('gives each day a column and each entry a cell of its own', () => {
    setup({
      days: {
        '2026-11-10': [entry({ name: 'dentist', type: 'EVENT' })],
        '2026-11-09': [
          entry({ name: 'research' }),
          entry({ name: 'reading', start: '20:00', end: '21:00' })
        ]
      }
    })

    expect(
      screen.getAllByRole('columnheader').map((h) => h.textContent)
    ).toEqual(['Mon, Nov 9', 'Tue, Nov 10'])
    expect(column('Mon, Nov 9')).toHaveLength(2)
    expect(column('Tue, Nov 10')[0].textContent).toContain('dentist')
    expect(screen.getAllByRole('row')).toHaveLength(3)
  })

  it('lists a day in time order with time, length, note and warnings', () => {
    setup({
      days: {
        '2026-11-09': [
          entry({ name: 'research', note: 'chapter 2' }),
          entry({ name: 'reading', start: '22:00', end: '00:00' })
        ]
      },
      warnings: [
        {
          name: 'research',
          date: '2026-11-09',
          message: 'close to its deadline'
        }
      ]
    })

    const [research, reading] = column('Mon, Nov 9')
    expect(research.textContent).toContain('09:00research 2h')
    expect(research.textContent).toContain('chapter 2')
    expect(research.textContent).toContain('⚠ close to its deadline')
    expect(reading.textContent).toContain('22:00reading 2h')
  })

  it('shows a break under its task, not as an entry of its own', () => {
    setup({ days: { '2026-11-09': [entry(), rest()] } })

    const items = column('Mon, Nov 9')
    expect(items).toHaveLength(1)
    expect(items[0].textContent).toContain('+ break 30m')
  })

  it('marks a free day of the period', () => {
    setup({ days: { '2026-11-09': [entry()], '2026-11-10': [] } })
    expect(column('Tue, Nov 10')[0].textContent).toBe('Free')
  })

  it('says when nothing is scheduled', () => {
    setup({ days: { '2026-11-09': [] } })
    expect(text()).toContain('Nothing scheduled')
  })

  it('lists what could not be scheduled, with the date only when there is one', () => {
    setup({
      days: { '2026-11-09': [entry()] },
      unscheduled: [
        {
          name: 'once',
          date: null,
          reason: 'no free slot long enough in the period',
          note: 'needs a whole afternoon'
        },
        {
          name: 'daily_review',
          date: '2026-11-10',
          reason: 'no free slot long enough on 2026-11-10',
          note: null
        }
      ]
    })

    expect(text()).toContain("Couldn't fit 2 things")
    expect(text()).toContain('once: no free slot long enough in the period')
    expect(text()).toContain('needs a whole afternoon')
    expect(text()).toContain('daily_review (Nov 10): no free slot')
  })
})
