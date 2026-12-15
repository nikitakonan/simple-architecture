import { describe, expect, it } from 'vitest'

import { fakeEvent } from './tasks/testing/fakeEvent'

import { ORIGIN, setup } from './eventsRoutes.testUtils'

const BATCH = JSON.stringify({ events: [fakeEvent()] })
const STORED = { ...fakeEvent(), receivedAt: 5_000, userEmail: null }

describe('/events', () => {
  it('stores a batch and answers 204', async () => {
    const { events, send } = setup()

    expect((await send(BATCH)).status).toBe(204)
    expect(await events.list()).toEqual([STORED])
  })

  it('stores whose events they are by the session cookie', async () => {
    const { events, send, logIn } = setup()

    await send(BATCH, { cookie: await logIn('ann@example.com') })

    expect(await events.list()).toEqual([
      { ...STORED, userEmail: 'ann@example.com' },
    ])
  })

  it.each([
    ['not JSON', 'hello', ORIGIN, 400],
    ['too large', 'x'.repeat(64 * 1024 + 1), ORIGIN, 413],
    ['from another site', BATCH, 'https://evil.example', 403],
  ])('refuses a batch that is %s', async (_, body, origin, status) => {
    const { events, send } = setup()

    expect((await send(body, { origin })).status).toBe(status)
    expect(await events.list()).toEqual([])
  })

  it('lists the events when reading is switched on', async () => {
    const { request, send } = setup({ EVENTS_READABLE: 'true' })
    await send(BATCH)

    const response = await request('/events')

    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await response.json()).toEqual({ events: [STORED] })
  })

  it('hides the events otherwise', async () => {
    const { request, send } = setup()
    await send(BATCH)

    expect((await request('/events')).status).toBe(404)
  })
})
