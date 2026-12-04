import { Hono } from 'hono'

import { type FlagsStore, listFlags } from './tasks/listFlags'
import { parseFlagChanges } from './tasks/parseFlagChanges'
import { setFlags } from './tasks/setFlags'

import type { ApiError, FeatureFlags } from './contract'

export type FlagsDeps = {
  flags: FlagsStore
}

/** `/flags`: feature flags, read by the client when it starts. HTTP only. */
export function flagsRoutes({ flags }: FlagsDeps) {
  const routes = new Hono()

  // A flag can change at any moment, so never reuse a stored copy.
  routes.use('*', async (c, next) => {
    await next()
    c.header('Cache-Control', 'no-store')
  })

  routes.get('/', async (c) => {
    return c.json((await listFlags(flags)) satisfies FeatureFlags)
  })

  // A GET on purpose, so a flag can be switched from the address bar.
  routes.get('/set', async (c) => {
    const changes = parseFlagChanges(c.req.query())
    if (!changes.ok) {
      return c.json({ error: changes.error } satisfies ApiError, 400)
    }
    return c.json((await setFlags(changes.value, flags)) satisfies FeatureFlags)
  })

  return routes
}
