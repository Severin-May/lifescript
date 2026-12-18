import { DAYS } from './keywords'

const trailingComment = String.raw`\s*(#.*)?$`
const blockHeader = new RegExp(
  String.raw`^\s*(availability|energy\s+profile|settings|routines|tasks|events|activities|default|${DAYS.join('|')})\s*:` +
    trailingComment,
  'i'
)
const entryHeader = new RegExp(
  String.raw`^\s*(task|routine|event)\s*:\s*[^\s#]+` + trailingComment,
  'i'
)

export function languageConfiguration(monaco) {
  const indent = { indentAction: monaco.languages.IndentAction.Indent }
  return {
    comments: { lineComment: '#' },
    onEnterRules: [
      { beforeText: blockHeader, action: indent },
      { beforeText: entryHeader, action: indent }
    ]
  }
}

export function keybindingRules(monaco) {
  const { KeyMod, KeyCode } = monaco
  return [
    { keybinding: KeyMod.Alt | KeyCode.F8, command: null },
    { keybinding: KeyMod.Shift | KeyMod.Alt | KeyCode.F8, command: null },
    {
      keybinding: KeyMod.Alt | KeyCode.KeyN,
      command: 'editor.action.marker.next'
    },
    {
      keybinding: KeyMod.Shift | KeyMod.Alt | KeyCode.KeyN,
      command: 'editor.action.marker.prev'
    }
  ]
}

export const SHORTCUTS = [
  { keys: 'Ctrl+Space', action: 'show suggestions' },
  { keys: 'Shift+Alt+F', action: 'format the plan' },
  { keys: 'Alt+N', action: 'next problem' },
  { keys: 'Shift+Alt+N', action: 'previous problem' },
  { keys: 'Ctrl+S', action: 'save' }
]
