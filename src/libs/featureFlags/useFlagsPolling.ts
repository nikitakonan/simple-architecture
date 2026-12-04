import { useEffect } from 'react'

import type { FeatureFlagsClient } from './types'

/** Polls `flags` while the calling component is mounted. */
export function useFlagsPolling(flags: FeatureFlagsClient): void {
  useEffect(() => flags.start(), [flags])
}
