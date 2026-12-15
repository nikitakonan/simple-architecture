import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import { followUrl } from '~/tasks/followUrl'

import { App } from './App'

import { startAnalytics } from '~/libs/analytics/adapters'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root not found')
}

startAnalytics()
followUrl()

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
