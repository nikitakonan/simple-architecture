import { track } from '~/libs/analytics/adapters'

export type PaginationProps = {
  page: number
  pageCount: number
  rangeLabel: string
  onChange: (page: number) => void
}

export function usePresenter({
  page,
  pageCount,
  rangeLabel,
  onChange,
}: PaginationProps) {
  const pages = Array.from({ length: pageCount }, (_, index) => ({
    number: index + 1,
    isCurrent: index + 1 === page,
  }))

  const move = (to: number, control: 'previous' | 'next' | 'number') => {
    if (to !== page) track('results_page_changed', { from: page, to, control })
    onChange(to)
  }

  return {
    rangeLabel,
    hasControls: pageCount > 1,
    pages,
    canGoBack: page > 1,
    canGoForward: page < pageCount,
    goBack: () => move(page - 1, 'previous'),
    goForward: () => move(page + 1, 'next'),
    goTo: (number: number) => move(number, 'number'),
  }
}
