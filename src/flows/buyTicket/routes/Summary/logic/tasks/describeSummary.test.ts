import { EMPTY_PURCHASE } from '~/flows/buyTicket/stores/purchaseStore'

import { describeSummary } from './describeSummary'

describe('describeSummary', () => {
  it('lists the show, theater, time and seat', () => {
    const purchase = {
      show: { id: 1, name: 'Lost' },
      theater: { id: 2, name: 'Aurora', address: '1 Main St' },
      showtime: { id: 3, startsAt: '2026-12-17T15:00:00.000Z' },
      seat: { id: 'A1', row: 'A', number: 1 },
    }

    expect(describeSummary(purchase, 'UTC')).toEqual([
      { label: 'Show', value: 'Lost', detail: null },
      { label: 'Theater', value: 'Aurora', detail: '1 Main St' },
      { label: 'Time', value: 'Thu 17 Dec, 15:00', detail: null },
      { label: 'Seat', value: 'Row A, seat 1', detail: null },
    ])
  })

  it('marks what is not chosen yet', () => {
    const values = describeSummary(EMPTY_PURCHASE).map((row) => row.value)
    expect(values).toEqual(['—', '—', '—', '—'])
  })
})
