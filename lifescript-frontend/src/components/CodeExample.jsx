import { tokenizeLine } from '../language/syntax'

const tokenColor = (type) =>
  type ? { color: `var(--token-${type})` } : undefined

// LifeScript text coloured like the editor colours it.
function CodeExample({ text, className = '' }) {
  return (
    <pre
      className={`px-2.5 py-2 rounded-md bg-panel font-mono text-xs leading-5 overflow-x-auto ${className}`}
    >
      {text.split('\n').map((line, i) => (
        <span key={i} className='block min-h-5'>
          {tokenizeLine(line).map((part, j) => (
            <span key={j} style={tokenColor(part.type)}>
              {part.text}
            </span>
          ))}
        </span>
      ))}
    </pre>
  )
}

export default CodeExample
