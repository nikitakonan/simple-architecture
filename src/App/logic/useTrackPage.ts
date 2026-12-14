import { useEffect } from 'react'

import type { Page } from '~/stores/types'

import { trackPage } from '~/libs/analytics/adapters'

/** Tells analytics which page is on screen. */
export function useTrackPage(page: Page): void {
  useEffect(() => trackPage(page), [page])
}
