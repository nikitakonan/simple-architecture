import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SubjectButton } from '.'

it('shows who it is and whether it is picked', async () => {
  const onClick = vi.fn()
  render(
    <SubjectButton
      label="ann@example.com"
      detail="3 events"
      isSelected
      onClick={onClick}
    />,
  )

  const button = screen.getByRole('button', { name: /ann@example.com/ })
  expect(button).toHaveTextContent('3 events')
  expect(button).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(button)
  expect(onClick).toHaveBeenCalledOnce()
})
