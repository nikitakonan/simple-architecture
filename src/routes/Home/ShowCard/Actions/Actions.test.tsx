import { render, screen } from '@testing-library/react'

import { Actions } from '.'

const openLink = { href: 'https://www.tvmaze.com/shows/1', label: 'Open Lost' }

describe('Actions', () => {
  it('renders nothing without a link or a ticket', () => {
    const { container } = render(
      <Actions
        openLink={null}
        onOpen={vi.fn()}
        buyTicketLabel={null}
        onBuyTicket={vi.fn()}
      />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('shows only the Buy ticket button', () => {
    render(
      <Actions
        openLink={null}
        onOpen={vi.fn()}
        buyTicketLabel="Buy a ticket for Lost"
        onBuyTicket={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Buy a ticket for Lost' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows the link next to the Buy ticket button', () => {
    render(
      <Actions
        openLink={openLink}
        onOpen={vi.fn()}
        buyTicketLabel="Buy a ticket for Lost"
        onBuyTicket={vi.fn()}
      />,
    )

    expect(screen.getByRole('link', { name: 'Open Lost' })).toHaveAttribute(
      'href',
      openLink.href,
    )
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
