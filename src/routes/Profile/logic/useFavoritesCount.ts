import { useStore } from 'zustand'

import { favoritesStore } from '~/stores/favoritesStore'

/** How many shows are in the favorites, for the Favorites tab label. */
export function useFavoritesCount(): number {
  return useStore(favoritesStore, (state) => state.items.length)
}
