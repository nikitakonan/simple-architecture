import type { RecordedEvent } from '~/api/types'

import { type EventItem, formatEvent } from './formatEvent'

import { formatCount } from '../utils/formatCount'
import { formatClock, formatDay } from '../utils/formatTime'
import { listDetails } from '../utils/listDetails'

export type VisitItem = {
  id: string
  /** `14 Dec, 18:02–18:15`. */
  when: string
  /** `12 actions · 1 problem`: the minor events aren't counted. */
  summary: string
  events: EventItem[]
}

function describeTime(from: number, to: number): string {
  const start = `${formatDay(from)}, ${formatClock(from, { seconds: false })}`
  const endClock = formatClock(to, { seconds: false })
  if (formatDay(from) !== formatDay(to)) {
    return `${start} – ${formatDay(to)}, ${endClock}`
  }
  const startClock = formatClock(from, { seconds: false })
  return startClock === endClock ? start : `${start}–${endClock}`
}

/** One visit of a history, its events the oldest first, ready to show. */
export function formatVisit(events: RecordedEvent[]): VisitItem {
  const items = events.map(formatEvent)
  const actions = items.filter((item) => !item.isMinor).length
  const problems = items.filter((item) => item.isProblem).length
  const times = events.map((event) => event.time)
  return {
    id: events[0]?.visitId ?? '',
    when: describeTime(Math.min(...times), Math.max(...times)),
    summary: listDetails(
      formatCount(actions, 'action'),
      problems > 0 && formatCount(problems, 'problem'),
    ).join(' · '),
    events: items,
  }
}
