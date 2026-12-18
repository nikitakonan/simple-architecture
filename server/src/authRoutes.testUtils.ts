import type { AuthDeps } from './authRoutes'
import { createMemorySessions } from './sessions/memorySessions'
import { createTicketCatalog } from './tickets/catalog'
import { createMemoryTickets } from './tickets/memoryTickets'

/** Real auth deps for tests of the other routes, which don't use them. */
export const AUTH_DEPS: AuthDeps = {
  sessions: createMemorySessions(),
  now: Date.now,
  newId: () => crypto.randomUUID(),
}

/** Real tickets deps for tests of the other routes, which don't use them. */
export const TICKETS_DEPS = {
  catalog: createTicketCatalog(Date.now),
  tickets: createMemoryTickets(),
}
