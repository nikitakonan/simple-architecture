import { createStoredId } from './createStoredId'

const KEY = 'test.id'

describe('createStoredId', () => {
  afterEach(() => localStorage.clear())

  it('makes an id once and stores it', () => {
    const newId = vi.fn(() => 'new')
    const getId = createStoredId({
      key: KEY,
      getStorage: () => localStorage,
      newId,
    })

    expect([getId(), getId()]).toEqual(['new', 'new'])
    expect(newId).toHaveBeenCalledOnce()
    expect(localStorage.getItem(KEY)).toBe('new')
  })

  it('uses the stored id', () => {
    localStorage.setItem(KEY, 'stored')

    expect(createStoredId({ key: KEY, getStorage: () => localStorage })()).toBe(
      'stored',
    )
  })

  it('keeps one id for the page load when storage is blocked', () => {
    let ids = 0
    const getId = createStoredId({
      key: KEY,
      getStorage: () => {
        throw new Error('blocked')
      },
      newId: () => `id-${++ids}`,
    })

    expect([getId(), getId()]).toEqual(['id-1', 'id-1'])
  })
})
