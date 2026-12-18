import { readReturnTo } from './readReturnTo'

describe('readReturnTo', () => {
  it('reads the path a page asked to come back to', () => {
    expect(readReturnTo({ returnTo: '/buy/seat' })).toBe('/buy/seat')
  })

  it.each([
    null,
    'text',
    {},
    { returnTo: 5 },
    { returnTo: 'https://example.com' },
    { returnTo: '//example.com' },
  ])('goes home for %o', (state) => {
    expect(readReturnTo(state)).toBe('/')
  })
})
