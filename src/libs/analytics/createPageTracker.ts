export type PageTrackerOptions<Page extends string> = {
  onView: (page: Page, info: { isFirst: boolean }) => void
  /** `durationMs` is how long the page was on screen since it was shown. */
  onLeave: (page: Page, durationMs: number) => void
}

export type PageTracker<Page extends string> = {
  /** The page now on screen. Reporting the same page again does nothing. */
  view: (page: Page) => void
  /** The page last viewed, `null` before the first one. */
  current: () => Page | null
  /** The tab was hidden or closed. */
  hide: () => void
  /** The tab is visible again. */
  show: () => void
}

/**
 * Tells when a page is viewed and left; the app reports each page it shows,
 * from its router or its own state. Hiding the
 * tab counts as leaving, because a hidden tab may never come back. After a
 * return the time starts again, so a page's total is the sum of its leaves.
 */
export function createPageTracker<Page extends string>({
  onView,
  onLeave,
}: PageTrackerOptions<Page>): PageTracker<Page> {
  let current: Page | null = null
  /** `null` while the tab is hidden. */
  let shownAt: number | null = null

  const hide = () => {
    if (current === null || shownAt === null) return
    const durationMs = Date.now() - shownAt
    shownAt = null
    onLeave(current, durationMs)
  }

  return {
    view(page) {
      if (page === current) return
      const isFirst = current === null
      hide()
      current = page
      shownAt = Date.now()
      onView(page, { isFirst })
    },
    current: () => current,
    hide,
    show() {
      if (current !== null) shownAt ??= Date.now()
    },
  }
}
