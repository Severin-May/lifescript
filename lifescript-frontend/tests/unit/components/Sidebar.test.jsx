// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import Sidebar from '../../../src/components/sidebar/Sidebar'

const explorer = {
  user: null,
  plans: [],
  error: null,
  activeId: null,
  onOpen: () => {},
  onNew: () => {},
  onDelete: () => {},
  onLoginClick: () => {}
}
const sidebar = (wide) => (
  <Sidebar
    wide={wide}
    explorer={explorer}
    cheatSheet={{ onInsert: () => null }}
  />
)
const panelOpen = () =>
  screen.queryByRole('complementary', { name: 'My plans' }) !== null

describe('Sidebar', () => {
  afterEach(cleanup)

  it('starts with My plans open on a wide screen', () => {
    render(sidebar(true))
    expect(panelOpen()).toBe(true)
  })

  it('starts closed on a narrow screen, keeping the activity bar', () => {
    render(sidebar(false))
    expect(panelOpen()).toBe(false)
    expect(screen.getByRole('button', { name: 'My plans' })).toBeTruthy()
  })

  it('closes when the window becomes narrow', () => {
    const { rerender } = render(sidebar(true))
    rerender(sidebar(false))
    expect(panelOpen()).toBe(false)
  })

  describe('as a drawer on a phone', () => {
    const plans = [
      {
        id: 7,
        name: 'my_week',
        valid: true,
        version: 1,
        updatedAt: '2026-12-14T10:00:00Z'
      }
    ]
    const setup = (onOpen = () => {}) => {
      render(
        <Sidebar
          wide={false}
          drawer
          explorer={{ ...explorer, user: { id: 'a' }, plans, onOpen }}
          cheatSheet={{ onInsert: () => null }}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: 'My plans' }))
    }

    it('opens over the content without a resize handle', () => {
      setup()
      expect(panelOpen()).toBe(true)
      expect(screen.queryByRole('separator')).toBeNull()
    })

    it('closes when the dimmed area is tapped', () => {
      setup()
      fireEvent.click(document.querySelector('.fixed.inset-0'))
      expect(panelOpen()).toBe(false)
    })

    it('closes on Escape', () => {
      setup()
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(panelOpen()).toBe(false)
    })

    it('closes once a plan is opened from it', () => {
      const onOpen = vi.fn()
      setup(onOpen)
      fireEvent.click(screen.getByText('my_week'))

      expect(onOpen).toHaveBeenCalledWith(7)
      expect(panelOpen()).toBe(false)
    })
  })

  it('has tour and About buttons at the bottom that run their action', () => {
    const tour = vi.fn()
    const about = vi.fn()
    render(
      <Sidebar
        wide
        explorer={explorer}
        cheatSheet={{ onInsert: () => null }}
        actions={{ tour, about }}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Take the tour' }))
    fireEvent.click(screen.getByRole('button', { name: 'About LifeScript' }))

    expect(tour).toHaveBeenCalledTimes(1)
    expect(about).toHaveBeenCalledTimes(1)
    expect(panelOpen()).toBe(true)
  })

  it('closes the drawer before running an action, so the tour is not hidden', () => {
    const tour = vi.fn()
    render(
      <Sidebar
        drawer
        explorer={explorer}
        cheatSheet={{ onInsert: () => null }}
        actions={{ tour }}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'My plans' }))
    expect(panelOpen()).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Take the tour' }))

    expect(panelOpen()).toBe(false)
    expect(tour).toHaveBeenCalledTimes(1)
  })

  it('shows only the actions it is given', () => {
    render(sidebar(true))

    expect(screen.queryByRole('button', { name: 'Take the tour' })).toBeNull()
  })
})
