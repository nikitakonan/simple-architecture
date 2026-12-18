import { useStore } from 'zustand'

import { favoritesStore } from '~/stores/favoritesStore'

/**
 * The favorites for the tab: the shows and the ids still being saved. Each
 * value is read on its own, so the tab re-renders only when one changes.
 */
export function useFavorites() {
  const items = useStore(favoritesStore, (state) => state.items)
  const savingIds = useStore(favoritesStore, (state) => state.savingIds)
  return { items, savingIds }
}
