import { render, screen } from '@testing-library/react'

import { Waiting } from '.'

describe('Waiting', () => {
  it('says that it is loading', () => {
    render(<Waiting />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
  })
})
