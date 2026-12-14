import type { Page } from '~/stores/types'

/**
 * Every event of the app with its details: `track` accepts nothing else. A
 * name says what happened, in the past tense. Never add an email here.
 */
export type AppEvents = {
  /** `referrer` is the site the visitor came from, on the first page only. */
  page_viewed: { page: Page; referrer: string | null }
  page_left: { page: Page; durationMs: number }
}
