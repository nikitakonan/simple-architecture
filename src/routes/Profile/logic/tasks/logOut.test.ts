import { sessionStore } from '~/stores/sessionStore'

import { LOG_OUT_DONE, LOG_OUT_ERROR, logOut } from './logOut'

import { track } from '~/libs/analytics/adapters'
import { getToast } from '~/libs/toast/adapters'

const ann = { email: 'ann@example.com' }

describe('logOut', () => {
  beforeEach(() => sessionStore.setState({ status: 'ready', user: ann }))

  it('forgets the user once the server has ended the session', async () => {
    const api = { logOut: vi.fn().mockResolvedValue({ user: null }) }

    await expect(logOut(api)).resolves.toBe(true)

    expect(sessionStore.getState().user).toBeNull()
    expect(getToast()?.text).toBe(LOG_OUT_DONE)
    expect(track).toHaveBeenCalledExactlyOnceWith('logged_out')
  })

  it('keeps the user signed in when the server fails', async () => {
    const api = { logOut: vi.fn().mockRejectedValue(new Error('down')) }

    await expect(logOut(api)).resolves.toBe(false)

    expect(sessionStore.getState().user).toEqual(ann)
    expect(getToast()?.text).toBe(LOG_OUT_ERROR)
    expect(track).not.toHaveBeenCalled()
  })
})
