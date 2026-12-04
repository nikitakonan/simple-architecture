import { vi } from 'vitest'

import { createApp } from './app'
import { AUTH_DEPS } from './authRoutes.testUtils'
import type { FeatureFlags } from './contract'
import { createMemoryFlags } from './flags/memoryFlags'

// Shared setup of the /flags route tests: a real app with real flags.

export const ORIGIN = 'http://localhost:5173'

export function setup(initial: Record<string, boolean> = {}) {
  const app = createApp({
    search: vi.fn(),
    favorites: { forUser: vi.fn() },
    lookupShow: vi.fn(),
    ...AUTH_DEPS,
    flags: createMemoryFlags(initial),
  })
  return (path: string, init: RequestInit = {}) =>
    app.request(path, init, { ALLOWED_ORIGINS: ORIGIN })
}

export const flagsOf = async (response: Response) =>
  ((await response.json()) as FeatureFlags).flags
