// Colours per schedule entry type.
export const typeStyles = {
  ROUTINE:
    'bg-purple-900 light:bg-purple-100 text-purple-200 light:text-purple-800',
  EVENT: 'bg-amber-900 light:bg-amber-100 text-amber-200 light:text-amber-800',
  TASK: 'bg-blue-900 light:bg-blue-100 text-blue-200 light:text-blue-800'
}

// A stronger stripe on the left edge of a calendar block.
export const typeEdges = {
  ROUTINE: 'border-purple-400 light:border-purple-500',
  EVENT: 'border-amber-400 light:border-amber-500',
  TASK: 'border-blue-400 light:border-blue-500'
}

// A small dot that marks the type in the table.
export const typeDots = {
  ROUTINE: 'bg-purple-400 light:bg-purple-500',
  EVENT: 'bg-amber-400 light:bg-amber-500',
  TASK: 'bg-blue-400 light:bg-blue-500'
}

// Diagonal stripes and a dashed edge, so a break doesn't look like free time.
export const breakStyle =
  'border-x border-dashed border-line bg-[repeating-linear-gradient(135deg,var(--raised)_0_4px,transparent_4px_8px)] text-muted'

export const legend = [
  { label: 'Task', style: typeStyles.TASK },
  { label: 'Routine', style: typeStyles.ROUTINE },
  { label: 'Event', style: typeStyles.EVENT },
  { label: 'Break', style: breakStyle }
]

export const warningText = 'text-yellow-400 light:text-yellow-700'
