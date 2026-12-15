import { closeLogin } from './closeLogin'

import { track } from '~/libs/analytics/adapters'

/**
 * Goes back to the search without signing in. Signing in closes the page too,
 * so leaving gets its own task: only this counts as giving up.
 */
export function leaveLogin(): void {
  closeLogin()
  track('login_abandoned')
}
