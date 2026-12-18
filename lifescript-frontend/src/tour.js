import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { schedulers } from './schedulers'

const storageKey = 'lifescript.tour.done'

export const tourSteps = [
  {
    target: 'editor',
    title: 'Write your week',
    text: 'Tasks, routines and events in plain text. Or start from a template.'
  },
  {
    target: 'sidebar-cheatsheet',
    title: 'Help',
    text: 'Everything a plan can have, with ⊕ to insert it. Start with ⊕ on Plan outline.'
  },
  {
    target: 'algorithm',
    title: 'Pick how to schedule',
    text: schedulers
      .map(({ label, short }) => `<b>${label}</b>: ${short}`)
      .join('<br>')
  },
  {
    target: 'schedule',
    title: 'Schedule',
    text: 'Turns your plan into a week.'
  },
  {
    target: 'views',
    title: 'See your week',
    text: 'Show it as a Calendar or a Table, next to your plan.'
  },
  {
    target: 'export',
    title: 'Add to your calendar',
    text: 'Download your week for Google, Apple or Outlook Calendar.'
  }
]

export const tourDone = () => localStorage.getItem(storageKey) === 'true'

let running = false

export function startTour() {
  if (running) return
  running = true
  const tour = driver({
    showProgress: true,
    progressText: '{{current}} of {{total}}',
    prevBtnText: 'Back',
    nextBtnText: 'Next',
    doneBtnText: 'Done',
    popoverClass: 'lifescript-tour',
    steps: tourSteps.map(({ target, title, text }) => ({
      element: `[data-tour="${target}"]`,
      popover: { title, description: text }
    })),
    onDestroyed: () => {
      running = false
      localStorage.setItem(storageKey, 'true')
    }
  })
  tour.drive()
}
