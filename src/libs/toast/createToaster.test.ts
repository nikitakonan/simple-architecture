import { createToaster } from './createToaster'

describe('createToaster', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows a message and hides it after the duration', () => {
    const toaster = createToaster({ durationMs: 1000 })

    toaster.show('Saved')

    expect(toaster.getToast()).toEqual({ id: 1, text: 'Saved' })
    vi.advanceTimersByTime(1000)
    expect(toaster.getToast()).toBeNull()
  })

  it('replaces the message, and the old timer leaves the new one alone', () => {
    const toaster = createToaster({ durationMs: 1000 })

    toaster.show('Saved')
    vi.advanceTimersByTime(999)
    toaster.show('Saved again')
    vi.advanceTimersByTime(1)

    expect(toaster.getToast()).toEqual({ id: 2, text: 'Saved again' })
    vi.advanceTimersByTime(1000)
    expect(toaster.getToast()).toBeNull()
  })

  it('hides the message on clear and tells the listeners', () => {
    const toaster = createToaster()
    const listener = vi.fn()
    toaster.subscribe(listener)

    toaster.show('Saved')
    toaster.clear()

    expect(toaster.getToast()).toBeNull()
    expect(listener).toHaveBeenCalledTimes(2)
  })
})
