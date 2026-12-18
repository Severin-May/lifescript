// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react'
import CheatSheetPanel from '../../../src/components/sidebar/CheatSheetPanel'

const header = (name) => screen.getByRole('button', { name })
const expanded = (name) => header(name).getAttribute('aria-expanded')

describe('CheatSheetPanel', () => {
  beforeEach(() => localStorage.clear())
  afterEach(cleanup)

  it('opens the plan outline at first', () => {
    render(<CheatSheetPanel />)

    expect(
      ['Plan outline', 'Values', 'Formats', 'Shortcuts'].map(expanded)
    ).toEqual(['true', 'false', 'false', 'false'])
    expect(screen.queryByText('energy profile')).not.toBeNull()
  })

  it('expands an entry inside its section to what it needs and what else it can have', () => {
    render(<CheatSheetPanel />)
    expect(['task', 'routine', 'event'].map(expanded)).toEqual([
      'false',
      'false',
      'false'
    ])
    expect(screen.queryByText('needs')).toBeNull()

    fireEvent.click(header('task'))

    expect(screen.getAllByText('needs')).toHaveLength(1)
    expect(screen.getByText('dependencies')).toBeTruthy()
  })

  it('remembers an expanded entry between visits', () => {
    render(<CheatSheetPanel />)
    fireEvent.click(header('event'))
    cleanup()

    render(<CheatSheetPanel />)

    expect(expanded('event')).toBe('true')
  })

  it('has one button for a list section and another for one of its entries', () => {
    const onInsert = vi.fn()
    render(<CheatSheetPanel onInsert={onInsert} hasPlan />)

    fireEvent.click(screen.getByRole('button', { name: 'Insert tasks' }))
    fireEvent.click(screen.getByRole('button', { name: 'Insert task' }))

    expect(onInsert.mock.calls).toEqual([['tasks'], ['task']])
  })

  it('colors the example like the editor', () => {
    render(<CheatSheetPanel />)

    expect(screen.getByText('my_week').style.color).toBe(
      'var(--token-identifier)'
    )
  })

  it('opens and closes a group', () => {
    render(<CheatSheetPanel />)

    fireEvent.click(header('Plan outline'))
    expect(screen.queryByText('energy profile')).toBeNull()

    fireEvent.click(header('Plan outline'))
    expect(screen.queryByText('energy profile')).not.toBeNull()
  })

  it('remembers open groups between visits', () => {
    render(<CheatSheetPanel />)
    fireEvent.click(header('Plan outline'))
    fireEvent.click(header('Shortcuts'))
    cleanup()

    render(<CheatSheetPanel />)

    expect(expanded('Plan outline')).toBe('false')
    expect(expanded('Shortcuts')).toBe('true')
  })

  it('ignores broken stored state', () => {
    localStorage.setItem('lifescript.cheatSheet.open', '{oops')
    render(<CheatSheetPanel />)

    expect(expanded('Plan outline')).toBe('true')
  })

  it('colors listed words like the editor, through the theme', () => {
    render(<CheatSheetPanel />)
    fireEvent.click(header('Values'))

    expect(screen.getByText('critical').style.color).toBe('var(--token-value)')
  })

  it('inserts the snippet of an entry or a section', () => {
    const onInsert = vi.fn()
    render(<CheatSheetPanel onInsert={onInsert} hasPlan />)

    fireEvent.click(screen.getByRole('button', { name: 'Insert task' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Insert energy profile' })
    )

    expect(onInsert.mock.calls).toEqual([['task'], ['energy profile']])
  })

  it('says when a settings-like section is already there, and hides the note after a while', () => {
    vi.useFakeTimers()
    render(
      <CheatSheetPanel onInsert={() => ({ exists: 'availability' })} hasPlan />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Insert availability' }))
    expect(screen.getByRole('status').textContent).toBe(
      'Already in your plan. The cursor is there now.'
    )

    act(() => vi.advanceTimersByTime(5000))
    expect(screen.queryByRole('status')).toBeNull()
    vi.useRealTimers()
  })

  it('shows no note after a normal insert', () => {
    render(<CheatSheetPanel onInsert={() => ({ inserted: true })} hasPlan />)

    fireEvent.click(screen.getByRole('button', { name: 'Insert task' }))

    expect(screen.queryByRole('status')).toBeNull()
  })

  it('lets only the plan itself be inserted while there is no plan', () => {
    const onInsert = vi.fn()
    render(<CheatSheetPanel onInsert={onInsert} hasPlan={false} />)

    const enabled = screen
      .getAllByRole('button', { name: /^Insert/ })
      .filter((b) => !b.disabled)
      .map((b) => b.getAttribute('aria-label'))
    expect(enabled).toEqual(['Insert plan'])
    expect(screen.getByRole('button', { name: 'Insert task' }).title).toBe(
      'Add the plan first: ⊕ on Plan outline'
    )

    fireEvent.click(screen.getByRole('button', { name: 'Insert plan' }))
    fireEvent.click(screen.getByRole('button', { name: 'Insert task' }))
    expect(onInsert.mock.calls).toEqual([['plan']])
  })

  it('says so next to the plan when the plan is already there', () => {
    render(<CheatSheetPanel onInsert={() => ({ exists: 'plan' })} hasPlan />)

    fireEvent.click(screen.getByRole('button', { name: 'Insert plan' }))

    expect(screen.getByRole('status').textContent).toBe(
      'Already in your plan. The cursor is there now.'
    )
  })

  it('has no insert buttons without an editor to insert into', () => {
    render(<CheatSheetPanel />)

    expect(screen.queryByRole('button', { name: /^Insert/ })).toBeNull()
  })
})
