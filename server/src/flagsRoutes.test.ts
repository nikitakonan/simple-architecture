import { describe, expect, it, vi } from 'vitest'

import { createApp } from './app'
import { AUTH_DEPS } from './authRoutes.testUtils'
import type { FeatureFlags } from './contract'
import { createMemoryFlags } from './flags/memoryFlags'

function setup(initial: Record<string, boolean> = {}) {
  const app = createApp({
    search: vi.fn(),
    favorites: { forUser: vi.fn() },
    lookupShow: vi.fn(),
    ...AUTH_DEPS,
    flags: createMemoryFlags(initial),
  })
  return (path: string) => app.request(path, {}, {})
}

const flagsOf = async (response: Response) =>
  ((await response.json()) as FeatureFlags).flags

describe('/flags', () => {
  it('lists every flag without caching', async () => {
    const get = setup({ newSearch: true, darkMode: false })

    const response = await get('/flags')

    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await flagsOf(response)).toEqual({
      darkMode: false,
      newSearch: true,
    })
  })

  it('switches flags with GET /flags/set and keeps the change', async () => {
    const get = setup({ newSearch: false })

    const response = await get('/flags/set?newSearch=true&darkMode=false')

    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await flagsOf(response)).toEqual({
      darkMode: false,
      newSearch: true,
    })
    expect(await flagsOf(await get('/flags'))).toEqual({
      darkMode: false,
      newSearch: true,
    })
  })

  it.each([
    ['/flags/set', 'Pass at least one flag, like ?name=true.'],
    ['/flags/set?newSearch=yes', 'Flag "newSearch" must be true or false.'],
  ])('refuses %s and changes nothing', async (path, error) => {
    const get = setup({ newSearch: false })

    const response = await get(path)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({ error })
    expect(await flagsOf(await get('/flags'))).toEqual({ newSearch: false })
  })
})
