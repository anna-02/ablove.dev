import React from 'react'
import { renderToString } from 'react-dom/server'
import Root from './Root.jsx'
import { resolveRoute } from './routes.js'
import { items } from './data/publications.js'
import { sortedUpdates, UPDATES_PATH } from './data/updates.js'
import { paperHead, updatesHead } from './seo.js'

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

/** Standalone pages other than papers: [{ path, head, sources }]. `sources` are
 *  repo-relative files whose git history sets the sitemap lastmod. */
export function extraPages() {
  return [
    {
      path: UPDATES_PATH,
      head: updatesHead(UPDATES_PATH, sortedUpdates.length),
      sources: ['src/data/updates.js', 'src/components/UpdatesPage.jsx'],
    },
  ]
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
