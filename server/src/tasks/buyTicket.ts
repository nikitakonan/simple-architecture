import type { LookupShow } from './addFavorite'
import { mapTvmazeShow } from './mapTvmazeShow'

import type { Seat, Showtime, Theater, Ticket, TicketOrder } from '../contract'

/** What tickets can be bought for: hardcoded today, a database later. */
export type TicketCatalog = {
  theaters: () => Theater[]
  /** The upcoming showtimes of a theater, or `null` if there is none. */
  showtimes: (theaterId: number) => Showtime[] | null
  /** The seats of a theater for a showtime, or `null` if there is none. */
  seats: (theaterId: number, showtimeId: number) => Seat[] | null
}

/** Where one user's tickets are kept: a database, a plain object, a fake. */
export type TicketsStore = {
  list: () => Promise<Ticket[]>
  add: (ticket: Ticket) => Promise<void>
}

/** The tickets of every user: `forUser(email)` is that user's own list. */
export type TicketsDb = {
  forUser: (email: string) => TicketsStore
}

export type BuyTicketDeps = {
  catalog: TicketCatalog
  store: TicketsStore
  lookupShow: LookupShow
  now: () => number
  newId: () => string
  signal?: AbortSignal
}

export type BuyTicketResult =
  | { ok: true; value: Ticket }
  | { ok: false; error: string }

/**
 * Buys a ticket for the order and keeps it in the user's list. Every choice
 * must exist in the catalog, and the show is looked up on TVmaze, so the
 * ticket holds real data whatever the client sends.
 */
export async function buyTicket(
  order: TicketOrder,
  { catalog, store, lookupShow, now, newId, signal }: BuyTicketDeps,
): Promise<BuyTicketResult> {
  const theater = catalog.theaters().find(({ id }) => id === order.theaterId)
  if (!theater) return { ok: false, error: 'There is no such theater.' }
  const showtime = catalog
    .showtimes(theater.id)
    ?.find(({ id }) => id === order.showtimeId)
  if (!showtime) return { ok: false, error: 'There is no such showtime.' }
  const seat = catalog
    .seats(theater.id, showtime.id)
    ?.find(({ id }) => id === order.seatId)
  if (!seat) return { ok: false, error: 'There is no such seat.' }

  const show = await lookupShow(order.showId, signal)
  if (!show) return { ok: false, error: 'There is no such show.' }

  const ticket: Ticket = {
    id: newId(),
    show: mapTvmazeShow(show),
    theater,
    showtime,
    seat,
    purchasedAt: new Date(now()).toISOString(),
  }
  await store.add(ticket)
  return { ok: true, value: ticket }
}
