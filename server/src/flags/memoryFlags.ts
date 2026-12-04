import type { FlagsStore } from '../tasks/listFlags'

/**
 * Feature flags kept in a `Map` of flag name → enabled, behind an async API
 * so it can be swapped for a real database (KV, D1) without touching the
 * tasks. It lives as long as the Worker instance does: a cold start, a
 * deploy, or another instance starts again from `initial`.
 */
export function createMemoryFlags(
  initial: Record<string, boolean> = {},
): FlagsStore {
  const flags = new Map(Object.entries(initial))

  return {
    async list() {
      // A copy, so callers can't change the stored flags by accident.
      return new Map(flags)
    },
    async set(name, enabled) {
      flags.set(name, enabled)
    },
  }
}
