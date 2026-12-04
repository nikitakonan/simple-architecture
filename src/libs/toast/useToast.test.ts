import { act, renderHook } from '@testing-library/react'

import { createToaster } from './createToaster'
import { useToast } from './useToast'

describe('useToast', () => {
  it('follows the message on screen', () => {
    const toaster = createToaster()
    const { result } = renderHook(() => useToast(toaster))
    expect(result.current).toBeNull()

    act(() => toaster.show('Saved'))
    expect(result.current).toEqual({ id: 1, text: 'Saved' })

    act(() => toaster.clear())
    expect(result.current).toBeNull()
  })
})
