import { act } from '@testing-library/react'

import type { Show } from '~/api/types'
import { favoritesStore } from '~/stores/favoritesStore'
import { sessionStore } from '~/stores/sessionStore'
import { toggleFavorite } from '~/tasks/toggleFavorite'

import { usePresenter } from './usePresenter'

import { useFlag } from '~/libs/featureFlags/adapters'
import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/tasks/toggleFavorite')
vi.mock('~/libs/featureFlags/adapters')

const show: Show = {
  id: 1,
  name: 'The Office',
  genres: ['Comedy'],
  status: 'Ended',
  premiered: '2005-03-24',
  network: null,
  webChannel: { name: 'Peacock' },
  image: { medium: 'https://example.com/o.jpg', original: '' },
  summary: null,
}

const props = { show, position: 5 }

describe('ShowCard usePresenter', () => {
  beforeEach(() => {
    vi.mocked(useFlag).mockReturnValue(false)
    favoritesStore.setState({ items: [show] })
    sessionStore.setState({ status: 'ready', user: { email: 'a@b.co' } })
  })

  it('returns the show formatted for the card', () => {
    const { result } = renderHookWithRouter(() => usePresenter(props))

    expect(result.current.card).toMatchObject({
      name: 'The Office',
      meta: '2005 · Peacock',
      summary: '',
      imageUrl: 'https://example.com/o.jpg',
    })
    expect(result.current.favoriteLabel).toBe(
      'Favorite The Office (2005 · Peacock)',
    )
    expect(result.current.isFavorite).toBe(true)
    expect(result.current.canFavorite).toBe(true)
  })

  it('offers no favorite to a guest', () => {
    sessionStore.setState({ user: null })
    const { result } = renderHookWithRouter(() => usePresenter(props))

    expect(result.current.canFavorite).toBe(false)
  })

  it('toggles this show as a favorite', () => {
    const { result } = renderHookWithRouter(() => usePresenter(props))

    result.current.toggleFavorite()

    expect(toggleFavorite).toHaveBeenCalledWith(show, expect.anything(), 'card')
  })

  it('shows the classic card while the newShowCard flag is off', () => {
    vi.mocked(useFlag).mockReturnValue(false)
    const { result } = renderHookWithRouter(() => usePresenter(props))

    expect(result.current.design).toBe('classic')
    expect(result.current.openLink).toBeNull()
  })

  it('shows the new card with a link to the show when it is on', () => {
    vi.mocked(useFlag).mockReturnValue(true)
    const { result } = renderHookWithRouter(() => usePresenter(props))

    expect(useFlag).toHaveBeenCalledWith('newShowCard')
    expect(result.current.design).toBe('new')
    expect(result.current.openLink).toEqual({
      href: 'https://www.tvmaze.com/shows/1',
      label: 'Open The Office on TVmaze',
    })
  })

  it('hides the Buy ticket button while the buyTicket flag is off', () => {
    vi.mocked(useFlag).mockReturnValue(false)
    const { result } = renderHookWithRouter(() => usePresenter(props))

    expect(result.current.buyTicketLabel).toBeNull()
  })

  it('names the Buy ticket button after the show when it is on', () => {
    vi.mocked(useFlag).mockImplementation((name) => name === 'buyTicket')
    const { result } = renderHookWithRouter(() => usePresenter(props))

    expect(result.current.buyTicketLabel).toBe('Buy a ticket for The Office')
    expect(result.current.design).toBe('classic')
  })

  it('opens the purchase flow for the show', () => {
    const { result, getPathname } = renderHookWithRouter(() =>
      usePresenter(props),
    )

    act(() => result.current.buyTicket())

    expect(getPathname()).toBe('/buy')
  })

  it('keeps the same card while the show does not change', () => {
    const { result, rerender } = renderHookWithRouter(() => usePresenter(props))
    const first = result.current.card

    rerender()
    expect(result.current.card).toBe(first)
  })
})
