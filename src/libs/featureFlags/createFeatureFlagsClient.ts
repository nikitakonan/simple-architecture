import { createStore } from 'zustand/vanilla'

import { startPolling } from './startPolling'
import type {
  FeatureFlagsClient,
  FeatureFlagsClientOptions,
  FlagValues,
} from './types'

const DEFAULT_POLL_INTERVAL_MS = 30_000

/**
 * Connects an app to its feature flags: one client per app, made at module
 * level. Until the first load, and while loading fails, the flags are the
 * fallback (or the last loaded values).
 */
export function createFeatureFlagsClient({
  load,
  fallback = {},
  pollIntervalMs = DEFAULT_POLL_INTERVAL_MS,
  onError = () => {},
}: FeatureFlagsClientOptions): FeatureFlagsClient {
  const store = createStore<FlagValues>()(() => ({ ...fallback }))

  // Every flag the source has, over the fallback; non-booleans are skipped.
  const refresh = async (signal: AbortSignal) => {
    const loaded = await load(signal)
    if (signal.aborted) return
    const flags = { ...fallback }
    for (const [name, value] of Object.entries(loaded)) {
      if (typeof value === 'boolean') flags[name] = value
    }
    store.setState(flags, true)
  }

  return {
    isEnabled: (name) => store.getState()[name] ?? false,
    subscribe: (listener) => store.subscribe(listener),
    start: () => startPolling({ refresh, intervalMs: pollIntervalMs, onError }),
  }
}
