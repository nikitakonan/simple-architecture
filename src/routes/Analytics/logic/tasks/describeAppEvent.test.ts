import { describeAppEvent } from './describeAppEvent'

describe('describeAppEvent', () => {
  it('names the page and the site the visitor came from', () => {
    expect(
      describeAppEvent('page_viewed', {
        page: 'home',
        referrer: 'https://www.google.com/search?q=tv',
      }),
    ).toEqual({
      text: 'Opened the search page',
      details: ['came from www.google.com'],
    })
  })

  it('says how long a page was open', () => {
    expect(
      describeAppEvent('page_left', { page: 'login', durationMs: 12_000 }),
    ).toEqual({ text: 'Left the sign-in page', details: ['after 12 s'] })
  })

  it('shows an error by its message, without the stack', () => {
    expect(
      describeAppEvent('exception_thrown', {
        kind: 'error',
        message: 'Boom',
        stack: 'at x (app.js:1)',
      }),
    ).toEqual({ text: 'The app hit an error', details: ['Boom'] })
  })

  it('names the profile tab that was opened', () => {
    expect(
      describeAppEvent('profile_tab_changed', { tab: 'favorites' }),
    ).toEqual({ text: 'Opened the favorites tab', details: [] })
  })

  it('is null for other events', () => {
    expect(describeAppEvent('logged_out', {})).toBeNull()
  })
})
