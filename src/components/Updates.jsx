// src/components/Updates.jsx
import React from "react";
import { sortedUpdates, UPDATES_PATH } from "../data/updates";

// Re-exported for anything that imported the array from here.
export { updates } from "../data/updates";

/** One dated row. Shared by the homepage list and the /updates/ page. */
export function UpdateRow({ update }) {
  return (
    <div className="flex items-start gap-2 leading-relaxed">
      <span className="px-2 py-0.5 w-20 text-sm shrink-0">{update.date}</span>
      <span className="flex-1" dangerouslySetInnerHTML={{ __html: update.text }} />
    </div>
  );
}

/**
 * Homepage section. `limit` caps how many recent updates show; when there are
 * more, a link to the full /updates/ page follows the list.
 */
export default function Updates({ limit = Infinity }) {
  const shown = sortedUpdates.slice(0, limit);
  const hidden = sortedUpdates.length - shown.length;

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold mb-3 pb-2 border-b border-zinc-300 dark:border-zinc-300">🚀 Updates</h2>
      <div className="space-y-3 pl-2">
        {shown.map((u) => (
          <UpdateRow key={`${u.sortDate}-${u.text.slice(0, 40)}`} update={u} />
        ))}
      </div>
      {hidden > 0 && (
        <p className="mt-3 pl-4 text-base">
          <a href={UPDATES_PATH} className="tlink underline underline-offset-4">
            All updates →
          </a>
        </p>
      )}
    </section>
  );
}
