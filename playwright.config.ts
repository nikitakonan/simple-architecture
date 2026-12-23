import { defineConfig } from '@playwright/test'

const appUrl = 'http://localhost:4173'
const apiUrl = 'http://localhost:8788'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: appUrl,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command:
        'npm exec -- wrangler dev --ip 127.0.0.1 --port 8788 --inspector-port 0',
      cwd: './server',
      url: `${apiUrl}/flags`,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --host localhost --port 4173 --strictPort',
      env: { VITE_API_URL: apiUrl },
      url: appUrl,
      reuseExistingServer: false,
    },
  ],
})
