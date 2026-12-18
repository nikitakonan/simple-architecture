import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { sessionStore } from '~/stores/sessionStore'

import { renderWithRouter } from '~/test/renderWithRouter'
import { UserMenu } from '.'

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

  it('links the email to the profile page', () => {
    sessionStore.setState({
      status: 'ready',
      user: { email: 'ann@example.com' },
    })

    renderWithRouter(<UserMenu />)

    expect(
      screen.getByRole('link', { name: 'ann@example.com' }),
    ).toHaveAttribute('href', '/profile')
  })
})
