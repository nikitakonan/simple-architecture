import type { GenreOption } from '~/api/types'

import { track } from '~/libs/analytics/adapters'

export type GenreChange = {
  selected: string | null
  /** The genre to filter by, or `null` for all of them. */
  next: string | null
  genres: GenreOption[]
  /** What the user clicked, if this resets the filter. */
  resetSource: 'all_chip' | 'reset_button'
}

/** Records a new genre filter or its reset, but not a click that changes nothing. */
export function trackGenreChange({
  selected,
  next,
  genres,
  resetSource,
}: GenreChange): void {
  if (next === selected) return
  if (next === null) {
    track('genre_reset', { source: resetSource })
    return
  }
  const matchCount = genres.find(({ name }) => name === next)?.count ?? 0
  track('genre_selected', { genre: next, matchCount })
}
