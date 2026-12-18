import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { StepGuard } from '.'

vi.mock('./logic/usePresenter')

function renderGuard() {
  return renderWithRouter(
    <Routes>
      <Route element={<StepGuard />}>
        <Route path="/buy/seat" element={<p>Seat step</p>} />
      </Route>
      <Route path="/buy/theater" element={<p>Theater step</p>} />
    </Routes>,
    '/buy/seat',
  )
}

describe('StepGuard', () => {
  it('shows the step when it may open', () => {
    vi.mocked(usePresenter).mockReturnValue({
      isWaiting: false,
      redirect: null,
    })
    renderGuard()
    expect(screen.getByText('Seat step')).toBeInTheDocument()
  })

  it('waits for the session', () => {
    vi.mocked(usePresenter).mockReturnValue({ isWaiting: true, redirect: null })
    renderGuard()
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('sends the user where they can go on', () => {
    vi.mocked(usePresenter).mockReturnValue({
      isWaiting: false,
      redirect: { to: '/buy/theater' },
    })
    const { getPathname } = renderGuard()
    expect(screen.getByText('Theater step')).toBeInTheDocument()
    expect(getPathname()).toBe('/buy/theater')
  })
})
