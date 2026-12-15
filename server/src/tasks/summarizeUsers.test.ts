import { describe, expect, it } from 'vitest'

import { summarizeUsers } from './summarizeUsers'
import {
  fakeEventsStore,
  fakeRecordedEvent as recorded,
} from './testing/fakeRecordedEvent'

describe('summarizeUsers', () => {
  it('groups the events by user, the latest active first', async () => {
    const events = fakeEventsStore([
      recorded({ userEmail: 'ann@example.com', visitId: 'a1', receivedAt: 1 }),
      recorded({ userEmail: 'bob@example.com', visitId: 'b1', receivedAt: 2 }),
      recorded({ userEmail: 'ann@example.com', visitId: 'a2', receivedAt: 3 }),
      recorded({ userEmail: 'ann@example.com', visitId: 'a2', receivedAt: 4 }),
    ])

    const { users } = await summarizeUsers({ events })

    expect(users).toEqual([
      { email: 'ann@example.com', eventCount: 3, visitCount: 2, lastSeenAt: 4 },
      { email: 'bob@example.com', eventCount: 1, visitCount: 1, lastSeenAt: 2 },
    ])
  })

  it('puts everything done without signing in into one group', async () => {
    const events = fakeEventsStore([
      recorded({ visitId: 'v1', receivedAt: 1 }),
      recorded({ userEmail: 'ann@example.com', receivedAt: 2 }),
      recorded({ visitId: 'v2', receivedAt: 3 }),
    ])

    const { anonymous } = await summarizeUsers({ events })

    expect(anonymous).toEqual({ eventCount: 2, visitCount: 2, lastSeenAt: 3 })
  })

  it('has empty groups before any event', async () => {
    const events = fakeEventsStore([])

    expect(await summarizeUsers({ events })).toEqual({
      users: [],
      anonymous: { eventCount: 0, visitCount: 0, lastSeenAt: null },
    })
  })
})
