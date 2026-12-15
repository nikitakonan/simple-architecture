import { act, renderHook, waitFor } from '@testing-library/react'

import { type RequestKey, useRequest } from './useRequest'

const pending = (_: AbortSignal) => new Promise<string>(() => {})

/** `useRequest` with a key that can change, and a load per key. */
function setup(
  load: (key: RequestKey, signal: AbortSignal) => Promise<string>,
  options?: { keepData?: boolean },
) {
  return renderHook(
    ({ key }) => useRequest(key, (signal) => load(key, signal), options),
    { initialProps: { key: ['a'] as RequestKey } },
  )
}

describe('useRequest', () => {
  it('loads nothing without a key', () => {
    const load = vi.fn(pending)
    const { result } = renderHook(() => useRequest(null, load))

    expect(result.current).toMatchObject({ status: 'idle', data: null })
    expect(load).not.toHaveBeenCalled()
  })

  it('loads the data once, though load is new on every render', async () => {
    const load = vi.fn(async () => 'data')
    const { result, rerender } = setup(load)

    await waitFor(() => expect(result.current.status).toBe('success'))
    rerender({ key: ['a'] })

    expect(result.current.data).toBe('data')
    expect(load).toHaveBeenCalledOnce()
  })

  it('reports a failure and loads again on reload', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValue('ok')
    const { result } = setup(load)
    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error).toBe('Network down')

    act(() => result.current.reload())

    await waitFor(() => expect(result.current.data).toBe('ok'))
  })

  it('aborts the old request and drops its data for a new key', async () => {
    const load = vi.fn(async (key: RequestKey, signal: AbortSignal) =>
      key?.[0] === 'a' ? 'first' : pending(signal),
    )
    const { result, rerender } = setup(load)
    await waitFor(() => expect(result.current.data).toBe('first'))

    rerender({ key: ['b'] })
    expect(result.current).toMatchObject({ status: 'loading', data: null })
    rerender({ key: ['c'] })

    expect(load.mock.calls[1][1].aborted).toBe(true)
  })

  it('keeps the old data for a new key with keepData', async () => {
    const load = vi.fn(async (key: RequestKey, signal: AbortSignal) =>
      key?.[0] === 'a' ? 'first' : pending(signal),
    )
    const { result, rerender } = setup(load, { keepData: true })
    await waitFor(() => expect(result.current.data).toBe('first'))

    rerender({ key: ['b'] })

    expect(result.current).toMatchObject({ status: 'loading', data: 'first' })
  })
})
