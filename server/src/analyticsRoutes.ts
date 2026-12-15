import { Hono } from 'hono'

import { listHistory } from './tasks/listHistory'
import type { EventsStore } from './tasks/recordEvents'
import { summarizeUsers } from './tasks/summarizeUsers'

import type { AnalyticsHistory, AnalyticsUsers } from './contract'

export type AnalyticsDeps = {
  events: EventsStore
}

/**
 * `/analytics`: the collected events by user, for the analytics page. HTTP
 * only. Like the feature flags admin, it is open to anyone with the link.
 */
export function analyticsRoutes({ events }: AnalyticsDeps) {
  const routes = new Hono()

  // New events arrive all the time, so never reuse a stored copy.
  routes.use('*', async (c, next) => {
    await next()
    c.header('Cache-Control', 'no-store')
  })

  routes.get('/users', async (c) => {
    return c.json((await summarizeUsers({ events })) satisfies AnalyticsUsers)
  })

  routes.get('/users/:email/events', async (c) => {
    const email = c.req.param('email').toLowerCase()
    const body = await listHistory(email, { events })
    return c.json(body satisfies AnalyticsHistory)
  })

  routes.get('/anonymous/events', async (c) => {
    const body = await listHistory(null, { events })
    return c.json(body satisfies AnalyticsHistory)
  })

  return routes
}
