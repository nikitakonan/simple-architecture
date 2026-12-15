import { describeSearchEvent } from './describeSearchEvent'

describe('describeSearchEvent', () => {
  it('says what was searched, how many results and how', () => {
    expect(
      describeSearchEvent('search_performed', {
        query: 'friends',
        resultCount: 12,
        source: 'suggestion',
        durationMs: 843,
      }),
    ).toEqual({
      text: 'Searched for “friends”',
      details: [
        '12 results',
        'picked from the suggestions',
        'loaded in 843 ms',
      ],
    })
  })

  it('describes filters and pages', () => {
    expect(
      describeSearchEvent('genre_selected', { genre: 'Drama', matchCount: 1 }),
    ).toEqual({ text: 'Filtered the results by “Drama”', details: ['1 show'] })
    expect(
      describeSearchEvent('results_page_changed', {
        from: 1,
        to: 2,
        control: 'next',
      }),
    ).toEqual({
      text: 'Went to page 2 of the results',
      details: ['from page 1', 'with “Next”'],
    })
  })

  it('leaves out the details that are missing', () => {
    expect(describeSearchEvent('search_performed', {})).toEqual({
      text: 'Searched for an empty query',
      details: [],
    })
  })

  it('shows a value it has no label for as it is', () => {
    expect(
      describeSearchEvent('genre_reset', { source: 'keyboard' })?.details,
    ).toEqual(['keyboard'])
  })

  it('is null for other events', () => {
    expect(describeSearchEvent('favorite_added', {})).toBeNull()
    expect(describeSearchEvent('toString', {})).toBeNull()
  })
})
