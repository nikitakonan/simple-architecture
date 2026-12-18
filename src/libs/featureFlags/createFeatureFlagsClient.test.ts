import { waitFor } from '@testing-library/react'

import { createFeatureFlagsClient } from './createFeatureFlagsClient'

function setup(load = vi.fn().mockResolvedValue({ beta: true })) {
  const flags = createFeatureFlagsClient({ load, fallback: { dark: true } })
  return { flags, load }
}

describe('createFeatureFlagsClient', () => {
  it('starts from the fallback; a flag nobody created is off', () => {
    const { flags, load } = setup()

    expect(flags.isEnabled('dark')).toBe(true)
    expect(flags.isEnabled('beta')).toBe(false)
    expect(load).not.toHaveBeenCalled()
  })

  it('reads every flag the source has when polling starts', async () => {
    const { flags } = setup()
    const listener = vi.fn()
    flags.subscribe(listener)

    const stop = flags.start()

    await waitFor(() => expect(flags.isEnabled('beta')).toBe(true))
    expect(flags.isEnabled('dark')).toBe(true)
    expect(listener).toHaveBeenCalledOnce()
    stop()
  })

  it('lets the source turn a fallback flag off', async () => {
    const { flags } = setup(vi.fn().mockResolvedValue({ dark: false }))

    const stop = flags.start()

    await waitFor(() => expect(flags.isEnabled('dark')).toBe(false))
    stop()
  })

  it('skips a value that is not a boolean', async () => {
    const { flags, load } = setup(
      vi.fn().mockResolvedValue({ dark: 'no', beta: true }),
    )

    const stop = flags.start()

    await waitFor(() => expect(flags.isEnabled('beta')).toBe(true))
    expect(load).toHaveBeenCalledOnce()
    expect(flags.isEnabled('dark')).toBe(true)
    stop()
  })

  it('is ready after the first load, even a failed one', async () => {
    const { flags } = setup(vi.fn().mockRejectedValue(new Error('down')))
    expect(flags.isReady()).toBe(false)

    const stop = flags.start()

    await waitFor(() => expect(flags.isReady()).toBe(true))
    expect(flags.isEnabled('dark')).toBe(true)
    stop()
  })
})
