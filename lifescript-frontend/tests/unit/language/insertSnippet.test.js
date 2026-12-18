import { describe, it, expect, vi } from 'vitest'
import { insertSnippet } from '../../../src/language/insertSnippet'
import { snippets } from '../../../src/language/snippets'

function fakeEditor(lines, position) {
  const insert = vi.fn()
  const editor = {
    lines: [...lines],
    position,
    getModel: () => ({
      getLinesContent: () => [...editor.lines],
      getLineContent: (n) => editor.lines[n - 1]
    }),
    getPosition: () => editor.position,
    setPosition: (p) => {
      editor.position = p
    },
    revealLineInCenter: vi.fn(),
    executeEdits: vi.fn((source, [{ range, text }]) => {
      const n = range.startLineNumber
      const line = editor.lines[n - 1]
      const replaced =
        line.slice(0, range.startColumn - 1) +
        text +
        line.slice(range.endColumn - 1)
      editor.lines.splice(n - 1, 1, ...replaced.split('\n'))
    }),
    focus: vi.fn(),
    getContribution: (id) => (id === 'snippetController2' ? { insert } : null),
    insert
  }
  return editor
}

const body = (label) => snippets().find((s) => s.label === label).body

describe('insertSnippet', () => {
  it('opens an indented line after the entry the cursor is in', () => {
    const editor = fakeEditor(
      ['tasks:', '    task: a', '        duration: 1h', '    task: b'],
      { lineNumber: 2, column: 3 }
    )

    const result = insertSnippet(editor, 'task')

    expect(result).toEqual({ inserted: true })
    expect(editor.lines).toEqual([
      'tasks:',
      '    task: a',
      '        duration: 1h',
      '    ',
      '    task: b'
    ])
    expect(editor.position).toEqual({ lineNumber: 4, column: 5 })
    expect(editor.insert).toHaveBeenCalledWith(body('task'))
    expect(editor.focus).toHaveBeenCalled()
  })

  it('adds a missing section around an entry, after a blank line, when the cursor is in another section', () => {
    const editor = fakeEditor(['plan: Week', '', 'tasks:', '    task: a'], {
      lineNumber: 4,
      column: 5
    })

    insertSnippet(editor, 'routine')

    expect(editor.lines).toEqual([
      'plan: Week',
      '',
      '',
      '',
      'tasks:',
      '    task: a'
    ])
    expect(editor.position).toEqual({ lineNumber: 3, column: 1 })
    const inserted = editor.insert.mock.calls[0][0]
    expect(inserted.startsWith('routines:\n    routine: ')).toBe(true)
  })

  it("moves to a section that's already there instead of adding it again", () => {
    const editor = fakeEditor(['plan: Week', 'tasks:', '    task: a'], {
      lineNumber: 3,
      column: 1
    })

    const result = insertSnippet(editor, 'tasks')

    expect(result).toEqual({ exists: 'tasks' })
    expect(editor.lines).toEqual(['plan: Week', 'tasks:', '    task: a'])
    expect(editor.position).toEqual({ lineNumber: 2, column: 7 })
    expect(editor.insert).not.toHaveBeenCalled()
  })

  it('starts an empty plan on its first line', () => {
    const editor = fakeEditor([''], { lineNumber: 1, column: 1 })

    insertSnippet(editor, 'tasks')

    expect(editor.position).toEqual({ lineNumber: 1, column: 1 })
    expect(editor.insert).toHaveBeenCalledWith(body('tasks'))
  })

  it('does nothing for an unknown snippet or without a cursor', () => {
    const unknown = fakeEditor(['plan: x'], { lineNumber: 1, column: 1 })
    const noCursor = fakeEditor(['plan: x'], null)

    expect(insertSnippet(unknown, 'nope')).toBeNull()
    expect(insertSnippet(noCursor, 'task')).toBeNull()
    expect(unknown.insert).not.toHaveBeenCalled()
  })
})
