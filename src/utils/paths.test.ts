import { getPage } from './paths'

describe('getPage', () => {
  it.each([
    ['/', 'home'],
    ['/login', 'login'],
    ['/analytics', 'analytics'],
    ['/buy', 'buyTicket'],
    ['/buy/seat', 'buyTicket'],
    ['/tickets', 'tickets'],
    ['/buyer', 'home'],
    ['/nowhere', 'home'],
  ])('names %s as %s', (pathname, page) => {
    expect(getPage(pathname)).toBe(page)
  })
})
