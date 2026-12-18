import { requestJson } from '~/api/request'
import type {
  Seats,
  Showtimes,
  Theaters,
  Ticket,
  TicketOrder,
} from '~/api/types'

// The API of the purchase flow: only the flow uses it, so it lives here.

/** `GET /tickets/theaters` */
export function fetchTheaters(signal?: AbortSignal): Promise<Theaters> {
  return requestJson('/tickets/theaters', { signal })
}

/** `GET /tickets/theaters/:theaterId/showtimes` */
export function fetchShowtimes(
  theaterId: number,
  signal?: AbortSignal,
): Promise<Showtimes> {
  return requestJson(`/tickets/theaters/${theaterId}/showtimes`, { signal })
}

/** `GET /tickets/theaters/:theaterId/showtimes/:showtimeId/seats` */
export function fetchSeats(
  theaterId: number,
  showtimeId: number,
  signal?: AbortSignal,
): Promise<Seats> {
  const path = `/tickets/theaters/${theaterId}/showtimes/${showtimeId}/seats`
  return requestJson(path, { signal })
}

/** `POST /tickets`: buys the ticket for the signed-in user (the cookie). */
export function buyTicket(order: TicketOrder): Promise<Ticket> {
  return requestJson('/tickets', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  })
}
