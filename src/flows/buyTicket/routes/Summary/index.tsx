import { StepLayout } from '~/flows/buyTicket/components/StepLayout'

import { usePresenter } from './logic/usePresenter'

import styles from './Summary.module.css'

/** Step 4: everything chosen, to check before buying. */
export function Summary() {
  const summary = usePresenter()

  return (
    <StepLayout step="summary" title="Check your ticket">
      <dl className={styles.ticket}>
        {summary.rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt className={styles.label}>{row.label}</dt>
            <dd className={styles.value}>
              {row.value}
              {row.detail && (
                <span className={styles.detail}>{row.detail}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {summary.error && (
        <p className={styles.error} role="alert">
          {summary.error}
        </p>
      )}
      <button
        type="button"
        className={styles.confirm}
        disabled={summary.isSubmitting}
        onClick={summary.confirm}
      >
        {summary.isSubmitting ? 'Buying…' : 'Buy ticket'}
      </button>
    </StepLayout>
  )
}
