export type PollingOptions = {
  /** Loads and applies the flags; must do nothing once `signal` aborts. */
  refresh: (signal: AbortSignal) => Promise<void>
  intervalMs: number
  onError: (error: unknown) => void
}

const isHidden = () => document.visibilityState === 'hidden'

/**
 * Refreshes now and then every `intervalMs` after the last refresh ends, so
 * requests never overlap. A hidden tab doesn't poll; it refreshes as soon as
 * it is shown again. Returns the stop, which also cancels a running refresh.
 */
export function startPolling({
  refresh,
  intervalMs,
  onError,
}: PollingOptions): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  let running: AbortController | null = null
  let stopped = false

  const schedule = () => {
    clearTimeout(timer)
    if (!stopped && !isHidden()) timer = setTimeout(poll, intervalMs)
  }

  async function poll() {
    clearTimeout(timer)
    running?.abort()
    const controller = new AbortController()
    running = controller
    try {
      await refresh(controller.signal)
    } catch (error) {
      if (!controller.signal.aborted) onError(error)
    }
    // A newer refresh, started meanwhile, schedules the next one itself.
    if (running === controller) {
      running = null
      schedule()
    }
  }

  const onVisibilityChange = () => {
    if (isHidden()) clearTimeout(timer)
    else void poll()
  }

  document.addEventListener('visibilitychange', onVisibilityChange)
  void poll()

  return () => {
    stopped = true
    clearTimeout(timer)
    running?.abort()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
}
