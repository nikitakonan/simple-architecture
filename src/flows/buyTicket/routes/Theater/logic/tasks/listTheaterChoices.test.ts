import { listTheaterChoices } from './listTheaterChoices'

describe('listTheaterChoices', () => {
  it('shows the name and address and marks the chosen theater', () => {
    const theaters = [
      { id: 1, name: 'Aurora', address: '1 Main St' },
      { id: 2, name: 'Lumen', address: '2 Main St' },
    ]

    expect(listTheaterChoices(theaters, 2)).toEqual([
      { key: '1', label: 'Aurora', detail: '1 Main St', selected: false },
      { key: '2', label: 'Lumen', detail: '2 Main St', selected: true },
    ])
  })
})
