import { renderHook } from '@testing-library/react'

import { useTrackPage } from './useTrackPage'

import { trackPage } from '~/libs/analytics/adapters'
import type { Page } from '~/utils/paths'

it('reports the page when it changes', () => {
  const { rerender } = renderHook(({ page }) => useTrackPage(page), {
    initialProps: { page: 'home' as Page },
  })
  rerender({ page: 'home' })
  rerender({ page: 'login' })

  expect(vi.mocked(trackPage).mock.calls).toEqual([['home'], ['login']])
})
