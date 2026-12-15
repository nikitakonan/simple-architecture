import { SubjectButton } from './SubjectButton'

import styles from './UserList.module.css'

type Subject = {
  key: string
  email: string | null
  label: string
  detail: string
  isSelected: boolean
}

type UserListProps = {
  status: 'idle' | 'loading' | 'success' | 'error'
  /** The guests' group, once the list has loaded. */
  anonymous: Subject | null
  users: Subject[]
  /** Gets the user's email, or `null` for the guests. */
  onSelect: (email: string | null) => void
  onRetry: () => void
}

/** The guests' group and the signed-in users with events. */
export function UserList({
  status,
  anonymous,
  users,
  onSelect,
  onRetry,
}: UserListProps) {
  return (
    <nav className={styles.panel} aria-label="Users">
      {status === 'error' && (
        <div role="alert" className={styles.error}>
          <p>Couldn’t load the users.</p>
          <button type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
      {!anonymous && status === 'loading' && (
        <p className={styles.note}>Loading users…</p>
      )}

      {anonymous && (
        <>
          <h2 className={styles.heading}>Without sign-in</h2>
          <SubjectButton
            label={anonymous.label}
            detail={anonymous.detail}
            isSelected={anonymous.isSelected}
            isAnonymous
            onClick={() => onSelect(null)}
          />

          <h2 className={styles.heading}>Signed in · {users.length}</h2>
          {users.length === 0 && (
            <p className={styles.note}>Nobody has signed in yet.</p>
          )}
          <ul className={styles.list}>
            {users.map((user) => (
              <li key={user.key}>
                <SubjectButton
                  label={user.label}
                  detail={user.detail}
                  isSelected={user.isSelected}
                  onClick={() => onSelect(user.email)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </nav>
  )
}
