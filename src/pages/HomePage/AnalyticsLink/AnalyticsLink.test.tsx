import { render, screen } from '@testing-library/react'

import { AnalyticsLink } from '.'

it('links to the analytics page', () => {
  render(<AnalyticsLink />)

  expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute(
    'href',
    '#analytics',
  )
})
