import { StarButton } from '~/ui/StarButton'

import { type ShowCardProps, usePresenter } from './logic/usePresenter'
import { Poster } from './Poster'

import styles from './ShowCard.module.css'

export function ShowCard(props: ShowCardProps) {
  const { card, design, openLink, trackOpen, ...favorite } = usePresenter(props)

  return (
    <li className={styles.card} data-design={design}>
      <Poster
        imageUrl={card.imageUrl}
        initials={card.initials}
        tone={card.tone}
        status={card.status}
      >
        {favorite.canFavorite && (
          <StarButton
            label={favorite.favoriteLabel}
            pressed={favorite.isFavorite}
            busy={favorite.isSavingFavorite}
            onClick={favorite.toggleFavorite}
          />
        )}
      </Poster>
      <div className={styles.heading}>
        <h2 className={styles.name}>{card.name}</h2>
        {card.meta && <p className={styles.meta}>{card.meta}</p>}
      </div>
      {card.genres.length > 0 && (
        <ul className={styles.genres} aria-label="Genres">
          {card.genres.map((genre) => (
            <li key={genre} className={styles.genre}>
              {genre}
            </li>
          ))}
        </ul>
      )}
      {card.summary && <p className={styles.summary}>{card.summary}</p>}
      {openLink && (
        <a
          className={styles.open}
          href={openLink.href}
          target="_blank"
          rel="noreferrer"
          aria-label={openLink.label}
          onClick={trackOpen}
        >
          Open show
        </a>
      )}
    </li>
  )
}
