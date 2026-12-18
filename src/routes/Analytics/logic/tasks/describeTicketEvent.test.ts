import { describeTicketEvent } from './describeTicketEvent'

describe('describeTicketEvent', () => {
  it('names the show, the theater and the seat of a bought ticket', () => {
    expect(
      describeTicketEvent('ticket_purchased', {
        showId: 2,
        showName: 'Fargo',
        theaterName: 'Lumen Hall',
        seatId: 'B4',
      }),
    ).toEqual({
      text: 'Bought a ticket for “Fargo”',
      details: ['Lumen Hall', 'seat B4'],
    })
  })

  it('describes starting and failing', () => {
    const props = { showId: 2, showName: 'Fargo' }
    expect(describeTicketEvent('ticket_purchase_started', props)?.text).toBe(
      'Started buying a ticket for “Fargo”',
    )
    expect(describeTicketEvent('ticket_purchase_failed', props)?.text).toBe(
      'Couldn’t buy a ticket for “Fargo”',
    )
  })

  it('leaves other events alone', () => {
    expect(describeTicketEvent('favorite_added', {})).toBeNull()
  })
})
