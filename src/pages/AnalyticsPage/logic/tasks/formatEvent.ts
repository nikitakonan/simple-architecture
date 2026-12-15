import type { RecordedEvent } from '~/api/types'

import { describeEvent, type EventDescription } from './describeEvent'

import { formatClock } from '../utils/formatTime'

export type EventItem = EventDescription & {
  id: string
  /** The technical name, like `favorite_added`, for whoever reads the code. */
  name: string
  /** `18:02:09`: the day is in the visit's header. */
  time: string
  /** An error or a failed action, to stand out in the list. */
  isProblem: boolean
}

/** One event of a history, ready to show. */
export function formatEvent(event: RecordedEvent): EventItem {
  return {
    ...describeEvent(event.name, event.props),
    id: event.id,
    name: event.name,
    time: formatClock(event.time),
    isProblem:
      event.name === 'exception_thrown' || event.name.endsWith('_failed'),
  }
}
