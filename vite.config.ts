/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// GitHub Actions builds a commit; anything else is a local build.
const appVersion = process.env.GITHUB_SHA?.slice(0, 7) ?? 'dev'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(appVersion) },
  // Source maps turn a minified stack back into the code. `hidden` leaves no
  // link to them in the bundle; the deploy workflow keeps them out of the site.
  build: { sourcemap: 'hidden' },
  resolve: {
    alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    // The API in server/ has its own Vitest config and runs in Node.
    exclude: [...configDefaults.exclude, 'server/**'],
  },
})
