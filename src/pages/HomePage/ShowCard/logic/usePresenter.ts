import { useMemo } from 'react'

import * as favoritesApi from '~/api/favorites'
import type { Show } from '~/api/types'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'
import { getFavoriteLabel } from '~/tasks/getFavoriteLabel'
import { toggleFavorite } from '~/tasks/toggleFavorite'
import { formatShow } from './tasks/formatShow'

import { useFavoriteStatus } from './useFavoriteStatus'

import { useFlag } from '~/libs/featureFlags/adapters'

export type ShowCardProps = {
  show: Show
}

export function usePresenter({ show }: ShowCardProps) {
  // formatShow parses the HTML summary, so don't redo it on every render.
  const card = useMemo(() => formatShow(show), [show])
  const { isFavorite, isSaving } = useFavoriteStatus(show.id)
  // The new card design, with a link to the show, is behind a flag.
  const isNewDesign = useFlag('newShowCard')

  return {
    card,
    design: isNewDesign ? 'new' : 'classic',
    openLink: isNewDesign ? { href: card.url, label: card.openLabel } : null,
    // Favorites belong to a user, so a guest gets no star.
    canFavorite: useSignedInEmail() !== null,
    favoriteLabel: getFavoriteLabel(card),
    isFavorite,
    isSavingFavorite: isSaving,
    toggleFavorite: () => void toggleFavorite(show, favoritesApi),
  }
}
