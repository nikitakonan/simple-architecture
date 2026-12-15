import { useCallback, useEffect, useRef } from 'react'

import * as showsApi from '~/api/shows'
import type { ShowsPageRequest } from '~/api/types'
import { useRequest } from '~/hooks/useRequest'
import { loadShowsPage } from './tasks/loadShowsPage'

import { type SearchSource, track } from '~/libs/analytics/adapters'

/**
 * Loads one page of shows with `useRequest`. Every new request (a new query,
 * genre or page, or a retry) aborts the one still in flight, and the last
 * page stays on screen while the next one loads. An empty query resets to the
 * idle state without a request. `source` is how the user made the query, for
 * analytics.
 */
export function useShowsPage(request: ShowsPageRequest, source: SearchSource) {
  const { query, genre, page } = request
  // The last search reported, so its other pages and genres aren't searches.
  const tracked = useRef<string | null>(null)

  useEffect(() => {
    if (!query.trim()) tracked.current = null
  }, [query])

  const { reload, ...state } = useRequest(
    query.trim() ? ['shows', query, genre, page] : null,
    (signal) =>
      loadShowsPage(request, { api: showsApi, source, tracked }, signal),
    { keepData: true },
  )

  const retry = useCallback(() => {
    track('search_retried', { query })
    reload()
  }, [query, reload])

  return { ...state, retry }
}
