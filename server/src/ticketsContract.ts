/**
 * The tickets part of the API contract (see `contract.ts`): the theaters,
 * showtimes and seats a ticket is bought for, and the ticket itself.
 */
import type { Show } from './contract'

export type Theater = {
  id: number
  name: string
  address: string
}

export type Showtime = {
  id: number
  /** When the session starts, as an ISO 8601 date and time in UTC. */
  startsAt: string
}

export type Seat = {
  /** The row letter and the seat number, like `B4`. */
  id: string
  row: string
  number: number
}

/** `GET /tickets/theaters` */
export type Theaters = {
  items: Theater[]
}

/** `GET /tickets/theaters/:theaterId/showtimes` */
export type Showtimes = {
  items: Showtime[]
}

/** `GET /tickets/theaters/:theaterId/showtimes/:showtimeId/seats` */
export type Seats = {
  items: Seat[]
}

/** Body of `POST /tickets`: what the signed-in user buys. */
export type TicketOrder = {
  showId: number
  theaterId: number
  showtimeId: number
  seatId: string
}

/** A bought ticket: `POST /tickets` answers with it. */
export type Ticket = {
  id: string
  show: Show
  theater: Theater
  showtime: Showtime
  seat: Seat
  /** When it was bought, as an ISO 8601 date and time in UTC. */
  purchasedAt: string
}

/** `GET /tickets`: the signed-in user's tickets, soonest showtime first. */
export type Tickets = {
  items: Ticket[]
}
