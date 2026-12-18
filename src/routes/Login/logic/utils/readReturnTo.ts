import { PATHS } from '~/utils/paths'

/**
 * Where to go after signing in: the `returnTo` path a page put in the
 * navigation's state, or the home route. Only a path inside the app counts.
 */
export function readReturnTo(state: unknown): string {
  const returnTo =
    typeof state === 'object' && state !== null && 'returnTo' in state
      ? state.returnTo
      : null
  return typeof returnTo === 'string' &&
    returnTo.startsWith('/') &&
    !returnTo.startsWith('//')
    ? returnTo
    : PATHS.home
}
