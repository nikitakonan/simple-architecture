import { validateEmail } from './validateEmail'

describe('validateEmail', () => {
  it('accepts an email, spaces around it included', () => {
    expect(validateEmail(' ann@example.com ')).toBeNull()
  })

  it('asks for an email when the field is empty', () => {
    expect(validateEmail('  ')).toEqual({
      reason: 'empty',
      message: 'Enter your email.',
    })
  })

  it.each(['ann', 'ann@example', 'a nn@example.com', '@example.com'])(
    'rejects %j',
    (email) => {
      expect(validateEmail(email)).toEqual({
        reason: 'invalid_email',
        message: 'Enter a valid email address.',
      })
    },
  )
})
