import { navigationStore } from '~/stores/navigationStore'

import { leaveLogin } from './leaveLogin'

import { track } from '~/libs/analytics/adapters'

it('goes back to the home page and records giving up', () => {
  navigationStore.setState({ page: 'login' })

  leaveLogin()

  expect(navigationStore.getState().page).toBe('home')
  expect(track).toHaveBeenCalledExactlyOnceWith('login_abandoned')
})
