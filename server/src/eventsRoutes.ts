import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { getCookie } from 'hono/cookie'

import { findSession } from './tasks/findSession'
import { parseEvents } from './tasks/parseEvents'
import { type RecordEventsDeps, recordEvents } from './tasks/recordEvents'
import type { SessionStore } from './tasks/startSession'

import { SESSION_COOKIE } from './authRoutes'
import type { ApiError } from './contract'

export type EventsDeps = RecordEventsDeps & { sessions: SessionStore }

type EventsEnv = { Bindings: { EVENTS_READABLE?: string } }

/** `navigator.sendBeacon` can't send more than this either. */
const MAX_BODY_BYTES = 64 * 1024

/**
 * `/events`: analytics events from the client. HTTP only. A beacon always
 * sends the session cookie, which says whose events they are: the client
 * itself never sends an email.
 */
export function eventsRoutes({ events, now, sessions }: EventsDeps) {
  const routes = new Hono<EventsEnv>()

  // The body is JSON sent as `text/plain`, which needs no CORS preflight.
  routes.post(
    '/',
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: (c) =>
        c.json({ error: 'The batch is too large.' } satisfies ApiError, 413),
    }),
    async (c) => {
      const body: unknown = await c.req.json().catch(() => null)
      const batch = parseEvents(body)
      if (!batch.ok) {
        return c.json({ error: batch.error } satisfies ApiError, 400)
      }
      const id = getCookie(c, SESSION_COOKIE)
      const user = await findSession(id, { sessions, now })
      await recordEvents(batch.value, user?.email ?? null, { events, now })
      return c.body(null, 204)
    },
  )

  // Every raw event, for checking them during development. The analytics page
  // reads them by user from `/analytics` instead.
  routes.get('/', async (c) => {
    if (c.env?.EVENTS_READABLE !== 'true') return c.notFound()
    c.header('Cache-Control', 'no-store')
    return c.json({ events: await events.list() })
  })

  return routes
}
