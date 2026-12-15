import { navigationStore } from '~/stores/navigationStore'

import { track } from '~/libs/analytics/adapters'

/** Opens the login page. */
export function openLogin(): void {
  navigationStore.setState({ page: 'login' })
  track('login_opened')
}
