import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { EventHistory } from '.'

const VISIT = {
  id: 'v1',
  when: '14 Dec, 18:02',
  summary: '1 action',
  events: [
    {
      id: 'e1',
      text: 'Logged out',
      name: 'logged_out',
      time: '18:02:09',
      details: [],
      kind: 'auth' as const,
      isMinor: false,
      isProblem: false,
    },
  ],
}

describe('EventHistory', () => {
  const onRetry = vi.fn()

  it('asks to pick someone first', () => {
    render(
      <EventHistory title={null} status="idle" visits={[]} onRetry={onRetry} />,
    )

    expect(screen.getByText(/Pick a user/)).toBeInTheDocument()
  })

  it('lists the visits of the one picked', () => {
    render(
      <EventHistory
        title="ann@example.com"
        status="success"
        visits={[VISIT]}
        onRetry={onRetry}
      />,
    )

    const history = screen.getByRole('region', {
      name: 'History of ann@example.com',
    })
    expect(history).toHaveTextContent('14 Dec, 18:02')
    expect(history).toHaveTextContent('Logged out')
  })

  it.each([
    ['loading', 'Loading the history…'],
    ['success', 'No events yet.'],
  ] as const)('explains an empty %s history', (status, text) => {
    render(
      <EventHistory title="x" status={status} visits={[]} onRetry={onRetry} />,
    )

    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('offers to try again after an error', async () => {
    render(
      <EventHistory title="x" status="error" visits={[]} onRetry={onRetry} />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Couldn’t load the history.',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
