import type { ReactNode } from 'react'

import styles from './Poster.module.css'

type PosterProps = {
  imageUrl: string | null
  /** Shown instead of the image when there is none. */
  initials: string
  /** 0–5: the placeholder colour when there is no image. */
  tone: number
  status: string
  /** Controls in the top right corner, like the favorite star. */
  children?: ReactNode
}

export function Poster({
  imageUrl,
  initials,
  tone,
  status,
  children,
}: PosterProps) {
  return (
    <div className={styles.poster} data-tone={tone}>
      {imageUrl ? (
        <img className={styles.image} src={imageUrl} alt="" loading="lazy" />
      ) : (
        <span className={styles.initials} aria-hidden="true">
          {initials}
        </span>
      )}
      {status && <span className={styles.status}>{status}</span>}
      {children && <span className={styles.actions}>{children}</span>}
    </div>
  )
}
