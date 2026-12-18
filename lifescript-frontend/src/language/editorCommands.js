export function runEditorCommand(editor, id) {
  editor.focus()
  const action = editor.getAction(id)
  if (action) action.run()
  else editor.trigger('toolbar', id, null)
}
