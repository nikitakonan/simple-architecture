import { renderHook } from '@testing-library/react'

import { usePresenter } from './usePresenter'

import { useFlag, useFlagsReady } from '~/libs/featureFlags/adapters'

vi.mock('~/libs/featureFlags/adapters')

describe('BuyTicketFlow usePresenter', () => {
  it('opens the flow when the buyTicket flag is on', () => {
    vi.mocked(useFlag).mockReturnValue(true)
    vi.mocked(useFlagsReady).mockReturnValue(true)

    const { result } = renderHook(() => usePresenter())

    expect(result.current.access).toBe('open')
    expect(useFlag).toHaveBeenCalledWith('buyTicket')
  })

  it('waits for the flags before closing it', () => {
    vi.mocked(useFlag).mockReturnValue(false)
    vi.mocked(useFlagsReady).mockReturnValue(false)

    expect(renderHook(() => usePresenter()).result.current.access).toBe(
      'waiting',
    )
  })
})
