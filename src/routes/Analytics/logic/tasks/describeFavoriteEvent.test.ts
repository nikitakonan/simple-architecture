import { describeFavoriteEvent } from './describeFavoriteEvent'

describe('describeFavoriteEvent', () => {
  it('names the show and where the star was', () => {
    expect(
      describeFavoriteEvent('favorite_added', {
        showId: 2,
        showName: 'Fargo',
        source: 'panel',
      }),
    ).toEqual({
      text: 'Added “Fargo” to favorites',
      details: ['from the favorites list'],
    })
  })

  it('falls back to the id for events sent without the name', () => {
    expect(
      describeFavoriteEvent('show_opened', { showId: 7, position: 5 }),
    ).toEqual({
      text: 'Opened show #7 on TVmaze',
      details: ['#5 in the results'],
    })
  })

  it('says which change failed', () => {
    expect(
      describeFavoriteEvent('favorite_failed', {
        showId: 1,
        action: 'remove',
      })?.text,
    ).toBe('Couldn’t remove show #1 from favorites')
  })

  it('describes the favorites list', () => {
    expect(describeFavoriteEvent('favorites_opened', { count: 3 })).toEqual({
      text: 'Opened the favorites list',
      details: ['3 shows'],
    })
    expect(
      describeFavoriteEvent('favorites_closed', { method: 'escape' })?.details,
    ).toEqual(['with Escape'])
  })

  it('is null for other events', () => {
    expect(describeFavoriteEvent('logged_out', {})).toBeNull()
  })
})
