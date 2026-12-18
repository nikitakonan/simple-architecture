import type { Page } from '~/utils/paths'

/** `restored`: from the URL, after a reload, a shared link or signing in. */
export type SearchSource = 'typed' | 'suggestion' | 'restored'

export type FavoriteSource = 'card' | 'profile'

/**
 * Every event of the app with its details: `track` accepts nothing else. A
 * name says what happened, in the past tense; `undefined` means it has no details. Never add an email.
 */
export type AppEvents = {
  /** `referrer` is the site the visitor came from, on the first page only. */
  page_viewed: { page: Page; referrer: string | null }
  page_left: { page: Page; durationMs: number }

  /** The first key after a pause, not every key. */
  search_input_started: undefined
  /** A new search has loaded; another page or genre of it doesn't count. */
  search_performed: {
    query: string
    resultCount: number
    source: SearchSource
    durationMs: number
  }
  search_failed: { query: string; error: string }
  search_retried: { query: string }
  /** The field was emptied, with its button or by deleting the text. */
  search_cleared: undefined

  genre_selected: { genre: string; matchCount: number }
  genre_reset: { source: 'all_chip' | 'reset_button' }
  results_page_changed: {
    from: number
    to: number
    control: 'previous' | 'next' | 'number'
  }
  /** `position` is the show's place in the whole list, from 1. */
  show_opened: { showId: number; showName: string; position: number }

  /** Saved on the server; `source` is where the star was clicked. */
  favorite_added: { showId: number; showName: string; source: FavoriteSource }
  favorite_removed: {
    showId: number
    showName: string
    source: FavoriteSource
  }
  favorite_failed: { showId: number; action: 'add' | 'remove' }
  /** Which tab of the profile page is now shown. */
  profile_tab_changed: { tab: 'tickets' | 'favorites' }

  login_opened: undefined
  /** "Back to search" on the login page. */
  login_abandoned: undefined
  login_succeeded: undefined
  login_failed: { reason: 'empty' | 'invalid_email' | 'request_failed' }
  logged_out: undefined

  /** Buy ticket on a show card; the flow opens at its first step. */
  ticket_purchase_started: { showId: number; showName: string }
  /** The server sold the ticket. */
  ticket_purchased: {
    showId: number
    showName: string
    theaterName: string
    seatId: string
  }
  ticket_purchase_failed: { showId: number; showName: string }

  /** An error nobody caught. Production stacks need the build's source maps. */
  exception_thrown: {
    kind: 'error' | 'unhandled_rejection'
    message: string
    stack: string
  }
}
