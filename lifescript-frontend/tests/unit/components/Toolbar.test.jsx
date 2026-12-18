// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import Toolbar from '../../../src/components/Toolbar'

const setup = (props) =>
  render(
    <Toolbar
      planOpen={true}
      scheduleOpen={false}
      canUndo={true}
      canRedo={true}
      onAction={() => {}}
      onPickTemplate={() => {}}
      {...props}
    />
  )
const button = (name) => screen.getByRole('button', { name })
const editorButtons = [
  /New plan/,
  /Save/,
  /Templates/,
  /Undo/,
  /Redo/,
  /Tidy up/,
  /Find/
]

describe('Toolbar', () => {
  afterEach(cleanup)

  it('reports which action was clicked', () => {
    const onAction = vi.fn()
    setup({ onAction })

    fireEvent.click(button(/Tidy up/))
    fireEvent.click(button(/Save/))

    expect(onAction.mock.calls).toEqual([
      ['editor.action.formatDocument'],
      ['save']
    ])
  })

  it('enables the editor buttons while the Plan view is open', () => {
    setup()
    for (const name of editorButtons) expect(button(name).disabled).toBe(false)
  })

  it('disables undo and redo when there is nothing to undo or redo', () => {
    setup({ canUndo: false, canRedo: false })

    expect(button(/Undo/).disabled).toBe(true)
    expect(button(/Redo/).disabled).toBe(true)
  })

  it('disables the editor buttons while only Calendar is open', () => {
    setup({ planOpen: false, scheduleOpen: true })
    for (const name of editorButtons) expect(button(name).disabled).toBe(true)
  })

  it('enables export only while Calendar is open and has a schedule', () => {
    setup({ canExport: true })
    expect(button(/Add to my calendar/).disabled).toBe(true)
    cleanup()

    setup({ scheduleOpen: true, canExport: false })
    expect(button(/Add to my calendar/).disabled).toBe(true)
    cleanup()

    setup({ scheduleOpen: true, canExport: true })
    expect(button(/Add to my calendar/).disabled).toBe(false)
  })

  it('enables editor buttons and export together when both views are open', () => {
    setup({ scheduleOpen: true, canExport: true })
    for (const name of [...editorButtons, /Add to my calendar/])
      expect(button(name).disabled).toBe(false)
  })
})
