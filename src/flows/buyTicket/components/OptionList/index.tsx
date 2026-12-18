import styles from './OptionList.module.css'
import type { Choice } from '~/flows/buyTicket/types'

type OptionListProps = {
  /** What is chosen, for screen readers: `Theaters`. */
  label: string
  /** `grid` for many short options, like seats. */
  layout?: 'list' | 'grid'
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  onRetry: () => void
  choices: Choice[]
  /** Called with the position of the chosen option. */
  onSelect: (index: number) => void
}

/** The options of one step, with its loading, error and empty states. */
export function OptionList(props: OptionListProps) {
  const { label, layout = 'list', status, choices, onSelect } = props

  if (status === 'error') {
    return (
      <div className={styles.error} role="alert">
        <p>Couldn’t load the options. {props.error}</p>
        <button type="button" className={styles.retry} onClick={props.onRetry}>
          Try again
        </button>
      </div>
    )
  }
  if (status !== 'success') {
    return (
      <p className={styles.note} role="status">
        Loading…
      </p>
    )
  }
  if (choices.length === 0) {
    return <p className={styles.note}>Nothing to choose from yet.</p>
  }

  return (
    <ul className={styles[layout]} aria-label={label}>
      {choices.map((choice, index) => (
        <li key={choice.key}>
          <button
            type="button"
            className={styles.option}
            aria-pressed={choice.selected}
            aria-label={choice.accessibleName}
            onClick={() => onSelect(index)}
          >
            <span className={styles.label}>{choice.label}</span>
            {choice.detail && (
              <span className={styles.detail}>{choice.detail}</span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}
