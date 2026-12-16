import { track } from '~/libs/analytics/adapters'
import { type Navigate, PATHS } from '~/utils/paths'

/** Opens the login route. */
export function openLogin(navigate: Navigate): void {
  navigate(PATHS.login)
  track('login_opened')
}
