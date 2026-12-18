// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useAccountSwitch } from '../../../src/hooks/useAccountSwitch'

const alice = { id: 'a', email: 'alice@example.com' }
const bob = { id: 'b', email: 'bob@example.com' }

function setup(initialUser) {
  const onSwitch = vi.fn()
  const hook = renderHook(({ user }) => useAccountSwitch(user, onSwitch), {
    initialProps: { user: initialUser }
  })
  return {
    onSwitch,
    login: (user) => hook.rerender({ user }),
    forget: () => hook.result.current()
  }
}

describe('useAccountSwitch', () => {
  it('does nothing on the first login', () => {
    const { onSwitch, login } = setup(null)
    login(alice)

    expect(onSwitch).not.toHaveBeenCalled()
  })

  it('does nothing when the same account logs in again after the session expired', () => {
    const { onSwitch, login } = setup(alice)
    login(null)
    login({ ...alice })

    expect(onSwitch).not.toHaveBeenCalled()
  })

  it('reports a different account logging in', () => {
    const { onSwitch, login } = setup(alice)
    login(null)
    login(bob)

    expect(onSwitch).toHaveBeenCalledTimes(1)
  })

  it('does nothing for a different account after an explicit logout', () => {
    const { onSwitch, login, forget } = setup(alice)
    forget()
    login(null)
    login(bob)

    expect(onSwitch).not.toHaveBeenCalled()
  })
})
