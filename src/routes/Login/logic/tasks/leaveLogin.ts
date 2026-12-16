import { track } from '~/libs/analytics/adapters'
import { type Navigate, PATHS } from '~/utils/paths'

/**
 * Goes back to the search without signing in. Signing in leaves the route too,
 * so leaving gets its own task: only this counts as giving up.
 */
export function leaveLogin(navigate: Navigate): void {
  navigate(PATHS.home)
  track('login_abandoned')
}
