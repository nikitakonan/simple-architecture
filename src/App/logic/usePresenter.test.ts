import { fetchSession } from '~/api/auth'
import { fetchFlags } from '~/api/flags'

import { usePresenter } from './usePresenter'

import { trackPage } from '~/libs/analytics/adapters'
import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/api/auth')
vi.mock('~/api/flags')

describe('App usePresenter', () => {
  beforeEach(() => {
    vi.mocked(fetchSession).mockReturnValue(new Promise(() => {}))
    vi.mocked(fetchFlags).mockReturnValue(new Promise(() => {}))
  })

  it('checks the session', () => {
    renderHookWithRouter(() => usePresenter())

    expect(fetchSession).toHaveBeenCalledOnce()
  })

  it('polls the feature flags while the app is mounted', () => {
    const { unmount } = renderHookWithRouter(() => usePresenter())
    expect(fetchFlags).toHaveBeenCalledOnce()
    const signal = vi.mocked(fetchFlags).mock.lastCall?.[0]

    unmount()
    expect(signal?.aborted).toBe(true)
  })

  it('reports the page of the route', () => {
    renderHookWithRouter(() => usePresenter(), '/login')

    expect(trackPage).toHaveBeenCalledExactlyOnceWith('login')
  })
})
