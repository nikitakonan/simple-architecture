import { useSyncExternalStore } from 'react'

import type { FeatureFlagsClient } from './types'

/** Whether the first load of the flags has ended; re-renders when it does. */
export function useFlagsReady(flags: FeatureFlagsClient): boolean {
  return useSyncExternalStore(flags.subscribe, flags.isReady)
}
