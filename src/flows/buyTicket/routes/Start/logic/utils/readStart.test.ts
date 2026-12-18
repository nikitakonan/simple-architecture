import { readStart } from './readStart'

describe('readStart', () => {
  it('reads the show that was handed over', () => {
    expect(readStart({ show: { id: 1, name: 'Lost', extra: 1 } })).toEqual({
      id: 1,
      name: 'Lost',
    })
  })

  it.each([null, {}, { show: null }, { show: { id: '1', name: 'Lost' } }])(
    'has none in %o',
    (state) => {
      expect(readStart(state)).toBeNull()
    },
  )
})
