const hints = [
  {
    when: /has already passed|that time has passed/,
    hint: 'Move the deadline to a date that hasn’t passed.'
  },
  { when: /^depends on '/, hint: 'Make room for that one first.' },
  {
    when: /^moved out to make room/,
    hint: 'Give it a higher priority, or free up some time.'
  },
  { when: /ending by/, hint: 'Try a later deadline or a shorter duration.' },
  {
    when: / on \d{4}-\d{2}-\d{2}$/,
    hint: 'Try a shorter duration or more free time that day.'
  },
  {
    when: /after '.+' ends?/,
    hint: 'Try giving the tasks before it less time.'
  },
  {
    when: /no free slot/,
    hint: 'Try a shorter duration, a longer period or more free time.'
  }
]

export function hintFor(reason) {
  return hints.find(({ when }) => when.test(reason))?.hint ?? null
}
