// A standalone page for one publication, served at /papers/<slug>/.
// Rendered to static HTML at build time (see scripts/prerender.mjs) and
// hydrated in the browser by src/main.jsx.
import React from "react";
import { ArrowLeft } from "lucide-react";
import { bibMap, stripFields, yearOf, venueOf, awardsOf, SITE } from "../data/publications";
import { LinksBar, Authors } from "./PublicationsFromBib";

export default function PaperPage({ paper }) {
  const venue = venueOf(paper);
  const year = yearOf(paper) || "";
  const bib = stripFields(bibMap[paper.id]?.raw || "");

  return (
    <main className="min-h-screen font-serif-stack">
      <div className="max-w-3xl mx-auto px-6 md:px-10 py-10">
        <nav className="mb-8 text-base">
          <a href="/" className="inline-flex items-center gap-2 underline underline-offset-4 hover:opacity-80">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {SITE.name}
          </a>
        </nav>

        <article>
          <header>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight leading-snug">
              {paper.title}
            </h1>
            <p className="mt-3 text-md text-zinc-600 leading-relaxed">
              <Authors item={paper} />
            </p>
            <p className="mt-1 text-md text-zinc-600">
              {venue && <em>{venue}</em>}
              {year && `, ${year}`}
              {paper.rate && (
                <>
                  {" — "}
                  <em>acceptance rate {paper.rate}</em>
                </>
              )}
            </p>
            {awardsOf(paper).map((a) => (
              <p key={a} className="mt-2 font-semibold">{a}</p>
            ))}
            <div className="mt-4">
              <LinksBar item={paper} />
            </div>
          </header>

          {paper.abstract && (
            <section className="mt-8">
              <h2 className="text-xl font-semibold mb-3 pb-2 border-b border-zinc-300">Abstract</h2>
              <p className="leading-relaxed text-[1rem]">{paper.abstract}</p>
            </section>
          )}

          <section className="mt-8">
            <h2 className="text-xl font-semibold mb-3 pb-2 border-b border-zinc-300">Cite</h2>
            <pre className="p-3 bg-zinc-100 text-sm overflow-x-auto whitespace-pre-wrap break-words rounded">
              {bib}
            </pre>
          </section>
        </article>

        <footer className="mt-12 pt-6 border-t border-black/10 text-sm">
          <p>
            © {new Date().getFullYear()} {SITE.name}. <a className="underline underline-offset-4" href="/">All publications</a>.
          </p>
        </footer>
      </div>
    </main>
  );
}
