import { useCallback, useEffect, useState } from 'react'

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

type Load<T> = (signal: AbortSignal) => Promise<T>

type RequestState<T> = {
  status: RequestStatus
  data: T | null
  /** What loaded `data`, so another request doesn't show it as its own. */
  load: Load<T> | null
}

/**
 * Loads data by hand, without react-query. A new `load` (keep it stable with
 * `useMemo`) aborts the request in flight and starts without the old data;
 * `null` loads nothing. `reload` asks again and keeps the data on screen
 * until the answer comes.
 */
export function useRequest<T>(load: Load<T> | null) {
  const [state, setState] = useState<RequestState<T>>({
    status: 'idle',
    data: null,
    load: null,
  })
  const [attempt, setAttempt] = useState(0)

  // `attempt` is a dependency on purpose: bumping it re-runs the request.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reload trigger
  useEffect(() => {
    if (!load) {
      setState({ status: 'idle', data: null, load: null })
      return
    }
    const controller = new AbortController()
    const { signal } = controller
    setState((prev) => ({
      status: 'loading',
      data: prev.load === load ? prev.data : null,
      load,
    }))
    load(signal).then(
      (data) => {
        if (!signal.aborted) setState({ status: 'success', data, load })
      },
      () => {
        if (!signal.aborted) setState({ status: 'error', data: null, load })
      },
    )
    return () => controller.abort()
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  return { status: state.status, data: state.data, reload }
}
