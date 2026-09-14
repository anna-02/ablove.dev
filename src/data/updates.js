// Source of truth for the Updates list. The homepage shows the most recent few
// (see <Updates limit={…}/> in App.jsx); /updates/ shows everything.
//
// `text` is HTML. Link paper mentions to their /papers/<slug>/ page so search
// engines learn which page is the authority for that title. External links
// keep target="_blank"; internal ones don't.

const ext = 'target="_blank" rel="noreferrer" class="underline underline-offset-4 hover:opacity-80"';
const int = 'class="underline underline-offset-4 hover:opacity-80"';

export const updates = [
  {
    date: "Aug 2024",
    sortDate: "2024-08-01",
    text: `<a href="/papers/cuba-embargo/" ${int}>Digital Discrimination of Users in Sanctioned States: The Case of the Cuba Embargo</a> received a <a href="https://www.usenix.org/conference/usenixsecurity24/presentation/ablove" ${ext}>Distinguished Paper Award</a> at USENIX 2024!`,
  },
  {
    date: "Nov 2024",
    sortDate: "2024-11-01",
    text: `I co-authored a LawFare article <a href="https://www.lawfaremedia.org/article/how-geoblocking-limits-digital-access-in-sanctioned-states" ${ext}>How Geoblocking Limits Digital Access in Sanctioned States</a>.`,
  },
  {
    date: "Nov 2024",
    sortDate: "2024-11-01",
    text: `I attended <a href="https://www.measurementlab.net/blog/open-measurement-gathering-2/" ${ext}>Open Measurement Gathering (OMG) 2</a> in Atlanta, Georgia as a Censored Planet team member.`,
  },
  {
    date: "Jun 2025",
    sortDate: "2025-06-01",
    text: `I coordinated the <a href="https://www.youtube.com/playlist?list=PLEszjns3sXFGsa42CYPxrQrFPAfA7v71v" ${ext}>OMG 3 virtual event</a>.`,
  },
  {
    date: "Sep 2025",
    sortDate: "2025-09-01",
    text: `<a href="/papers/chinese-llm-censorship/" ${int}>Characterizing the Implementation of Censorship Policies in Chinese LLM Services</a> was accepted to NDSS 2026!`,
  },
  {
    date: "Sep 2025",
    sortDate: "2025-09-15",
    text: `I travelled to Estoril, Portugal to host a booth at the <a href="https://ooni.org/post/2025-gg-omg-village/" ${ext}>Global Gathering</a> on behalf of Censored Planet, as well as attend OMG 4.`,
  },
  {
    date: "Nov 2025",
    sortDate: "2025-11-10",
    text: `I placed 1st in the <a href="https://cse.engin.umich.edu/stories/outstanding-phd-research-recognized-at-cse-graduate-honors-competition" ${ext}>CSE Graduate Honors Competition</a> with my talk Investigating Emerging Private-Sector Censorship Threats!`,
  },
  {
    date: "Feb 2026",
    sortDate: "2026-02-24",
    text: `I presented <a href="/papers/chinese-llm-censorship/" ${int}>Characterizing the Implementation of Censorship Policies in Chinese LLM Services</a> at <a href="https://www.ndss-symposium.org/ndss-paper/characterizing-the-implementation-of-censorship-policies-in-chinese-llm-services" ${ext}>NDSS 2026</a>!`,
  },
  {
    date: "July 2026",
    sortDate: "2026-07-24",
    text: `<a href="/papers/cuba-embargo/" ${int}>Our work on Cuba</a> won a Best Practical award at <a href="https://foci.community/awards.html" ${ext}>FOCI 2026</a>!`,
  },
  {
    date: "Aug 2026",
    sortDate: "2026-08-13",
    text: `I presented <a href="/papers/geedge-firewall-leak/" ${int}>Technical Analysis of the Geedge Networks Firewall Source Code Leak</a> at <a href="https://www.usenix.org/conference/usenixsecurity26/presentation/ablove" ${ext}>USENIX 2026</a>!`,
  },
];

/** Newest first. */
export const sortedUpdates = [...updates].sort(
  (a, b) => new Date(b.sortDate) - new Date(a.sortDate)
);

export const UPDATES_PATH = "/updates/";
