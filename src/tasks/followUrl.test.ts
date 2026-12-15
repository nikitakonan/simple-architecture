import { navigationStore } from '~/stores/navigationStore'

import { followUrl } from './followUrl'

import { setLocationHash } from '~/utils/locationHash'

describe('followUrl', () => {
  afterEach(() => setLocationHash(null))

  it('opens the analytics page from its link', () => {
    setLocationHash('analytics')

    followUrl()

    expect(navigationStore.getState().page).toBe('analytics')
  })

  it('returns to the search when the link is left', () => {
    navigationStore.setState({ page: 'analytics' })

    followUrl()

    expect(navigationStore.getState().page).toBe('home')
  })

  it('leaves the other pages alone', () => {
    navigationStore.setState({ page: 'login' })

    followUrl()

    expect(navigationStore.getState().page).toBe('login')
  })
})
