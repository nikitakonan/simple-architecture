import { StarButton } from '~/ui/StarButton'

import { usePresenter } from './logic/usePresenter'

import styles from './FavoritesTab.module.css'

/** The user's favorite shows, each with its star to remove it again. */
export function FavoritesTab() {
  const favorites = usePresenter()

  if (favorites.rows.length === 0) {
    return (
      <section className={styles.empty}>
        <p className={styles.lead}>No favorites yet.</p>
        <p className={styles.note}>Tap the star on a show to keep it here.</p>
      </section>
    )
  }

  return (
    <ul className={styles.list}>
      {favorites.rows.map((row) => (
        <li key={row.id} className={styles.item}>
          {row.imageUrl ? (
            <img className={styles.thumb} src={row.imageUrl} alt="" />
          ) : (
            <span className={styles.thumb} aria-hidden="true" />
          )}
          <span className={styles.text}>
            <span className={styles.name}>{row.name}</span>
            {row.meta && <span className={styles.meta}>{row.meta}</span>}
          </span>
          <StarButton
            label={row.starLabel}
            pressed
            busy={favorites.isSaving(row.id)}
            onClick={() => favorites.toggleById(row.id)}
          />
        </li>
      ))}
    </ul>
  )
}
