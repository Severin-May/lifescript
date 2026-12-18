import { beforeAll, afterAll, vi } from 'vitest'

export const BACKEND = 'http://localhost:8080'

export function useBackend() {
  beforeAll(() => {
    const realFetch = globalThis.fetch
    vi.stubGlobal('fetch', (path, options) =>
      realFetch(BACKEND + path, options)
    )
  })

  afterAll(() => vi.unstubAllGlobals())
}
