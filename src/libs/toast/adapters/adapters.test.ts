import { renderHook } from '@testing-library/react'

import { getToast, showToast, useToast } from '.'

describe('toast adapter', () => {
  it("shows a message in the app's toaster", () => {
    showToast('Saved')

    expect(getToast()?.text).toBe('Saved')
    expect(renderHook(() => useToast()).result.current?.text).toBe('Saved')
  })
})
