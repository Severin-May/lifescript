export const schedulers = [
  {
    id: 'greedy',
    label: 'Greedy',
    short: 'instant',
    description: 'Places tasks one by one. Answers instantly.'
  },
  {
    id: 'csp',
    label: 'Constraint-based',
    short: 'places more, takes a few seconds',
    description:
      'Solves all tasks together; usually places more important tasks. Can take a few seconds.'
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    short: 'best of both',
    description:
      "Starts from greedy's schedule and improves it with the constraint-based one. Never worse than greedy."
  }
]

export const defaultScheduler = 'greedy'
