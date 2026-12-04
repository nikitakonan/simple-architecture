import { useCurrentPage } from './useCurrentPage'
import { useLoadSession } from './useLoadSession'

import { useFeatureFlagsPolling } from '~/libs/featureFlags/adapters'

export function usePresenter() {
  // Search works for guests too, so pages don't wait for the session check.
  useLoadSession()
  // Polls the flags while the app is open, so a switch needs no reload.
  useFeatureFlagsPolling()
  return { page: useCurrentPage() }
}
