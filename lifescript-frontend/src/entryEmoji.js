const emojis = [
  { emoji: '🏃', words: ['run', 'running', 'jog', 'jogging', 'cardio'] },
  {
    emoji: '🏋️',
    words: ['gym', 'workout', 'lift', 'training', 'exercise', 'fitness']
  },
  { emoji: '🧘', words: ['yoga', 'meditat', 'stretch', 'pilates'] },
  { emoji: '🏊', words: ['swim', 'pool'] },
  { emoji: '🚴', words: ['bike', 'cycl'] },
  { emoji: '🚶', words: ['walk', 'hike'] },
  {
    emoji: '📚',
    words: [
      'study',
      'studies',
      'studying',
      'read',
      'book',
      'homework',
      'revis',
      'exam',
      'lecture',
      'class',
      'course',
      'learn'
    ]
  },
  {
    emoji: '📝',
    words: [
      'report',
      'essay',
      'write',
      'writing',
      'thesis',
      'paper',
      'draft',
      'notes'
    ]
  },
  {
    emoji: '💻',
    words: ['code', 'coding', 'program', 'project', 'dev', 'bug', 'deploy']
  },
  { emoji: '📧', words: ['email', 'mail', 'inbox'] },
  {
    emoji: '🤝',
    words: ['meeting', 'meet', 'standup', 'sync', 'call', 'interview', 'review']
  },
  { emoji: '🦷', words: ['dentist', 'teeth'] },
  { emoji: '🩺', words: ['doctor', 'checkup', 'clinic', 'appointment'] },
  { emoji: '🛒', words: ['grocer', 'shop', 'market'] },
  {
    emoji: '🍳',
    words: ['cook', 'breakfast', 'lunch', 'dinner', 'meal', 'bake']
  },
  { emoji: '☕', words: ['coffee', 'tea', 'break'] },
  {
    emoji: '🧹',
    words: ['clean', 'tidy', 'laundry', 'dishes', 'chores', 'vacuum']
  },
  { emoji: '💰', words: ['bills', 'budget', 'tax', 'bank', 'finance'] },
  { emoji: '🎂', words: ['birthday', 'party', 'celebrat'] },
  { emoji: '🎵', words: ['music', 'piano', 'guitar', 'practice', 'sing'] },
  { emoji: '🎮', words: ['game', 'gaming'] },
  { emoji: '😴', words: ['sleep', 'nap'] },
  { emoji: '✈️', words: ['flight', 'travel', 'trip', 'airport'] },
  { emoji: '🐶', words: ['dog', 'pet', 'cat'] },
  { emoji: '📞', words: ['phone', 'mom', 'dad', 'family', 'parents'] }
]

const wordsOf = (name) =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)

export function emojiFor(name) {
  for (const word of wordsOf(name)) {
    const match = emojis.find(({ words }) =>
      words.some((start) =>
        start.length < 4 ? word === start : word.startsWith(start)
      )
    )
    if (match) return match.emoji
  }
  return null
}
