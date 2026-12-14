import { useCurrentPage } from './useCurrentPage'
import { useLoadSession } from './useLoadSession'
import { useTrackPage } from './useTrackPage'

import { useFeatureFlagsPolling } from '~/libs/featureFlags/adapters'

export function usePresenter() {
  // Search works for guests too, so pages don't wait for the session check.
  useLoadSession()
  // Polls the flags while the app is open, so a switch needs no reload.
  useFeatureFlagsPolling()
  const page = useCurrentPage()
  useTrackPage(page)
  return { page }
}
