import { describe, it, expect } from 'vitest'
import { languageConfiguration } from '../../../src/language/editing'

const INDENT = 'indent'
const monaco = { languages: { IndentAction: { Indent: INDENT } } }
const { onEnterRules } = languageConfiguration(monaco)

// Whether pressing Enter at the end of this line indents the next one.
const indentsAfter = (line) =>
  onEnterRules.some(
    (rule) => rule.beforeText.test(line) && rule.action.indentAction === INDENT
  )

describe('Enter after a line', () => {
  it.each([
    'tasks:',
    'Tasks:',
    'TASKS :',
    'availability:',
    'settings:',
    'energy profile:',
    'energy   profile:',
    'routines:',
    'events:',
    '        activities:',
    '    default:',
    '    monday:',
    '    Sunday:',
    'tasks:  # what I need to do'
  ])('indents after the block header "%s"', (line) => {
    expect(indentsAfter(line)).toBe(true)
  })

  it.each([
    '    task: report',
    '    Routine: morning_run',
    '    event: dentist',
    '    task: report # due soon',
    '    task: отчёт'
  ])('indents after the entry "%s"', (line) => {
    expect(indentsAfter(line)).toBe(true)
  })

  it.each([
    '',
    'plan: my_week',
    'period: 2026-12-15 to 2026-12-21',
    '        duration: 1h',
    '    monday: flexible',
    '    task:',
    '    task: report extra',
    '# tasks:',
    '        note: "tasks: later"',
    'my tasks:'
  ])('keeps the indentation after "%s"', (line) => {
    expect(indentsAfter(line)).toBe(false)
  })
})
