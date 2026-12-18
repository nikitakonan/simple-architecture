import type { Seat, Showtime, Theater } from '~/api/types'

import type { PurchaseShow } from '~/flows/buyTicket/types'

/**
 * The purchase so far: every step adds its choice. The keys of the choices
 * are the names of their steps.
 */
export type PurchaseState = {
  show: PurchaseShow | null
  theater: Theater | null
  showtime: Showtime | null
  seat: Seat | null
}
