// Full list of updates at /updates/, grouped by year, newest first.
// Rendered to static HTML at build time and hydrated by src/main.jsx.
import React from "react";
import { ArrowLeft } from "lucide-react";
import { sortedUpdates } from "../data/updates";
import { SITE } from "../data/publications";
import { UpdateRow } from "./Updates";

export default function UpdatesPage() {
  return (
    <main className="min-h-screen font-serif-stack">
      <div className="max-w-3xl mx-auto px-6 md:px-10 py-10">
        <nav className="mb-8 text-base">
          <a href="/" className="inline-flex items-center gap-2 underline underline-offset-4 hover:opacity-80">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {SITE.name}
          </a>
        </nav>

        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight mb-3 pb-2 border-b border-zinc-300">🚀 Updates</h1>
        <div className="space-y-3 pl-2">
          {sortedUpdates.map((u) => (
            <UpdateRow key={`${u.sortDate}-${u.text.slice(0, 40)}`} update={u} />
          ))}
        </div>

        <footer className="mt-12 pt-6 border-t border-black/10 text-sm">
          <p>© {new Date().getFullYear()} {SITE.name}.</p>
        </footer>
      </div>
    </main>
  );
}
