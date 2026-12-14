import { expect, it, vi } from 'vitest'

import { recordEvents } from './recordEvents'
import { fakeEvent } from './testing/fakeEvent'

it('stores the events with the time they arrived', async () => {
  const events = { add: vi.fn(), list: vi.fn() }

  await recordEvents([fakeEvent({ id: 'a' }), fakeEvent({ id: 'b' })], {
    events,
    now: () => 5_000,
  })

  expect(events.add).toHaveBeenCalledExactlyOnceWith([
    { ...fakeEvent({ id: 'a' }), receivedAt: 5_000 },
    { ...fakeEvent({ id: 'b' }), receivedAt: 5_000 },
  ])
})
