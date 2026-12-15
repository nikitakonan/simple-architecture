import { useState } from 'react'

import { useDebounce } from '~/hooks/useDebounce'
import { trackQueryInput } from './tasks/trackQueryInput'

import { useSearchParam } from './useSearchParam'

import type { SearchSource } from '~/libs/analytics/adapters'

const DEBOUNCE_MS = 400

/** The text in the search field, and the query to search for once it settles. */
export function useSearchQuery() {
  const [query, setQuery] = useSearchParam('q')
  // A query that is there from the start came from the URL.
  const [source, setSource] = useState<SearchSource>('restored')
  const hasQuery = query.trim() !== ''
  // An empty field settles at once. Otherwise typing right after clearing it
  // would search for the old text again.
  const debouncedQuery = useDebounce(query, hasQuery ? DEBOUNCE_MS : 0)

  const typeQuery = (next: string) => {
    trackQueryInput({ previous: query, settled: debouncedQuery, next })
    setSource('typed')
    setQuery(next)
  }

  return {
    query,
    hasQuery,
    // Clearing the field resets right away instead of waiting for the debounce.
    searchQuery: hasQuery ? debouncedQuery.trim() : '',
    /** The text has changed, but the search for it hasn't started yet. */
    isWaiting: query !== debouncedQuery,
    source,
    typeQuery,
    clearQuery: () => typeQuery(''),
    pickSuggestion: (suggestion: string) => {
      setSource('suggestion')
      setQuery(suggestion)
    },
  }
}
