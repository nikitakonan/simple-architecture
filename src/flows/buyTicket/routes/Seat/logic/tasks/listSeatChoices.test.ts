import { listSeatChoices } from './listSeatChoices'

describe('listSeatChoices', () => {
  it('labels a seat briefly and names it in full', () => {
    const seats = [
      { id: 'A1', row: 'A', number: 1 },
      { id: 'A2', row: 'A', number: 2 },
    ]

    expect(listSeatChoices(seats, 'A2')).toEqual([
      {
        key: 'A1',
        label: 'A1',
        detail: null,
        accessibleName: 'Row A, seat 1',
        selected: false,
      },
      {
        key: 'A2',
        label: 'A2',
        detail: null,
        accessibleName: 'Row A, seat 2',
        selected: true,
      },
    ])
  })
})
