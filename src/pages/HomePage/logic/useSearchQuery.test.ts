import { act, renderHook } from '@testing-library/react'

import { useSearchQuery } from './useSearchQuery'

import { track } from '~/libs/analytics/adapters'

const open = (search: string) => {
  window.history.replaceState(null, '', `/${search}`)
  return renderHook(() => useSearchQuery()).result
}

describe('useSearchQuery', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('searches for the typed text after a pause', () => {
    const result = open('')

    act(() => result.current.typeQuery('mur'))
    act(() => result.current.typeQuery('murder '))
    expect(result.current).toMatchObject({
      query: 'murder ',
      searchQuery: '',
      isWaiting: true,
      source: 'typed',
    })

    act(() => vi.advanceTimersByTime(400))
    expect(result.current).toMatchObject({
      searchQuery: 'murder',
      isWaiting: false,
    })
    expect(track).toHaveBeenCalledExactlyOnceWith('search_input_started')
  })

  it('restores the query of the URL and clears it at once', () => {
    const result = open('?q=office')
    expect(result.current).toMatchObject({
      searchQuery: 'office',
      source: 'restored',
    })

    act(() => result.current.clearQuery())

    expect(result.current.searchQuery).toBe('')
    expect(track).toHaveBeenCalledExactlyOnceWith('search_cleared')
  })

  it('does not search for the old text when typing right after clearing', () => {
    const result = open('?q=office')

    act(() => result.current.clearQuery())
    act(() => vi.advanceTimersByTime(50))
    act(() => result.current.typeQuery('space'))

    expect(result.current.searchQuery).toBe('')
    expect(vi.mocked(track).mock.calls).toEqual([
      ['search_cleared'],
      ['search_input_started'],
    ])
  })

  it('tells a suggestion from typed text', () => {
    const result = open('')

    act(() => result.current.pickSuggestion('dragon'))

    expect(result.current).toMatchObject({
      query: 'dragon',
      source: 'suggestion',
    })
    expect(track).not.toHaveBeenCalled()
  })
})
