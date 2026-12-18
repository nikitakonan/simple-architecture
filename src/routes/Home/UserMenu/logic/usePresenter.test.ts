import { sessionStore } from '~/stores/sessionStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

describe('UserMenu usePresenter', () => {
  it('shows nothing while the session is being checked', () => {
    const { result } = renderHookWithRouter(() => usePresenter())

    expect(result.current).toMatchObject({ view: 'checking', email: '' })
  })

  it('returns the signed-in user', () => {
    sessionStore.setState({ status: 'ready', user: { email: 'a@b.co' } })

    const { result } = renderHookWithRouter(() => usePresenter())

    expect(result.current).toMatchObject({ view: 'user', email: 'a@b.co' })
  })
})
