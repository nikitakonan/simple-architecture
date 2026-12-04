import type { FlagsStore } from '../tasks/listFlags'

/**
 * Feature flags kept in a `Map` of flag name → enabled, plus a version that
 * goes up with every change, behind an async API so it can be swapped for a
 * real database (KV, D1) without touching the tasks. It lives as long as the
 * Worker instance does: a cold start, a deploy, or another instance starts
 * again from `initial` at version 1.
 */
export function createMemoryFlags(
  initial: Record<string, boolean> = {},
): FlagsStore {
  const flags = new Map(Object.entries(initial))
  let version = 1

  return {
    async read() {
      // A copy, so callers can't change the stored flags by accident.
      return { version, flags: new Map(flags) }
    },
    async set(name, enabled) {
      if (flags.get(name) === enabled) return
      flags.set(name, enabled)
      version += 1
    },
  }
}
