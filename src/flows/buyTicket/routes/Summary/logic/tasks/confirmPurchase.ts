import type { Ticket, TicketOrder } from '~/api/types'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'
import { resetPurchase } from '~/flows/buyTicket/tasks/resetPurchase'

import { track } from '~/libs/analytics/adapters'
import { type Navigate, PROFILE_TABS } from '~/utils/paths'

export const BUY_ERROR = 'Couldn’t buy the ticket. Try again.'
export const INCOMPLETE = 'Choose a theater, a time and a seat first.'

export type BuyTicketApi = {
  buyTicket: (order: TicketOrder) => Promise<Ticket>
}

/**
 * Buys the ticket for the choices made, then opens the user's tickets and
 * forgets the purchase. Returns the message to show when it fails, or `null`.
 */
export async function confirmPurchase(
  api: BuyTicketApi,
  navigate: Navigate,
): Promise<string | null> {
  const { show, theater, showtime, seat } = purchaseStore.getState()
  if (!show || !theater || !showtime || !seat) return INCOMPLETE

  const showProps = { showId: show.id, showName: show.name }
  try {
    await api.buyTicket({
      showId: show.id,
      theaterId: theater.id,
      showtimeId: showtime.id,
      seatId: seat.id,
    })
  } catch {
    track('ticket_purchase_failed', showProps)
    return BUY_ERROR
  }

  track('ticket_purchased', {
    ...showProps,
    theaterName: theater.name,
    seatId: seat.id,
  })
  // Back from the tickets shouldn't open a purchase that is done.
  navigate(PROFILE_TABS.tickets, { replace: true })
  resetPurchase()
  return null
}
