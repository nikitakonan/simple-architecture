import type { EventsStore, StoredEvent } from '../tasks/recordEvents'

export type MemoryEventsOptions = {
  /** The oldest events are dropped above this, so memory can't run out. */
  maxEvents: number
}

/**
 * The latest analytics events in an array, behind an async API so it can be
 * swapped for a real database (D1) without touching the tasks. It lives as
 * long as the Worker instance does: a restart forgets the events.
 */
export function createMemoryEvents({
  maxEvents,
}: MemoryEventsOptions): EventsStore {
  let events: StoredEvent[] = []

  return {
    async add(added) {
      events = [...events, ...structuredClone(added)].slice(-maxEvents)
    },
    async list() {
      // A copy, so callers can't change the stored events by accident.
      return structuredClone(events)
    },
  }
}
