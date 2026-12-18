import type { Showtime } from '~/api/types'

import type { Choice } from '~/flows/buyTicket/types'
import { formatShowtime } from '~/flows/buyTicket/utils/formatShowtime'

/** The showtimes as options, by day and time in the user's time zone. */
export function listShowtimeChoices(
  showtimes: Showtime[],
  selectedId: number | null,
  timeZone?: string,
): Choice[] {
  return showtimes.map((showtime) => ({
    key: String(showtime.id),
    label: formatShowtime(showtime.startsAt, timeZone),
    detail: null,
    selected: showtime.id === selectedId,
  }))
}
