import { getProfileRedirect } from './getProfileRedirect'

describe('getProfileRedirect', () => {
  it('waits while the session is still being checked', () => {
    expect(
      getProfileRedirect({ isChecking: true, isSignedIn: false, tab: null }),
    ).toBeNull()
  })

  it('sends a guest to sign in, returning to the tab', () => {
    expect(
      getProfileRedirect({
        isChecking: false,
        isSignedIn: false,
        tab: 'favorites',
      }),
    ).toEqual({
      to: '/login',
      state: { returnTo: '/profile/favorites' },
    })
  })

  it('folds a bare profile page onto the tickets tab', () => {
    expect(
      getProfileRedirect({ isChecking: false, isSignedIn: true, tab: null }),
    ).toEqual({ to: '/profile/tickets' })
  })

  it('lets a signed-in user stay on a real tab', () => {
    expect(
      getProfileRedirect({
        isChecking: false,
        isSignedIn: true,
        tab: 'tickets',
      }),
    ).toBeNull()
  })
})
