import type { EventsStore } from './recordEvents'

import type { AnalyticsHistory } from '../contract'

/**
 * What one user did (`userEmail`), or the guests (`null`), the newest first.
 * Events that arrived together keep their order, newest first too.
 */
export async function listHistory(
  userEmail: string | null,
  { events }: { events: EventsStore },
): Promise<AnalyticsHistory> {
  const history = (await events.list())
    .filter((event) => event.userEmail === userEmail)
    .reverse()
  return { events: history }
}
