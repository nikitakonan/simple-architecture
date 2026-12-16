import { leaveLogin } from './leaveLogin'

import { track } from '~/libs/analytics/adapters'

it('goes back to the home route and records giving up', () => {
  const navigate = vi.fn()

  leaveLogin(navigate)

  expect(navigate).toHaveBeenCalledExactlyOnceWith('/')
  expect(track).toHaveBeenCalledExactlyOnceWith('login_abandoned')
})
