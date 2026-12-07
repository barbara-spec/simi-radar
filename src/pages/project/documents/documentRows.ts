import { documents, issues, type DocumentState, type Issue, type ProjectDocument } from "@/shared/data";
import { countIssuesBySeverity, isOpen } from "@/shared/ui";
import type { SeverityCounts } from "@/shared/ui";
import type { StoreState } from "@/shared/store";
import { SEVERITY_LEVELS, severityOf } from "@/shared/severity";
import { REPORT_LABELS, lowerFirst } from "@/pages/project/reviewTrack";

/** Order of the states in every list: analysed first, then received, missing, excluded. */
export const STATE_ORDER: DocumentState[] = ["Analysed", "Received", "Missing", "Excluded"];

/** Displayed name of a document state (the states themselves are internal values). */
export const STATE_NAMES: Record<DocumentState, string> = {
  Analysed: "Analysé",
  Received: "Reçu",
  Missing: "Manquant",
  Excluded: "Exclu",
};

/** What follows the state, after a middle dot (the reason of an excluded document is its own). */
const stateDetail = (state: DocumentState, doc: Pick<ProjectDocument, "reason">): string | undefined =>
  state === "Excluded"
    ? doc.reason
    : state === "Received"
      ? `pour l'${lowerFirst(REPORT_LABELS.second)}`
      : state === "Missing"
        ? "demandé par Rachid"
        : undefined;

/** Issues with evidence on the document (none for a document received after the first analysis). */
export const issuesOnDocument = (doc: Pick<ProjectDocument, "fresh" | "keys">): Issue[] =>
  doc.fresh ? [] : issues.filter((issue) => issue.docs.some((obs) => doc.keys.includes(obs.k)));

export type DocumentRow = ProjectDocument & {
  /** The state as of the selected report. */
  shownState: DocumentState;
  /** « Exclu · version périmée », in one string. */
  label: string;
  /** The part after the middle dot (« version périmée »), if any. */
  detail?: string;
  /** Open issues with evidence on this document, highest severity first. */
  open: Issue[];
  byRisk: SeverityCounts;
};

/** Rank of the most severe open issue (Critical highest, 0 when none); Minor levels count as one. */
const worstRank = (row: DocumentRow) =>
  row.open.length ? SEVERITY_LEVELS.length - SEVERITY_LEVELS.indexOf(severityOf(row.open[0].g)) : 0;

/**
 * List order: by state (Analysed, Received, Missing, Excluded); analysed documents by open issues (most first),
 * then by their most severe open issue, then by name; the others by name.
 */
export const compareDocumentRows = (a: DocumentRow, b: DocumentRow): number =>
  STATE_ORDER.indexOf(a.shownState) - STATE_ORDER.indexOf(b.shownState) ||
  (a.shownState === "Analysed" ? b.open.length - a.open.length || worstRank(b) - worstRank(a) : 0) ||
  a.name.localeCompare(b.name, "fr");

/** The documents of the selected report with their open issues, in list order. */
export function documentRows(state: StoreState): DocumentRow[] {
  const firstReview = state.report === "first";
  return documents
    .filter((doc) => !(firstReview && doc.fresh))
    .map((doc) => {
      const shownState: DocumentState = doc.state;
      const detail = stateDetail(shownState, doc);
      const open = issuesOnDocument(doc)
        .filter((issue) => isOpen(issue, state.report, state))
        .sort((a, b) => b.g - a.g);
      return {
        ...doc,
        shownState,
        label: detail ? `${STATE_NAMES[shownState]} · ${detail}` : STATE_NAMES[shownState],
        detail,
        open,
        byRisk: countIssuesBySeverity(open),
      };
    })
    .sort(compareDocumentRows);
}
