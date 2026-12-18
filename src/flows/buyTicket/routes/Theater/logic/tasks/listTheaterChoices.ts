import type { Theater } from '~/api/types'

import type { Choice } from '~/flows/buyTicket/types'

/** The theaters as options: the name, with the address under it. */
export function listTheaterChoices(
  theaters: Theater[],
  selectedId: number | null,
): Choice[] {
  return theaters.map((theater) => ({
    key: String(theater.id),
    label: theater.name,
    detail: theater.address,
    selected: theater.id === selectedId,
  }))
}
