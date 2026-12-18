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

function signOut() {
  sessionStore.setState({ status: 'ready', user: null })
}

describe('Tickets usePresenter', () => {
  beforeEach(() => {
    vi.mocked(fetchTickets).mockResolvedValue(TICKETS)
  })

  it('sends a known guest to sign in, without loading tickets', () => {
    signOut()

    const { result } = renderHookWithRouter(() => usePresenter())

    expect(result.current.redirect).toEqual({
      to: '/login',
      state: { returnTo: '/tickets' },
    })
    expect(result.current.isLoading).toBe(false)
    expect(fetchTickets).not.toHaveBeenCalled()
  })

  it('waits while the session is still being checked', () => {
    // sessionStore starts as `checking` (reset in setup.ts).
    const { result } = renderHookWithRouter(() => usePresenter())

    expect(result.current.isLoading).toBe(true)
    expect(result.current.redirect).toBeNull()
    expect(fetchTickets).not.toHaveBeenCalled()
  })

  it("loads the signed-in user's tickets", async () => {
    signIn()

    const { result } = renderHookWithRouter(() => usePresenter())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isError).toBe(false)
    expect(result.current.redirect).toBeNull()
    expect(fetchTickets).toHaveBeenCalledOnce()
  })
})
