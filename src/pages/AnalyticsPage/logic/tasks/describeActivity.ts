import type { ActivitySummary } from '~/api/types'

import { formatTime } from '../utils/formatTime'

function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

/** `3 events · 2 visits · last 14 Dec, 18:02`, for the list of users. */
export function describeActivity(summary: ActivitySummary): string {
  if (summary.eventCount === 0 || summary.lastSeenAt === null) {
    return 'No events yet'
  }
  return [
    count(summary.eventCount, 'event'),
    count(summary.visitCount, 'visit'),
    `last ${formatTime(summary.lastSeenAt)}`,
  ].join(' · ')
}
