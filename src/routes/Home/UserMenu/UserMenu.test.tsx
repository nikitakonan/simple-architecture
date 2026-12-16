import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { logOut } from '~/api/auth'
import { sessionStore } from '~/stores/sessionStore'

import { renderWithRouter } from '~/test/renderWithRouter'
import { UserMenu } from '.'

vi.mock('~/api/auth')

describe('UserMenu', () => {
  it('renders nothing while the session is being checked', () => {
    const { container } = renderWithRouter(<UserMenu />)

    expect(container).toBeEmptyDOMElement()
  })

  it('offers a guest to sign in', async () => {
    sessionStore.setState({ status: 'ready', user: null })
    const { getPathname } = renderWithRouter(<UserMenu />)

    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(getPathname()).toBe('/login')
  })

  it('shows the email of the user and logs out', async () => {
    vi.mocked(logOut).mockResolvedValue({ user: null })
    sessionStore.setState({
      status: 'ready',
      user: { email: 'ann@example.com' },
    })
    renderWithRouter(<UserMenu />)
    expect(screen.getByText('ann@example.com')).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(logOut).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeVisible()
  })
})
