import type { Seat } from '~/api/types'

import type { Choice } from '~/flows/buyTicket/types'
import { describeSeat } from '~/flows/buyTicket/utils/describeSeat'

/** The seats as short options (`A1`), each named in full for screen readers. */
export function listSeatChoices(
  seats: Seat[],
  selectedId: string | null,
): Choice[] {
  return seats.map((seat) => ({
    key: seat.id,
    label: seat.id,
    detail: null,
    accessibleName: describeSeat(seat),
    selected: seat.id === selectedId,
  }))
}
