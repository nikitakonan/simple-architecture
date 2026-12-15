import type { ShowsPage, ShowsPageRequest } from '~/api/types'

import { normalizeShowsRequest } from './normalizeShowsRequest'

import { type SearchSource, track } from '~/libs/analytics/adapters'

export type LoadShowsPageDeps = {
  api: {
    fetchShowsPage: (
      request: ShowsPageRequest,
      signal?: AbortSignal,
    ) => Promise<ShowsPage>
  }
  /** How the user made the query. */
  source: SearchSource
  /** The last search reported, so its other pages and genres aren't searches. */
  tracked: { current: string | null }
}

/**
 * Loads one page of shows and records the outcome: `search_performed` once
 * per query, or `search_failed`. A request that was aborted (a newer one
 * replaced it) records nothing.
 */
export async function loadShowsPage(
  { query, genre, page }: ShowsPageRequest,
  { api, source, tracked }: LoadShowsPageDeps,
  signal: AbortSignal,
): Promise<ShowsPage> {
  const startedAt = Date.now()
  try {
    const data = await api.fetchShowsPage(
      normalizeShowsRequest({ query, genre, page }),
      signal,
    )
    if (!signal.aborted && tracked.current !== query) {
      tracked.current = query
      track('search_performed', {
        query,
        resultCount: data.totalCount,
        source,
        durationMs: Date.now() - startedAt,
      })
    }
    return data
  } catch (error) {
    if (!signal.aborted) {
      const message = error instanceof Error ? error.message : String(error)
      track('search_failed', { query, error: message })
    }
    throw error
  }
}
