import { describeEvent } from './describeEvent'

describe('describeEvent', () => {
  it('tells what part of the app an event is about', () => {
    expect(describeEvent('search_cleared', {}).kind).toBe('search')
    expect(describeEvent('favorites_opened', {}).kind).toBe('favorites')
    expect(describeEvent('login_opened', {}).kind).toBe('auth')
    expect(describeEvent('exception_thrown', {}).kind).toBe('app')
  })

  it('marks page views and typing as minor', () => {
    expect(describeEvent('page_viewed', { page: 'home' }).isMinor).toBe(true)
    expect(describeEvent('search_input_started', {}).isMinor).toBe(true)
    expect(describeEvent('logged_out', {}).isMinor).toBe(false)
  })

  it('shows an event it doesn’t know by its name and details', () => {
    expect(describeEvent('tab_hidden', { count: 2, note: '' })).toEqual({
      text: 'Tab hidden',
      details: ['count: 2', 'note: —'],
      kind: 'other',
      isMinor: false,
    })
  })
})
