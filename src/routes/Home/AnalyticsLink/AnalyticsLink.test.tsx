import { screen } from '@testing-library/react'

import { renderWithRouter } from '~/test/renderWithRouter'
import { AnalyticsLink } from '.'

it('links to the analytics page', () => {
  renderWithRouter(<AnalyticsLink />)

  expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute(
    'href',
    '/analytics',
  )
})
