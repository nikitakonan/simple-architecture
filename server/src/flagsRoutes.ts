import { Hono } from 'hono'

import { flagsEtag, isNotModified } from './tasks/flagsEtag'
import { type FlagsStore, listFlags } from './tasks/listFlags'
import { parseFlagChanges } from './tasks/parseFlagChanges'
import { setFlags } from './tasks/setFlags'

import type { ApiError, FeatureFlags } from './contract'

export type FlagsDeps = {
  flags: FlagsStore
}

/** `/flags`: feature flags, polled by the client. HTTP only. */
export function flagsRoutes({ flags }: FlagsDeps) {
  const routes = new Hono()

  // The ETag is the flags version, so polling costs a `304` with no body
  // until a flag changes. `no-cache` lets the browser keep the last copy but
  // makes it ask (`If-None-Match`) before every use.
  routes.get('/', async (c) => {
    const { version, body } = await listFlags(flags)
    const etag = flagsEtag(version)
    c.header('ETag', etag)
    c.header('Cache-Control', 'no-cache')
    if (isNotModified(c.req.header('If-None-Match'), etag)) {
      return c.body(null, 304)
    }
    return c.json(body satisfies FeatureFlags)
  })

  // A GET on purpose, so a flag can be switched from the address bar. It
  // changes data, so it must never be answered from a cache.
  routes.get('/set', async (c) => {
    c.header('Cache-Control', 'no-store')
    const changes = parseFlagChanges(c.req.query())
    if (!changes.ok) {
      return c.json({ error: changes.error } satisfies ApiError, 400)
    }
    const { version, body } = await setFlags(changes.value, flags)
    c.header('ETag', flagsEtag(version))
    return c.json(body satisfies FeatureFlags)
  })

  return routes
}
