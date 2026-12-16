import { useLocation } from 'react-router'

import { useLoadSession } from './useLoadSession'
import { useTrackPage } from './useTrackPage'

import { useFeatureFlagsPolling } from '~/libs/featureFlags/adapters'
import { getPage } from '~/utils/paths'

export function usePresenter(): void {
  // Search works for guests too, so routes don't wait for the session check.
  useLoadSession()
  // Polls the flags while the app is open, so a switch needs no reload.
  useFeatureFlagsPolling()
  useTrackPage(getPage(useLocation().pathname))
}
