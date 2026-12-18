import { sessionStore } from '~/stores/sessionStore'

import { LOG_IN_ERROR, logIn } from './logIn'

import { track } from '~/libs/analytics/adapters'
import { getToast } from '~/libs/toast/adapters'

const ann = { email: 'ann@example.com' }

describe('logIn', () => {
  const navigate = vi.fn()
  afterEach(() => navigate.mockClear())

  it('stores the user, opens the home route and says so', async () => {
    const api = { logIn: vi.fn().mockResolvedValue({ user: ann }) }

    await expect(logIn(' ann@example.com ', api, navigate)).resolves.toBeNull()

    expect(api.logIn).toHaveBeenCalledWith('ann@example.com')
    expect(sessionStore.getState()).toEqual({ status: 'ready', user: ann })
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/', { replace: true })
    expect(getToast()?.text).toBe('Signed in as ann@example.com')
    expect(track).toHaveBeenCalledExactlyOnceWith('login_succeeded')
  })

  it('goes back to the page that asked for a session', async () => {
    const api = { logIn: vi.fn().mockResolvedValue({ user: ann }) }

    await logIn('ann@example.com', api, navigate, '/buy/theater')

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/buy/theater', {
      replace: true,
    })
  })

  it('returns an error and stays on the route when it fails', async () => {
    const api = { logIn: vi.fn().mockRejectedValue(new Error('down')) }

    await expect(logIn('ann@example.com', api, navigate)).resolves.toBe(
      LOG_IN_ERROR,
    )

    expect(sessionStore.getState().user).toBeNull()
    expect(navigate).not.toHaveBeenCalled()
    expect(track).toHaveBeenCalledExactlyOnceWith('login_failed', {
      reason: 'request_failed',
    })
  })
})
