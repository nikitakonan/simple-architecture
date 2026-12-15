import { navigationStore } from '~/stores/navigationStore'
import { sessionStore } from '~/stores/sessionStore'

import { isFlagEnabled } from '~/libs/featureFlags/adapters'

/** What every event says about the app at the moment it happened. */
export function getContext() {
  const { status, user } = sessionStore.getState()
  return {
    page: navigationStore.getState().page,
    // `null` until the server has answered who is signed in.
    isSignedIn: status === 'checking' ? null : user !== null,
    newShowCard: isFlagEnabled('newShowCard'),
    // Which build it happened in, to find the source maps for a stack.
    appVersion: __APP_VERSION__,
  }
}
