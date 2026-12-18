import { useMemo } from 'react'
import { useNavigate } from 'react-router'

import * as favoritesApi from '~/api/favorites'
import type { Show } from '~/api/types'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'
import { getFavoriteLabel } from '~/tasks/getFavoriteLabel'
import { toggleFavorite } from '~/tasks/toggleFavorite'
import { formatShow } from './tasks/formatShow'
import { openTicketPurchase } from './tasks/openTicketPurchase'

import { useFavoriteStatus } from './useFavoriteStatus'

import { track } from '~/libs/analytics/adapters'
import { useFlag } from '~/libs/featureFlags/adapters'

export type ShowCardProps = {
  show: Show
  /** The show's place among all the results, from 1. */
  position: number
}

export function usePresenter({ show, position }: ShowCardProps) {
  const navigate = useNavigate()
  // formatShow parses the HTML summary, so don't redo it on every render.
  const card = useMemo(() => formatShow(show), [show])
  const { isFavorite, isSaving } = useFavoriteStatus(show.id)
  // The new card design, with a link to the show, is behind a flag.
  const isNewDesign = useFlag('newShowCard')
  // Buying tickets is being built, so its button is behind a flag too.
  const canBuyTicket = useFlag('buyTicket')

  return {
    card,
    design: isNewDesign ? 'new' : 'classic',
    openLink: isNewDesign ? { href: card.url, label: card.openLabel } : null,
    // `null` hides the Buy ticket button.
    buyTicketLabel: canBuyTicket ? card.buyTicketLabel : null,
    buyTicket: () => openTicketPurchase(show, navigate),
    // The link opens by itself; this only records it.
    trackOpen: () =>
      track('show_opened', { showId: show.id, showName: show.name, position }),
    // Favorites belong to a user, so a guest gets no star.
    canFavorite: useSignedInEmail() !== null,
    favoriteLabel: getFavoriteLabel(card),
    isFavorite,
    isSavingFavorite: isSaving,
    toggleFavorite: () => void toggleFavorite(show, favoritesApi, 'card'),
  }
}
