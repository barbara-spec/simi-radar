import type { ProjectState, ReportId } from "@/shared/store";

export type { ProjectState, ReportId };

export type OutcomeId = "reglementaire" | "coordination" | "programme";

/** A protected outcome (`data/outcomes.json`). */
export type Outcome = {
  id: OutcomeId;
  name: string;
  kind: string;
  /** Number of rules checked for this outcome. */
  rules: number;
  protects: string;
  whyItMatters: string;
};

/** A rule as written in `data/rules.json` (grouped by outcome id). */
export type RuleJson = {
  /** Title. */
  t: string;
  /** Description. */
  d: string;
  /** Legal source. */
  s: string;
  /** Evaluation ids. */
  ev: string[];
  /** Collection (as in Freeda's report). */
  c?: string;
  /** Not applicable to this project. */
  na?: boolean;
  /** Freeda's conclusion on a rule without an issue. */
  note?: string;
  /** A compliant rule the expert highlights in the PDF's « Sujets majeurs conformes ». */
  highlight?: boolean;
  /** Short subject label (« Emprise au sol »). */
  subject?: string;
  /** What the project provides, one sentence. */
  provides?: string;
  /** Where it is in the documents (« PLU – Règlement de la zone 1AUA · art. 3.1 »). */
  providesRef?: string;
};

export type Collection = string;

/** Freeda's justification of a rule (`data/justifications.json`, keyed by rule title). Every field is optional. */
export type RuleJustification = {
  ruleId?: string;
  article?: string;
  versionInForce?: string;
  sourceType?: string;
  appliesBecause?: string;
  /** « Why it matters », written by hand: why Freeda checks it here, what happens if it is not met, the outcome it serves. */
  whyItMatters?: string;
};

export type Rule = RuleJson &
  RuleJustification & {
    /** `<outcome>-<index>` */
    id: string;
    o: OutcomeId;
    collection: Collection | undefined;
  };

/** What the rule detail shows: written justification, or defaults. */
export type RuleInfo = Required<RuleJustification> & {
  /** Whether rule ID, article, version and trigger are written (else prototype defaults). */
  written: boolean;
  /** Whether « Why it matters » is written by hand (else generated). */
  whyWritten: boolean;
};

/** An evidence zone as written in the data: page key `k`, zone `x y w h` in %. */
export type ObservationJson = {
  k: string;
  x: number;
  y: number;
  w: number;
  h: number;
  note?: string;
  /** The words quoted from the document, when the expert picked some. */
  quote?: string;
  /** Only on the generated observations of I-33. */
  label?: string;
  id?: string;
  letter?: string;
  indice?: string;
};

/**
 * An observation once merged: every one has an id, a letter (A, B… AA…, lettered across its issue), maybe an indice,
 * and the finding and rule it supports.
 */
export type Observation = ObservationJson & {
  id: string;
  letter: string;
  note: string | undefined;
  indice: string | undefined;
  /** Id of its finding (`I-xx`). */
  finding: string;
  /** Id of the finding's rule. */
  rule: string;
};

/**
 * A finding as written in `data/issues.json`: one non-conformity against one rule, with its observations.
 * Findings are grouped into issues by `data/issue-groups.json`.
 */
export type IssueJson = {
  id: string;
  /** Evaluation id: links to a rule. */
  ev: string;
  /** Rule id, for an evaluation whose rule has no evaluation id (`data/wheelchair-evaluations.json`). */
  rule?: string;
  /** Rule reference as the expert cites it (« Order of 20 April 2017, art. 10 »); else the rule's article. */
  ref?: string;
  /** How far it goes (« 6 of 18 unit doors »); else the number of documents. */
  scale?: string;
  /** Outcome id. */
  o: OutcomeId;
  /** Data risk, 4 to 1. */
  g: number;
  title: string;
  found: string;
  todo: string;
  who: string[];
  docs: ObservationJson[];
};

/**
 * Freeda's justification of a finding (`data/justifications.json`, keyed by finding id). Every field is optional:
 * some issues only have a written consequence; the pages fall back to the rule and the raw finding.
 */
export type IssueJustification = {
  required?: string;
  inDocuments?: string;
  gap?: string;
  consequence?: string;
  docs?: ObservationJson[];
  /** One note per observation, in order. */
  notes?: string[];
  whoCanFix?: string;
  todo?: string;
  governingDocument?: string;
};

/** A finding once merged with its justification. `todo` (a correction) is kept in the data but never shown. */
export type Finding = Omit<IssueJson, "docs"> &
  Partial<Omit<IssueJustification, "docs" | "todo">> & {
    /** Id of its rule. */
    ruleId: string;
    docs: Observation[];
  };

/** An issue as written in `data/issue-groups.json`: related findings, Rachid's reading, and who should discuss it. */
export type IssueGroupJson = {
  id: string;
  title: string;
  /** Criticality set by the expert (4 Critical, 3 Major, 2–1 Minor); else the worst evaluation's. */
  g?: number;
  /** Finding ids, grouped by rule. */
  findings: string[];
  /** Rachid's reading of the issue as a whole: paragraphs split by a blank line; `[words](I-51)` links to an evaluation. */
  summary: string;
  /** Who should discuss it. */
  people: string[];
};

/** A rule inside an issue, with the findings against it. */
export type IssueRule = {
  rule: Rule;
  findings: Finding[];
  /** Highest data risk of its findings. */
  g: number;
  docs: Observation[];
};

/** An issue: one problem grouping related findings (rules), each with its observations. */
export type Issue = Omit<IssueGroupJson, "findings" | "g"> & {
  o: OutcomeId;
  /** Highest data risk of its findings. */
  g: number;
  /** The most severe finding's written consequence, if any. */
  consequence: string | undefined;
  /** Its distinct rules, in the order of its evaluations. */
  rules: IssueRule[];
  /** Its evaluations, by priority (as listed in `data/issue-groups.json`). */
  findings: Finding[];
  /** Every observation (proof) of the issue, lettered A, B… in evaluation order. */
  docs: Observation[];
  /** Everyone named on its findings. */
  who: string[];
};

export type Justifications = {
  issues: Record<string, IssueJustification>;
  rules: Record<string, RuleJustification>;
};

/** A document page (`data/documents.json`, keyed by page key). */
export type DocumentPage = { name: string; page: string; /** A placeholder sheet (`public/pages/<key>.svg`). */ svg?: boolean };

export type ReportStatus = "published" | "waiting_for_documents";

export type Report = {
  id: ReportId;
  name: string;
  date: string;
  status: ReportStatus;
  documentsDue?: string;
};

/** [title, detail] */
export type Pair = [string, string];

export type Expert = {
  name: string;
  /** « Rachid Hentour »: the signature of an issue's reading. */
  fullName: string;
  initials: string;
  role: string;
  wordFirstReview: string;
};

/** `data/scenario.json` */
export type Scenario = {
  reports: Report[];
  expert: Expert;
  documentsRachidNeeds: { newRequests: Pair[]; missingAtPreviousCheck: Pair[] };
  outcomesOutsideThisMilestone: { verifiedEarlier: Pair[]; notYetInScope: Pair[] };
  /** Last, illustrative step of the plan; « Analyse avant travaux » in May when absent. */
  lastStep?: { name: string; date: string; start: string; end: string };
};

/** `data/projects.json` */
export type Project = {
  id: string;
  name: string;
  place: string;
  rollout: string;
  state: ProjectState;
  /** [longitude, latitude] */
  coords: [number, number];
  /** Client key in `data/clients.json` (its branding on the PDF report's cover). */
  client: string;
};

/** A client's branding on the PDF report's cover and Summary header. */
export type ClientBranding = {
  /** Image in `public/` (a transparent PNG or SVG). */
  logo: string;
  primary: string;
  accent: string;
};

/** A client; no branding = Freeda's cover. */
export type Client = { name: string; branding?: ClientBranding };

/** « Excluded »: set aside from the analysis (outdated version, duplicate, illegible scan…), with a reason. */
export type DocumentState = "Analysed" | "Received" | "Missing" | "Excluded";

/** Category of a document, in the order Documents analysés lists them (a project shows only the ones it has). */
export const DOCUMENT_CATEGORIES = [
  "Permis et urbanisme",
  "Plans",
  "Pièces écrites",
  "Sécurité",
  "Accessibilité",
  "Études techniques",
  "Images",
  "Centre commercial",
  "Autres",
] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

/** `data/document-list.json`: one entry per document; `fresh` = received after the first analysis, `reason` = why it was excluded. */
export type DocumentListEntry = {
  name: string;
  state: DocumentState;
  category: DocumentCategory;
  fresh?: boolean;
  reason?: string;
};

/** A document of the project (built from `data/document-list.json`). */
export type ProjectDocument = {
  slug: string;
  name: string;
  /** Its page keys, in page order (none for a fresh document). */
  keys: string[];
  state: DocumentState;
  fresh: boolean | undefined;
  folder: string;
  category: DocumentCategory;
  /** Why an « Excluded » document was set aside (« version périmée »). */
  reason?: string;
};

export type ProjectDates = {
  documentsDue: string;
  publication: string;
  documentsReceived: number;
};

export type User = { first: string; initials: string; email: string };
