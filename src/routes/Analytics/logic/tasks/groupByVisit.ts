import type { RecordedEvent } from '~/api/types'

/**
 * Splits a history (the newest first, as the server sends it) into visits:
 * the latest visit first, and the events of each in the order they happened,
 * so a visit reads from top to bottom. Two tabs open at once are two visits.
 */
export function groupByVisit(events: RecordedEvent[]): RecordedEvent[][] {
  const visits = new Map<string, RecordedEvent[]>()
  for (const event of events) {
    const visit = visits.get(event.visitId)
    if (visit) visit.push(event)
    else visits.set(event.visitId, [event])
  }
  return [...visits.values()].map((visit) => visit.reverse())
}
