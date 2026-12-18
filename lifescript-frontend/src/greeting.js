const greetings = [
  { from: 0, text: 'Up late? 🌙 Let’s plan your week.' },
  { from: 5, text: 'Good morning ☀️ Let’s plan your week.' },
  { from: 12, text: 'Good afternoon 🌤️ Let’s plan your week.' },
  { from: 18, text: 'Good evening 🌆 Let’s plan your week.' }
]

export function greetingFor(date) {
  const hour = date.getHours()
  return greetings.findLast((greeting) => hour >= greeting.from).text
}
