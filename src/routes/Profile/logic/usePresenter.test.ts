import { act } from '@testing-library/react'

import type { Show } from '~/api/types'
import { favoritesStore } from '~/stores/favoritesStore'
import { sessionStore } from '~/stores/sessionStore'
import { logOut } from './tasks/logOut'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('./tasks/logOut')
vi.mock('~/hooks/useLoadFavorites', () => ({ useLoadFavorites: () => {} }))

function signIn() {
  sessionStore.setState({ status: 'ready', user: { email: 'ann@example.com' } })
}

describe('Profile usePresenter', () => {
  it('waits while the session is being checked', () => {
    // sessionStore starts as `checking` (reset in setup.ts).
    const { result } = renderHookWithRouter(() => usePresenter(), '/profile')

    expect(result.current.isChecking).toBe(true)
    expect(result.current.redirect).toBeNull()
  })

  it('sends a guest to sign in, returning to the tab', () => {
    sessionStore.setState({ status: 'ready', user: null })

    const { result } = renderHookWithRouter(
      () => usePresenter(),
      '/profile/favorites',
    )

    expect(result.current.redirect).toEqual({
      to: '/login',
      state: { returnTo: '/profile/favorites' },
    })
  })

  it('folds a bare profile page onto the tickets tab', () => {
    signIn()

    const { result } = renderHookWithRouter(() => usePresenter(), '/profile')

    expect(result.current.redirect).toEqual({ to: '/profile/tickets' })
  })

  it('shows the tab and email for a signed-in user', () => {
    signIn()

    const { result } = renderHookWithRouter(
      () => usePresenter(),
      '/profile/tickets',
    )

    expect(result.current.redirect).toBeNull()
    expect(result.current.tab).toBe('tickets')
    expect(result.current.email).toBe('ann@example.com')
  })

  it('counts the favorites', () => {
    signIn()
    favoritesStore.setState({ items: [{ id: 1, name: 'Lost' }] as Show[] })

    const { result } = renderHookWithRouter(
      () => usePresenter(),
      '/profile/tickets',
    )

    expect(result.current.favoritesCount).toBe(1)
  })

  it('goes home after logging out', async () => {
    signIn()
    vi.mocked(logOut).mockResolvedValue(true)

    const { result, getPathname } = renderHookWithRouter(
      () => usePresenter(),
      '/profile/tickets',
    )

    await act(async () => {
      await result.current.logOut()
    })

    expect(getPathname()).toBe('/')
  })

  it('stays on the profile when logging out fails', async () => {
    signIn()
    vi.mocked(logOut).mockResolvedValue(false)

    const { result, getPathname } = renderHookWithRouter(
      () => usePresenter(),
      '/profile/tickets',
    )

    await act(async () => {
      await result.current.logOut()
    })

    expect(getPathname()).toBe('/profile/tickets')
  })
})
