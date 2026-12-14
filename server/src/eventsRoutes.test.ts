import { describe, expect, it, vi } from 'vitest'

import { fakeEvent } from './tasks/testing/fakeEvent'

import { createApp } from './app'
import { AUTH_DEPS } from './authRoutes.testUtils'
import { createMemoryEvents } from './events/memoryEvents'
import { createMemoryFlags } from './flags/memoryFlags'

const ORIGIN = 'http://localhost:5173'

function setup(env: { EVENTS_READABLE?: string } = {}) {
  const events = createMemoryEvents({ maxEvents: 10 })
  const app = createApp({
    search: vi.fn(),
    favorites: { forUser: vi.fn() },
    lookupShow: vi.fn(),
    ...AUTH_DEPS,
    now: () => 5_000,
    flags: createMemoryFlags(),
    events,
  })
  const request = (init?: RequestInit) =>
    app.request('/events', init, { ALLOWED_ORIGINS: ORIGIN, ...env })
  // What `navigator.sendBeacon(url, text)` sends.
  const send = (body: string, origin = ORIGIN) =>
    request({
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8', Origin: origin },
      body,
    })
  return { events, request, send }
}

const BATCH = JSON.stringify({ events: [fakeEvent()] })
const STORED = { ...fakeEvent(), receivedAt: 5_000 }

describe('/events', () => {
  it('stores a batch and answers 204', async () => {
    const { events, send } = setup()

    expect((await send(BATCH)).status).toBe(204)
    expect(await events.list()).toEqual([STORED])
  })

  it.each([
    ['not JSON', 'hello', ORIGIN, 400],
    ['too large', 'x'.repeat(64 * 1024 + 1), ORIGIN, 413],
    ['from another site', BATCH, 'https://evil.example', 403],
  ])('refuses a batch that is %s', async (_, body, origin, status) => {
    const { events, send } = setup()

    expect((await send(body, origin)).status).toBe(status)
    expect(await events.list()).toEqual([])
  })

  it('lists the events when reading is switched on', async () => {
    const { request, send } = setup({ EVENTS_READABLE: 'true' })
    await send(BATCH)

    const response = await request()

    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await response.json()).toEqual({ events: [STORED] })
  })

  it('hides the events otherwise', async () => {
    const { request, send } = setup()
    await send(BATCH)

    expect((await request()).status).toBe(404)
  })
})
