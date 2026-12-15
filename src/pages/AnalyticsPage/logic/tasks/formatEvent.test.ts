import type { RecordedEvent } from '~/api/types'

import { formatEvent } from './formatEvent'

import { formatTime } from '../utils/formatTime'

const event = (patch: Partial<RecordedEvent> = {}): RecordedEvent => ({
  id: 'e1',
  name: 'favorite_added',
  time: 1_000,
  visitorId: 'v',
  visitId: 'v1',
  context: { page: 'home' },
  props: { showId: 42, source: 'card' },
  receivedAt: 2_000,
  userEmail: null,
  ...patch,
})

describe('formatEvent', () => {
  it('reads like a sentence with its details', () => {
    expect(formatEvent(event())).toEqual({
      id: 'e1',
      title: 'Favorite added',
      name: 'favorite_added',
      time: formatTime(1_000, { seconds: true }),
      page: 'home',
      details: ['showId: 42', 'source: card'],
      isProblem: false,
    })
  })

  it('marks errors and failures, without the stack', () => {
    const error = formatEvent(
      event({
        name: 'exception_thrown',
        props: { message: 'Boom', stack: '…' },
      }),
    )

    expect(error.isProblem).toBe(true)
    expect(error.details).toEqual(['message: Boom'])
    expect(formatEvent(event({ name: 'search_failed' })).isProblem).toBe(true)
  })

  it('has no page when the context has none', () => {
    expect(formatEvent(event({ context: {} })).page).toBeNull()
  })
})
