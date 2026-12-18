import { snippets } from './snippets'
import { placeSnippet } from './placement'

const wrap = (section, body) =>
  `${section}:\n${body
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n')}`

export function insertSnippet(editor, label) {
  const snippet = snippets().find((s) => s.label === label)
  const model = editor.getModel()
  const position = editor.getPosition()
  if (!snippet || !model || !position) return null

  const place = placeSnippet(
    model.getLinesContent(),
    position.lineNumber,
    snippet
  )

  if (place.exists) {
    const column = model.getLineContent(place.lineNumber).length + 1
    editor.setPosition({ lineNumber: place.lineNumber, column })
    editor.revealLineInCenter(place.lineNumber)
    editor.focus()
    return { exists: place.section }
  }

  const { afterLine, indent, blankBefore, wrapIn } = place
  let lineNumber
  if (afterLine === 0) {
    lineNumber = 1
    const blankDocument = model
      .getLinesContent()
      .every((line) => line.trim() === '')
    if (!blankDocument) addText(editor, 1, 1, '\n\n')
    else if (model.getLineContent(1) !== '')
      addText(editor, 1, 1, '', model.getLineContent(1).length + 1)
  } else {
    lineNumber = afterLine + 1 + (blankBefore ? 1 : 0)
    const end = model.getLineContent(afterLine).length + 1
    addText(editor, afterLine, end, blankBefore ? '\n\n' : '\n')
  }
  addText(editor, lineNumber, 1, indent)

  editor.setPosition({ lineNumber, column: indent.length + 1 })
  editor.revealLineInCenter(lineNumber)
  editor.focus()
  editor
    .getContribution('snippetController2')
    .insert(wrapIn ? wrap(wrapIn, snippet.body) : snippet.body)
  return { inserted: true }
}

function addText(editor, lineNumber, column, text, endColumn = column) {
  editor.executeEdits('cheat-sheet', [
    {
      range: {
        startLineNumber: lineNumber,
        startColumn: column,
        endLineNumber: lineNumber,
        endColumn
      },
      text
    }
  ])
}
