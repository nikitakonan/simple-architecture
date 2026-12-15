import type { RecordedEvent } from '~/api/types'

import { formatVisit } from './formatVisit'

import { formatClock, formatDay } from '../utils/formatTime'

const START = new Date(2026, 11, 14, 18, 2).getTime()
const MINUTE = 60_000

const event = (id: string, name: string, time: number) =>
  ({
    id,
    name,
    time,
    visitorId: 'v',
    visitId: 'v1',
    context: {},
    props: {},
    receivedAt: time,
    userEmail: null,
  }) satisfies RecordedEvent

const clock = (ms: number) => formatClock(ms, { seconds: false })

describe('formatVisit', () => {
  it('says when the visit was and counts the actions and problems', () => {
    const visit = formatVisit([
      event('1', 'page_viewed', START),
      event('2', 'search_failed', START + MINUTE),
      event('3', 'logged_out', START + 13 * MINUTE),
    ])

    expect(visit.id).toBe('v1')
    expect(visit.when).toBe(
      `${formatDay(START)}, ${clock(START)}–${clock(START + 13 * MINUTE)}`,
    )
    expect(visit.summary).toBe('2 actions · 1 problem')
    expect(visit.events.map((e) => e.id)).toEqual(['1', '2', '3'])
  })

  it('shows one time for a short visit', () => {
    expect(formatVisit([event('1', 'logged_out', START)]).when).toBe(
      `${formatDay(START)}, ${clock(START)}`,
    )
  })

  it('names both days for a visit past midnight', () => {
    const end = START + 8 * 60 * MINUTE

    expect(
      formatVisit([event('1', 'logged_out', START), event('2', 'x', end)]).when,
    ).toBe(
      `${formatDay(START)}, ${clock(START)} – ${formatDay(end)}, ${clock(end)}`,
    )
  })
})
