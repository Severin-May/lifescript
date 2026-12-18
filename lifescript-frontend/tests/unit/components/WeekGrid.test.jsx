// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react'
import WeekGrid from '../../../src/components/WeekGrid'

const entry = (type, name, start, end, note = null) => ({
  type,
  name,
  start,
  end,
  note
})
const week = {
  days: {
    '2026-12-14': [
      entry('TASK', 'report', '09:00', '11:00', 'final draft'),
      entry('BREAK', 'report', '11:00', '11:30')
    ],
    '2026-12-15': [
      entry('EVENT', 'dentist', '14:00', '14:30', 'bring insurance card')
    ]
  },
  warnings: [
    {
      name: 'report',
      date: '2026-12-14',
      message: 'ends right at its deadline'
    }
  ],
  unscheduled: [
    {
      name: 'big_project',
      date: null,
      reason: 'no free slot long enough in the period',
      note: null
    }
  ]
}

describe('WeekGrid', () => {
  afterEach(cleanup)

  it('shows one column per day and a block per entry', () => {
    render(<WeekGrid schedule={week} />)

    expect(screen.getByText('Mon')).toBeTruthy()
    expect(screen.getByText('Tue')).toBeTruthy()
    expect(screen.getByText('report')).toBeTruthy()
    expect(screen.getByText('09:00–11:00')).toBeTruthy()
    expect(screen.getByText('dentist')).toBeTruthy()
  })

  it('leaves the time and note out of blocks too short for them', () => {
    render(<WeekGrid schedule={week} />)
    expect(screen.queryByText('14:00–14:30')).toBeNull()
    expect(screen.queryByText('bring insurance card')).toBeNull()
  })

  it('shows the note in a block tall enough for it', () => {
    render(<WeekGrid schedule={week} />)
    expect(screen.getByText('final draft')).toBeTruthy()
  })

  it('marks blocks with a warning and puts the details in the tooltip', () => {
    render(<WeekGrid schedule={week} />)

    const block = screen.getByText('report').closest('[title]')
    expect(block.title).toBe(
      'report · 09:00–11:00\nfinal draft\n⚠ ends right at its deadline'
    )
    expect(screen.getAllByRole('img', { name: 'Warning' })).toHaveLength(1)
  })

  it('lists what could not be scheduled above the grid', () => {
    render(<WeekGrid schedule={week} />)

    expect(screen.getByText("Couldn't fit 1 thing")).toBeTruthy()
    expect(screen.getByText(/no free slot long enough/)).toBeTruthy()
  })

  it("shows seven days from the plan's first day, whatever weekday it is", () => {
    const fromSunday = {
      ...week,
      days: { '2026-12-13': [], '2026-12-14': week.days['2026-12-14'] }
    }
    render(<WeekGrid schedule={fromSunday} />)

    expect(screen.getByText('Dec 13 – 19, 2026')).toBeTruthy()
    const weekdays = screen
      .getAllByText(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/)
      .map((e) => e.textContent)
    expect(weekdays).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
  })

  describe('in a narrow panel', () => {
    const panelWidth = (width) =>
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback) {
            this.callback = callback
          }
          observe() {
            this.callback([{ contentRect: { width } }])
          }
          disconnect() {}
        }
      )
    afterEach(() => vi.unstubAllGlobals())

    const weekdays = () =>
      screen
        .getAllByText(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/)
        .map((e) => e.textContent)

    it('shows three days and pages through the week with the arrows', () => {
      panelWidth(400)
      render(<WeekGrid schedule={week} />)

      expect(weekdays()).toEqual(['Mon', 'Tue', 'Wed'])
      expect(screen.getByText('Dec 14 – 16, 2026')).toBeTruthy()
      expect(
        screen.getByRole('button', { name: 'Earlier days' }).disabled
      ).toBe(true)

      fireEvent.click(screen.getByRole('button', { name: 'Later days' }))
      expect(weekdays()).toEqual(['Thu', 'Fri', 'Sat'])

      fireEvent.click(screen.getByRole('button', { name: 'Later days' }))
      expect(weekdays()).toEqual(['Fri', 'Sat', 'Sun'])
      expect(screen.getByRole('button', { name: 'Later days' }).disabled).toBe(
        true
      )
    })

    it('shows one day on a phone', () => {
      panelWidth(280)
      render(<WeekGrid schedule={week} />)

      expect(weekdays()).toEqual(['Mon'])
      expect(screen.getByText('Dec 14, 2026')).toBeTruthy()
    })

    it('has no arrows when the whole week fits', () => {
      panelWidth(900)
      render(<WeekGrid schedule={week} />)

      expect(weekdays()).toHaveLength(7)
      expect(screen.queryByRole('button', { name: 'Later days' })).toBeNull()
    })
  })

  describe('today', () => {
    afterEach(() => vi.useRealTimers())
    const at = (...parts) => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(...parts))
    }

    it("marks today's date and draws the current time across its column", () => {
      at(2026, 11, 14, 10, 30)
      render(<WeekGrid schedule={week} />)

      expect(document.querySelector('[aria-current="date"]').textContent).toBe(
        '14'
      )
      expect(screen.getByRole('img', { name: 'Now' }).style.top).toBe('588px')
    })

    it('moves the line as the minutes pass', () => {
      at(2026, 11, 14, 10, 30)
      render(<WeekGrid schedule={week} />)

      act(() => vi.advanceTimersByTime(30 * 60_000))
      expect(screen.getByRole('img', { name: 'Now' }).style.top).toBe('616px')
    })

    it('marks nothing when today is not in the visible days', () => {
      at(2026, 11, 25, 10, 30)
      render(<WeekGrid schedule={week} />)

      expect(document.querySelector('[aria-current="date"]')).toBeNull()
      expect(screen.queryByRole('img', { name: 'Now' })).toBeNull()
    })
  })

  describe('block details', () => {
    const open = (name) =>
      fireEvent.click(
        [...document.querySelectorAll('[data-block]')].find((b) =>
          b.textContent.includes(name)
        )
      )
    const card = () => screen.queryByRole('dialog')

    it('opens a card with the full details when a block is clicked', () => {
      render(<WeekGrid schedule={week} />)
      open('report')

      expect(card().getAttribute('aria-label')).toBe('report')
      expect(card().textContent).toContain('Mon, Dec 14 · 09:00–11:00 · 2h')
      expect(card().textContent).toContain('final draft')
      expect(card().textContent).toContain('⚠ ends right at its deadline')
      expect(card().textContent).toContain('Then a 30m break')
    })

    it("shows details that are too long for the block, like a short block's note", () => {
      render(<WeekGrid schedule={week} />)
      open('dentist')

      expect(card().textContent).toContain('bring insurance card')
      expect(card().textContent).not.toContain('break')
    })

    it('switches to another block and closes on a second click', () => {
      render(<WeekGrid schedule={week} />)
      open('report')
      open('dentist')
      expect(card().getAttribute('aria-label')).toBe('dentist')

      open('dentist')
      expect(card()).toBeNull()
    })

    it.each([
      [
        'the close button',
        () => fireEvent.click(screen.getByRole('button', { name: 'Close' }))
      ],
      ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
      ['a click outside', () => fireEvent.pointerDown(document.body)]
    ])('closes with %s', (_, close) => {
      render(<WeekGrid schedule={week} />)
      open('report')
      close()
      expect(card()).toBeNull()
    })

    it('offers to show the entry in the plan, closing the card', () => {
      const onShowInPlan = vi.fn()
      render(<WeekGrid schedule={week} onShowInPlan={onShowInPlan} />)
      open('report')

      fireEvent.click(screen.getByRole('button', { name: 'Show in plan' }))
      expect(onShowInPlan).toHaveBeenCalledWith(week.days['2026-12-14'][0])
      expect(card()).toBeNull()
    })

    it('opens beside the column, towards the middle of the grid', () => {
      render(<WeekGrid schedule={week} />)
      open('report')
      expect(card().style.left).toBe('calc(100% + 4px)')
    })
  })
})

describe('WeekGrid fun touches', () => {
  afterEach(cleanup)

  it('puts an emoji before names it recognises and sums up the week', () => {
    render(
      <WeekGrid
        schedule={{
          days: {
            '2026-12-21': [
              {
                type: 'ROUTINE',
                name: 'morning_run',
                start: '07:00',
                end: '07:30',
                note: null
              },
              {
                type: 'TASK',
                name: 'xyz',
                start: '08:00',
                end: '09:00',
                note: null
              }
            ]
          },
          unscheduled: [],
          warnings: []
        }}
      />
    )

    const blocks = [...document.querySelectorAll('[data-block]')]
    expect(blocks[0].textContent.startsWith('🏃 morning_run')).toBe(true)
    expect(blocks[1].textContent.startsWith('xyz')).toBe(true)
    expect(screen.getByText('1 task (1h) · 1 routine (30m)')).toBeTruthy()
  })
})

describe('WeekGrid breaks', () => {
  afterEach(cleanup)

  it('labels a break in italics when it is tall enough', () => {
    render(
      <WeekGrid
        schedule={{
          days: {
            '2026-12-21': [
              {
                type: 'TASK',
                name: 'a',
                start: '08:00',
                end: '09:00',
                note: null
              },
              {
                type: 'BREAK',
                name: 'a',
                start: '09:00',
                end: '09:15',
                note: null
              },
              {
                type: 'TASK',
                name: 'b',
                start: '10:00',
                end: '11:00',
                note: null
              },
              {
                type: 'BREAK',
                name: 'b',
                start: '11:00',
                end: '11:05',
                note: null
              }
            ]
          },
          unscheduled: [],
          warnings: []
        }}
      />
    )

    const labels = screen.getAllByText('break')
    expect(labels).toHaveLength(1)
    expect(labels[0].className).toContain('italic')
    expect(screen.getByTitle('Break after b · 5m')).toBeTruthy()
  })
})

describe('WeekGrid date range', () => {
  afterEach(cleanup)

  const rangeFor = (first) => {
    render(
      <WeekGrid
        schedule={{
          days: {
            [first]: [
              {
                type: 'TASK',
                name: 'a',
                start: '08:00',
                end: '09:00',
                note: null
              }
            ]
          },
          unscheduled: [],
          warnings: []
        }}
      />
    )
    return screen.getByRole('heading').textContent
  }

  it('names both months when the week crosses one', () => {
    expect(rangeFor('2026-11-28')).toBe('Nov 28 – Dec 4, 2026')
  })

  it('names both years when the week crosses New Year', () => {
    expect(rangeFor('2026-12-29')).toBe('Dec 29, 2026 – Jan 4, 2027')
  })
})
