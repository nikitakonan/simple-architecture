import { requestJson } from './request'
import type { Tickets } from './types'

// Tickets belong to the signed-in user, whom the API knows by the cookie.
const WITH_COOKIE: RequestInit = { credentials: 'include' }

/** `GET /tickets`: the user's tickets, soonest showtime first. */
export function fetchTickets(signal?: AbortSignal): Promise<Tickets> {
  return requestJson('/tickets', { ...WITH_COOKIE, signal })
}
