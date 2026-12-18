import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { KEYWORDS, PROPERTIES, VALUES, DAYS } from '../../src/language/keywords'

const LEXER = resolve(
  import.meta.dirname,
  '../../../lifescript-backend/src/main/antlr4/com/lifescript/grammar/LifeScriptLexer.g4'
)

function lexerKeywords(grammar) {
  return [...grammar.matchAll(/^\s*[A-Z_]+\s*:\s*'([a-z]+)'\s*;/gm)].map(
    (match) => match[1]
  )
}

const editorWords = [
  ...new Set([...KEYWORDS, ...PROPERTIES, ...VALUES, ...DAYS])
]

describe('keywords contract', () => {
  it('finds the backend lexer', () => {
    expect(existsSync(LEXER), `no backend lexer at ${LEXER}`).toBe(true)
  })

  it('knows the same words as the backend lexer', () => {
    const backend = lexerKeywords(readFileSync(LEXER, 'utf8'))
    expect(backend.length).toBeGreaterThan(40)

    const missingInEditor = backend.filter(
      (word) => !editorWords.includes(word)
    )
    const unknownToBackend = editorWords.filter(
      (word) => !backend.includes(word)
    )

    expect(
      missingInEditor,
      'the backend has these, the editor does not'
    ).toEqual([])
    expect(
      unknownToBackend,
      'the editor has these, the backend does not'
    ).toEqual([])
  })
})
