import { describeError, type ErrorReport, isErrorLike } from './describeError'

export type ErrorReporterOptions = {
  onReport: (report: ErrorReport) => void
  /** At most this many reports per page load, so a loop can't flood anyone. */
  maxReports?: number
  maxStack?: number
}

export type ErrorReporter = {
  /** Listens for errors nobody caught; returns how to stop. */
  start: () => () => void
}

/** A cancelled request is not a failure. */
function isAbort(thrown: unknown): boolean {
  return isErrorLike(thrown) && thrown.name === 'AbortError'
}

/**
 * Reports the errors nobody caught: thrown ones, React's render errors
 * (React 19 sends them to `window` too) and rejected promises nobody awaited.
 * The same error is reported once.
 */
export function createErrorReporter({
  onReport,
  maxReports = 10,
  maxStack = 1500,
}: ErrorReporterOptions): ErrorReporter {
  const seen = new Set<string>()

  const report = (report: ErrorReport) => {
    const key = `${report.message}\n${report.stack}`
    if (seen.has(key) || seen.size >= maxReports) return
    seen.add(key)
    onReport(report)
  }

  // `error` is null for a script from another site: only "Script error." is known.
  const onError = (event: ErrorEvent) => {
    if (isAbort(event.error)) return
    report(describeError(event.error ?? event.message, 'error', maxStack))
  }
  const onRejection = (event: PromiseRejectionEvent) => {
    if (isAbort(event.reason)) return
    report(describeError(event.reason, 'unhandled_rejection', maxStack))
  }

  return {
    start() {
      window.addEventListener('error', onError)
      window.addEventListener('unhandledrejection', onRejection)
      return () => {
        window.removeEventListener('error', onError)
        window.removeEventListener('unhandledrejection', onRejection)
      }
    },
  }
}
