import { describe, it, expect } from 'vitest'
import { placeSnippet, hasPlan } from '../../../src/language/placement'
import { snippets } from '../../../src/language/snippets'

const snippet = (label) => snippets().find((s) => s.label === label)

const plan = [
  'plan: Week', //            1
  'period: 2026-11-27 - 2026-12-03',
  '',
  'tasks:', //                4
  '    task: a',
  '        duration: 1h', //  6
  '    task: b',
  '        duration: 2h', //  8
  '',
  'events:', //               10
  '    event: x',
  '        date: 2026-11-28' // 12
]

describe('placeSnippet', () => {
  describe('sections', () => {
    it('finds a section the plan already has, wherever the cursor is', () => {
      expect(placeSnippet(plan, 6, snippet('tasks'))).toEqual({
        exists: true,
        section: 'tasks',
        lineNumber: 4
      })
      expect(placeSnippet(plan, 1, snippet('events'))).toEqual({
        exists: true,
        section: 'events',
        lineNumber: 10
      })
    })

    it('adds a missing section at the top level in the usual order, never inside an entry', () => {
      const expected = {
        afterLine: 2,
        indent: '',
        blankBefore: true,
        wrapIn: null
      }

      expect(placeSnippet(plan, 6, snippet('routines'))).toEqual(expected)
      expect(placeSnippet(plan, 6, snippet('availability'))).toEqual(expected)
    })

    it('adds a section that comes last after the end of the plan', () => {
      const withoutEvents = plan.slice(0, 8)

      expect(placeSnippet(withoutEvents, 1, snippet('events'))).toEqual({
        afterLine: 8,
        indent: '',
        blankBefore: true,
        wrapIn: null
      })
    })

    it('starts an empty plan at the top', () => {
      expect(placeSnippet([''], 1, snippet('tasks'))).toEqual({
        afterLine: 0,
        indent: '',
        blankBefore: false,
        wrapIn: null
      })
    })
  })

  describe('entries', () => {
    it('goes after the entry the cursor is in', () => {
      expect(placeSnippet(plan, 6, snippet('task'))).toEqual({
        afterLine: 6,
        indent: '    ',
        blankBefore: false,
        wrapIn: null
      })
      expect(
        placeSnippet(plan, 5, snippet('task with deadline')).afterLine
      ).toBe(6)
    })

    it('goes first when the cursor is on the section header', () => {
      expect(placeSnippet(plan, 4, snippet('task')).afterLine).toBe(4)
    })

    it('goes to the end of its own section when the cursor is elsewhere', () => {
      expect(placeSnippet(plan, 11, snippet('task'))).toEqual({
        afterLine: 8,
        indent: '    ',
        blankBefore: false,
        wrapIn: null
      })
      expect(placeSnippet(plan, 6, snippet('event'))).toEqual({
        afterLine: 12,
        indent: '    ',
        blankBefore: false,
        wrapIn: null
      })
    })

    it('creates its section when the plan has none, instead of going into another section', () => {
      expect(placeSnippet(plan, 6, snippet('routine'))).toEqual({
        afterLine: 2,
        indent: '',
        blankBefore: true,
        wrapIn: 'routines'
      })
    })

    it("follows the section's own indentation", () => {
      const twoSpaces = ['tasks:', '  task: a', '    duration: 1h']

      expect(placeSnippet(twoSpaces, 3, snippet('task')).indent).toBe('  ')
    })
  })
})

describe('the whole plan', () => {
  it('goes at the very top of an empty editor', () => {
    expect(placeSnippet([''], 1, snippet('plan'))).toEqual({
      afterLine: 0,
      indent: '',
      blankBefore: false,
      wrapIn: null
    })
  })

  it('is already there when the plan has its plan line', () => {
    expect(placeSnippet(plan, 8, snippet('plan'))).toEqual({
      exists: true,
      section: 'plan',
      lineNumber: 1
    })
  })
})

describe('hasPlan', () => {
  it('is true only with a plan line at the top level', () => {
    expect(hasPlan(plan)).toBe(true)
    expect(hasPlan([''])).toBe(false)
    expect(hasPlan(['tasks:', '    task: plan'])).toBe(false)
    expect(hasPlan(['# plan: later'])).toBe(false)
  })
})
