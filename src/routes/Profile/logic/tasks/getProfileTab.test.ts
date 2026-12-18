import { getProfileTab } from './getProfileTab'

describe('getProfileTab', () => {
  it('reads the tickets tab', () => {
    expect(getProfileTab('/profile/tickets')).toBe('tickets')
  })

  it('reads the favorites tab', () => {
    expect(getProfileTab('/profile/favorites')).toBe('favorites')
  })

  it('is null for the bare profile page and other paths', () => {
    expect(getProfileTab('/profile')).toBeNull()
    expect(getProfileTab('/profile/other')).toBeNull()
    expect(getProfileTab('/')).toBeNull()
  })
})
