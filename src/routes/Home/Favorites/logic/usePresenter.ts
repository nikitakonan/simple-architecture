import {
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

import * as favoritesApi from '~/api/favorites'
import { isSavingFavorite } from '~/tasks/isSavingFavorite'
import { toggleFavorite } from '~/tasks/toggleFavorite'
import { formatFavoriteRow } from './tasks/formatFavoriteRow'

import { useFavorites } from './useFavorites'

import { track } from '~/libs/analytics/adapters'

type CloseMethod = 'button' | 'escape' | 'outside_click'

export function usePresenter() {
  const { items, savingIds } = useFavorites()
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()

  const open = () => {
    setIsOpen(true)
    track('favorites_opened', { count: items.length })
  }
  const close = (method: CloseMethod) => {
    if (!isOpen) return
    setIsOpen(false)
    track('favorites_closed', { method })
  }

  // A click anywhere outside the button and the panel closes the panel. Only
  // an open panel listens, so the closure always sees `isOpen` as true.
  useEffect(() => {
    if (!isOpen) return
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return
      setIsOpen(false)
      track('favorites_closed', { method: 'outside_click' })
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () =>
      document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [isOpen])

  return {
    rootRef,
    panelId,
    isOpen,
    count: items.length,
    rows: useMemo(() => items.map(formatFavoriteRow), [items]),
    isSaving: (id: number) => isSavingFavorite({ savingIds }, id),
    // The panel reports an id; the task toggles the whole show.
    toggleById: (id: number) => {
      const show = items.find((item) => item.id === id)
      if (show) void toggleFavorite(show, favoritesApi, 'panel')
    },
    toggleOpen: () => (isOpen ? close('button') : open()),
    close: () => close('button'),
    closeOnEscape: (event: KeyboardEvent) => {
      if (event.key === 'Escape') close('escape')
    },
  }
}
