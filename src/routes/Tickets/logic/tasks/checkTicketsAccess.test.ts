import { checkTicketsAccess } from './checkTicketsAccess'

describe('checkTicketsAccess', () => {
  it('lets a signed-in user stay', () => {
    expect(checkTicketsAccess(true)).toBeNull()
  })

  it('sends a guest to sign in, returning to the tickets page', () => {
    expect(checkTicketsAccess(false)).toEqual({
      to: '/login',
      state: { returnTo: '/tickets' },
    })
  })
})
