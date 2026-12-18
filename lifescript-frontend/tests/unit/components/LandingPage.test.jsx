// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import LandingPage from '../../../src/components/LandingPage'
import { author, landingSteps } from '../../../src/landing'

describe('LandingPage', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    )
  })
  afterEach(cleanup)

  it('shows the example plan next to its week', () => {
    render(<LandingPage onOpenEditor={() => {}} />)

    expect(screen.getByText(/You write/)).toBeTruthy()
    expect(screen.getAllByText('report').length).toBeGreaterThan(0)
    expect(document.querySelectorAll('[data-block]').length).toBeGreaterThan(0)
  })

  it('explains the steps', () => {
    render(<LandingPage onOpenEditor={() => {}} />)

    for (const { title } of landingSteps) {
      expect(screen.getByRole('heading', { name: title })).toBeTruthy()
    }
  })

  it('names the author with a link to write to her', () => {
    render(<LandingPage onOpenEditor={() => {}} />)

    expect(screen.getByText(new RegExp(author.name))).toBeTruthy()
    expect(
      screen.getByRole('link', { name: author.email }).getAttribute('href')
    ).toBe(`mailto:${author.email}`)
  })

  it('goes back to the editor', () => {
    const onOpenEditor = vi.fn()
    render(<LandingPage onOpenEditor={onOpenEditor} />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open the editor' })[0]
    )

    expect(onOpenEditor).toHaveBeenCalledTimes(1)
  })
})
