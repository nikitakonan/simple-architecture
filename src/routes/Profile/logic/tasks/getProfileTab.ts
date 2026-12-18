import { PROFILE_TABS } from '~/utils/paths'

/** The two sections of the profile page. */
export type ProfileTab = 'tickets' | 'favorites'

/**
 * Which profile tab a path shows, or `null` for the bare `/profile` and any
 * other path under it.
 */
export function getProfileTab(pathname: string): ProfileTab | null {
  if (pathname === PROFILE_TABS.tickets) return 'tickets'
  if (pathname === PROFILE_TABS.favorites) return 'favorites'
  return null
}
