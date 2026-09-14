// Post-build step. Turns the client bundle in dist/ into a static site:
//   - injects server-rendered markup into dist/index.html (and 404.html)
//   - emits one real HTML page per publication at dist/papers/<slug>/index.html,
//     with its own <title>, description, canonical, Open Graph, and
//     ScholarlyArticle JSON-LD
//   - generates dist/sitemap.xml with lastmod dates taken from git
//   - copies publications.bib so /publications.bib stays downloadable
import { readFile, writeFile, rm, copyFile, mkdir, stat } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const indexPath = resolve(dist, 'index.html')
const ORIGIN = 'https://www.ablove.dev'

const { render, paperPages, extraPages } = await import(resolve(root, 'dist-server/entry-server.js'))

const template = await readFile(indexPath, 'utf8')
const ROOT_MARKER = '<div id="root"></div>'
const SEO_RE = /<!-- seo:start[^>]*-->[\s\S]*?<!-- seo:end -->/

if (!template.includes(ROOT_MARKER)) {
  throw new Error(`Could not find ${ROOT_MARKER} in dist/index.html`)
}
if (!SEO_RE.test(template)) {
  throw new Error('Could not find the <!-- seo:start --> … <!-- seo:end --> block in dist/index.html')
}

function page(head, html) {
  if (!html.trim()) throw new Error('Prerender produced empty markup — refusing to write')
  let out = template.replace(ROOT_MARKER, `<div id="root">${html}</div>`)
  if (head) out = out.replace(SEO_RE, head)
  return out
}

// ---- Homepage ---------------------------------------------------------------
const homeHtml = page(null, render('/'))
await writeFile(indexPath, homeHtml)
// GitHub Pages serves 404.html for unknown paths; keep it identical to the app.
await writeFile(resolve(dist, '404.html'), homeHtml)

// ---- Paper pages ------------------------------------------------------------
const papers = paperPages()
for (const p of papers) {
  const dir = resolve(dist, `papers/${p.slug}`)
  await mkdir(dir, { recursive: true })
  await writeFile(resolve(dir, 'index.html'), page(p.head, render(p.path)))
}

// ---- Other standalone pages (e.g. /updates/) --------------------------------
const extras = extraPages()
for (const e of extras) {
  const dir = resolve(dist, `.${e.path}`)
  await mkdir(dir, { recursive: true })
  await writeFile(resolve(dir, 'index.html'), page(e.head, render(e.path)))
}

// ---- Sitemap ----------------------------------------------------------------
// Last commit date (YYYY-MM-DD) touching any of the given repo-relative paths.
// Falls back to today when git is unavailable (e.g. a shallow clone that
// doesn't contain the file's history).
const today = new Date().toISOString().slice(0, 10)
function gitDate(...paths) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], {
      cwd: root,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
    return out || today
  } catch {
    return today
  }
}
const exists = (p) => stat(p).then(() => true, () => false)

const bibPath = 'src/data/publications.bib'
const entries = [{ loc: `${ORIGIN}/`, lastmod: gitDate('src', 'index.html') }]

for (const e of extras) {
  entries.push({ loc: `${ORIGIN}${e.path}`, lastmod: gitDate(...e.sources) })
}

for (const p of papers) {
  const sources = [bibPath, 'src/components/PaperPage.jsx']
  if (p.pdf) sources.push(`public${p.pdf}`)
  entries.push({ loc: `${ORIGIN}${p.path}`, lastmod: gitDate(...sources) })
  // PDFs get indexed on their own and can rank independently of the HTML page.
  if (p.pdf && (await exists(resolve(root, `public${p.pdf}`)))) {
    entries.push({ loc: `${ORIGIN}${p.pdf}`, lastmod: gitDate(`public${p.pdf}`) })
  }
}

const cv = 'assets/Ablove-Anna_CV.pdf'
if (await exists(resolve(root, 'public', cv))) {
  entries.push({ loc: `${ORIGIN}/${cv}`, lastmod: gitDate(`public/${cv}`) })
}

const xmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  entries
    .map((e) => `  <url>\n    <loc>${xmlEsc(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`)
    .join('\n') +
  `\n</urlset>\n`
await writeFile(resolve(dist, 'sitemap.xml'), sitemap)

// ---- Housekeeping -----------------------------------------------------------
await rm(resolve(root, 'dist-server'), { recursive: true, force: true })

// Keep /publications.bib downloadable. The file lives in src/ so it can be
// imported without Vite's public-directory warning, so it isn't copied for us.
await copyFile(resolve(root, bibPath), resolve(dist, 'publications.bib'))

console.log(
  `Prerendered homepage, ${papers.length} paper page(s), and a ${entries.length}-URL sitemap into dist/`
)
for (const p of papers) console.log(`  ${p.path}  ${p.title}`)
