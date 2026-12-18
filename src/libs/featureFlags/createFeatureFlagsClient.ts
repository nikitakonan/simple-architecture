import { createStore } from 'zustand/vanilla'

import { startPolling } from './startPolling'
import type {
  FeatureFlagsClient,
  FeatureFlagsClientOptions,
  FlagValues,
} from './types'

const DEFAULT_POLL_INTERVAL_MS = 30_000

type ClientState = {
  flags: FlagValues
  /** The first load has ended, whether it worked or not. */
  ready: boolean
}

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
  const store = createStore<ClientState>()(() => ({
    flags: { ...fallback },
    ready: false,
  }))

  // Every flag the source has, over the fallback; non-booleans are skipped.
  const refresh = async (signal: AbortSignal) => {
    let loaded: Record<string, unknown>
    try {
      loaded = await load(signal)
    } catch (error) {
      // A failed first load still settles: the fallback is the answer.
      if (!signal.aborted) store.setState({ ready: true })
      throw error
    }
    if (signal.aborted) return
    const flags = { ...fallback }
    for (const [name, value] of Object.entries(loaded)) {
      if (typeof value === 'boolean') flags[name] = value
    }
    store.setState({ flags, ready: true }, true)
  }

  return {
    isEnabled: (name) => store.getState().flags[name] ?? false,
    isReady: () => store.getState().ready,
    subscribe: (listener) => store.subscribe(listener),
    start: () => startPolling({ refresh, intervalMs: pollIntervalMs, onError }),
  }
}
