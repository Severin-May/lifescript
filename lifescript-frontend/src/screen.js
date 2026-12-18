const sizes = [
  { name: 'wide', from: 1000 },
  { name: 'narrow', from: 768 },
  { name: 'tablet', from: 480 },
  { name: 'phone', from: 0 }
]

export function screenSize(width) {
  return sizes.find((size) => width >= size.from).name
}

export const maxOpenViews = (size) => (size === 'wide' ? 2 : 1)
