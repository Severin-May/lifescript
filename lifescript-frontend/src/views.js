// In the order they appear, left to right.
export const views = [
  { id: 'plan', label: 'Plan' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'table', label: 'Table' }
]

export const scheduleViews = ['calendar', 'table']

export const defaultViews = ['plan']

const MAX_OPEN = 2

// Open views are kept from least to most recently shown, so a third one replaces the one shown longest ago.
export function showView(open, id) {
  return [...open.filter((v) => v !== id), id].slice(-MAX_OPEN)
}

// When fewer views fit the screen, the most recently shown ones stay visible.
export function visibleViews(open, max) {
  return open.slice(-max)
}

// A click opens or closes a view; the last open one stays.
export function toggleView(open, id) {
  if (!open.includes(id)) return showView(open, id)
  return open.length > 1 ? open.filter((v) => v !== id) : open
}

// Left to right as the tabs are, for laying the open views out.
export function inTabOrder(open) {
  return views.map((v) => v.id).filter((id) => open.includes(id))
}
