import type { RecordedEvent } from '~/api/types'

import { formatEvent } from './formatEvent'

import { formatClock } from '../utils/formatTime'

const event = (patch: Partial<RecordedEvent> = {}): RecordedEvent => ({
  id: 'e1',
  name: 'favorite_added',
  time: 1_000,
  visitorId: 'v',
  visitId: 'v1',
  context: { page: 'home' },
  props: { showId: 42, showName: 'Fargo', source: 'card' },
  receivedAt: 2_000,
  userEmail: null,
  ...patch,
})

describe('formatEvent', () => {
  it('reads like a sentence with its details', () => {
    expect(formatEvent(event())).toEqual({
      id: 'e1',
      text: 'Added “Fargo” to favorites',
      name: 'favorite_added',
      time: formatClock(1_000),
      details: ['from the show card'],
      kind: 'favorites',
      isMinor: false,
      isProblem: false,
    })
  })

  it('marks errors and failures', () => {
    expect(formatEvent(event({ name: 'exception_thrown' })).isProblem).toBe(
      true,
    )
    expect(formatEvent(event({ name: 'search_failed' })).isProblem).toBe(true)
  })
})
