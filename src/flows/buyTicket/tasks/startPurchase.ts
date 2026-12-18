import {
  EMPTY_PURCHASE,
  purchaseStore,
} from '~/flows/buyTicket/stores/purchaseStore'

import type { PurchaseShow } from '~/flows/buyTicket/types'
import { getStepPath } from '~/flows/buyTicket/utils/steps'
import { track } from '~/libs/analytics/adapters'
import type { Navigate } from '~/utils/paths'

/**
 * Opens the first step for `show`. Another show starts a new purchase; the
 * same one keeps its choices. Without a show (the flow's path opened by
 * hand) the purchase in progress, if any, goes on.
 */
export function startPurchase(
  show: PurchaseShow | null,
  navigate: Navigate,
): void {
  if (show) {
    if (purchaseStore.getState().show?.id !== show.id) {
      purchaseStore.setState({ ...EMPTY_PURCHASE, show }, true)
    }
    track('ticket_purchase_started', { showId: show.id, showName: show.name })
  }
  // The flow's own path only hands over: Back shouldn't come here again.
  navigate(getStepPath('theater'), { replace: true })
}
