export function toMarkers(diagnostics, severity) {
  return (diagnostics ?? [])
    .filter((d) => d.startLineNumber > 0)
    .map((d) => ({
      startLineNumber: d.startLineNumber,
      startColumn: d.startColumn,
      endLineNumber: d.endLineNumber,
      endColumn: d.endColumn,
      message: d.message,
      severity
    }))
}

export function clientError(message) {
  return {
    valid: false,
    diagnostics: [
      {
        stage: 'CLIENT',
        severity: 'ERROR',
        message,
        startLineNumber: 0,
        startColumn: 0,
        endLineNumber: 0,
        endColumn: 0
      }
    ],
    schedule: null
  }
}
