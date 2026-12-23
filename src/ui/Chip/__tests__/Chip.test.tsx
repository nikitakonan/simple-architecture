import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ChipModel } from './models/ChipModel'

import { Chip } from '..'

describe('Chip', () => {
  it('renders the label and count and reports its pressed state', () => {
    render(<Chip label="Drama" count={4} selected onClick={() => {}} />)

    const chip = new ChipModel('Drama 4')
    expect(chip.button).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn()
    render(<Chip label="Comedy" onClick={onClick} />)

    const chip = new ChipModel('Comedy')
    expect(chip.button).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(chip.button)
    expect(onClick).toHaveBeenCalledOnce()
  })
})
