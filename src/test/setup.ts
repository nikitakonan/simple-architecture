import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

import { favoritesStore } from '~/stores/favoritesStore'
import { navigationStore } from '~/stores/navigationStore'
import { sessionStore } from '~/stores/sessionStore'

import { clearToast } from '~/libs/toast/adapters'

afterEach(() => {
  cleanup()
  // The stores are app-wide singletons: give every test an empty database.
  favoritesStore.setState(favoritesStore.getInitialState(), true)
  clearToast()
  sessionStore.setState(sessionStore.getInitialState(), true)
  navigationStore.setState(navigationStore.getInitialState(), true)
})
