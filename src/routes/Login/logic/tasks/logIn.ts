import type { AuthSession } from '~/api/types'
import { sessionStore } from '~/stores/sessionStore'

import { track } from '~/libs/analytics/adapters'
import { showToast } from '~/libs/toast/adapters'
import { type Navigate, PATHS } from '~/utils/paths'

export const LOG_IN_ERROR =
  'Couldn’t sign you in. Check your connection and try again.'

export type LogInApi = {
  logIn: (email: string) => Promise<AuthSession>
}

/**
 * Signs in with `email`: the server starts a session and sets its cookie,
 * then the app goes to `returnTo` (the home route unless a page that needs a
 * session sent the user here). Returns the message to show when it fails, or
 * `null` when it worked.
 */
export async function logIn(
  email: string,
  api: LogInApi,
  navigate: Navigate,
  returnTo: string = PATHS.home,
): Promise<string | null> {
  let user: AuthSession['user']
  try {
    user = (await api.logIn(email.trim())).user
  } catch {
    user = null
  }
  if (!user) {
    track('login_failed', { reason: 'request_failed' })
    return LOG_IN_ERROR
  }

  sessionStore.setState({ status: 'ready', user })
  // Back from the next page shouldn't return to a form that is done.
  navigate(returnTo, { replace: true })
  showToast(`Signed in as ${user.email}`)
  track('login_succeeded')
  return null
}
