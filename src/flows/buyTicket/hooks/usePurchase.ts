import { useStore } from 'zustand'

import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'
import type { PurchaseState } from '~/flows/buyTicket/stores/types'

/** The purchase so far; re-renders when any choice changes. */
export function usePurchase(): PurchaseState {
  return useStore(purchaseStore)
}
