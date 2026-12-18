// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'

vi.mock('../../../src/monacoSetup', () => ({}))
vi.mock('../../../src/language', () => ({
  registerLifeScript: () => {},
  LANGUAGE_ID: 'lifescript',
  THEME_IDS: {}
}))
vi.mock('../../../src/language/quickFixes', () => ({
  setFixableDiagnostics: () => {}
}))
vi.mock('@monaco-editor/react', () => ({
  default: ({ onMount }) => {
    onMount(fakeEditor, fakeMonaco)
    return null
  }
}))

const LF = 0
const model = { setEOL: vi.fn(), getVersionId: () => 1 }
const fakeEditor = {
  getModel: () => model,
  onDidChangeModelContent: () => {},
  getContribution: () => null
}
const fakeMonaco = {
  editor: { EndOfLineSequence: { LF }, setModelMarkers: () => {} },
  MarkerSeverity: { Error: 8 }
}

const { default: Editor } = await import('../../../src/components/Editor')

describe('Editor', () => {
  afterEach(cleanup)

  it('keeps the plan to \\n line endings, also on Windows', () => {
    render(
      <Editor
        content=''
        onContentChange={() => {}}
        editorRef={{ current: null }}
        onHistoryChange={() => {}}
        theme='dark'
      />
    )

    expect(model.setEOL).toHaveBeenCalledWith(LF)
  })
})
