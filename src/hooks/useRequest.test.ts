import { act, renderHook, waitFor } from '@testing-library/react'

import { useRequest } from './useRequest'

describe('useRequest', () => {
  it('loads nothing without a request', () => {
    const { result } = renderHook(() => useRequest(null))

    expect(result.current).toMatchObject({ status: 'idle', data: null })
  })

  it('loads the data', async () => {
    const load = vi.fn(async () => 'data')
    const { result } = renderHook(() => useRequest(load))

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.data).toBe('data')
  })

  it('reports a failure and loads again on reload', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('x'))
      .mockResolvedValue('ok')
    const { result } = renderHook(() => useRequest(load))
    await waitFor(() => expect(result.current.status).toBe('error'))

    act(() => result.current.reload())

    await waitFor(() => expect(result.current.data).toBe('ok'))
  })

  it('aborts the old request and drops its data for a new one', async () => {
    const first = vi.fn(async () => 'first')
    const second = vi.fn((_: AbortSignal) => new Promise<string>(() => {}))
    const { result, rerender } = renderHook(({ load }) => useRequest(load), {
      initialProps: { load: first as (signal: AbortSignal) => Promise<string> },
    })
    await waitFor(() => expect(result.current.data).toBe('first'))

    rerender({ load: second })

    expect(result.current).toMatchObject({ status: 'loading', data: null })
    rerender({ load: first })
    expect(second.mock.lastCall?.[0].aborted).toBe(true)
  })
})
