import { getPage } from './paths'

describe('getPage', () => {
  it.each([
    ['/', 'home'],
    ['/login', 'login'],
    ['/analytics', 'analytics'],
    ['/nowhere', 'home'],
  ])('names %s as %s', (pathname, page) => {
    expect(getPage(pathname)).toBe(page)
  })
})
