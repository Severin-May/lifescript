import { describe, it, expect } from 'vitest'
import { compile } from '../../src/api/compilerApi'
import { landingExample } from '../../src/landing'
import { useBackend } from '../support/backend'

describe('landing page contract', () => {
  useBackend()

  it('shows the week the backend really makes of its example plan', async () => {
    const { plan, schedule } = landingExample()

    const result = await compile(plan)

    expect(result.diagnostics).toEqual([])
    expect(result.schedule).toEqual(schedule)
  })
})
