import { docs } from './hoverDocs'
import { SHORTCUTS } from './editing'
import { addDays, toIsoDate } from '../dates'
import {
  SECTIONS,
  SECTION_KEYS,
  ENTRY_PROPERTIES,
  PRIORITIES,
  ENERGY_LEVELS,
  PERIODS,
  DAY_GROUPS,
  DAYS
} from './keywords'

const ALL_DAYS = `${DAYS[0]} … ${DAYS.at(-1)}`

function compactDays(items) {
  if (!DAYS.every((day) => items.includes(day))) return items
  const rest = items.filter((item) => !DAYS.includes(item))
  return [...rest, ALL_DAYS]
}

const formatsOf = (key) =>
  docs[key].format.map((format) => format.replace(`${key}: `, ''))

const entryOf = (section) =>
  Object.keys(ENTRY_PROPERTIES).find((kind) => `${kind}s` === section)

function sectionRow(section) {
  const kind = entryOf(section)
  if (!kind)
    return {
      term: section,
      items: compactDays(SECTION_KEYS[section]),
      snippet: section
    }
  const { required, optional = [] } = ENTRY_PROPERTIES[kind]
  return {
    term: section,
    items: [],
    snippet: section,
    entry: { label: kind, needs: required, optional }
  }
}

// Examples use dates from tomorrow, so they stay valid whenever they are copied into a plan.
const tomorrow = addDays(new Date(), 1)
const day = (n) => toIsoDate(addDays(tomorrow, n))

const outline = {
  id: 'outline',
  title: 'Plan outline',
  open: true,
  snippet: 'plan',
  sentence:
    'A plan has a name and the days it covers (up to 7), then sections for what goes in it.',
  example: `plan: my_week\nperiod: ${day(0)} to ${day(6)}`,
  rows: [
    { term: 'plan', items: ['name'] },
    { term: 'period', items: formatsOf('period') },
    ...SECTIONS.map(sectionRow)
  ]
}

const values = {
  id: 'values',
  title: 'Values',
  open: false,
  sentence:
    'Priority is how much a task matters. Effort is how much energy it takes, so demanding tasks go where your energy is high.',
  rows: [
    { term: 'priority', items: PRIORITIES },
    { term: 'effort, energy', items: ENERGY_LEVELS },
    { term: 'repeats', items: [...DAY_GROUPS, 'monday, friday'] },
    { term: 'periods', items: [...PERIODS, 'flexible'] },
    { term: 'days', items: DAYS }
  ]
}

const formats = {
  id: 'formats',
  title: 'Formats',
  open: false,
  sentence:
    'Dates are year-month-day, times are 24-hour, and durations use h and m.',
  rows: [
    { term: 'date', items: formatsOf('date') },
    { term: 'time', items: ['07:00', '09:00-12:00', 'afternoon'] },
    { term: 'duration', items: formatsOf('duration') },
    { term: 'deadline', items: formatsOf('deadline') },
    { term: 'break', items: formatsOf('break') },
    { term: 'note', items: formatsOf('note') }
  ]
}

const shortcuts = {
  id: 'shortcuts',
  title: 'Shortcuts',
  open: false,
  rows: SHORTCUTS.map(({ keys, action }) => ({ term: keys, items: [action] }))
}

export const cheatSheet = [outline, values, formats, shortcuts]

// Shown when ⊕ is clicked for a part the plan already has.
export const alreadyThereNote = 'Already in your plan. The cursor is there now.'
