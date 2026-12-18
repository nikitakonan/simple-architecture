import { PATHS } from '~/utils/paths'

/** Where a guest goes instead of the tickets page. */
export type TicketsRedirect = { to: string; state: unknown }

/** A guest is sent to sign in, which returns here; a signed-in user stays. */
export function checkTicketsAccess(
  isSignedIn: boolean,
): TicketsRedirect | null {
  if (isSignedIn) return null
  return { to: PATHS.login, state: { returnTo: PATHS.tickets } }
}
