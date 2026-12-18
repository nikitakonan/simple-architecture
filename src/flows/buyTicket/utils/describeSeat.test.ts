import { describeSeat } from './describeSeat'

describe('describeSeat', () => {
  it('names the row and the number', () => {
    expect(describeSeat({ id: 'C7', row: 'C', number: 7 })).toBe(
      'Row C, seat 7',
    )
  })
})
