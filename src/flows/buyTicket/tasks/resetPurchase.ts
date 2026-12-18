import {
  EMPTY_PURCHASE,
  purchaseStore,
} from '~/flows/buyTicket/stores/purchaseStore'

/** Forgets the purchase in progress, here and in localStorage. */
export function resetPurchase(): void {
  purchaseStore.setState(EMPTY_PURCHASE, true)
}
