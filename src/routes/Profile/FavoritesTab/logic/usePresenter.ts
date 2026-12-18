import { useMemo } from 'react'

import * as favoritesApi from '~/api/favorites'
import { isSavingFavorite } from '~/tasks/isSavingFavorite'
import { toggleFavorite } from '~/tasks/toggleFavorite'
import { formatFavoriteRow } from './tasks/formatFavoriteRow'

import { useFavorites } from './useFavorites'

export function usePresenter() {
  const { items, savingIds } = useFavorites()

  return {
    rows: useMemo(() => items.map(formatFavoriteRow), [items]),
    isSaving: (id: number) => isSavingFavorite({ savingIds }, id),
    // The star toggles the whole show; the row only reports its id.
    toggleById: (id: number) => {
      const show = items.find((item) => item.id === id)
      if (show) void toggleFavorite(show, favoritesApi, 'profile')
    },
  }
}
