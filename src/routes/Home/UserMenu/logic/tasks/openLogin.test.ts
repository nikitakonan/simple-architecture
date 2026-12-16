import { openLogin } from './openLogin'

import { track } from '~/libs/analytics/adapters'

describe('openLogin', () => {
  it('opens the login route', () => {
    const navigate = vi.fn()

    openLogin(navigate)

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/login')
    expect(track).toHaveBeenCalledExactlyOnceWith('login_opened')
  })
})
