import { act, renderHook } from '@testing-library/react'

import { createFeatureFlagsClient } from './createFeatureFlagsClient'
import { useFlag } from './useFlag'

describe('useFlag', () => {
  it('re-renders when its flag changes at the source', async () => {
    let resolve: (flags: Record<string, unknown>) => void = () => {}
    const flags = createFeatureFlagsClient({
      load: () => new Promise((done) => (resolve = done)),
    })
    const { result } = renderHook(() => useFlag(flags, 'beta'))
    expect(result.current).toBe(false)

    const stop = flags.start()
    await act(async () => resolve({ beta: true }))

    expect(result.current).toBe(true)
    stop()
  })
})
