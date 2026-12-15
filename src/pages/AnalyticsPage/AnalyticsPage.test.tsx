import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { fetchAnalyticsUsers, fetchHistory } from '~/api/analytics'
import type { RecordedEvent } from '~/api/types'
import { navigationStore } from '~/stores/navigationStore'

import { AnalyticsPage } from '.'

vi.mock('~/api/analytics')

const ANN = 'ann@example.com'
const event = (
  id: string,
  name: string,
  userEmail: string | null,
  props: RecordedEvent['props'] = {},
) =>
  ({
    id,
    name,
    time: 1_000,
    visitorId: 'v',
    visitId: 'v1',
    context: { page: 'home' },
    props,
    receivedAt: 1_000,
    userEmail,
  }) satisfies RecordedEvent

describe('AnalyticsPage', () => {
  beforeEach(() => {
    vi.mocked(fetchAnalyticsUsers).mockResolvedValue({
      users: [{ email: ANN, eventCount: 1, visitCount: 1, lastSeenAt: 1_000 }],
      anonymous: { eventCount: 2, visitCount: 1, lastSeenAt: 1_000 },
    })
    vi.mocked(fetchHistory).mockImplementation(async (email) => ({
      events: email
        ? [event('a', 'login_succeeded', email)]
        : [
            event('b', 'search_cleared', null),
            event('c', 'page_viewed', null, { page: 'home' }),
          ],
    }))
  })

  it('lists the users and the anonymous group', async () => {
    render(<AnalyticsPage />)

    const users = await screen.findByRole('navigation', { name: 'Users' })
    expect(
      within(users).getByRole('button', { name: /Anonymous users/ }),
    ).toHaveTextContent('2 events')
    expect(
      within(users).getByRole('button', { name: new RegExp(ANN) }),
    ).toBeInTheDocument()
  })

  it('shows the history of the user clicked', async () => {
    render(<AnalyticsPage />)

    await userEvent.click(
      await screen.findByRole('button', { name: new RegExp(ANN) }),
    )

    const history = screen.getByRole('region', { name: `History of ${ANN}` })
    expect(await within(history).findByText('Signed in')).toBeInTheDocument()
    expect(fetchHistory).toHaveBeenCalledWith(ANN, expect.any(AbortSignal))
  })

  it('shows what was done without signing in', async () => {
    render(<AnalyticsPage />)

    await userEvent.click(
      await screen.findByRole('button', { name: /Anonymous users/ }),
    )

    expect(await screen.findByText('Cleared the search')).toBeInTheDocument()
    expect(screen.getByText('Opened the search page')).toBeInTheDocument()
  })

  it('goes back to the search', async () => {
    navigationStore.setState({ page: 'analytics' })
    render(<AnalyticsPage />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Back to search' }),
    )

    expect(navigationStore.getState().page).toBe('home')
  })
})
