import { describe, expect, it } from 'vitest'

import { fakeEvent } from '../tasks/testing/fakeEvent'

import { createMemoryEvents } from './memoryEvents'

const stored = (id: string) => ({ ...fakeEvent({ id }), receivedAt: 1 })

describe('createMemoryEvents', () => {
  it('keeps events in the order they were added', async () => {
    const events = createMemoryEvents({ maxEvents: 10 })

    await events.add([stored('a'), stored('b')])
    await events.add([stored('c')])

    expect((await events.list()).map(({ id }) => id)).toEqual(['a', 'b', 'c'])
  })

  it('drops the oldest events when it is full', async () => {
    const events = createMemoryEvents({ maxEvents: 2 })

    await events.add([stored('a'), stored('b')])
    await events.add([stored('c')])

    expect((await events.list()).map(({ id }) => id)).toEqual(['b', 'c'])
  })

  it('returns copies, like a database would', async () => {
    const events = createMemoryEvents({ maxEvents: 10 })
    await events.add([stored('a')])

    const [first] = await events.list()
    if (first) first.props.showId = 999

    expect(await events.list()).toEqual([stored('a')])
  })
})
