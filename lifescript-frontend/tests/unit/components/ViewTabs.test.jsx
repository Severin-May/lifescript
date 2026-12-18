// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import ViewTabs from '../../../src/components/ViewTabs'

const selected = (name) =>
  screen.getByRole('tab', { name }).getAttribute('aria-selected')

describe('ViewTabs', () => {
  afterEach(cleanup)

  it('reports the clicked view and marks every open one', () => {
    const onToggle = vi.fn()
    render(<ViewTabs openIds={['plan', 'calendar']} onToggle={onToggle} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Calendar' }))

    expect(onToggle).toHaveBeenCalledWith('calendar')
    expect(selected('Plan')).toBe('true')
    expect(selected('Calendar')).toBe('true')
  })

  it('offers the Table view like the others', () => {
    const onToggle = vi.fn()
    render(<ViewTabs openIds={['plan']} onToggle={onToggle} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Table' }))
    expect(onToggle).toHaveBeenCalledWith('table')
    expect(selected('Table')).toBe('false')
  })
})
