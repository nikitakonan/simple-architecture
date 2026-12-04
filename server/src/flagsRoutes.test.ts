import { describe, expect, it } from 'vitest'

import { flagsOf, setup } from './flagsRoutes.testUtils'

describe('/flags', () => {
  it('lists every flag with its version as the ETag', async () => {
    const get = setup({ newSearch: true, darkMode: false })

    const response = await get('/flags')

    expect(response.status).toBe(200)
    expect(response.headers.get('ETag')).toBe('"1"')
    expect(response.headers.get('Cache-Control')).toBe('no-cache')
    expect(await flagsOf(response)).toEqual({
      darkMode: false,
      newSearch: true,
    })
  })

  it('switches flags with GET /flags/set and keeps the change', async () => {
    const get = setup({ newSearch: false })

    const response = await get('/flags/set?newSearch=true&darkMode=false')

    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(response.headers.get('ETag')).toBe('"3"')
    expect(await flagsOf(response)).toEqual({
      darkMode: false,
      newSearch: true,
    })
    expect(await flagsOf(await get('/flags'))).toEqual({
      darkMode: false,
      newSearch: true,
    })
  })

  it.each([
    ['/flags/set', 'Pass at least one flag, like ?name=true.'],
    ['/flags/set?newSearch=yes', 'Flag "newSearch" must be true or false.'],
  ])('refuses %s and changes nothing', async (path, error) => {
    const get = setup({ newSearch: false })

    const response = await get(path)

    expect(response.status).toBe(400)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    await expect(response.json()).resolves.toEqual({ error })
    const after = await get('/flags')
    expect(after.headers.get('ETag')).toBe('"1"')
    expect(await flagsOf(after)).toEqual({ newSearch: false })
  })
})
