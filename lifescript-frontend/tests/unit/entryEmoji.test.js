import { describe, it, expect } from 'vitest'
import { emojiFor } from '../../src/entryEmoji'

describe('emojiFor', () => {
  it.each([
    ['morning_run', '🏃'],
    ['running', '🏃'],
    ['report', '📝'],
    ['dentist', '🦷'],
    ['grocery_shopping', '🛒'],
    ['studyMath', '📚'],
    ['Studying', '📚'],
    ['team_meeting', '🤝'],
    ['cooking-dinner', '🍳'],
    ['tea', '☕']
  ])('%s gets %s', (name, emoji) => {
    expect(emojiFor(name)).toBe(emoji)
  })

  it('matches short words only whole', () => {
    expect(emojiFor('team')).toBeNull()
    expect(emojiFor('petition')).toBeNull()
  })

  it('has none for names it does not know', () => {
    expect(emojiFor('xyz')).toBeNull()
    expect(emojiFor('отчёт')).toBeNull()
  })
})
