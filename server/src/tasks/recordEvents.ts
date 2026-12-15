import type { AnalyticsEvent, RecordedEvent } from '../contract'

export type StoredEvent = RecordedEvent

/** Where analytics events are kept. */
export type EventsStore = {
  add: (events: StoredEvent[]) => Promise<void>
  /** Every stored event, oldest first. */
  list: () => Promise<StoredEvent[]>
}

export type RecordEventsDeps = {
  events: EventsStore
  now: () => number
}

/**
 * Stores a batch of events, stamped with the time it arrived and with
 * `userEmail`, who the session cookie says is signed in. An event the client
 * marked as a guest's stays anonymous: it may have waited in the batch while
 * the user signed in.
 */
export async function recordEvents(
  batch: AnalyticsEvent[],
  userEmail: string | null,
  { events, now }: RecordEventsDeps,
): Promise<void> {
  const receivedAt = now()
  await events.add(
    batch.map((event) => ({
      ...event,
      receivedAt,
      userEmail: event.context.isSignedIn === false ? null : userEmail,
    })),
  )
}
