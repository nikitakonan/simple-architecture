import { act, renderHook } from '@testing-library/react'

import { navigationStore } from '~/stores/navigationStore'

import { useFollowUrl } from './useFollowUrl'

import { setLocationHash } from '~/utils/locationHash'

const changeHash = (hash: string | null) =>
  act(() => {
    setLocationHash(hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })

afterEach(() => setLocationHash(null))

it('follows the link to the analytics page and back', () => {
  renderHook(() => useFollowUrl())

  changeHash('analytics')
  expect(navigationStore.getState().page).toBe('analytics')

  changeHash(null)
  expect(navigationStore.getState().page).toBe('home')
})

it('stops following once unmounted', () => {
  const { unmount } = renderHook(() => useFollowUrl())
  unmount()

  changeHash('analytics')

  expect(navigationStore.getState().page).toBe('home')
})
