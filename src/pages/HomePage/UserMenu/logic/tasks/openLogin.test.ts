import { navigationStore } from '~/stores/navigationStore'

import { openLogin } from './openLogin'

import { track } from '~/libs/analytics/adapters'

describe('openLogin', () => {
  it('opens the login page', () => {
    openLogin()

    expect(navigationStore.getState().page).toBe('login')
    expect(track).toHaveBeenCalledExactlyOnceWith('login_opened')
  })
})
