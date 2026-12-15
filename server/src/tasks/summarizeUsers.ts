import type { EventsStore } from './recordEvents'

import type {
  ActivitySummary,
  AnalyticsUser,
  AnalyticsUsers,
  RecordedEvent,
} from '../contract'

function summarize(events: RecordedEvent[]): ActivitySummary {
  return {
    eventCount: events.length,
    visitCount: new Set(events.map((event) => event.visitId)).size,
    lastSeenAt: events.reduce<number | null>(
      (last, event) => Math.max(last ?? 0, event.receivedAt),
      null,
    ),
  }
}

/**
 * Who has events: one entry per signed-in user, the latest active first, and
 * one group for everything done without signing in.
 */
export async function summarizeUsers({
  events,
}: {
  events: EventsStore
}): Promise<AnalyticsUsers> {
  const byUser = new Map<string, RecordedEvent[]>()
  const anonymous: RecordedEvent[] = []
  for (const event of await events.list()) {
    if (event.userEmail === null) {
      anonymous.push(event)
      continue
    }
    const list = byUser.get(event.userEmail) ?? []
    list.push(event)
    byUser.set(event.userEmail, list)
  }

  const users: AnalyticsUser[] = [...byUser].map(([email, list]) => ({
    email,
    ...summarize(list),
  }))
  users.sort((a, b) => (b.lastSeenAt ?? 0) - (a.lastSeenAt ?? 0))
  return { users, anonymous: summarize(anonymous) }
}
