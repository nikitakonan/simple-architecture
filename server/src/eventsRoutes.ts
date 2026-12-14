import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { parseEvents } from './tasks/parseEvents'
import { type RecordEventsDeps, recordEvents } from './tasks/recordEvents'

import type { ApiError } from './contract'

export type EventsDeps = RecordEventsDeps

type EventsEnv = { Bindings: { EVENTS_READABLE?: string } }

/** `navigator.sendBeacon` can't send more than this either. */
const MAX_BODY_BYTES = 64 * 1024

/**
 * `/events`: analytics events from the client. HTTP only. A beacon always
 * sends the session cookie; nothing here reads it, so events stay anonymous.
 */
export function eventsRoutes({ events, now }: EventsDeps) {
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
      await recordEvents(batch.value, { events, now })
      return c.body(null, 204)
    },
  )

  // For checking events during development. Searches are people's own words,
  // so the deployed API keeps this closed.
  routes.get('/', async (c) => {
    if (c.env?.EVENTS_READABLE !== 'true') return c.notFound()
    c.header('Cache-Control', 'no-store')
    return c.json({ events: await events.list() })
  })

  return routes
}
