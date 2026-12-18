import type { Showtime } from '~/api/types'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { getStepPath } from '~/flows/buyTicket/utils/steps'
import type { Navigate } from '~/utils/paths'

/** Picks the showtime and opens the seats; another time clears the seat. */
export function chooseShowtime(showtime: Showtime, navigate: Navigate): void {
  if (purchaseStore.getState().showtime?.id !== showtime.id) {
    purchaseStore.setState({ showtime, seat: null })
  }
  navigate(getStepPath('seat'))
}
