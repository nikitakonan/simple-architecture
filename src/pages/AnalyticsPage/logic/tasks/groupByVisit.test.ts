import type { RecordedEvent } from '~/api/types'

import { groupByVisit } from './groupByVisit'

const event = (id: string, visitId: string) =>
  ({
    id,
    name: 'search_cleared',
    time: 1_000,
    visitorId: 'v',
    visitId,
    context: {},
    props: {},
    receivedAt: 1_000,
    userEmail: null,
  }) satisfies RecordedEvent

it('puts the latest visit first and its events in the order they happened', () => {
  // The server sends the newest first; two tabs can interleave.
  const history = [
    event('4', 'b'),
    event('3', 'a'),
    event('2', 'b'),
    event('1', 'a'),
  ]

  expect(groupByVisit(history).map((visit) => visit.map((e) => e.id))).toEqual([
    ['2', '4'],
    ['1', '3'],
  ])
})

it('has no visits for an empty history', () => {
  expect(groupByVisit([])).toEqual([])
})
