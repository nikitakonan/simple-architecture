import { type GenreChange, trackGenreChange } from './trackGenreChange'

import { track } from '~/libs/analytics/adapters'

const base: Pick<GenreChange, 'genres' | 'resetSource'> = {
  genres: [{ name: 'Drama', count: 4 }],
  resetSource: 'all_chip',
}

describe('trackGenreChange', () => {
  it('records the genre and how many shows have it', () => {
    trackGenreChange({ ...base, selected: null, next: 'Drama' })

    expect(track).toHaveBeenCalledExactlyOnceWith('genre_selected', {
      genre: 'Drama',
      matchCount: 4,
    })
  })

  it('records a reset and what was clicked', () => {
    trackGenreChange({ ...base, selected: 'Drama', next: null })

    expect(track).toHaveBeenCalledExactlyOnceWith('genre_reset', {
      source: 'all_chip',
    })
  })

  it.each([null, 'Drama'])('ignores selecting %s again', (genre) => {
    trackGenreChange({ ...base, selected: genre, next: genre })

    expect(track).not.toHaveBeenCalled()
  })
})
