import { describe, it, expect } from 'vitest'
import { findEntry } from '../../../src/language/findEntry'

const plan = `plan: week
period: 2026-12-15 to 2026-12-21

routines:
    routine: reading
        time: 22:30

tasks:
    task: research
        duration: 2h
    Task: report   # final draft
        dependencies: research

events:
    event: házifeladat
        date: 2026-12-16
`

describe('findEntry', () => {
  it('finds the name in the line that defines the entry', () => {
    expect(findEntry(plan, 'TASK', 'research')).toEqual({
      lineNumber: 9,
      startColumn: 11,
      endColumn: 19
    })
  })

  it('matches the keyword in any case and ignores a trailing comment', () => {
    expect(findEntry(plan, 'TASK', 'report')).toEqual({
      lineNumber: 11,
      startColumn: 11,
      endColumn: 17
    })
  })

  it('finds routines and events, with names in any language', () => {
    expect(findEntry(plan, 'ROUTINE', 'reading').lineNumber).toBe(5)
    expect(findEntry(plan, 'EVENT', 'házifeladat')).toEqual({
      lineNumber: 15,
      startColumn: 12,
      endColumn: 23
    })
  })

  it('does not take a mention of the name for its definition', () => {
    expect(findEntry(plan, 'TASK', 'research').lineNumber).toBe(9)
  })

  it('needs the right type and the exact name', () => {
    expect(findEntry(plan, 'EVENT', 'research')).toBeNull()
    expect(findEntry(plan, 'TASK', 'Research')).toBeNull()
    expect(findEntry(plan, 'TASK', 'res')).toBeNull()
  })
})
