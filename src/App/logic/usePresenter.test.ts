import { act, renderHook } from '@testing-library/react'

import { fetchSession } from '~/api/auth'
import { fetchFlags } from '~/api/flags'
import { navigationStore } from '~/stores/navigationStore'

import { usePresenter } from './usePresenter'

vi.mock('~/api/auth')
vi.mock('~/api/flags')

describe('App usePresenter', () => {
  beforeEach(() => {
    vi.mocked(fetchSession).mockReturnValue(new Promise(() => {}))
    vi.mocked(fetchFlags).mockReturnValue(new Promise(() => {}))
  })

  it('starts on the home page and checks the session', () => {
    const { result } = renderHook(() => usePresenter())

    expect(result.current.page).toBe('home')
    expect(fetchSession).toHaveBeenCalledOnce()
  })

  it('polls the feature flags while the app is mounted', () => {
    const { unmount } = renderHook(() => usePresenter())
    expect(fetchFlags).toHaveBeenCalledOnce()
    const signal = vi.mocked(fetchFlags).mock.lastCall?.[0]

    unmount()
    expect(signal?.aborted).toBe(true)
  })

  it('follows the page in the store', () => {
    const { result } = renderHook(() => usePresenter())

    act(() => navigationStore.setState({ page: 'login' }))

    expect(result.current.page).toBe('login')
  })
})
