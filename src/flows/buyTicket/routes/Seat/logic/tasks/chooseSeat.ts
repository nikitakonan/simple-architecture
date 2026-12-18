import type { Seat } from '~/api/types'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { getStepPath } from '~/flows/buyTicket/utils/steps'
import type { Navigate } from '~/utils/paths'

/** Picks the seat and opens the summary. */
export function chooseSeat(seat: Seat, navigate: Navigate): void {
  purchaseStore.setState({ seat })
  navigate(getStepPath('summary'))
}
