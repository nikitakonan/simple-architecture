import { renderHook, waitFor } from '@testing-library/react'

import { fetchFlags } from '~/api/flags'

import { isFlagEnabled, useFeatureFlagsPolling, useFlag } from '.'

vi.mock('~/api/flags')

describe('feature flags adapter', () => {
  it('has every flag off before anything is loaded', () => {
    expect(isFlagEnabled('newSearch')).toBe(false)
  })

  it('loads the flags from the API while polling', async () => {
    vi.mocked(fetchFlags).mockResolvedValue({ flags: { newSearch: true } })
    const { result } = renderHook(() => {
      useFeatureFlagsPolling()
      return useFlag('newSearch')
    })

    await waitFor(() => expect(result.current).toBe(true))
    expect(isFlagEnabled('newSearch')).toBe(true)
    expect(fetchFlags).toHaveBeenCalledWith(expect.any(AbortSignal))
  })
})
