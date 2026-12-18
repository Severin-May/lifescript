import { describe, it, expect } from 'vitest'
import { cheatSheet } from '../../../src/language/cheatSheet'
import { snippets } from '../../../src/language/snippets'
import {
  KEYWORDS,
  PROPERTIES,
  VALUES,
  DAYS
} from '../../../src/language/keywords'

const entryWords = (entry) =>
  entry ? [entry.label, ...entry.needs, ...entry.optional] : []

const words = new Set(
  cheatSheet
    .flatMap((group) => [
      group.title,
      ...group.rows.flatMap((row) => [
        row.term,
        ...row.items,
        ...entryWords(row.entry)
      ])
    ])
    .flatMap((text) => text.toLowerCase().match(/\p{L}+/gu) ?? [])
)

const group = (id) => cheatSheet.find((g) => g.id === id)
const row = (id, term) => group(id).rows.find((r) => r.term === term)

describe('cheatSheet', () => {
  it.each([...KEYWORDS, ...PROPERTIES, ...VALUES, ...DAYS])(
    'mentions %s',
    (word) => {
      expect(words).toContain(word)
    }
  )

  it('only refers to snippets that exist', () => {
    const labels = snippets().map((s) => s.label)
    const referenced = cheatSheet
      .flatMap((g) => [
        g.snippet,
        ...g.rows.flatMap((r) => [r.snippet, r.entry?.label])
      ])
      .filter(Boolean)

    expect(referenced.length).toBeGreaterThan(0)
    for (const label of referenced) expect(labels).toContain(label)
  })

  it('outlines the sections with what goes in them', () => {
    expect(row('outline', 'energy profile').items).toEqual([
      'default',
      'monday … sunday'
    ])
    expect(row('outline', 'settings').items).toEqual([
      'morning',
      'afternoon',
      'evening',
      'break'
    ])
  })

  it('gives each list section its own snippet and its entry, with what the entry needs and can have', () => {
    expect(row('outline', 'routines')).toEqual({
      term: 'routines',
      items: [],
      snippet: 'routines',
      entry: {
        label: 'routine',
        needs: ['time', 'repeats', 'activities'],
        optional: []
      }
    })
    expect(row('outline', 'events').entry.optional).toEqual(['note'])
  })

  it('starts with the plan outline open and the rest closed', () => {
    expect(cheatSheet.map((g) => [g.id, g.open])).toEqual([
      ['outline', true],
      ['values', false],
      ['formats', false],
      ['shortcuts', false]
    ])
    expect(group('outline').snippet).toBe('plan')
  })

  it('explains every group in a sentence except the shortcuts', () => {
    expect(cheatSheet.filter((g) => !g.sentence).map((g) => g.id)).toEqual([
      'shortcuts'
    ])
  })

  it('takes formats from the hover docs without the repeated key', () => {
    expect(row('formats', 'deadline').items).toEqual(['2026-11-10 17:00'])
    expect(row('outline', 'period').items).toEqual(['YYYY-MM-DD to YYYY-MM-DD'])
  })

  it('has unique group ids', () => {
    expect(new Set(cheatSheet.map((g) => g.id)).size).toBe(cheatSheet.length)
  })
})
