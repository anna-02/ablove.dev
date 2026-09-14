// Builds the <head> SEO block for a paper page. Runs only under Node during
// the build (imported by entry-server.jsx); nothing here touches the DOM.
import { SITE, yearOf, venueOf, authorNames, awardsPlain } from "./data/publications";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function truncate(s, n) {
  if (s.length <= n) return s;
  return s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
}

/** Sentence-shaped description: Google favors prose snippets over bare titles. */
export function paperDescription(p) {
  const venue = venueOf(p);
  const year = yearOf(p);
  const names = authorNames(p);
  const byline =
    names.length > 3 ? `${names.slice(0, 3).join(", ")}, et al` : names.join(", ");
  const where = [venue, year].filter(Boolean).join(" ");
  // "an IEEE", "an IMC", but "a USENIX" (pronounced "you-nix").
  const article = /^[aeio]/i.test(where) ? "an" : "a";
  const sentences = [
    where ? `${p.title}, ${article} ${where} paper by ${byline}.` : `${p.title}, by ${byline}.`,
  ];
  const awards = awardsPlain(p);
  if (awards.length) sentences.push(`${awards.join(" and ")}.`);
  const extras = ["PDF", p.slides && "slides", p.talk && "talk", "BibTeX"].filter(Boolean);
  sentences.push(`${extras.slice(0, -1).join(", ")}, and ${extras.at(-1)}.`);

  // Keep whole sentences while they fit; only the first is ever cut mid-way.
  const LIMIT = 200;
  let d = truncate(sentences[0], LIMIT);
  for (const s of sentences.slice(1)) {
    if (d.length + 1 + s.length > LIMIT) break;
    d += ` ${s}`;
  }
  return d;
}

export function paperJsonLd(p) {
  const authors = (p.author || []).map((a) => {
    const name = [a.given, a.family].filter(Boolean).join(" ").replace(/\*/g, "");
    const person = { "@type": "Person", name };
    if (name === SITE.name) {
      person["@id"] = SITE.personId;
      person.url = `${SITE.origin}/`;
    }
    return person;
  });

  const ld = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "@id": `${p.url}#article`,
    headline: p.title,
    name: p.title,
    url: p.url,
    mainEntityOfPage: p.url,
    image: `${SITE.origin}/images/profile3.jpeg`,
    author: authors,
    inLanguage: "en",
  };
  // Google wants a full ISO date. Use the bib's date={YYYY-MM-DD} when present,
  // otherwise fall back to the year (valid schema.org, but Google warns on it).
  const year = yearOf(p);
  if (p.date && /^\d{4}-\d{2}-\d{2}$/.test(p.date)) ld.datePublished = p.date;
  else if (year) ld.datePublished = String(year);
  const venue = venueOf(p);
  if (venue) {
    // The proceedings this paper appears in.
    ld.isPartOf = { "@type": "CreativeWork", name: year ? `${venue} ${year}` : venue };
  }
  if (p.abstract) ld.abstract = p.abstract;
  if (p.DOI) ld.sameAs = [`https://doi.org/${p.DOI}`];
  const pdfs = [p.pdf, p.URL].filter((u) => u && /\.pdf$/i.test(u));
  if (pdfs.length) {
    ld.encoding = pdfs.map((u) => ({
      "@type": "MediaObject",
      encodingFormat: "application/pdf",
      contentUrl: u.startsWith("http") ? u : `${SITE.origin}${u}`,
    }));
  }
  const awards = awardsPlain(p);
  if (awards.length) ld.award = awards.length === 1 ? awards[0] : awards;
  return ld;
}

/** <head> block for the /updates/ page. */
export function updatesHead(path, count) {
  const url = `${SITE.origin}${path}`;
  const title = `Updates — ${SITE.name}`;
  const desc = `News from ${SITE.name}: paper acceptances, talks, awards, and events, newest first. ${count} updates since 2024.`;
  const image = `${SITE.origin}/images/profile3.jpeg`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#page`,
    name: title,
    url,
    description: desc,
    isPartOf: { "@type": "WebSite", name: SITE.name, url: `${SITE.origin}/` },
    about: { "@id": SITE.personId },
  };
  const json = JSON.stringify(ld, null, 2).replace(/</g, "\\u003c");
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<script type="application/ld+json">\n${json}\n</script>`,
  ].join("\n    ");
}

/** Full replacement for the homepage's SEO block in index.html. */
export function paperHead(p) {
  const title = `${p.title} — ${SITE.name}`;
  const desc = paperDescription(p);
  const image = `${SITE.origin}/images/profile3.jpeg`;
  const json = JSON.stringify(paperJsonLd(p), null, 2).replace(/</g, "\\u003c");

  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${esc(p.url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(p.url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    // Google Scholar indexes pages that carry Highwire Press citation_* tags.
    `<meta name="citation_title" content="${esc(p.title)}" />`,
    ...authorNames(p).map((n) => `<meta name="citation_author" content="${esc(n)}" />`),
    ...(yearOf(p) ? [`<meta name="citation_publication_date" content="${yearOf(p)}" />`] : []),
    ...(venueOf(p) ? [`<meta name="citation_conference_title" content="${esc(venueOf(p))}" />`] : []),
    ...(p.pdf ? [`<meta name="citation_pdf_url" content="${esc(p.pdf.startsWith("http") ? p.pdf : SITE.origin + p.pdf)}" />`] : []),
    `<script type="application/ld+json">\n${json}\n</script>`,
  ].join("\n    ");
}
