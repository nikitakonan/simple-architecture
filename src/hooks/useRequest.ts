import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

/**
 * Names what is loaded, like `['shows', query, genre, page]`: everything the
 * request depends on, as plain values. `null` loads nothing.
 */
export type RequestKey = readonly (string | number | boolean | null)[] | null

type RequestState<T> = {
  status: RequestStatus
  data: T | null
  /** The message of the last failure, `null` unless `status` is `error`. */
  error: string | null
  /** The key `data` belongs to, so another request doesn't show it as its own. */
  key: string | null
}

export type RequestOptions = {
  /**
   * Keeps the last data on screen while another key loads (the next page of a
   * list), instead of only on `reload`.
   */
  keepData?: boolean
}

const IDLE = { status: 'idle', data: null, error: null, key: null } as const

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Loads data by hand, like a small `useQuery`. It asks again only when `key`
 * changes (by value), always with the latest `load`, so `load` can be a new
 * function on every render. A new key aborts the request in flight and starts
 * without the old data, unless `keepData`. `reload` asks again and keeps the
 * data on screen until the answer comes. An aborted request changes nothing.
 */
export function useRequest<T>(
  key: RequestKey,
  load: (signal: AbortSignal) => Promise<T>,
  { keepData = false }: RequestOptions = {},
) {
  const [state, setState] = useState<RequestState<T>>(IDLE)
  const [attempt, setAttempt] = useState(0)
  const latestLoad = useRef(load)
  const keepDataRef = useRef(keepData)
  // Runs before the request effect below, so it always calls the latest.
  useLayoutEffect(() => {
    latestLoad.current = load
    keepDataRef.current = keepData
  })

  const id = key === null ? null : JSON.stringify(key)

  // `attempt` is a dependency on purpose: bumping it re-runs the request.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reload trigger
  useEffect(() => {
    if (id === null) {
      setState(IDLE)
      return
    }
    const controller = new AbortController()
    const { signal } = controller
    setState((prev) => ({
      status: 'loading',
      data: keepDataRef.current || prev.key === id ? prev.data : null,
      error: null,
      key: id,
    }))
    latestLoad.current(signal).then(
      (data) => {
        if (signal.aborted) return
        setState({ status: 'success', data, error: null, key: id })
      },
      (error: unknown) => {
        if (signal.aborted) return
        setState({
          status: 'error',
          data: null,
          error: messageOf(error),
          key: id,
        })
      },
    )
    return () => controller.abort()
  }, [id, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  return { status: state.status, data: state.data, error: state.error, reload }
}
