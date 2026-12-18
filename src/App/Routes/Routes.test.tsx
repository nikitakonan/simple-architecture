import { screen } from '@testing-library/react'

import { renderWithRouter } from '~/test/renderWithRouter'
import { Routes } from '.'

vi.mock('~/routes/Home', () => ({ Home: () => <p>Home route</p> }))
vi.mock('~/routes/Login', () => ({ Login: () => <p>Login route</p> }))
vi.mock('~/routes/Tickets', () => ({ Tickets: () => <p>Tickets route</p> }))
vi.mock('~/flows/buyTicket', () => ({
  BuyTicketFlow: () => <p>Buy ticket flow</p>,
}))
vi.mock('~/routes/Analytics', () => ({
  Analytics: () => <p>Analytics route</p>,
}))

describe('Routes', () => {
  it.each([
    ['/', 'Home route'],
    ['/login', 'Login route'],
    ['/analytics', 'Analytics route'],
    ['/tickets', 'Tickets route'],
    ['/buy', 'Buy ticket flow'],
    ['/buy/seat', 'Buy ticket flow'],
  ])('shows %s', (path, text) => {
    renderWithRouter(<Routes />, path)

    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('sends an unknown path to the home route', () => {
    const { getPathname } = renderWithRouter(<Routes />, '/nowhere')

    expect(screen.getByText('Home route')).toBeInTheDocument()
    expect(getPathname()).toBe('/')
  })
})
