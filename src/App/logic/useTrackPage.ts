import { useEffect } from 'react'

import { trackPage } from '~/libs/analytics/adapters'
import type { Page } from '~/utils/paths'

/** Tells analytics which page is on screen. */
export function useTrackPage(page: Page): void {
  useEffect(() => trackPage(page), [page])
}
