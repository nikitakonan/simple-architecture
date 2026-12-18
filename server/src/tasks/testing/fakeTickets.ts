import type { Ticket } from '../../contract'
import type { TicketCatalog, TicketsStore } from '../buyTicket'

/** An in-memory `TicketsStore` for task tests, with the list exposed. */
export function fakeTickets() {
  const items: Ticket[] = []
  const store: TicketsStore = {
    list: async () => [...items],
    add: async (ticket) => {
      items.push(ticket)
    },
  }
  return { store, items }
}

/** One theater (1) with one showtime (1) and one seat (A1). */
export const FAKE_CATALOG: TicketCatalog = {
  theaters: () => [{ id: 1, name: 'Aurora', address: '1 Main St' }],
  showtimes: (theaterId) =>
    theaterId === 1 ? [{ id: 1, startsAt: '2027-01-01T19:00:00.000Z' }] : null,
  seats: (theaterId, showtimeId) =>
    theaterId === 1 && showtimeId === 1
      ? [{ id: 'A1', row: 'A', number: 1 }]
      : null,
}
