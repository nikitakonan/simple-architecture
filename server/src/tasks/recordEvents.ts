import type { AnalyticsEvent } from '../contract'

/** An event with the server's time: a client's clock can be wrong. */
export type StoredEvent = AnalyticsEvent & { receivedAt: number }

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

/** Stores a batch of events, stamped with the time it arrived. */
export async function recordEvents(
  batch: AnalyticsEvent[],
  { events, now }: RecordEventsDeps,
): Promise<void> {
  const receivedAt = now()
  await events.add(batch.map((event) => ({ ...event, receivedAt })))
}
