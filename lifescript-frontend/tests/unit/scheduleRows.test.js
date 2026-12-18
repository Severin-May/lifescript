import { describe, it, expect } from 'vitest'
import {
  scheduleRows,
  rowsByDay,
  warningsByEntry
} from '../../src/scheduleRows'

const entry = (type, name, start, end) => ({
  type,
  name,
  start,
  end,
  note: null
})

const schedule = {
  days: {
    '2026-12-16': [entry('EVENT', 'dentist', '14:00', '15:00')],
    '2026-12-15': [
      entry('TASK', 'report', '09:00', '11:30'),
      entry('BREAK', 'report', '11:30', '11:40'),
      entry('ROUTINE', 'reading', '22:30', '00:00')
    ]
  },
  warnings: [
    { name: 'report', date: '2026-12-15', message: 'close to its deadline' }
  ],
  unscheduled: []
}

const names = (rows) => rows.map((r) => r.entry.name)

describe('warningsByEntry', () => {
  it('finds all warnings of an entry by day and name', () => {
    const warningsOf = warningsByEntry([
      { name: 'a', date: '2026-12-15', message: 'one' },
      { name: 'a', date: '2026-12-15', message: 'two' },
      { name: 'a', date: '2026-12-16', message: 'other day' }
    ])

    expect(warningsOf('2026-12-15', 'a')).toEqual(['one', 'two'])
    expect(warningsOf('2026-12-15', 'b')).toEqual([])
  })
})

describe('scheduleRows', () => {
  it('lists entries in day and time order with their warnings', () => {
    const rows = scheduleRows(schedule)

    expect(names(rows)).toEqual(['report', 'reading', 'dentist'])
    expect(rows[0].warnings).toEqual(['close to its deadline'])
    expect(rows[1].warnings).toEqual([])
  })

  it('attaches a break to the entry before it instead of giving it a row', () => {
    const rows = scheduleRows(schedule)

    expect(rows[0].rest).toMatchObject({
      type: 'BREAK',
      start: '11:30',
      end: '11:40'
    })
    expect(rows[1].rest).toBeNull()
  })
})

describe('rowsByDay', () => {
  it('groups the rows by day in date order, free days included', () => {
    const days = rowsByDay({
      ...schedule,
      days: { ...schedule.days, '2026-12-17': [] }
    })

    expect(days.map((d) => d.date)).toEqual([
      '2026-12-15',
      '2026-12-16',
      '2026-12-17'
    ])
    expect(days.map((d) => names(d.rows))).toEqual([
      ['report', 'reading'],
      ['dentist'],
      []
    ])
  })
})
