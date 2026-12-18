import { cacheSearch } from './tasks/cacheSearch'

import { createApp } from './app'
import { createMemoryCache } from './cache/memoryCache'
import { createMemoryEvents } from './events/memoryEvents'
import { createMemoryFavorites } from './favorites/memoryFavorites'
import { createMemoryFlags } from './flags/memoryFlags'
import { createMemorySessions } from './sessions/memorySessions'
import { createTicketCatalog } from './tickets/catalog'
import { createMemoryTickets } from './tickets/memoryTickets'
import { lookupTvmazeShow, searchTvmaze } from './tvmaze/client'
import type { TvmazeSearchResult } from './tvmaze/types'

// The Worker entry point: wires the real implementations into the app.

// Lives as long as the Worker instance does, so it is a best-effort cache:
// paging through one search usually hits it, but a cold start begins empty.
const cache = createMemoryCache<TvmazeSearchResult[]>({
  ttlMs: 5 * 60 * 1000,
  maxEntries: 200,
})

export default createApp({
  search: cacheSearch(searchTvmaze, cache),
  // A list per user, in memory: it is lost when the instance restarts.
  favorites: createMemoryFavorites(),
  lookupShow: lookupTvmazeShow,
  // Also in memory: a restart signs everyone out.
  sessions: createMemorySessions(),
  now: Date.now,
  newId: () => crypto.randomUUID(),
  // In memory too: an admin creates the flags, and a restart forgets them.
  flags: createMemoryFlags(),
  // The latest analytics events, in memory like the rest.
  events: createMemoryEvents({ maxEvents: 1000 }),
  // Hardcoded theaters, showtimes and seats; bought tickets in memory.
  catalog: createTicketCatalog(Date.now),
  tickets: createMemoryTickets(),
})
