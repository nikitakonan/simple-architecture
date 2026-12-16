import { createPageTracker } from './createPageTracker'

function setup() {
  const onView = vi.fn()
  const onLeave = vi.fn()
  return { onView, onLeave, pages: createPageTracker({ onView, onLeave }) }
}

describe('createPageTracker', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('reports each page once, and how long the last one was open', () => {
    const { onView, onLeave, pages } = setup()

    pages.view('home')
    pages.view('home')
    expect(onView).toHaveBeenCalledExactlyOnceWith('home', { isFirst: true })

    vi.advanceTimersByTime(300)
    pages.view('login')

    expect(onLeave).toHaveBeenCalledExactlyOnceWith('home', 300)
    expect(onView).toHaveBeenLastCalledWith('login', { isFirst: false })
  })

  it('does not count the time the tab is hidden', () => {
    const { onView, onLeave, pages } = setup()
    pages.view('home')

    vi.advanceTimersByTime(100)
    pages.hide()
    pages.hide()
    vi.advanceTimersByTime(5000)
    pages.show()
    vi.advanceTimersByTime(200)
    pages.hide()

    expect(onLeave.mock.calls).toEqual([
      ['home', 100],
      ['home', 200],
    ])
    expect(onView).toHaveBeenCalledOnce()
  })

  it('reports nothing before the first page', () => {
    const { onLeave, pages } = setup()

    pages.show()
    pages.hide()

    expect(onLeave).not.toHaveBeenCalled()
  })

  it('knows the page on screen', () => {
    const { pages } = setup()
    expect(pages.current()).toBeNull()

    pages.view('login')

    expect(pages.current()).toBe('login')
  })
})
