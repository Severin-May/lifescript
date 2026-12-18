import { parse } from './context'
import { SECTIONS } from './keywords'

const DEFAULT_INDENT = '    '

function sectionsOf(lines) {
  const parsed = lines.map(parse)
  const found = []
  const close = (stop) => {
    const open = found.at(-1)
    if (open && open.end === null)
      open.end = lastContent(parsed, open.start, stop)
  }
  parsed.forEach((line, i) => {
    if (line.blank || line.indent > 0) return
    close(i)
    if (SECTIONS.includes(line.key))
      found.push({ key: line.key, start: i, end: null })
  })
  close(parsed.length)
  return { parsed, found }
}

function lastContent(parsed, start, stop) {
  for (let i = stop - 1; i > start; i--) if (!parsed[i].blank) return i
  return start
}

function childIndent(lines, parsed, section) {
  for (let i = section.start + 1; i <= section.end; i++) {
    if (!parsed[i].blank) return lines[i].match(/^\s*/)[0]
  }
  return DEFAULT_INDENT
}

function afterCurrentEntry(parsed, section, cursorIndex, indentWidth) {
  if (cursorIndex <= section.start) return section.start
  let entryEnd = section.start
  for (let i = section.start + 1; i <= section.end; i++) {
    if (i > cursorIndex && !parsed[i].blank && parsed[i].indent === indentWidth)
      break
    if (!parsed[i].blank) entryEnd = i
  }
  return entryEnd
}

function newSectionPlace(parsed, found, key) {
  const order = SECTIONS.indexOf(key)
  const next = found.find((section) => SECTIONS.indexOf(section.key) > order)
  const before = next ? next.start : parsed.length
  for (let i = before - 1; i >= 0; i--) {
    if (!parsed[i].blank)
      return { afterLine: i + 1, indent: '', blankBefore: true }
  }
  return { afterLine: 0, indent: '', blankBefore: false }
}

const isPlanLine = (line) =>
  !line.blank && line.indent === 0 && line.key === 'plan'

export function hasPlan(lines) {
  return lines.map(parse).some(isPlanLine)
}

export function placeSnippet(lines, cursorLine, snippet) {
  const { parsed, found } = sectionsOf(lines)
  const cursorIndex = cursorLine - 1

  // A whole plan goes at the very top, unless there is one already.
  if (snippet.whole) {
    const header = parsed.findIndex(isPlanLine)
    if (header !== -1)
      return { exists: true, section: 'plan', lineNumber: header + 1 }
    return { afterLine: 0, indent: '', blankBefore: false, wrapIn: null }
  }

  if (snippet.section) {
    const existing = found.find((section) => section.key === snippet.label)
    if (existing)
      return {
        exists: true,
        section: existing.key,
        lineNumber: existing.start + 1
      }
    return { ...newSectionPlace(parsed, found, snippet.label), wrapIn: null }
  }

  const sections = found.filter((section) => section.key === snippet.in)
  if (sections.length === 0)
    return { ...newSectionPlace(parsed, found, snippet.in), wrapIn: snippet.in }

  const current = sections.find(
    (section) => cursorIndex >= section.start && cursorIndex <= section.end
  )
  const target = current ?? sections.at(-1)
  const indent = childIndent(lines, parsed, target)
  const afterIndex = current
    ? afterCurrentEntry(parsed, target, cursorIndex, indent.length)
    : target.end
  return { afterLine: afterIndex + 1, indent, blankBefore: false, wrapIn: null }
}
