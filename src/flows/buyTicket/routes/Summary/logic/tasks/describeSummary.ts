import type { PurchaseState } from '~/flows/buyTicket/stores/types'

import { describeSeat } from '~/flows/buyTicket/utils/describeSeat'
import { formatShowtime } from '~/flows/buyTicket/utils/formatShowtime'

export type SummaryRow = {
  label: string
  value: string
  detail: string | null
}

const MISSING = '—'

/** The purchase as rows to check before buying: show, theater, time, seat. */
export function describeSummary(
  { show, theater, showtime, seat }: PurchaseState,
  timeZone?: string,
): SummaryRow[] {
  return [
    { label: 'Show', value: show?.name ?? MISSING, detail: null },
    {
      label: 'Theater',
      value: theater?.name ?? MISSING,
      detail: theater?.address ?? null,
    },
    {
      label: 'Time',
      value: showtime ? formatShowtime(showtime.startsAt, timeZone) : MISSING,
      detail: null,
    },
    { label: 'Seat', value: seat ? describeSeat(seat) : MISSING, detail: null },
  ]
}
