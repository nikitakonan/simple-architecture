import { render, screen } from '@testing-library/react'

import { Poster } from '.'

describe('Poster', () => {
  it('shows the image and the status', () => {
    const { container } = render(
      <Poster
        imageUrl="https://example.com/p.jpg"
        initials="MSW"
        tone={1}
        status="Ended"
      />,
    )

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://example.com/p.jpg',
    )
    expect(screen.getByText('Ended')).toBeInTheDocument()
    expect(screen.queryByText('MSW')).not.toBeInTheDocument()
  })

  it('shows the initials without an image, and its controls', () => {
    render(
      <Poster imageUrl={null} initials="MSW" tone={1} status="">
        <button type="button">Star</button>
      </Poster>,
    )

    expect(screen.getByText('MSW')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Star' })).toBeInTheDocument()
  })
})
