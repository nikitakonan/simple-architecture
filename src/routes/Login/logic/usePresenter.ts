import { type FormEvent, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import * as authApi from '~/api/auth'
import { leaveLogin } from './tasks/leaveLogin'
import { logIn } from './tasks/logIn'
import { validateEmail } from './tasks/validateEmail'

import { readReturnTo } from './utils/readReturnTo'

import { track } from '~/libs/analytics/adapters'

export function usePresenter() {
  const navigate = useNavigate()
  // A page that needs a session sends the user here and expects them back.
  const returnTo = readReturnTo(useLocation().state)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (isSubmitting) return
    const invalid = validateEmail(email)
    setError(invalid?.message ?? null)
    if (invalid) {
      track('login_failed', { reason: invalid.reason })
      return
    }

    setIsSubmitting(true)
    // On success the task opens the home route, which unmounts this one.
    const failed = await logIn(email, authApi, navigate, returnTo)
    if (failed) {
      setError(failed)
      setIsSubmitting(false)
    }
  }

  return {
    email,
    // Typing again hides the old error until the next submit.
    changeEmail: (value: string) => {
      setEmail(value)
      setError(null)
    },
    error,
    isSubmitting,
    submit,
    goBack: () => leaveLogin(navigate),
  }
}
