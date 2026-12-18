import { describe, it, expect } from 'vitest'
import { compile } from '../../src/api/compilerApi'
import { request } from '../../src/api/http'
import { schedulers, defaultScheduler } from '../../src/schedulers'
import { templates } from '../../src/templates'
import { addDays } from '../../src/dates'
import { useBackend } from '../support/backend'

const ids = schedulers.map((s) => s.id)

describe('algorithms contract', () => {
  useBackend()

  it("offers exactly the backend's algorithms, with its default", async () => {
    const backend = await request('GET', '/api/algorithms')

    expect([...ids].sort()).toEqual([...backend.algorithms].sort())
    expect(defaultScheduler).toBe(backend.default)
  })

  it.each(ids)('schedules a plan with %s', async (algorithm) => {
    const result = await compile(
      templates[0].build(addDays(new Date(), 1)),
      algorithm
    )

    expect(result.diagnostics).toEqual([])
    expect(result.schedule).not.toBeNull()
  })
})
