import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { Profile } from '.'

vi.mock('./logic/usePresenter')
vi.mock('./TicketsTab', () => ({ TicketsTab: () => <p>Tickets tab</p> }))
vi.mock('./FavoritesTab', () => ({ FavoritesTab: () => <p>Favorites tab</p> }))

const base = {
  isChecking: false,
  redirect: null,
  email: 'ann@example.com',
  tab: 'tickets' as const,
  favoritesCount: 0,
  isLoggingOut: false,
  logOut: vi.fn(),
}

describe('Profile', () => {
  it('renders nothing while the session is being checked', () => {
    vi.mocked(usePresenter).mockReturnValue({ ...base, isChecking: true })

    const { container } = renderWithRouter(<Profile />, '/profile/tickets')

    expect(container).toBeEmptyDOMElement()
  })

  it('redirects a guest to sign in', () => {
    vi.mocked(usePresenter).mockReturnValue({
      ...base,
      redirect: { to: '/login', state: { returnTo: '/profile/tickets' } },
    })

    const { getPathname } = renderWithRouter(<Profile />, '/profile/tickets')

    expect(getPathname()).toBe('/login')
  })

  it('shows the email and the tickets tab', () => {
    vi.mocked(usePresenter).mockReturnValue(base)

    renderWithRouter(<Profile />, '/profile/tickets')

    expect(
      screen.getByRole('heading', { name: 'Your profile' }),
    ).toBeInTheDocument()
    expect(screen.getByText('ann@example.com')).toBeInTheDocument()
    expect(screen.getByText('Tickets tab')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tickets' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('shows the favorites tab with its count', () => {
    vi.mocked(usePresenter).mockReturnValue({
      ...base,
      tab: 'favorites',
      favoritesCount: 3,
    })

    renderWithRouter(<Profile />, '/profile/favorites')

    expect(screen.getByText('Favorites tab')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Favorites 3' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('links the tabs to their own paths', () => {
    vi.mocked(usePresenter).mockReturnValue(base)

    renderWithRouter(<Profile />, '/profile/tickets')

    expect(screen.getByRole('link', { name: 'Tickets' })).toHaveAttribute(
      'href',
      '/profile/tickets',
    )
    expect(screen.getByRole('link', { name: 'Favorites' })).toHaveAttribute(
      'href',
      '/profile/favorites',
    )
  })

  it('logs out', async () => {
    const logOut = vi.fn()
    vi.mocked(usePresenter).mockReturnValue({ ...base, logOut })

    renderWithRouter(<Profile />, '/profile/tickets')

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(logOut).toHaveBeenCalledOnce()
  })
})
