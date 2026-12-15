import type { Show } from '~/api/types'
import { favoritesStore } from '~/stores/favoritesStore'
import { sessionStore } from '~/stores/sessionStore'

import { applyFavorites } from './applyFavorites'
import { describeFavoriteChange } from './describeFavoriteChange'
import { isFavorite } from './isFavorite'
import { isSavingFavorite } from './isSavingFavorite'
import { type FavoritesApi, saveFavorite } from './saveFavorite'

import { type FavoriteSource, track } from '~/libs/analytics/adapters'
import { showToast } from '~/libs/toast/adapters'

export const SAVE_FAVORITE_ERROR = 'Couldn’t update your favorites. Try again.'
export const SIGN_IN_TO_SAVE = 'Sign in to save shows to your favorites.'

/**
 * Adds the show to the favorites or removes it, stores the list the server
 * answers with and tells the user. One request per show at a time, so double
 * clicks can't race. Favorites belong to a user, so a guest is asked to sign
 * in instead. `source` is where the star was clicked, for analytics.
 */
export async function toggleFavorite(
  show: Show,
  api: FavoritesApi,
  source: FavoriteSource,
): Promise<void> {
  if (!sessionStore.getState().user) {
    showToast(SIGN_IN_TO_SAVE)
    return
  }
  const state = favoritesStore.getState()
  if (isSavingFavorite(state, show.id)) return
  const favorite = !isFavorite(state, show.id)
  const request = state.lastSent + 1
  favoritesStore.setState({
    lastSent: request,
    savingIds: [...state.savingIds, show.id],
  })

  try {
    const favorites = await saveFavorite({ id: show.id, favorite }, api)
    applyFavorites(request, favorites)
    showToast(describeFavoriteChange({ name: show.name, favorite }))
    track(favorite ? 'favorite_added' : 'favorite_removed', {
      showId: show.id,
      showName: show.name,
      source,
    })
  } catch {
    showToast(SAVE_FAVORITE_ERROR)
    track('favorite_failed', {
      showId: show.id,
      action: favorite ? 'add' : 'remove',
    })
  } finally {
    const { savingIds } = favoritesStore.getState()
    favoritesStore.setState({
      savingIds: savingIds.filter((id) => id !== show.id),
    })
  }
}
