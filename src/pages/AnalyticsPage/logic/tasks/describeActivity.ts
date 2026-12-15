import type { ActivitySummary } from '~/api/types'

import { formatCount } from '../utils/formatCount'
import { formatTime } from '../utils/formatTime'

/** `3 events · 2 visits · last 14 Dec, 18:02`, for the list of users. */
export function describeActivity(summary: ActivitySummary): string {
  if (summary.eventCount === 0 || summary.lastSeenAt === null) {
    return 'No events yet'
  }
  return [
    formatCount(summary.eventCount, 'event'),
    formatCount(summary.visitCount, 'visit'),
    `last ${formatTime(summary.lastSeenAt)}`,
  ].join(' · ')
}
