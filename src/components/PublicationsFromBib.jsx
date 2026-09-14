import React, { useState } from "react";
import { items, bibMap, stripFields, yearOf, authorName, venueOf, awardsOf } from "../data/publications";

export function LinksBar({ item }) {
  const links = [];
  const pdf =
    item.pdf ||
    (item.URL && typeof item.URL === "string" && item.URL.toLowerCase().endsWith(".pdf")
      ? item.URL
      : undefined);

  if (pdf) links.push(["PDF", pdf]);
  if (item.talk) links.push(["Talk", item.talk]);
  if (item.slides) links.push(["Slides", item.slides]);
  if (item.video) links.push(["Video", item.video]);
  if (item.code) links.push(["Code", item.code]);
  if (item.poster) links.push(["Poster", item.poster]);
  if (item.DOI) links.push(["DOI", `https://doi.org/${item.DOI}`]);
  if (item.website) links.push(["Website", item.website]);
  if (item.artifact) links.push(["Artifact", item.artifact]);
  if (!links.length && item.URL) links.push(["Link", item.URL]);

  if (!links.length) return null;

  return (
    <div className="text-base mt-1 flex flex-wrap gap-x-4 gap-y-1">
      {links.map(([label, href], i) => (
        <a
          key={`${label}-${i}`}
          className="underline text-base underline-offset-4"
          href={href}
          target="_blank"
          rel="noreferrer"
        >
          {label}
        </a>
      ))}
    </div>
  );
}

/** Author list with Anna's name emphasized; shared with the paper page. */
export function Authors({ item }) {
  return (item.author || [])
    .map((a) => {
      const full = authorName(a);
      if (full === "Anna Ablove" || full === "Anna Ablove*") return <strong key={full}>{full}</strong>;
      return full;
    })
    .reduce((acc, cur, i) => {
      if (i > 0) acc.push(", ");
      acc.push(cur);
      return acc;
    }, []);
}

export default function PublicationsFromBib() {
  const [openBib, setOpenBib] = useState(null);

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold mb-3 pb-2 border-b border-zinc-300 dark:border-zinc-300">
        🔗 Publications
      </h2>
      <ul className="space-y-6">
        {items.map((p) => {
          const venue = venueOf(p);
          const year = yearOf(p) || "";
          const awards = awardsOf(p);
          const rate = p.rate;

          return (
            <li key={p.id || `${p.title}-${year}`}>
              <div className="flex items-center gap-3">
                {/* A real heading so search engines treat the title as the item's subject. */}
                <h3 className="text-md font-bold">
                  <a href={p.path} className="tlink underline underline-offset-4">
                    {p.title}
                  </a>
                </h3>
                <button
                  onClick={() => setOpenBib(openBib === p.id ? null : p.id)}
                  className="text-sm px-2 py-1 border border-zinc-400 rounded hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  BibTeX
                </button>
              </div>

              <div className="text-md text-zinc-600">
                <Authors item={p} />
                <br />
                {venue && <em>{venue}</em>}
                {year && `, ${year}`}
                {rate && (
                  <>
                    {" — "}
                    <em>{rate}</em>
                  </>
                )}
              </div>
              {awards.map((a) => (
                <div key={a}>{a}</div>
              ))}

              <LinksBar item={p} />

              {openBib === p.id && (
                <pre className="mt-2 p-2 bg-zinc-100 dark:bg-zinc-900 text-sm text-white overflow-x-auto whitespace-pre-wrap break-words rounded">
                  {stripFields(bibMap[openBib]?.raw || "")}
                </pre>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
