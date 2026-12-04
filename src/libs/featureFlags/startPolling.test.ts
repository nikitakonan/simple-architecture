import { startPolling } from './startPolling'

let visibility: DocumentVisibilityState = 'visible'

function setVisibility(value: DocumentVisibilityState) {
  visibility = value
  document.dispatchEvent(new Event('visibilitychange'))
}

function setup(refresh = vi.fn(async (_signal: AbortSignal) => {})) {
  const onError = vi.fn()
  const stop = startPolling({ refresh, intervalMs: 1000, onError })
  return { refresh, onError, stop }
}

describe('startPolling', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    visibility = 'visible'
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(
      () => visibility,
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('refreshes at once and then every interval', async () => {
    const { refresh, stop } = setup()
    expect(refresh).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(1000)
    expect(refresh).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1000)
    expect(refresh).toHaveBeenCalledTimes(3)
    stop()
  })

  it('reports a failed refresh and keeps polling', async () => {
    const error = new Error('down')
    const { onError, refresh, stop } = setup(vi.fn().mockRejectedValue(error))

    await vi.advanceTimersByTimeAsync(1000)

    expect(onError).toHaveBeenCalledWith(error)
    expect(refresh).toHaveBeenCalledTimes(2)
    stop()
  })

  it('pauses in a hidden tab and refreshes when it is shown', async () => {
    const { refresh, stop } = setup()
    await vi.advanceTimersByTimeAsync(0)

    setVisibility('hidden')
    await vi.advanceTimersByTimeAsync(5000)
    expect(refresh).toHaveBeenCalledTimes(1)

    setVisibility('visible')
    expect(refresh).toHaveBeenCalledTimes(2)
    stop()
  })

  it('stops polling and cancels the running refresh', async () => {
    const { refresh, onError, stop } = setup(
      vi.fn(() => new Promise<void>(() => {})),
    )
    const signal = refresh.mock.calls[0][0]

    stop()
    await vi.advanceTimersByTimeAsync(5000)

    expect(signal.aborted).toBe(true)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(onError).not.toHaveBeenCalled()
  })
})
