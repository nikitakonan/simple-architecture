import { createErrorReporter } from './createErrorReporter'

function throwError(error: unknown, message = '') {
  window.dispatchEvent(new ErrorEvent('error', { error, message }))
}

function rejectPromise(reason: unknown) {
  // jsdom has no PromiseRejectionEvent.
  window.dispatchEvent(
    Object.assign(new Event('unhandledrejection'), { reason }),
  )
}

function setup(maxReports = 10) {
  const onReport = vi.fn()
  const stop = createErrorReporter({ onReport, maxReports }).start()
  const messages = () => onReport.mock.calls.map(([report]) => report.message)
  return { onReport, stop, messages }
}

describe('createErrorReporter', () => {
  it('reports errors and rejections nobody caught', () => {
    const { onReport, stop } = setup()
    const error = new Error('boom')
    error.stack = 'Error: boom\n    at Card (Card.tsx:1:1)'

    throwError(error)
    rejectPromise('no answer')
    stop()

    expect(onReport.mock.calls).toEqual([
      [{ kind: 'error', message: 'Error: boom', stack: error.stack }],
      [{ kind: 'unhandled_rejection', message: 'no answer', stack: '' }],
    ])
  })

  it('reports what the browser knows about an error from another site', () => {
    const { messages, stop } = setup()

    throwError(null, 'Script error.')
    stop()

    expect(messages()).toEqual(['Script error.'])
  })

  it('ignores cancelled requests', () => {
    const { onReport, stop } = setup()

    rejectPromise(new DOMException('Aborted', 'AbortError'))
    stop()

    expect(onReport).not.toHaveBeenCalled()
  })

  it('reports the same error once, and only up to the limit', () => {
    const { messages, stop } = setup(2)
    const error = new Error('same')

    throwError(error)
    throwError(error)
    for (const n of [1, 2, 3]) throwError(new Error(`n${n}`))
    stop()

    expect(messages()).toEqual(['Error: same', 'Error: n1'])
  })

  it('stops listening', () => {
    const { onReport, stop } = setup()

    stop()
    // jsdom reports a window `error` event as uncaught when nothing listens,
    // so keep a no-op listener while checking the reporter is really gone.
    const swallow = () => {}
    window.addEventListener('error', swallow)
    throwError(new Error('late'))
    window.removeEventListener('error', swallow)

    expect(onReport).not.toHaveBeenCalled()
  })
})
