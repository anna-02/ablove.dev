import React from 'react'
import { renderToString } from 'react-dom/server'
import Root from './Root.jsx'
import { resolveRoute } from './routes.js'
import { items } from './data/publications.js'
import { paperHead } from './seo.js'

/** Render the page at `pathname` ("/" or "/papers/<slug>/") to an HTML string. */
export function render(pathname = '/') {
  const route = resolveRoute(pathname)
  if (pathname !== '/' && route.kind === 'home') {
    throw new Error(`No route for ${pathname}`)
  }
  return renderToString(
    <React.StrictMode>
      <Root route={route} />
    </React.StrictMode>
  )
}

/** Everything the prerender step needs to emit one file per paper. */
export function paperPages() {
  return items.map((p) => ({
    slug: p.slug,
    path: p.path,
    title: p.title,
    head: paperHead(p),
    pdf: p.pdf && !p.pdf.startsWith('http') ? p.pdf : null,
  }))
}
