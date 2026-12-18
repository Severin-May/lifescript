import { KEYWORDS, PROPERTIES, VALUES, DAYS } from './keywords'

// Monarch tokenizer: decides how each piece of text is coloured.
export const tokenizer = {
  ignoreCase: true,
  unicode: true,
  keywords: KEYWORDS,
  properties: PROPERTIES,
  values: VALUES,
  days: DAYS,
  tokenizer: {
    root: [
      [/[0-9]{4}-[0-9]{2}-[0-9]{2}/, 'date'],
      [/[0-9]{2}:[0-9]{2}/, 'time'],
      [/[0-9]+h([0-9]+m)?|[0-9]+m/, 'duration'],
      [/"[^"]*"/, 'string'],
      [/#.*$/, 'comment'],
      [
        /[\p{L}_][\p{L}\p{M}\p{N}_]*/,
        {
          cases: {
            '@keywords': 'keyword',
            '@properties': 'property',
            '@values': 'value',
            '@days': 'day',
            '@default': 'identifier'
          }
        }
      ]
    ]
  }
}

const tokenPalettes = {
  dark: {
    keyword: '569cd6',
    property: '9cdcfe',
    value: '4ec9b0',
    day: 'ce9178',
    string: 'ce9178',
    date: 'b5cea8',
    time: 'b5cea8',
    duration: 'b5cea8',
    comment: '6a9955'
  },
  light: {
    keyword: '0000ff',
    property: '001080',
    value: '267f99',
    day: 'a31515',
    string: 'a31515',
    date: '098658',
    time: '098658',
    duration: '098658',
    comment: '008000'
  }
}
const fontStyles = { keyword: 'bold', comment: 'italic' }
const lightBulbs = { dark: '#FFCC00', light: '#DDB100' }
const lineNumbers = {
  dark: { normal: '#5a5f69', active: '#c6c6c6' },
  light: { normal: '#b4b8bf', active: '#4b5563' }
}

export const themes = Object.fromEntries(
  Object.entries(tokenPalettes).map(([name, palette]) => [
    name,
    {
      base: name === 'dark' ? 'vs-dark' : 'vs',
      inherit: true,
      rules: Object.entries(palette).map(([token, foreground]) => ({
        token,
        foreground,
        ...(fontStyles[token] && { fontStyle: fontStyles[token] })
      })),
      colors: {
        'editorLightBulb.foreground': lightBulbs[name],
        'editorLightBulbAutoFix.foreground': lightBulbs[name],
        'editorLineNumber.foreground': lineNumbers[name].normal,
        'editorLineNumber.activeForeground': lineNumbers[name].active
      }
    }
  ])
)

export const tokenColors = Object.fromEntries(
  Object.entries(tokenPalettes).map(([name, palette]) => [
    name,
    Object.fromEntries(
      Object.entries(palette).map(([token, color]) => [token, `#${color}`])
    )
  ])
)

function matchToken(text) {
  for (const [regex, action] of tokenizer.tokenizer.root) {
    const match = text.match(new RegExp(`^(?:${regex.source})`, 'iu'))
    if (!match) continue
    const word = match[0].toLowerCase()
    const type =
      typeof action === 'string'
        ? action
        : Object.entries(action.cases).find(
            ([list]) =>
              list === '@default' || tokenizer[list.slice(1)].includes(word)
          )[1]
    return { length: match[0].length, type }
  }
  return null
}

export function tokenType(text) {
  return matchToken(text)?.type ?? null
}

// A whole line split into pieces as the editor colours them; text between tokens has type null.
export function tokenizeLine(line) {
  const parts = []
  let rest = line
  while (rest) {
    const token = matchToken(rest)
    const text = token ? rest.slice(0, token.length) : rest[0]
    const type = token?.type ?? null
    const last = parts.at(-1)
    if (type === null && last?.type === null) last.text += text
    else parts.push({ text, type })
    rest = rest.slice(text.length)
  }
  return parts
}
