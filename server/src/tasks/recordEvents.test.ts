import { expect, it, vi } from 'vitest'

import { recordEvents } from './recordEvents'
import { fakeEvent } from './testing/fakeEvent'

const deps = () => ({
  events: { add: vi.fn(), list: vi.fn() },
  now: () => 5_000,
})

it('stores the events with the time they arrived and the user', async () => {
  const { events, now } = deps()

  await recordEvents(
    [fakeEvent({ id: 'a' }), fakeEvent({ id: 'b' })],
    'ann@example.com',
    { events, now },
  )

  expect(events.add).toHaveBeenCalledExactlyOnceWith([
    {
      ...fakeEvent({ id: 'a' }),
      receivedAt: 5_000,
      userEmail: 'ann@example.com',
    },
    {
      ...fakeEvent({ id: 'b' }),
      receivedAt: 5_000,
      userEmail: 'ann@example.com',
    },
  ])
})

it('keeps an event anonymous without a session', async () => {
  const { events, now } = deps()

  await recordEvents([fakeEvent()], null, { events, now })

  expect(events.add.mock.lastCall?.[0][0].userEmail).toBeNull()
})

it('keeps a guest’s event anonymous when a session started since', async () => {
  const { events, now } = deps()
  const guestEvent = fakeEvent({ context: { isSignedIn: false } })

  await recordEvents([guestEvent], 'ann@example.com', { events, now })

  expect(events.add.mock.lastCall?.[0][0].userEmail).toBeNull()
})
