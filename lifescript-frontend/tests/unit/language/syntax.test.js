import { describe, it, expect } from 'vitest'
import {
  tokenType as tokenOf,
  tokenColors,
  tokenizeLine
} from '../../../src/language/syntax'

describe('tokenizer', () => {
  it.each(['break', 'Break', 'BREAK'])('colors %s as a keyword', (word) => {
    expect(tokenOf(word)).toBe('keyword')
  })

  it('colors other names as identifiers', () => {
    expect(tokenOf('breakfast')).toBe('identifier')
  })
})

describe('tokenType', () => {
  it.each([
    ['tasks', 'keyword'],
    ['priority', 'property'],
    ['High', 'value'],
    ['monday … sunday', 'day'],
    ['2026-11-10 17:00', 'date'],
    ['09:00-12:00', 'time'],
    ['1h30m', 'duration'],
    ['"a note"', 'string'],
    ['name', 'identifier'],
    ['…', null]
  ])('gives %s the token %s', (text, token) => {
    expect(tokenOf(text)).toBe(token)
  })

  it('has a color for each themed token, in both themes', () => {
    expect(tokenColors.dark.keyword).toBe('#569cd6')
    expect(tokenColors.light.keyword).toBe('#0000ff')
    expect(Object.keys(tokenColors.light)).toEqual(
      Object.keys(tokenColors.dark)
    )
    expect(tokenColors.dark.identifier).toBeUndefined()
  })
})

describe('tokenizeLine', () => {
  it('splits a line into the pieces the editor colors', () => {
    expect(tokenizeLine('    time: 14:00-15:00 # lunch')).toEqual([
      { text: '    ', type: null },
      { text: 'time', type: 'property' },
      { text: ': ', type: null },
      { text: '14:00', type: 'time' },
      { text: '-', type: null },
      { text: '15:00', type: 'time' },
      { text: ' ', type: null },
      { text: '# lunch', type: 'comment' }
    ])
  })

  it('tells keywords, values and names apart', () => {
    expect(tokenizeLine('task: report').map((p) => p.type)).toEqual([
      'keyword',
      null,
      'identifier'
    ])
    expect(tokenizeLine('priority: High').at(-1)).toEqual({
      text: 'High',
      type: 'value'
    })
  })
})
