import { useNow } from '../hooks/useNow'
import { greetingFor } from '../greeting'

function Greeting() {
  const now = useNow()
  return <p className='text-sm text-fg-dim truncate'>{greetingFor(now)}</p>
}

export default Greeting
