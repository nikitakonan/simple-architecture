import type { TicketsStore } from './buyTicket'

import type { Tickets } from '../contract'

/** The user's tickets, soonest showtime first, so the page reads like a plan. */
export async function listTickets(store: TicketsStore): Promise<Tickets> {
  const items = await store.list()
  items.sort((a, b) => a.showtime.startsAt.localeCompare(b.showtime.startsAt))
  return { items }
}
