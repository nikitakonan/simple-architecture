import { listShowtimeChoices } from './listShowtimeChoices'

describe('listShowtimeChoices', () => {
  it('shows the day and time and marks the chosen one', () => {
    const showtimes = [
      { id: 1, startsAt: '2026-12-17T11:00:00.000Z' },
      { id: 2, startsAt: '2026-12-17T19:00:00.000Z' },
    ]

    expect(listShowtimeChoices(showtimes, 1, 'UTC')).toEqual([
      { key: '1', label: 'Thu 17 Dec, 11:00', detail: null, selected: true },
      { key: '2', label: 'Thu 17 Dec, 19:00', detail: null, selected: false },
    ])
  })
})
