import { vi } from 'vitest'

import { createApp } from './app'
import { AUTH_DEPS, TICKETS_DEPS } from './authRoutes.testUtils'
import { createMemoryEvents } from './events/memoryEvents'
import { createMemoryFlags } from './flags/memoryFlags'
import { createMemorySessions } from './sessions/memorySessions'

// Shared setup of the /events and /analytics route tests: a real app with
// real sessions and events.

export const ORIGIN = 'http://localhost:5173'

export function setup(env: { EVENTS_READABLE?: string } = {}) {
  const events = createMemoryEvents({ maxEvents: 10 })
  const app = createApp({
    search: vi.fn(),
    favorites: { forUser: vi.fn() },
    lookupShow: vi.fn(),
    ...AUTH_DEPS,
    ...TICKETS_DEPS,
    sessions: createMemorySessions(),
    now: () => 5_000,
    flags: createMemoryFlags(),
    events,
  })
  const request = (path: string, init?: RequestInit) =>
    app.request(path, init, { ALLOWED_ORIGINS: ORIGIN, ...env })
  /** What `navigator.sendBeacon(url, text)` sends, with the cookie if any. */
  const send = (body: string, { origin = ORIGIN, cookie = '' } = {}) =>
    request('/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
        Origin: origin,
        ...(cookie && { Cookie: cookie }),
      },
      body,
    })
  /** Signs `email` in and returns its session cookie. */
  const logIn = async (email: string) => {
    const response = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
      body: JSON.stringify({ email }),
    })
    return (response.headers.get('Set-Cookie') ?? '').split(';')[0]
  }
  return { events, request, send, logIn }
}
