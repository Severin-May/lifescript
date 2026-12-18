// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import ScheduleButton from '../../../src/components/ScheduleButton'

const setup = (props) =>
  render(
    <ScheduleButton
      onSchedule={() => {}}
      running={false}
      algorithm='greedy'
      onAlgorithmChange={() => {}}
      {...props}
    />
  )

describe('ScheduleButton', () => {
  afterEach(cleanup)

  it('reports a click on Schedule', () => {
    const onSchedule = vi.fn()
    setup({ onSchedule })

    fireEvent.click(screen.getByRole('button', { name: /Schedule/ }))

    expect(onSchedule).toHaveBeenCalled()
  })

  it('shows progress and blocks a second run while scheduling', () => {
    setup({ running: true })

    const button = screen.getByRole('button', { name: /Scheduling…/ })
    expect(button.disabled).toBe(true)
  })

  it('reports the chosen algorithm', () => {
    const onAlgorithmChange = vi.fn()
    setup({ onAlgorithmChange })

    fireEvent.click(screen.getByRole('button', { name: 'Algorithm: Greedy' }))
    fireEvent.click(screen.getByRole('menuitemradio', { name: /Constraint/ }))

    expect(onAlgorithmChange).toHaveBeenCalledWith('csp')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('ticks the algorithm in use and says what each one is good at', () => {
    setup({ algorithm: 'hybrid' })
    fireEvent.click(screen.getByRole('button', { name: 'Algorithm: Hybrid' }))

    const checked = screen
      .getAllByRole('menuitemradio')
      .filter((item) => item.getAttribute('aria-checked') === 'true')
    expect(checked.map((item) => item.textContent)).toEqual([
      '✓Hybridbest of both'
    ])
    expect(screen.getByRole('menu').textContent).toContain('instant')
  })
})
