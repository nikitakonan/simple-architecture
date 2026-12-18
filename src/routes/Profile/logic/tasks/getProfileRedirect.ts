import type { ProfileTab } from './getProfileTab'

import { PATHS, PROFILE_TABS } from '~/utils/paths'

/** Where the profile page sends someone instead of showing itself. */
export type ProfileRedirect = { to: string; state?: unknown }

type ProfileRedirectInput = {
  isChecking: boolean
  isSignedIn: boolean
  tab: ProfileTab | null
}

/**
 * Waits while the session is still being checked, sends a guest to sign in
 * (returning to the tab they tried to open), and folds a bare `/profile` onto
 * the tickets tab.
 */
export function getProfileRedirect({
  isChecking,
  isSignedIn,
  tab,
}: ProfileRedirectInput): ProfileRedirect | null {
  if (isChecking) return null
  const target = tab ?? 'tickets'
  if (!isSignedIn) {
    return { to: PATHS.login, state: { returnTo: PROFILE_TABS[target] } }
  }
  if (tab === null) return { to: PROFILE_TABS.tickets }
  return null
}
