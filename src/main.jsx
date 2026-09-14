import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import Root from './Root.jsx'
import { resolveRoute } from './routes.js'

const container = document.getElementById('root')
const route = resolveRoute(window.location.pathname)
const app = (
  <React.StrictMode>
    <Root route={route} />
  </React.StrictMode>
)

// The production build ships prerendered markup, so adopt it rather than
// throwing it away. Falls back to a fresh render in dev, where #root is empty.
if (container.hasChildNodes()) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
