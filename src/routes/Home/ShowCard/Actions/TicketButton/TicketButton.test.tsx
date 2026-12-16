import { render, screen } from '@testing-library/react'

import { TicketButton } from '.'

describe('TicketButton', () => {
  it('is a button named after the show', () => {
    render(<TicketButton label="Buy a ticket for Lost" />)

    const button = screen.getByRole('button', { name: 'Buy a ticket for Lost' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveTextContent('Buy ticket')
  })
})
