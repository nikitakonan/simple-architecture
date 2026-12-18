import { screen } from '@testing-library/react'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { StepLayout } from '.'

vi.mock('./logic/usePresenter')

describe('StepLayout', () => {
  it('shows the show, the progress, the title and the step', () => {
    const cancel = vi.fn()
    vi.mocked(usePresenter).mockReturnValue({
      showName: 'Lost',
      progress: 'Step 2 of 4',
      position: 2,
      count: 4,
      backTo: '/buy/theater',
      cancel,
    })

    renderWithRouter(
      <StepLayout step="showtime" title="Choose a time">
        <p>Options</p>
      </StepLayout>,
    )

    expect(screen.getByText('Buying a ticket for Lost')).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'Step 2 of 4' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Choose a time' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Options')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/buy/theater',
    )
    screen.getByRole('button', { name: 'Cancel purchase' }).click()
    expect(cancel).toHaveBeenCalled()
  })
})
