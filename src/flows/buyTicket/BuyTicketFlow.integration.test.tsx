import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'

import * as ticketsApi from '~/flows/buyTicket/api/tickets'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'
import { sessionStore } from '~/stores/sessionStore'

import { useFlag, useFlagsReady } from '~/libs/featureFlags/adapters'
import { renderWithRouter } from '~/test/renderWithRouter'
import { BuyTicketFlow } from '.'

vi.mock('~/flows/buyTicket/api/tickets')
vi.mock('~/libs/featureFlags/adapters')

const COMPLETE = {
  show: { id: 1, name: 'Lost' },
  theater: { id: 2, name: 'Aurora', address: '1 Main St' },
  showtime: { id: 3, startsAt: '2026-12-17T15:00:00.000Z' },
  seat: { id: 'A1', row: 'A', number: 1 },
}

function renderFlow() {
  return renderWithRouter(
    <Routes>
      <Route path="/buy/*" element={<BuyTicketFlow />} />
      <Route path="/profile/tickets" element={<p>Tickets page</p>} />
    </Routes>,
    '/buy/summary',
  )
}

describe('BuyTicketFlow integration', () => {
  beforeEach(() => {
    vi.mocked(useFlag).mockReturnValue(true)
    vi.mocked(useFlagsReady).mockReturnValue(true)
    sessionStore.setState({ status: 'ready', user: { email: 'a@b.co' } })
    purchaseStore.setState(COMPLETE)
    vi.mocked(ticketsApi.buyTicket).mockResolvedValue({} as never)
  })

  it('confirms the purchase and lands on the tickets page', async () => {
    const { getPathname } = renderFlow()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Buy ticket' }),
    )

    expect(ticketsApi.buyTicket).toHaveBeenCalledOnce()
    expect(getPathname()).toBe('/profile/tickets')
    expect(screen.getByText('Tickets page')).toBeInTheDocument()
  })
})
