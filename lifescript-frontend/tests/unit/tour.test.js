// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

const drive = vi.fn()
let options
vi.mock('driver.js', () => ({
  driver: (opts) => {
    options = opts
    return { drive }
  }
}))
vi.mock('driver.js/dist/driver.css', () => ({}))

const { startTour, tourDone, tourSteps } = await import('../../src/tour')
const { schedulers } = await import('../../src/schedulers')

describe('tour', () => {
  beforeEach(() => {
    localStorage.clear()
    drive.mockClear()
    options?.onDestroyed?.()
    localStorage.clear()
  })

  it('walks through the marked parts of the app in order', () => {
    startTour()

    expect(drive).toHaveBeenCalledTimes(1)
    expect(options.steps.map((step) => step.element)).toEqual([
      '[data-tour="editor"]',
      '[data-tour="sidebar-cheatsheet"]',
      '[data-tour="algorithm"]',
      '[data-tour="schedule"]',
      '[data-tour="views"]',
      '[data-tour="export"]'
    ])
  })

  it('names every algorithm with its summary', () => {
    const algorithms = tourSteps.find((step) => step.target === 'algorithm')
    for (const { label, short } of schedulers) {
      expect(algorithms.text).toContain(`<b>${label}</b>: ${short}`)
    }
  })

  it('counts as done once finished or closed', () => {
    startTour()
    expect(tourDone()).toBe(false)

    options.onDestroyed()

    expect(tourDone()).toBe(true)
  })

  it('does not start a second tour while one is running', () => {
    startTour()
    startTour()

    expect(drive).toHaveBeenCalledTimes(1)
  })
})
