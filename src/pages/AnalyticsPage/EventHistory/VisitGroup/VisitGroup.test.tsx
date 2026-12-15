import { render, screen, within } from '@testing-library/react'

import { type HistoryVisit, VisitGroup } from '.'

const event = (id: string, text: string) => ({
  id,
  text,
  name: 'x',
  time: '18:02:09',
  details: [],
  kind: 'other' as const,
  isMinor: false,
  isProblem: false,
})

const VISIT: HistoryVisit = {
  id: 'v1',
  when: '14 Dec, 18:02–18:15',
  summary: '2 actions',
  events: [event('1', 'Signed in'), event('2', 'Logged out')],
}

it('says when the visit was and lists its events in order', () => {
  render(<VisitGroup visit={VISIT} />)

  const visit = screen.getByRole('region', {
    name: 'Visit on 14 Dec, 18:02–18:15',
  })
  expect(within(visit).getByText('2 actions')).toBeInTheDocument()
  const rows = within(visit).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    expect.stringContaining('Signed in'),
    expect.stringContaining('Logged out'),
  ])
})
