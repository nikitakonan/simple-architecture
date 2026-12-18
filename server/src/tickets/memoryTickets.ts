import type { TicketsDb } from '../tasks/buyTicket'

import type { Ticket } from '../contract'

/**
 * Every user's tickets, in a plain object: user email → tickets, in the order
 * they were bought. Async like a database, and lost when the Worker restarts.
 */
export function createMemoryTickets(): TicketsDb {
  const ticketsByUser: Record<string, Ticket[]> = {}

  return {
    forUser(email) {
      return {
        async list() {
          // Copies, so callers can't change the stored rows by accident.
          return (ticketsByUser[email] ?? []).map((ticket) =>
            structuredClone(ticket),
          )
        },
        async add(ticket) {
          ticketsByUser[email] ??= []
          ticketsByUser[email].push(structuredClone(ticket))
        },
      }
    },
  }
}
