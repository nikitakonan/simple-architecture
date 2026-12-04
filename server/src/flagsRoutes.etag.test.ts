import { describe, expect, it } from 'vitest'

import { flagsOf, ORIGIN, setup } from './flagsRoutes.testUtils'

const ifNoneMatch = (etag: string) => ({ headers: { 'If-None-Match': etag } })

describe('/flags polling', () => {
  it('answers 304 with no body while the version is the same', async () => {
    const get = setup({ newSearch: false })

    const response = await get('/flags', ifNoneMatch('"1"'))

    expect(response.status).toBe(304)
    expect(response.headers.get('ETag')).toBe('"1"')
    expect(await response.text()).toBe('')
  })

  it('sends the flags again once one changes', async () => {
    const get = setup({ newSearch: false })
    await get('/flags/set?newSearch=true')

    const response = await get('/flags', ifNoneMatch('"1"'))

    expect(response.status).toBe(200)
    expect(response.headers.get('ETag')).toBe('"2"')
    expect(await flagsOf(response)).toEqual({ newSearch: true })
  })

  it('keeps the version when a flag is set to the value it has', async () => {
    const get = setup({ newSearch: false })
    await get('/flags/set?newSearch=false')

    const response = await get('/flags', ifNoneMatch('"1"'))

    expect(response.status).toBe(304)
  })

  it('lets a browser page send If-None-Match and read the ETag', async () => {
    const get = setup()

    const preflight = await get('/flags', {
      method: 'OPTIONS',
      headers: {
        Origin: ORIGIN,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'if-none-match',
      },
    })
    const response = await get('/flags', { headers: { Origin: ORIGIN } })

    expect(preflight.headers.get('Access-Control-Allow-Headers')).toMatch(
      /If-None-Match/i,
    )
    expect(response.headers.get('Access-Control-Expose-Headers')).toMatch(
      /ETag/i,
    )
  })
})
