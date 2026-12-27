export class UserFacingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UserFacingError'
  }
}

/** The text to show for an error: ours as written, anything else logged and replaced. */
export function publicMessage(err: unknown): string {
  if (err instanceof UserFacingError) return err.message
  console.error('[request] failed:', err)
  return 'Something went wrong. Please try again.'
}

// SQLite names the columns, the callers know the index names.
const UNIQUE_KEYS: Record<string, string> = {
  'users.email': 'users_email_unique',
  'users.username': 'users_username_unique',
  'users.discord_id': 'users_discord_id_unique',
}

export function duplicateKey(err: unknown): string | null {
  type DbError = { message?: string; cause?: DbError }
  for (let e = err as DbError | undefined; e; e = e.cause) {
    const columns = e.message?.match(/UNIQUE constraint failed: ([\w.]+)/)?.[1]
    if (columns !== undefined) return UNIQUE_KEYS[columns] ?? columns
  }
  return null
}
