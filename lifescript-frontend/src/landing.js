import { addDays, toIsoDate } from './dates'
import { schedulers } from './schedulers'

function nextMonday(today) {
  const daysAhead = (8 - today.getDay()) % 7 || 7
  return addDays(today, daysAhead)
}

export function landingExample(today = new Date()) {
  const monday = nextMonday(today)
  const day = (n) => toIsoDate(addDays(monday, n))
  const run = {
    type: 'ROUTINE',
    name: 'morning_run',
    start: '07:00',
    end: '07:30',
    note: null
  }

  const plan = [
    'plan: my_week',
    `period: ${day(0)} to ${day(2)}`,
    '',
    'availability:',
    '    monday: flexible',
    '    tuesday: flexible',
    '    wednesday: flexible',
    '',
    'routines:',
    '    routine: morning_run',
    '        time: 07:00',
    '        repeats: weekdays',
    '        activities:',
    '            run: 30m',
    '',
    'tasks:',
    '    task: report',
    '        duration: 2h',
    '        priority: high',
    '        effort: moderate',
    '',
    'events:',
    '    event: dentist',
    `        date: ${day(1)}`,
    '        time: 14:00-15:00',
    ''
  ].join('\n')

  const schedule = {
    days: {
      [day(0)]: [
        run,
        {
          type: 'TASK',
          name: 'report',
          start: '07:30',
          end: '09:30',
          note: null
        }
      ],
      [day(1)]: [
        run,
        {
          type: 'EVENT',
          name: 'dentist',
          start: '14:00',
          end: '15:00',
          note: null
        }
      ],
      [day(2)]: [run]
    },
    unscheduled: [],
    warnings: []
  }

  return { plan, schedule }
}

export const landingSteps = [
  {
    title: 'Write your week',
    text: 'Describe tasks, routines and events in plain text. **Help** lists everything, with ⊕ to insert it.'
  },
  {
    title: 'Press ▶ Schedule',
    text: `LifeScript finds a time for every task, around your routines, events and energy. Choose how: ${schedulers.map((s) => s.label).join(', ')}.`
  },
  {
    title: 'See it, take it with you',
    text: 'Look at your week as a Calendar or a Table, and add it to Google, Apple or Outlook Calendar.'
  }
]

export const landingFeatures = [
  {
    title: 'Plain text',
    text: 'No forms. Write the way you think, the editor helps with colours, suggestions and quick fixes.'
  },
  {
    title: 'Fits your energy',
    text: 'Demanding tasks go where your energy is high, easy ones where it is low.'
  },
  {
    title: 'Explains problems',
    text: 'If something cannot fit, LifeScript says what and why, instead of failing silently.'
  },
  {
    title: 'Saved plans',
    text: 'Log in to keep your plans and open them on any computer.'
  }
]

export const author = {
  name: 'Aichurok Kanatbekova',
  email: 'aichurokanatbekova@gmail.com'
}
