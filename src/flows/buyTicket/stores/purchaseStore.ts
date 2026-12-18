import { persist } from 'zustand/middleware'
import { createStore } from 'zustand/vanilla'

import type { PurchaseState } from './types'

export const EMPTY_PURCHASE: PurchaseState = {
  show: null,
  theater: null,
  showtime: null,
  seat: null,
}

/**
 * The purchase in progress. Data only: the flow's tasks read and write it.
 * It is kept in localStorage, so a reload in the middle of the flow goes on
 * where it stopped.
 */
export const purchaseStore = createStore<PurchaseState>()(
  persist(() => EMPTY_PURCHASE, { name: 'buyTicket.purchase', version: 1 }),
)
