import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { FavoritesTab } from '.'

vi.mock('./logic/usePresenter')

const base = {
  rows: [],
  isSaving: (id: number) => id === 2,
  toggleById: vi.fn(),
}

describe('FavoritesTab', () => {
  it('explains how to add favorites when there are none', () => {
    vi.mocked(usePresenter).mockReturnValue(base)

    renderWithRouter(<FavoritesTab />)

    expect(screen.getByText('No favorites yet.')).toBeInTheDocument()
  })

  it('lists the favorites with their stars', async () => {
    const toggleById = vi.fn()
    vi.mocked(usePresenter).mockReturnValue({
      ...base,
      toggleById,
      rows: [
        {
          id: 2,
          name: 'Lost',
          meta: '2004 · ABC',
          imageUrl: null,
          starLabel: 'Favorite Lost (2004 · ABC)',
        },
      ],
    })

    renderWithRouter(<FavoritesTab />)

    const star = screen.getByRole('button', {
      name: 'Favorite Lost (2004 · ABC)',
    })
    expect(star).toHaveAttribute('aria-pressed', 'true')
    expect(star).toHaveAttribute('aria-busy', 'true')

    await userEvent.click(star)
    expect(toggleById).toHaveBeenCalledWith(2)
  })
})
