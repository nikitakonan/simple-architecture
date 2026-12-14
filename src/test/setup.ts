import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

import { favoritesStore } from '~/stores/favoritesStore'
import { navigationStore } from '~/stores/navigationStore'
import { sessionStore } from '~/stores/sessionStore'

import { track, trackPage } from '~/libs/analytics/adapters'
import { clearToast } from '~/libs/toast/adapters'

// No test sends analytics; a test can still check what was tracked. The
// factory matters: loading the real adapter here would also load the real
// API modules, and tests could no longer mock them.
vi.mock('~/libs/analytics/adapters', () => ({
  startAnalytics: vi.fn(),
  track: vi.fn(),
  trackPage: vi.fn(),
}))

afterEach(() => {
  cleanup()
  // The stores are app-wide singletons: give every test an empty database.
  favoritesStore.setState(favoritesStore.getInitialState(), true)
  clearToast()
  vi.mocked(track).mockClear()
  vi.mocked(trackPage).mockClear()
  sessionStore.setState(sessionStore.getInitialState(), true)
  navigationStore.setState(navigationStore.getInitialState(), true)
})
