import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { UserList } from '.'

const subject = (email: string | null, label: string) => ({
  key: label,
  email,
  label,
  detail: '1 event',
  isSelected: false,
})
const ANONYMOUS = subject(null, 'Anonymous users')
const ANN = subject('ann@example.com', 'ann@example.com')

describe('UserList', () => {
  const onSelect = vi.fn()
  const onRetry = vi.fn()

  it('lists the guests apart from the users and picks one', async () => {
    render(
      <UserList
        status="success"
        anonymous={ANONYMOUS}
        users={[ANN]}
        onSelect={onSelect}
        onRetry={onRetry}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Signed in · 1' }),
    ).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: /Anonymous users/ }),
    )
    await userEvent.click(
      screen.getByRole('button', { name: /ann@example.com/ }),
    )
    expect(onSelect.mock.calls).toEqual([[null], ['ann@example.com']])
  })

  it('says when nobody has signed in', () => {
    render(
      <UserList
        status="success"
        anonymous={ANONYMOUS}
        users={[]}
        onSelect={onSelect}
        onRetry={onRetry}
      />,
    )

    expect(screen.getByText('Nobody has signed in yet.')).toBeInTheDocument()
  })

  it('shows loading, then an error with a retry', async () => {
    const props = { anonymous: null, users: [], onSelect, onRetry }
    const { rerender } = render(<UserList status="loading" {...props} />)
    expect(screen.getByText('Loading users…')).toBeInTheDocument()

    rerender(<UserList status="error" {...props} />)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
