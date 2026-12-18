export function findEntry(text, type, name) {
  const keyword = type.toLowerCase()
  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const match = /^(\s*)(\S+?)(\s*:\s*)(\S+)/u.exec(lines[i])
    if (!match || match[2].toLowerCase() !== keyword || match[4] !== name)
      continue
    const startColumn = match[1].length + match[2].length + match[3].length + 1
    return {
      lineNumber: i + 1,
      startColumn,
      endColumn: startColumn + name.length
    }
  }
  return null
}
