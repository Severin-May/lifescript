import { describe, it, expect } from 'vitest'
import {
  toggleView,
  showView,
  visibleViews,
  inTabOrder,
  defaultViews
} from '../../src/views'

describe('views', () => {
  it('opens the Plan view by default', () => {
    expect(defaultViews).toEqual(['plan'])
  })

  it('adds a view next to the open one', () => {
    expect(toggleView(['plan'], 'calendar')).toEqual(['plan', 'calendar'])
    expect(toggleView(['calendar'], 'plan')).toEqual(['calendar', 'plan'])
  })

  it('keeps at most two views open, closing the one opened earliest', () => {
    expect(toggleView(['plan', 'calendar'], 'table')).toEqual([
      'calendar',
      'table'
    ])
    expect(toggleView(['calendar', 'plan'], 'table')).toEqual(['plan', 'table'])
  })

  it('closes an open view', () => {
    expect(toggleView(['plan', 'calendar'], 'plan')).toEqual(['calendar'])
  })

  it('keeps the last open view', () => {
    expect(toggleView(['calendar'], 'calendar')).toEqual(['calendar'])
  })

  it('shows a view without closing it when it is already open', () => {
    expect(showView(['plan', 'calendar'], 'calendar')).toEqual([
      'plan',
      'calendar'
    ])
    expect(showView(['calendar'], 'plan')).toEqual(['calendar', 'plan'])
  })

  it('counts showing an open view as its most recent use', () => {
    const shown = showView(['plan', 'calendar'], 'plan')
    expect(shown).toEqual(['calendar', 'plan'])
    expect(toggleView(shown, 'table')).toEqual(['plan', 'table'])
  })

  it('keeps the most recently shown views visible when fewer fit', () => {
    expect(visibleViews(['plan', 'calendar'], 1)).toEqual(['calendar'])
    expect(visibleViews(['plan', 'calendar'], 2)).toEqual(['plan', 'calendar'])
    expect(visibleViews(['plan'], 2)).toEqual(['plan'])
  })

  it('lays the open views out in tab order, whatever order they were opened in', () => {
    expect(inTabOrder(['table', 'plan'])).toEqual(['plan', 'table'])
    expect(inTabOrder(['table', 'calendar'])).toEqual(['calendar', 'table'])
  })
})
