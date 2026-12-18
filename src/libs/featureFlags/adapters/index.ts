import { fetchFlags } from '~/api/flags'

import {
  createFeatureFlagsClient,
  useFlag as useClientFlag,
  useFlagsReady as useClientFlagsReady,
  useFlagsPolling,
} from '../index'

// The adapter: the one place where this app meets the lib. It wires the
// app's API in and gives the app its own interface, so the lib (or a
// vendor SDK in its place) can change without touching the rest of the app.

const client = createFeatureFlagsClient({
  load: async (signal) => (await fetchFlags(signal)).flags,
  pollIntervalMs: 30_000,
  onError: (error) => console.warn('Could not load the feature flags.', error),
})

/** The value of a feature flag; re-renders when it changes. */
export function useFlag(name: string): boolean {
  return useClientFlag(client, name)
}

/** Polls the flags while the calling component (the app's root) is mounted. */
export function useFeatureFlagsPolling(): void {
  useFlagsPolling(client)
}

/**
 * Whether the flags have loaded once (or failed to): until then an off flag
 * may just be not loaded yet, so a route behind a flag waits for this.
 */
export function useFlagsReady(): boolean {
  return useClientFlagsReady(client)
}

/** The value of a feature flag outside React, for tasks. */
export function isFlagEnabled(name: string): boolean {
  return client.isEnabled(name)
}
