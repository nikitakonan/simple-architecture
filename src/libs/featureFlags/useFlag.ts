import { useSyncExternalStore } from 'react'

import type { FeatureFlagsClient } from './types'

/** The value of one flag; re-renders only when that flag changes. */
export function useFlag(flags: FeatureFlagsClient, name: string): boolean {
  return useSyncExternalStore(flags.subscribe, () => flags.isEnabled(name))
}
