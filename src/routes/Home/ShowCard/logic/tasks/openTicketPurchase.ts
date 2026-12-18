import type { Show } from '~/api/types'

import type { BuyTicketStart } from '~/flows/buyTicket'
import { type Navigate, PATHS } from '~/utils/paths'

/**
 * Opens the ticket purchase flow for the show. The flow is a separate part
 * of the app: it is reached only by its path, with the show handed over in
 * the navigation's state.
 */
export function openTicketPurchase(show: Show, navigate: Navigate): void {
  const start: BuyTicketStart = { show: { id: show.id, name: show.name } }
  navigate(PATHS.buyTicket, { state: start })
}
