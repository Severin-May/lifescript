import { describe, it, expect } from 'vitest'
import { layoutWeek, daysThatFit } from '../../src/calendarLayout'

const entry = (type, name, start, end) => ({
  type,
  name,
  start,
  end,
  note: null
})

describe('layoutWeek', () => {
  const schedule = {
    days: {
      '2026-12-15': [
        entry('TASK', 'report', '09:00', '11:00'),
        entry('BREAK', 'report', '11:00', '11:30')
      ],
      '2026-12-14': [entry('TASK', 'report', '10:00', '11:00')]
    },
    warnings: [
      {
        name: 'report',
        date: '2026-12-15',
        message: 'ends right at its deadline'
      },
      { name: 'report', date: '2026-12-15', message: 'second remark' }
    ],
    unscheduled: []
  }

  it("lays out seven days from the plan's first day, marking the days after the plan", () => {
    const { firstDay, days } = layoutWeek(schedule)

    expect(firstDay).toBe('2026-12-14')
    expect(days.map((d) => d.date)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20'
    ])
    expect(days.map((d) => d.inPeriod)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
      false
    ])
    expect(days[2].blocks).toEqual([])
  })

  it('starts on any weekday and crosses months', () => {
    const sunday = {
      ...schedule,
      days: { '2026-12-27': [], '2026-12-28': [], '2027-01-02': [] }
    }
    expect(layoutWeek(sunday).days.map((d) => d.date)).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02'
    ])
  })

  it('places blocks by their minutes since midnight', () => {
    const { days } = layoutWeek(schedule)
    expect(days[1].blocks.map((b) => [b.top, b.length])).toEqual([
      [540, 120],
      [660, 30]
    ])
  })

  it('runs an entry that ends at 00:00 to the bottom of the day', () => {
    const late = {
      ...schedule,
      days: { '2026-12-14': [entry('ROUTINE', 'r', '23:00', '00:00')] }
    }
    expect(layoutWeek(late).days[0].blocks[0]).toMatchObject({
      top: 23 * 60,
      length: 60
    })
  })

  it('opens an hour before the earliest entry of the week', () => {
    expect(layoutWeek(schedule).openAt).toBe(8 * 60)

    const early = {
      ...schedule,
      days: { '2026-12-14': [entry('EVENT', 'e', '00:30', '01:00')] }
    }
    expect(layoutWeek(early).openAt).toBe(0)
  })

  it('opens at 07:00 for a week with nothing in it', () => {
    expect(layoutWeek({ ...schedule, days: { '2026-12-14': [] } }).openAt).toBe(
      7 * 60
    )
  })

  it('gives warnings to the entry of that name on that day, not to its break', () => {
    const { days } = layoutWeek(schedule)

    expect(days[0].blocks[0].warnings).toEqual([])
    expect(days[1].blocks[0].warnings).toEqual([
      'ends right at its deadline',
      'second remark'
    ])
    expect(days[1].blocks[1].warnings).toEqual([])
  })
})

describe('daysThatFit', () => {
  it.each([
    [1200, 7],
    [664, 7],
    [663, 3],
    [312, 3],
    [311, 1],
    [200, 1],
    [Infinity, 7]
  ])('fits %s px with %i days', (width, days) => {
    expect(daysThatFit(width)).toBe(days)
  })
})
