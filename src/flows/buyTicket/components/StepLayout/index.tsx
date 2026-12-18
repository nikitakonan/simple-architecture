import { Link } from 'react-router'

import { type StepLayoutProps, usePresenter } from './logic/usePresenter'

import styles from './StepLayout.module.css'

/** The frame of every step: the show, the progress, Back and Cancel. */
export function StepLayout(props: StepLayoutProps) {
  const layout = usePresenter(props)

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Buying a ticket for {layout.showName}</p>
        <p className={styles.progress}>{layout.progress}</p>
        <progress
          className={styles.bar}
          value={layout.position}
          max={layout.count}
          aria-label={layout.progress}
        />
        <h1 className={styles.title}>{props.title}</h1>
      </header>

      {props.children}

      <footer className={styles.footer}>
        <Link className={styles.back} to={layout.backTo}>
          Back
        </Link>
        <button type="button" className={styles.cancel} onClick={layout.cancel}>
          Cancel purchase
        </button>
      </footer>
    </main>
  )
}
