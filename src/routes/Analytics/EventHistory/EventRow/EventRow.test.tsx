import { render, screen } from '@testing-library/react'

import { EventRow, type HistoryEvent } from '.'

const EVENT: HistoryEvent = {
  id: 'e1',
  text: 'Added “Fargo” to favorites',
  name: 'favorite_added',
  time: '18:02:09',
  details: ['from the show card'],
  kind: 'favorites',
  isMinor: false,
  isProblem: false,
}

const renderRow = (event: HistoryEvent) =>
  render(
    <ol>
      <EventRow event={event} />
    </ol>,
  )

it('shows when, what and the details', () => {
  renderRow(EVENT)

  const [row] = screen.getAllByRole('listitem')
  expect(row).toHaveTextContent('18:02:09')
  expect(row).toHaveTextContent('Added “Fargo” to favorites')
  expect(screen.getByText('from the show card')).toBeInTheDocument()
})

it('keeps the technical name out of what is read aloud', () => {
  renderRow(EVENT)

  expect(screen.getByText('favorite_added')).toHaveAttribute(
    'aria-hidden',
    'true',
  )
})

it('has no list of details when there are none', () => {
  renderRow({ ...EVENT, details: [] })

  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})

it('keeps a minor event on one line', () => {
  renderRow({
    ...EVENT,
    text: 'Opened the search page',
    details: ['came from google.com'],
    isMinor: true,
  })

  expect(
    screen.getByText('Opened the search page · came from google.com'),
  ).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})
