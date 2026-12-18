import { act, renderHook } from '@testing-library/react'

import { createFeatureFlagsClient } from './createFeatureFlagsClient'
import { useFlagsReady } from './useFlagsReady'

describe('useFlagsReady', () => {
  it('turns true when the first load ends', async () => {
    let finish: (flags: Record<string, unknown>) => void = () => {}
    const flags = createFeatureFlagsClient({
      load: () => new Promise((resolve) => (finish = resolve)),
    })
    const { result } = renderHook(() => useFlagsReady(flags))
    const stop = flags.start()
    expect(result.current).toBe(false)

    await act(async () => finish({ beta: true }))

    expect(result.current).toBe(true)
    stop()
  })
})
