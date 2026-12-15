export type ErrorKind = 'error' | 'unhandled_rejection'

export type ErrorReport = {
  kind: ErrorKind
  message: string
  /** Cut to `maxStack` characters; empty when there is none. */
  stack: string
}

type ErrorLike = { name: string; message: string; stack?: unknown }

/**
 * An `Error`, or an error object from elsewhere (a `DOMException`, an error
 * from an iframe) that `instanceof Error` would miss.
 */
export function isErrorLike(thrown: unknown): thrown is ErrorLike {
  return (
    typeof thrown === 'object' &&
    thrown !== null &&
    typeof (thrown as ErrorLike).name === 'string' &&
    typeof (thrown as ErrorLike).message === 'string'
  )
}

/** Turns anything that was thrown into text that can be sent. */
export function describeError(
  thrown: unknown,
  kind: ErrorKind,
  maxStack: number,
): ErrorReport {
  if (isErrorLike(thrown)) {
    return {
      kind,
      message: `${thrown.name}: ${thrown.message}`,
      stack:
        typeof thrown.stack === 'string' ? thrown.stack.slice(0, maxStack) : '',
    }
  }
  // `throw 'text'` and `Promise.reject(42)` are allowed too.
  let message: string
  try {
    message = typeof thrown === 'string' ? thrown : JSON.stringify(thrown)
  } catch {
    message = String(thrown)
  }
  return { kind, message: String(message).slice(0, maxStack), stack: '' }
}
