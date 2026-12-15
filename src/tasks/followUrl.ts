import { navigationStore } from '~/stores/navigationStore'

import { getLocationHash } from '~/utils/locationHash'

/** The hash that opens the analytics page, so it can be shared as a link. */
export const ANALYTICS_HASH = 'analytics'

/**
 * Shows the page the URL names: `#analytics` opens the analytics page, and
 * leaving it (the Back button) returns to the search. `main.tsx` calls it
 * before the first render, and the App on every `hashchange`.
 */
export function followUrl(): void {
  const { page } = navigationStore.getState()
  if (getLocationHash() === ANALYTICS_HASH) {
    navigationStore.setState({ page: 'analytics' })
  } else if (page === 'analytics') {
    navigationStore.setState({ page: 'home' })
  }
}
