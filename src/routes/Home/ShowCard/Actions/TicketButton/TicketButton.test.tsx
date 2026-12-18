import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { TicketButton } from '.'

describe('TicketButton', () => {
  it('is a button named after the show', async () => {
    const onClick = vi.fn()
    render(<TicketButton label="Buy a ticket for Lost" onClick={onClick} />)

    const button = screen.getByRole('button', { name: 'Buy a ticket for Lost' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveTextContent('Buy ticket')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalled()
  })
})
