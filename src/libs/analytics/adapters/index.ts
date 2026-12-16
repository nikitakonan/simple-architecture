import { sendEvents } from '~/api/events'

import type { AppEvents } from './events'
import { getContext } from './getContext'

import type { Page } from '~/utils/paths'

export type { AppEvents, FavoriteSource, SearchSource } from './events'

import {
  createAnalytics,
  createErrorReporter,
  createPageTracker,
  createStoredId,
} from '../index'

// The adapter: the one place where this app meets the lib. Tasks and
// presenters call `track`; everything else here is wiring.

const getVisitorId = createStoredId({
  key: 'analytics.visitorId',
  getStorage: () => localStorage,
})
// Session storage lasts as long as the tab, and so does a visit.
const getVisitId = createStoredId({
  key: 'analytics.visitId',
  getStorage: () => sessionStorage,
})

const pages = createPageTracker<Page>({
  onView: (page, { isFirst }) =>
    track('page_viewed', {
      page,
      referrer: isFirst ? document.referrer || null : null,
    }),
  onLeave: (page, durationMs) => track('page_left', { page, durationMs }),
})

const analytics = createAnalytics({
  send: sendEvents,
  getIds: () => ({ visitorId: getVisitorId(), visitId: getVisitId() }),
  getContext: () => getContext(pages.current()),
  onHide: pages.hide,
  onShow: pages.show,
  onError: (error) => console.warn('Analytics failed.', error),
})

const errors = createErrorReporter({
  onReport: (report) => track('exception_thrown', report),
})

/** Records something the user did. It returns at once and never throws. */
export function track<Name extends keyof AppEvents>(
  name: Name,
  ...[props]: AppEvents[Name] extends undefined ? [] : [AppEvents[Name]]
): void {
  analytics.track(name, props)
}

/** Records the page on screen, and leaving the one before it. */
export function trackPage(page: Page): void {
  pages.view(page)
}

/**
 * Sends the last events when the tab is hidden, and reports errors nobody
 * caught. `main.tsx` calls it once, before rendering, so errors on start count.
 */
export function startAnalytics(): void {
  analytics.start()
  errors.start()
}
