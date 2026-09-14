// Minimal pathname router shared by the browser entry and the prerender step,
// so both agree on what a URL renders. No client-side navigation is involved:
// every paper page is a real HTML file emitted at build time.
import { findPaperBySlug } from "./data/publications";
import { UPDATES_PATH } from "./data/updates";

const PAPER_RE = /^\/papers\/([^/]+)\/?$/;

export function resolveRoute(pathname = "/") {
  if (pathname === UPDATES_PATH || pathname === UPDATES_PATH.slice(0, -1)) {
    return { kind: "updates" };
  }
  const m = pathname.match(PAPER_RE);
  if (m) {
    const paper = findPaperBySlug(decodeURIComponent(m[1]));
    if (paper) return { kind: "paper", paper };
  }
  return { kind: "home" };
}
