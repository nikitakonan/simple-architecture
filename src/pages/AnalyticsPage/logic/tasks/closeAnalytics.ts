import { navigationStore } from '~/stores/navigationStore'

import { setLocationHash } from '~/utils/locationHash'

/** Goes back to the search, and takes the page out of the URL. */
export function closeAnalytics(): void {
  navigationStore.setState({ page: 'home' })
  setLocationHash(null)
}
