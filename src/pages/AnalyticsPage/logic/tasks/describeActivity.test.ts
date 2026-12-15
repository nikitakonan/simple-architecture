import { describeActivity } from './describeActivity'

import { formatTime } from '../utils/formatTime'

describe('describeActivity', () => {
  it('counts the events and visits and says when the last came', () => {
    const summary = { eventCount: 3, visitCount: 1, lastSeenAt: 1_000 }

    expect(describeActivity(summary)).toBe(
      `3 events · 1 visit · last ${formatTime(1_000)}`,
    )
  })

  it('says when there is nothing', () => {
    const summary = { eventCount: 0, visitCount: 0, lastSeenAt: null }

    expect(describeActivity(summary)).toBe('No events yet')
  })
})
