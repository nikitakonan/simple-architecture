import { render, screen } from '@testing-library/react'

import { EventRow, type HistoryEvent } from '.'

const EVENT: HistoryEvent = {
  id: 'e1',
  title: 'Favorite added',
  name: 'favorite_added',
  time: '14 Dec, 18:02:09',
  page: 'home',
  details: ['showId: 42', 'source: card'],
  isProblem: false,
}

it('shows when, what, where and the details', () => {
  render(
    <ul>
      <EventRow event={EVENT} />
    </ul>,
  )

  const [row] = screen.getAllByRole('listitem')
  expect(row).toHaveTextContent('14 Dec, 18:02:09')
  expect(row).toHaveTextContent('Favorite added')
  expect(row).toHaveTextContent('favorite_added')
  expect(screen.getByText('on home')).toBeInTheDocument()
  expect(screen.getByText('showId: 42')).toBeInTheDocument()
})
