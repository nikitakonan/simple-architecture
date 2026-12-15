import { fakeEvent } from './fakeEvent'

import type { RecordedEvent } from '../../contract'
import type { EventsStore } from '../recordEvents'

/** An event as the server stores it, for tests. */
export function fakeRecordedEvent(
  patch: Partial<RecordedEvent> = {},
): RecordedEvent {
  return { ...fakeEvent(), receivedAt: 5_000, userEmail: null, ...patch }
}

/** An `EventsStore` that holds `events`, for task tests. */
export function fakeEventsStore(events: RecordedEvent[]): EventsStore {
  return { add: async () => {}, list: async () => structuredClone(events) }
}
