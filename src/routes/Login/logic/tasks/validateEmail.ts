// The same loose check as the server: something@something.tld, no spaces.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type InvalidEmail = {
  reason: 'empty' | 'invalid_email'
  message: string
}

/** Why `email` can't be used to sign in, or `null` when it can. */
export function validateEmail(email: string): InvalidEmail | null {
  const value = email.trim()
  if (value === '') return { reason: 'empty', message: 'Enter your email.' }
  if (!EMAIL.test(value)) {
    return { reason: 'invalid_email', message: 'Enter a valid email address.' }
  }
  return null
}
