import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { Show } from '~/api/types'
import { favoritesStore } from '~/stores/favoritesStore'
import { sessionStore } from '~/stores/sessionStore'
import { toggleFavorite } from '~/tasks/toggleFavorite'

import { track } from '~/libs/analytics/adapters'
import { useFlag } from '~/libs/featureFlags/adapters'
import { renderWithRouter } from '~/test/renderWithRouter'
import { ShowCard } from '.'

vi.mock('~/tasks/toggleFavorite')
vi.mock('~/libs/featureFlags/adapters')

const show: Show = {
  id: 7,
  name: 'Murder, She Wrote',
  genres: ['Drama', 'Crime'],
  status: 'Ended',
  premiered: '1984-09-30',
  network: { name: 'CBS' },
  webChannel: null,
  image: null,
  summary: '<p>A writer solves <b>murders</b>.</p>',
}

function renderCard(isFavorite = false, email: string | null = 'a@b.co') {
  favoritesStore.setState({ items: isFavorite ? [show] : [] })
  sessionStore.setState({ status: 'ready', user: email ? { email } : null })
  return renderWithRouter(<ShowCard show={show} position={5} />)
}

describe('ShowCard', () => {
  beforeEach(() => {
    vi.mocked(useFlag).mockReturnValue(false)
  })

  it('renders the formatted show', () => {
    renderCard()

    expect(
      screen.getByRole('heading', { name: 'Murder, She Wrote' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1984 · CBS')).toBeInTheDocument()
    expect(screen.getByText('A writer solves murders.')).toBeInTheDocument()
    expect(screen.getByText('MSW')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Genres' })).toHaveTextContent(
      'DramaCrime',
    )
  })

  it('has a star that toggles the show as a favorite', async () => {
    renderCard(true)

    const star = screen.getByRole('button', {
      name: 'Favorite Murder, She Wrote (1984 · CBS)',
    })
    expect(star).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(star)
    expect(toggleFavorite).toHaveBeenCalledWith(show, expect.anything(), 'card')
  })

  it('has no link to the show in the classic design', () => {
    renderCard()

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('links to the show in the new design and tracks opening it', async () => {
    vi.mocked(useFlag).mockReturnValue(true)
    renderCard()

    const link = screen.getByRole('link', {
      name: 'Open Murder, She Wrote on TVmaze',
    })
    expect(link).toHaveAttribute('href', 'https://www.tvmaze.com/shows/7')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveTextContent('Open show')

    await userEvent.click(link)
    expect(track).toHaveBeenCalledExactlyOnceWith('show_opened', {
      showId: 7,
      showName: 'Murder, She Wrote',
      position: 5,
    })
  })

  it('has a Buy ticket button only behind the buyTicket flag', () => {
    renderCard()
    expect(
      screen.queryByRole('button', { name: /Buy a ticket/ }),
    ).not.toBeInTheDocument()
  })

  it('shows Buy ticket next to the link when both flags are on', () => {
    vi.mocked(useFlag).mockReturnValue(true)
    renderCard()

    expect(
      screen.getByRole('button', {
        name: 'Buy a ticket for Murder, She Wrote',
      }),
    ).toHaveTextContent('Buy ticket')
    expect(screen.getByRole('link', { name: /Open/ })).toBeInTheDocument()
  })

  it('has no star for a guest', () => {
    renderCard(false, null)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
