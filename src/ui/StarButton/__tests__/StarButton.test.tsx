import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { StarButtonModel } from './models/StarButtonModel'

import { StarButton } from '..'

describe('StarButton', () => {
  it('reports its pressed state and handles clicks', async () => {
    const onClick = vi.fn()
    render(<StarButton label="Favorite Lost" pressed onClick={onClick} />)

    const star = new StarButtonModel('Favorite Lost')
    expect(star.button).toHaveAttribute('aria-pressed', 'true')
    expect(star.button).toHaveAttribute('aria-busy', 'false')
    await userEvent.click(star.button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('marks itself busy while saving', () => {
    render(
      <StarButton
        label="Favorite Lost"
        pressed={false}
        busy
        onClick={vi.fn()}
      />,
    )

    const star = new StarButtonModel('Favorite Lost')
    expect(star.button).toHaveAttribute('aria-pressed', 'false')
    expect(star.button).toHaveAttribute('aria-busy', 'true')
  })
})
