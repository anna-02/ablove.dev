// Single source of truth for publication data, shared by the homepage list,
// the per-paper pages, the router, and the build-time prerender/sitemap step.
// Parsed once at module load — identical on the server and in the browser.
import Cite from "citation-js";
// Inlined at build time so publications render during prerendering, not just
// in the browser. scripts/prerender.mjs also copies this file into dist/ so
// /publications.bib stays downloadable.
import bibText from "./publications.bib?raw";

export const SITE = {
  origin: "https://www.ablove.dev",
  name: "Anna Ablove",
  personId: "https://www.ablove.dev/#person",
};

export const yearOf = (item) => item?.issued?.["date-parts"]?.[0]?.[0] ?? 0;

// Custom fields that shouldn't appear in the BibTeX shown to visitors.
const EXCLUDE_FIELDS = [
  "slides", "talk", "pdf", "slug", "abstract", "date", "rate", "award",
  "video", "code", "poster", "website", "artifact",
];

export function stripFields(raw) {
  const EX = new Set(EXCLUDE_FIELDS);
  return raw
    .split("\n")
    .filter((line) => {
      const m = line.match(/^\s*([a-zA-Z_][a-zA-Z0-9_-]*)\s*=/);
      return !m || !EX.has(m[1].toLowerCase());
    })
    .join("\n")
    .replace(/,\s*\n\}/, "\n}"); // no dangling comma before the closing brace
}

/** Very small BibTeX field extractor for custom fields (per entry). */
function extractExtrasFromBib(text) {
  const map = {};
  const entries = text.split(/(?=@[a-zA-Z]+\s*\{)/g).filter(Boolean);

  for (const raw of entries) {
    const keyMatch = raw.match(/^@\w+\s*\{\s*([^,\s]+)\s*,/s);
    if (!keyMatch) continue;
    const key = keyMatch[1].trim();

    // field = {value} or field = "value". Braces may not nest.
    const grab = (field) => {
      const r = new RegExp(`^\\s*${field}\\s*=\\s*(\\{([^}]*)\\}|"([^"]*)")`, "im");
      const m = raw.match(r);
      return m ? (m[2] ?? m[3] ?? "").replace(/\s+/g, " ").trim() : "";
    };

    const extras = {
      talk: grab("talk"),
      slides: grab("slides"),
      video: grab("video"),
      code: grab("code"),
      artifact: grab("artifact"),
      poster: grab("poster"),
      pdf: grab("pdf"),
      website: grab("website"),
      award: grab("award"),
      rate: grab("rate"),
      slug: grab("slug"),
      abstract: grab("abstract"),
      date: grab("date"),
      raw: raw.trim(),
    };

    for (const k of Object.keys(extras)) if (!extras[k]) delete extras[k];
    map[key] = extras;
  }
  return map;
}

export function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Site-relative asset paths ("assets/x.pdf") become root-absolute so they
 *  resolve from /papers/<slug>/ as well as from /. */
export function absolutize(href) {
  if (!href) return href;
  if (/^(https?:)?\/\//i.test(href) || href.startsWith("/") || href.startsWith("mailto:")) return href;
  return `/${href}`;
}

const LOCAL_LINK_FIELDS = ["pdf", "slides", "poster", "code", "artifact", "website", "video", "talk"];

export const bibMap = extractExtrasFromBib(bibText);

export const items = new Cite(bibText)
  .format("data", { format: "object" })
  .map((p) => {
    const extras = bibMap[p.id || ""] || {};
    const merged = { ...p, ...extras };
    for (const f of LOCAL_LINK_FIELDS) if (merged[f]) merged[f] = absolutize(merged[f]);
    merged.slug = extras.slug || slugify(p.title || p.id || "paper");
    merged.path = `/papers/${merged.slug}/`;
    merged.url = `${SITE.origin}${merged.path}`;
    return merged;
  })
  .sort((a, b) => yearOf(b) - yearOf(a));

// Fail the build loudly rather than silently overwrite one paper page with another.
{
  const seen = new Map();
  for (const p of items) {
    if (seen.has(p.slug)) {
      throw new Error(`Duplicate paper slug "${p.slug}" for "${seen.get(p.slug)}" and "${p.title}". Add a slug={...} field to one of them.`);
    }
    seen.set(p.slug, p.title);
  }
}

export function findPaperBySlug(slug) {
  return items.find((p) => p.slug === slug) || null;
}

export function authorName(a) {
  return [a.given, a.family].filter(Boolean).join(" ");
}

/** Plain-text author list, e.g. for meta descriptions and JSON-LD. */
export function authorNames(p) {
  return (p.author || []).map((a) => authorName(a).replace(/\*/g, ""));
}

/** `award={A 🏆; B 🏆}` → ["A 🏆", "B 🏆"]. A single award is a one-item list. */
export function awardsOf(p) {
  return (p.award || "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Same list without the trophy emoji, for meta tags and JSON-LD. */
export function awardsPlain(p) {
  return awardsOf(p).map((a) => a.replace(/\s*🏆\s*/g, " ").trim());
}

export function venueOf(p) {
  return p["container-title"] || p.publisher || "";
}
