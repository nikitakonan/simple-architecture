import { formatShowtime } from './formatShowtime'

describe('formatShowtime', () => {
  it('shows the day and the time', () => {
    expect(formatShowtime('2027-01-01T19:00:00.000Z', 'UTC')).toBe(
      'Fri 1 Jan, 19:00',
    )
  })
})
