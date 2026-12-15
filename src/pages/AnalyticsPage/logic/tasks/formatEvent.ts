import type { RecordedEvent } from '~/api/types'

import { formatTime } from '../utils/formatTime'

export type EventItem = {
  id: string
  /** `favorite_added` reads as `Favorite added`. */
  title: string
  name: string
  time: string
  page: string | null
  /** The event's details, like `showId: 42`. */
  details: string[]
  /** An error or a failed action, to stand out in the list. */
  isProblem: boolean
}

// A stack is long and only useful with the source maps.
const HIDDEN_PROPS = new Set(['stack'])

/** One event of a history, ready to show. */
export function formatEvent(event: RecordedEvent): EventItem {
  const title = event.name.replaceAll('_', ' ')
  const { page } = event.context
  return {
    id: event.id,
    title: title.charAt(0).toUpperCase() + title.slice(1),
    name: event.name,
    time: formatTime(event.time, { seconds: true }),
    page: typeof page === 'string' ? page : null,
    details: Object.entries(event.props)
      .filter(([key]) => !HIDDEN_PROPS.has(key))
      .map(([key, value]) => `${key}: ${value === '' ? '—' : String(value)}`),
    isProblem:
      event.name === 'exception_thrown' || event.name.endsWith('_failed'),
  }
}
