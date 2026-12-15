import { useCallback, useEffect, useRef, useState } from 'react'

import { fetchShowsPage } from '~/api/shows'
import type { ShowsPage, ShowsPageRequest } from '~/api/types'
import { normalizeShowsRequest } from './tasks/normalizeShowsRequest'

import { type SearchSource, track } from '~/libs/analytics/adapters'

export type SearchStatus = 'idle' | 'loading' | 'success' | 'error'

type ShowsPageState = {
  status: SearchStatus
  /** The last page that loaded. Kept while the next one loads. */
  data: ShowsPage | null
  error: string | null
}

const IDLE: ShowsPageState = { status: 'idle', data: null, error: null }

/**
 * Loads one page of shows from the API. Every new request (a new query, genre
 * or page, or a retry) aborts the one still in flight, so a slow old response
 * can never overwrite a newer one. An empty query resets to the idle state
 * without a request. `source` is how the user made the query, for analytics.
 */
export function useShowsPage(
  { query, genre, page }: ShowsPageRequest,
  source: SearchSource,
) {
  const [state, setState] = useState<ShowsPageState>(IDLE)
  const [attempt, setAttempt] = useState(0)
  // The last search reported, so its other pages and genres aren't searches.
  const trackedQuery = useRef<string | null>(null)

  // `attempt` is a dependency on purpose: bumping it re-runs the request.
  // biome-ignore lint/correctness/useExhaustiveDependencies: retry trigger, and `source` only describes the query
  useEffect(() => {
    if (!query.trim()) {
      setState(IDLE)
      trackedQuery.current = null
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    const startedAt = Date.now()
    setState((prev) => ({ ...prev, status: 'loading', error: null }))

    fetchShowsPage(normalizeShowsRequest({ query, genre, page }), signal)
      .then((data) => {
        if (signal.aborted) return
        setState({ status: 'success', data, error: null })
        if (trackedQuery.current === query) return
        trackedQuery.current = query
        track('search_performed', {
          query,
          resultCount: data.totalCount,
          source,
          durationMs: Date.now() - startedAt,
        })
      })
      .catch((error: unknown) => {
        if (signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', data: null, error: message })
        track('search_failed', { query, error: message })
      })

    return () => controller.abort()
  }, [query, genre, page, attempt])

  const retry = useCallback(() => {
    track('search_retried', { query })
    setAttempt((n) => n + 1)
  }, [query])

  return { ...state, retry }
}
