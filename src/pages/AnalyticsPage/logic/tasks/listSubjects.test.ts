import { listSubjects } from './listSubjects'

const DATA = {
  users: [
    { email: 'ann@example.com', eventCount: 1, visitCount: 1, lastSeenAt: 1 },
  ],
  anonymous: { eventCount: 0, visitCount: 0, lastSeenAt: null },
}

describe('listSubjects', () => {
  it('has nothing before the users load', () => {
    expect(listSubjects(null, undefined)).toEqual({
      anonymous: null,
      users: [],
    })
  })

  it('marks the user picked', () => {
    const { anonymous, users } = listSubjects(DATA, 'ann@example.com')

    expect(anonymous).toMatchObject({
      email: null,
      label: 'Anonymous users',
      isSelected: false,
    })
    expect(users).toEqual([
      expect.objectContaining({ email: 'ann@example.com', isSelected: true }),
    ])
  })

  it('marks the guests picked with null', () => {
    const { anonymous, users } = listSubjects(DATA, null)

    expect(anonymous?.isSelected).toBe(true)
    expect(users[0].isSelected).toBe(false)
  })
})
