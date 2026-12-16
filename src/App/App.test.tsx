import { render, screen } from '@testing-library/react'

import { usePresenter } from './logic/usePresenter'

import { App } from '.'

vi.mock('./logic/usePresenter')
vi.mock('./Routes', () => ({ Routes: () => <p>Routes</p> }))

it('runs the presenter and shows the routes', () => {
  render(<App />)

  expect(usePresenter).toHaveBeenCalled()
  expect(screen.getByText('Routes')).toBeInTheDocument()
})
