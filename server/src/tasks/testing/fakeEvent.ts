import type { AnalyticsEvent } from '../../contract'

/** A valid analytics event for tests. */
export function fakeEvent(patch: Partial<AnalyticsEvent> = {}): AnalyticsEvent {
  return {
    id: 'event-1',
    name: 'favorite_added',
    time: 1_000,
    visitorId: 'visitor-1',
    visitId: 'visit-1',
    context: { page: 'home', isSignedIn: true },
    props: { showId: 1, source: 'card' },
    ...patch,
  }
}
