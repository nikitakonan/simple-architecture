import type { ShowsPage } from '~/api/types'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'
import { describeRange } from './tasks/describeRange'
import { describeResults } from './tasks/describeResults'
import { getHomeView } from './tasks/getHomeView'
import { trackGenreChange } from './tasks/trackGenreChange'

import { useBrowseState } from './useBrowseState'
import { useLoadFavorites } from './useLoadFavorites'
import { useSearchQuery } from './useSearchQuery'
import { useShowsPage } from './useShowsPage'

import { useToast } from '~/libs/toast/adapters'

const SUGGESTIONS = ['murder', 'office', 'dragon', 'space']
const ERROR_MESSAGE =
  'Couldn’t load the shows. Check your connection and try again.'

/** What the page shows before anything has loaded. */
const NO_RESULTS: ShowsPage = {
  query: '',
  genre: null,
  genres: [],
  totalCount: 0,
  matchCount: 0,
  page: 1,
  pageCount: 1,
  pageSize: 0,
  firstIndex: 0,
  items: [],
}

export function usePresenter() {
  const search = useSearchQuery()
  const { searchQuery, hasQuery } = search

  // The server filters and paginates; the page only keeps what is selected.
  const { genre, page, selectGenre, setPage } = useBrowseState(searchQuery)
  const { data, status, retry } = useShowsPage(
    { query: searchQuery, genre, page },
    search.source,
  )
  const results = data ?? NO_RESULTS
  // The favorites live in a shared store, loaded for whoever is signed in.
  const email = useSignedInEmail()
  useLoadFavorites(email)

  const view = getHomeView({
    hasQuery,
    status,
    resultCount: results.totalCount,
  })
  // Loading another page or genre of the same search isn't "searching".
  const isNewSearch = status === 'loading' && results.query !== searchQuery

  const changeGenre = (
    next: string | null,
    resetSource: 'all_chip' | 'reset_button',
  ) => {
    const { genres } = results
    trackGenreChange({ selected: genre, next, genres, resetSource })
    selectGenre(next)
  }

  return {
    query: search.query,
    changeQuery: search.typeQuery,
    pickSuggestion: search.pickSuggestion,
    clearQuery: search.clearQuery,
    isSearching: hasQuery && (search.isWaiting || isNewSearch),
    view,
    isRefreshing: view === 'results' && status === 'loading',
    searchedFor: results.query,
    // Set only in the error state, so it can't leak into other views.
    errorMessage: view === 'error' ? ERROR_MESSAGE : null,
    retry,
    suggestions: SUGGESTIONS,
    genres: results.genres,
    selectedGenre: genre,
    selectGenre: (next: string | null) => changeGenre(next, 'all_chip'),
    resetGenre: () => changeGenre(null, 'reset_button'),
    totalCount: results.totalCount,
    resultsLabel: describeResults({
      total: results.totalCount,
      filtered: results.matchCount,
      genre: results.genre,
    }),
    visibleShows: results.items,
    /** The place of the first visible show among all the results, from 1. */
    firstPosition: results.firstIndex + 1,
    page,
    pageCount: results.pageCount,
    setPage,
    rangeLabel: describeRange({
      firstIndex: results.firstIndex,
      pageItemCount: results.items.length,
      total: results.matchCount,
    }),
    // Only a signed-in user has favorites to open.
    isSignedIn: email !== null,
    toast: useToast(),
  }
}
