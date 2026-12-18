import { render } from '@testing-library/react'

import { usePresenter } from './logic/usePresenter'

import { Start } from '.'

vi.mock('./logic/usePresenter')

describe('Start', () => {
  it('renders nothing and lets the presenter move on', () => {
    const { container } = render(<Start />)

    expect(container).toBeEmptyDOMElement()
    expect(usePresenter).toHaveBeenCalled()
  })
})
