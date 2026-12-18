import { waitFor } from '@testing-library/react'

import { fetchTickets } from '~/api/tickets'
import { sessionStore } from '~/stores/sessionStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/api/tickets')

const TICKETS = { items: [] }

function signIn() {
  sessionStore.setState({ status: 'ready', user: { email: 'ann@example.com' } })
}

describe('TicketsTab usePresenter', () => {
  beforeEach(() => {
    vi.mocked(fetchTickets).mockResolvedValue(TICKETS)
  })

  it('loads nothing for a guest', () => {
    sessionStore.setState({ status: 'ready', user: null })

    const { result } = renderHookWithRouter(() => usePresenter())

    expect(result.current.isLoading).toBe(false)
    expect(fetchTickets).not.toHaveBeenCalled()
  })

  it("loads the signed-in user's tickets", async () => {
    signIn()

    const { result } = renderHookWithRouter(() => usePresenter())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isError).toBe(false)
    expect(fetchTickets).toHaveBeenCalledOnce()
  })
})
