import { renderHook } from '@testing-library/react'

import type { Show } from '~/api/types'
import { favoritesStore } from '~/stores/favoritesStore'
import { toggleFavorite } from '~/tasks/toggleFavorite'

import { usePresenter } from './usePresenter'

vi.mock('~/tasks/toggleFavorite')

const items = [{ id: 1, name: 'Lost' }] as Show[]

describe('FavoritesTab usePresenter', () => {
  beforeEach(() => {
    favoritesStore.setState({ items, savingIds: [1] })
  })

  it('formats the favorites and marks the one still saving', () => {
    const { result } = renderHook(() => usePresenter())

    expect(result.current.rows).toEqual([
      expect.objectContaining({ id: 1, name: 'Lost' }),
    ])
    expect(result.current.isSaving(1)).toBe(true)
    expect(result.current.isSaving(2)).toBe(false)
  })

  it('toggles a listed show by its id, from the profile page', () => {
    const { result } = renderHook(() => usePresenter())

    result.current.toggleById(1)
    result.current.toggleById(99)

    expect(toggleFavorite).toHaveBeenCalledExactlyOnceWith(
      items[0],
      expect.anything(),
      'profile',
    )
  })
})
