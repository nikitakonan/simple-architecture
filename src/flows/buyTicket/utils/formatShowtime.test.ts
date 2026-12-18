import { formatShowtime } from './formatShowtime'

describe('formatShowtime', () => {
  it('shows the day and the time', () => {
    expect(formatShowtime('2026-12-17T15:00:00.000Z', 'UTC')).toBe(
      'Thu 17 Dec, 15:00',
    )
  })
})
