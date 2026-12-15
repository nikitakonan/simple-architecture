/** The short commit hash of the build, or `dev` (`vite.config.ts`). */
declare const __APP_VERSION__: string

interface ImportMetaEnv {
  /** Base URL of the API Worker, without a trailing slash. */
  readonly VITE_API_URL?: string
}
