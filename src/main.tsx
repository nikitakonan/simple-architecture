import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import './index.css'

import { App } from './App'

import { startAnalytics } from '~/libs/analytics/adapters'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root not found')
}

startAnalytics()

createRoot(rootElement).render(
  <StrictMode>
    {/* The hash keeps routes working on GitHub Pages, which has no rewrites. */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
