import type { Theater } from '~/api/types'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { getStepPath } from '~/flows/buyTicket/utils/steps'
import type { Navigate } from '~/utils/paths'

/**
 * Picks the theater and opens the showtimes. Another theater has other
 * showtimes and seats, so the later choices are cleared.
 */
export function chooseTheater(theater: Theater, navigate: Navigate): void {
  if (purchaseStore.getState().theater?.id !== theater.id) {
    purchaseStore.setState({ theater, showtime: null, seat: null })
  }
  navigate(getStepPath('showtime'))
}
