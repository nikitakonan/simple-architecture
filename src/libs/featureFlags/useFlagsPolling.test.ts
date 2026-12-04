import { renderHook } from '@testing-library/react'

import { createFeatureFlagsClient } from './createFeatureFlagsClient'
import { useFlagsPolling } from './useFlagsPolling'

describe('useFlagsPolling', () => {
  it('polls while the component is mounted', () => {
    const load = vi.fn((_signal: AbortSignal) => new Promise<never>(() => {}))
    const flags = createFeatureFlagsClient({ load })

    const { unmount } = renderHook(() => useFlagsPolling(flags))
    expect(load).toHaveBeenCalledOnce()
    const signal = load.mock.calls[0][0]

    unmount()
    expect(signal.aborted).toBe(true)
  })
})
