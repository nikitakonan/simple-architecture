import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { BuyTicketFlow } from '.'

vi.mock('./logic/usePresenter')
vi.mock('./StepGuard', async () => ({
  StepGuard: (await import('react-router')).Outlet,
}))
vi.mock('./routes/Start', () => ({ Start: () => <p>Start</p> }))
vi.mock('./routes/Theater', () => ({ Theater: () => <p>Theater step</p> }))
vi.mock('./routes/Showtime', () => ({ Showtime: () => <p>Showtime step</p> }))
vi.mock('./routes/Seat', () => ({ Seat: () => <p>Seat step</p> }))
vi.mock('./routes/Summary', () => ({ Summary: () => <p>Summary step</p> }))

function renderFlow(path: string) {
  return renderWithRouter(
    <Routes>
      <Route path="/buy/*" element={<BuyTicketFlow />} />
      <Route path="/" element={<p>Home</p>} />
    </Routes>,
    path,
  )
}

describe('BuyTicketFlow', () => {
  it.each([
    ['/buy', 'Start'],
    ['/buy/theater', 'Theater step'],
    ['/buy/showtime', 'Showtime step'],
    ['/buy/seat', 'Seat step'],
    ['/buy/summary', 'Summary step'],
  ])('shows %s', (path, text) => {
    vi.mocked(usePresenter).mockReturnValue({ access: 'open' })
    renderFlow(path)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('sends an unknown step to the way in', () => {
    vi.mocked(usePresenter).mockReturnValue({ access: 'open' })
    const { getPathname } = renderFlow('/buy/nowhere')
    expect(getPathname()).toBe('/buy')
  })

  it('waits for the flags', () => {
    vi.mocked(usePresenter).mockReturnValue({ access: 'waiting' })
    renderFlow('/buy/seat')
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('goes back to the search when the flag is off', () => {
    vi.mocked(usePresenter).mockReturnValue({ access: 'closed' })
    const { getPathname } = renderFlow('/buy/seat')
    expect(getPathname()).toBe('/')
  })
})
