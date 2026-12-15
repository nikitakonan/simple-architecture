import { describeAuthEvent } from './describeAuthEvent'

describe('describeAuthEvent', () => {
  it('describes signing in and out', () => {
    expect(describeAuthEvent('login_succeeded', {})?.text).toBe('Signed in')
    expect(describeAuthEvent('logged_out', {})?.text).toBe('Logged out')
  })

  it('says why signing in failed', () => {
    expect(
      describeAuthEvent('login_failed', { reason: 'invalid_email' }),
    ).toEqual({
      text: 'Couldn’t sign in',
      details: ['the email wasn’t valid'],
    })
  })

  it('is null for other events', () => {
    expect(describeAuthEvent('search_cleared', {})).toBeNull()
  })
})
