// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import TemplatePicker from '../../../src/components/TemplatePicker'

describe('TemplatePicker', () => {
  afterEach(cleanup)

  it('offers the tour next to the templates', () => {
    const onTour = vi.fn()
    render(<TemplatePicker onPick={() => {}} onTour={onTour} />)

    fireEvent.click(screen.getByRole('button', { name: 'Take the tour' }))

    expect(onTour).toHaveBeenCalledTimes(1)
  })

  it('has no tour link without a tour to start', () => {
    render(<TemplatePicker onPick={() => {}} />)

    expect(screen.queryByRole('button', { name: 'Take the tour' })).toBeNull()
    expect(screen.getByText(/or just start typing/)).toBeTruthy()
  })
})
