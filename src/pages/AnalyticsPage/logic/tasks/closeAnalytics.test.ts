import { navigationStore } from '~/stores/navigationStore'

import { closeAnalytics } from './closeAnalytics'

import { setLocationHash } from '~/utils/locationHash'

it('returns to the search and takes the page out of the URL', () => {
  navigationStore.setState({ page: 'analytics' })
  setLocationHash('analytics')

  closeAnalytics()

  expect(navigationStore.getState().page).toBe('home')
  expect(window.location.hash).toBe('')
})
