import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { toIcs, icsFileName } from '../../src/ics'

const entry = (overrides) => ({
  type: 'TASK',
  name: 'research',
  start: '09:00',
  end: '11:00',
  note: null,
  ...overrides
})
const exportOf = (days) =>
  toIcs(
    { days, unscheduled: [], warnings: [] },
    new Date(Date.UTC(2026, 10, 26, 12, 0))
  )
const linesOf = (text) => text.split('\r\n')

describe('toIcs', () => {
  // New York is UTC-5 in November, so 09:00 local is 14:00 UTC.
  let originalTimeZone
  beforeAll(() => {
    originalTimeZone = process.env.TZ
    process.env.TZ = 'America/New_York'
  })
  afterAll(() => {
    process.env.TZ = originalTimeZone
  })

  it('writes a calendar with one event per entry, in UTC', () => {
    const lines = linesOf(exportOf({ '2026-11-27': [entry()] }))

    expect(lines[0]).toBe('BEGIN:VCALENDAR')
    expect(lines).toContain('VERSION:2.0')
    expect(lines).toContain('DTSTART:20261127T140000Z')
    expect(lines).toContain('DTEND:20261127T160000Z')
    expect(lines).toContain('SUMMARY:research')
    expect(lines).toContain('CATEGORIES:Task')
    expect(lines).toContain('DTSTAMP:20261126T120000Z')
    expect(lines.at(-2)).toBe('END:VCALENDAR')
  })

  it('uses CRLF line endings and ends with one', () => {
    const text = exportOf({ '2026-11-27': [entry()] })

    expect(text.endsWith('\r\n')).toBe(true)
    expect(text.replace(/\r\n/g, '')).not.toContain('\n')
  })

  it('ends a "00:00" entry at midnight of the next day', () => {
    const lines = linesOf(
      exportOf({ '2026-11-27': [entry({ start: '22:00', end: '00:00' })] })
    )

    expect(lines).toContain('DTEND:20261128T050000Z')
  })

  it('leaves out breaks', () => {
    const text = exportOf({
      '2026-11-27': [
        entry(),
        entry({ type: 'BREAK', name: 'break', start: '11:00', end: '11:15' })
      ]
    })

    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(1)
  })

  it('adds the note as the description and escapes special characters', () => {
    const lines = linesOf(
      exportOf({
        '2026-11-27': [
          entry({ name: 'read, write; edit', note: 'line one\nline two' })
        ]
      })
    )

    expect(lines).toContain('SUMMARY:read\\, write\\; edit')
    expect(lines).toContain('DESCRIPTION:line one\\nline two')
  })

  it('adds the warnings below the note, or alone when there is no note', () => {
    const days = {
      '2026-11-27': [
        entry({ name: 'report', note: 'final draft' }),
        entry({ name: 'slides', start: '13:00', end: '14:00' })
      ]
    }
    const warnings = [
      { name: 'report', date: '2026-11-27', message: 'close to its deadline' },
      { name: 'report', date: '2026-11-27', message: 'no break after it' },
      { name: 'slides', date: '2026-11-27', message: 'runs late' }
    ]
    const text = toIcs({ days, unscheduled: [], warnings }).replace(
      /\r\n /g,
      ''
    )

    expect(text).toContain(
      'DESCRIPTION:final draft\\n\\n⚠ close to its deadline\\n⚠ no break after it'
    )
    expect(text).toContain('DESCRIPTION:⚠ runs late')
  })

  it('leaves the description out when there is neither a note nor a warning', () => {
    expect(exportOf({ '2026-11-27': [entry()] })).not.toContain('DESCRIPTION')
  })

  it('gives the same entry the same id in every export', () => {
    const uid = (text) => linesOf(text).find((line) => line.startsWith('UID:'))
    const days = { '2026-11-27': [entry()] }

    expect(uid(exportOf(days))).toBe(
      uid(toIcs({ days, unscheduled: [], warnings: [] }, new Date()))
    )
  })

  it('folds lines longer than 75 bytes without splitting characters', () => {
    const text = exportOf({ '2026-11-27': [entry({ note: 'ü'.repeat(100) })] })
    const lines = linesOf(text)

    for (const line of lines)
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(text.replace(/\r\n /g, '')).toContain(
      `DESCRIPTION:${'ü'.repeat(100)}`
    )
  })
})

describe('icsFileName', () => {
  it('names the file after the plan', () => {
    expect(icsFileName('Week plan: Nov 27')).toBe('week-plan-nov-27.ics')
    expect(icsFileName('Woche Prüfung')).toBe('woche-prüfung.ics')
  })

  it('falls back to a default for unsaved plans', () => {
    expect(icsFileName(null)).toBe('lifescript-plan.ics')
    expect(icsFileName('!!!')).toBe('lifescript-plan.ics')
  })
})
