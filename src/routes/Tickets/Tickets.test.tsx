import { screen } from '@testing-library/react'

import { renderWithRouter } from '~/test/renderWithRouter'
import { Tickets } from '.'

describe('Tickets', () => {
  it('says there are no tickets yet and links back to the search', () => {
    renderWithRouter(<Tickets />, '/tickets')

    expect(
      screen.getByRole('heading', { name: 'Your tickets' }),
    ).toBeInTheDocument()
    expect(screen.getByText('No upcoming shows here yet.')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Back to search' }),
    ).toHaveAttribute('href', '/')
  })
})
