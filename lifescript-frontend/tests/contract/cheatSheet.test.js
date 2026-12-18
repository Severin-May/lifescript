import { describe, it, expect } from 'vitest'
import { validate } from '../../src/api/compilerApi'
import { cheatSheet } from '../../src/language/cheatSheet'
import { DAYS } from '../../src/language/keywords'
import { useBackend } from '../support/backend'

const outline = cheatSheet.find((g) => g.id === 'outline').example

const plan = [
  outline,
  '',
  'availability:',
  ...DAYS.map((day) => `    ${day}: flexible`),
  '',
  'tasks:',
  '    task: report',
  '        duration: 2h',
  '        priority: high',
  '        effort: moderate',
  ''
].join('\n')

describe('cheat sheet contract', () => {
  useBackend()

  it('its plan outline example starts a valid plan', async () => {
    const result = await validate(plan)
    expect(result.diagnostics).toEqual([])
    expect(result.valid).toBe(true)
  })
})
