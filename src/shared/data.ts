import { useLocation } from "@tanstack/react-router";
import { useStore } from "@/shared/store";
import issuesJson from "@data/issues.json";
import issueGroupsJson from "@data/issue-groups.json";
import wheelchairEvaluationsJson from "@data/wheelchair-evaluations.json";
import rulesJson from "@data/rules.json";
import outcomesJson from "@data/outcomes.json";
import documentsJson from "@data/documents.json";
import scenarioJson from "@data/scenario.json";
import justificationsJson from "@data/justifications.json";
import projectsJson from "@data/projects.json";
import clientsJson from "@data/clients.json";
import documentListJson from "@data/document-list.json";
import documentIndicesJson from "@data/document-indices.json";
import erpOutcomesJson from "@data/erp/outcomes.json";
import erpRulesJson from "@data/erp/rules.json";
import erpIssuesJson from "@data/erp/issues.json";
import erpIssueGroupsJson from "@data/erp/issue-groups.json";
import erpDocumentsJson from "@data/erp/documents.json";
import erpDocumentListJson from "@data/erp/document-list.json";
import erpScenarioJson from "@data/erp/scenario.json";
import type {
  Collection,
  DocumentListEntry,
  DocumentPage,
  Finding,
  Issue,
  IssueGroupJson,
  IssueJson,
  IssueJustification,
  IssueRule,
  Justifications,
  Observation,
  Outcome,
  OutcomeId,
  Client,
  Project,
  ProjectDates,
  ProjectDocument,
  ProjectState,
  Report,
  Rule,
  RuleInfo,
  RuleJson,
  Scenario,
  User,
} from "@/shared/types";

export * from "@/shared/types";

const justifications = justificationsJson as Justifications;
/** Document name → indice (kept in the data, never displayed). */
const documentIndices: Record<string, string> = documentIndicesJson;

/* ---------- Datasets: one per project ---------- */

/**
 * Each project has its own data (rules, evaluations, issues, documents, reports, expert's word). Residential lives in
 * `data/*.json`, the ERP in `data/erp/*.json`. The exports below are live bindings on the **active** project's data:
 * `activateProject(id)` swaps them (RootLayout calls it while rendering), and `withProject(id, fn)` reads another
 * project's data for a moment (Home cards, Archives).
 */
type RawDataset = {
  outcomes: unknown;
  rules: unknown;
  issues: unknown;
  groups: unknown;
  documents: unknown;
  documentList: unknown;
  scenario: unknown;
  /** « Applies because », by outcome, when a rule has no written justification. */
  appliesBecause: Record<OutcomeId, string>;
};

const RAW: Record<string, RawDataset> = {
  residential: {
    outcomes: outcomesJson,
    rules: rulesJson,
    issues: [...(issuesJson as unknown[]), ...(wheelchairEvaluationsJson as unknown[])],
    groups: issueGroupsJson,
    documents: documentsJson,
    documentList: documentListJson,
    scenario: scenarioJson,
    appliesBecause: {
      reglementaire: "48 logements collectifs en 3ᵉ famille B (bâtiments D et F) et 2ᵉ famille (bâtiment E), en zone 1AUA-a du PLU",
      coordination: "un DCE de plusieurs lots et disciplines, consulté sur la base des pièces écrites et graphiques",
      programme: "un permis accordé et une notice descriptive remise aux acquéreurs en VEFA",
    },
  },
  erp: {
    outcomes: erpOutcomesJson,
    rules: erpRulesJson,
    issues: erpIssuesJson,
    groups: erpIssueGroupsJson,
    documents: erpDocumentsJson,
    documentList: erpDocumentListJson,
    scenario: erpScenarioJson,
    appliesBecause: {
      reglementaire: "un restaurant de type N de 125 m², ouvert sur le mail d'un centre commercial (type M)",
      coordination: "un dossier d'autorisation de travaux dont la notice de sécurité et les plans doivent dire la même chose",
      programme: "une cellule louée dans un centre commercial, dont le bailleur vise les travaux selon son cahier des charges",
    },
  },
};

/* ---------- Collections ---------- */

/** Collection of a rule: written in `rules.json` (`c`), as in Freeda's report. */
export const collectionOf = (rule: Pick<RuleJson, "c">): Collection | undefined => rule.c;

/* ---------- Live bindings on the active project's data ---------- */

export let activeProjectId = "residential";
export let outcomes: Outcome[] = [];
export let outcomeById: Record<string, Outcome> = {};
/** Every rule, with its id (`<outcome>-<index>`), outcome, collection and written justification. */
export let rules: Rule[] = [];
/** Every collection, in the order of the rules. */
export let COLLECTIONS: Collection[] = [];
export let ruleById: Record<string, Rule> = {};
/** Evaluation id → rule. */
export let ruleByEv: Record<string, Rule> = {};
/** Page key → document name and page. */
export let pages: Record<string, DocumentPage> = {};
/** Every finding (one non-conformity against one rule). */
export let findings: Finding[] = [];
export let findingById: Record<string, Finding> = {};
/** Every issue of the first analysis: related findings grouped as one problem (`issue-groups.json`). */
export let issues: Issue[] = [];
export let issueById: Record<string, Issue> = {};
export let scenario: Scenario = {} as Scenario;
export let reports: Report[] = [];
export let reportById: Record<string, Report> = {};
export let expert: Scenario["expert"] = {} as Scenario["expert"];
/** « 9 points, 3 critiques »: the first analysis as published (critical = data risk 4). */
export let FIRST_ANALYSIS_COUNTS = "";
export let documents: ProjectDocument[] = [];
/** Page key → its document. */
export let documentByPageKey: Record<string, ProjectDocument> = {};
export let documentBySlug: Record<string, ProjectDocument> = {};
let appliesBecauseByOutcome: Record<OutcomeId, string> = RAW.residential.appliesBecause;

export const pageSrc = (key: string) => `/pages/${key}.${pages[key]?.svg ? "svg" : "jpg"}`;

/* ---------- Building a dataset ---------- */

/** 0 → A, 25 → Z, 26 → AA… */
const observationLetter = (index: number) => {
  let letter = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) letter = String.fromCharCode(65 + ((n - 1) % 26)) + letter;
  return letter;
};

/** Merges the finding's justification, then gives every observation its note, indice, id, finding and rule. */
const buildFinding = (raw: IssueJson & Partial<Omit<IssueJustification, "docs">>): Finding => {
  const ruleId = raw.rule ?? ruleByEv[raw.ev]?.id ?? "";
  const justification = justifications.issues[raw.id];
  const merged = {
    ...raw,
    ...justification,
    ...(justification?.docs ? { docs: justification.docs } : {}),
  };
  const docs: Observation[] = merged.docs.map((doc, index) => {
    const letter = doc.letter ?? observationLetter(index);
    return {
      ...doc,
      note: doc.note ?? justification?.notes?.[index],
      letter,
      indice: doc.indice ?? documentIndices[pages[doc.k]?.name] ?? undefined,
      id: doc.id ?? `${raw.id}-${letter}`,
      finding: raw.id,
      rule: ruleId,
    };
  });
  return { ...merged, ruleId, docs };
};

/**
 * Keeps the evaluations in priority order (as listed), letters every proof A, B… across the issue (a letter is unique
 * on the issue page and in its viewer), and lists the distinct rules in that order.
 */
const buildIssue = (group: IssueGroupJson): Issue => {
  let n = 0;
  const issueFindings: Finding[] = group.findings.map((id) => {
    const finding = findingById[id];
    return { ...finding, docs: finding.docs.map((obs) => ({ ...obs, letter: observationLetter(n++) })) };
  });
  const byRule = new Map<string, Finding[]>();
  issueFindings.forEach((finding) => byRule.set(finding.ruleId, [...(byRule.get(finding.ruleId) ?? []), finding]));
  const issueRules: IssueRule[] = [...byRule.entries()].map(([ruleId, ruleFindings]) => ({
    rule: ruleById[ruleId],
    findings: ruleFindings,
    g: Math.max(...ruleFindings.map((finding) => finding.g)),
    docs: ruleFindings.flatMap((finding) => finding.docs),
  }));
  const worst = [...issueFindings].sort((a, b) => b.g - a.g || +!!b.consequence - +!!a.consequence)[0];
  return {
    id: group.id,
    title: group.title,
    summary: group.summary,
    people: group.people,
    o: issueFindings[0].o,
    g: group.g ?? worst.g,
    consequence: worst.consequence,
    rules: issueRules,
    findings: issueFindings,
    docs: issueFindings.flatMap((finding) => finding.docs),
    who: [...new Set(issueFindings.flatMap((finding) => finding.who))],
  };
};

const pageNumber = (key: string) => parseInt(pages[key].page.replace(/\D+/g, ""), 10) || 0;

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** « PC4 · … » → « PC04 »; documents without a PC number go to « Administrative ». */
const folderOf = (name: string) => {
  const match = name.match(/^PC(\d+)/);
  return match ? `PC${match[1].padStart(2, "0")}` : "Administratif";
};

/** Builds a project's data into the live bindings, in dependency order. */
const build = (id: string) => {
  const raw = RAW[id];
  activeProjectId = id;
  appliesBecauseByOutcome = raw.appliesBecause;
  outcomes = raw.outcomes as Outcome[];
  outcomeById = Object.fromEntries(outcomes.map((o) => [o.id, o]));
  const rulesByOutcome = raw.rules as Record<OutcomeId, RuleJson[]>;
  rules = outcomes.flatMap((outcome) =>
    rulesByOutcome[outcome.id].map((rule, index) => ({
      ...rule,
      id: `${outcome.id}-${index}`,
      o: outcome.id,
      collection: collectionOf(rule),
      ...(justifications.rules[rule.t] ?? {}),
    })),
  );
  COLLECTIONS = [...new Set(rules.map((rule) => rule.collection).filter((c): c is Collection => !!c))];
  ruleById = Object.fromEntries(rules.map((rule) => [rule.id, rule]));
  ruleByEv = {};
  rules.forEach((rule) => rule.ev.forEach((ev) => (ruleByEv[ev] = rule)));
  pages = raw.documents as Record<string, DocumentPage>;
  findings = (raw.issues as (IssueJson & Partial<Omit<IssueJustification, "docs">>)[]).map(buildFinding);
  findingById = Object.fromEntries(findings.map((finding) => [finding.id, finding]));
  issues = (raw.groups as IssueGroupJson[]).map(buildIssue);
  issueById = Object.fromEntries(issues.map((issue) => [issue.id, issue]));
  scenario = raw.scenario as Scenario;
  reports = scenario.reports;
  reportById = Object.fromEntries(reports.map((report) => [report.id, report]));
  expert = scenario.expert;
  const critical = issues.filter((issue) => issue.g >= 4).length;
  FIRST_ANALYSIS_COUNTS = `${issues.length} ${issues.length === 1 ? "risque" : "risques"}, ${critical} ${critical === 1 ? "critique" : "critiques"}`;
  documents = (raw.documentList as DocumentListEntry[]).map(({ name, state, category, fresh, reason }) => ({
    slug: slugify(name),
    name,
    // Fresh and excluded documents have no pages in the viewer.
    keys: fresh || state === "Excluded"
      ? []
      : Object.keys(pages)
          .filter((key) => pages[key].name === name)
          .sort((a, b) => pageNumber(a) - pageNumber(b)),
    state,
    fresh,
    folder: state === "Missing" ? "Manquants" : state === "Excluded" ? "Exclus" : fresh ? "Reçus après l'analyse" : folderOf(name),
    category,
    reason,
  }));
  documentByPageKey = {};
  documents.forEach((doc) => doc.keys.forEach((key) => (documentByPageKey[key] = doc)));
  documentBySlug = Object.fromEntries(documents.map((doc) => [doc.slug, doc]));
};

/** A built project's bindings, kept to swap them back in without rebuilding. */
const snapshot = () => ({
  activeProjectId, appliesBecauseByOutcome, outcomes, outcomeById, rules, COLLECTIONS, ruleById, ruleByEv, pages,
  findings, findingById, issues, issueById, scenario, reports, reportById, expert, FIRST_ANALYSIS_COUNTS, documents,
  documentByPageKey, documentBySlug,
});
type Snapshot = ReturnType<typeof snapshot>;
const restore = (s: Snapshot) => {
  ({
    activeProjectId, appliesBecauseByOutcome, outcomes, outcomeById, rules, COLLECTIONS, ruleById, ruleByEv, pages,
    findings, findingById, issues, issueById, scenario, reports, reportById, expert, FIRST_ANALYSIS_COUNTS, documents,
    documentByPageKey, documentBySlug,
  } = s);
};

const SNAPSHOTS: Record<string, Snapshot> = {};
Object.keys(RAW).forEach((id) => {
  build(id);
  SNAPSHOTS[id] = snapshot();
});

const listeners: (() => void)[] = [];
/** Runs `fn` now and every time the active project changes (for module-level data derived from it). */
export const onProjectData = (fn: () => void) => {
  listeners.push(fn);
  fn();
};

/** Makes `id`'s data the live one (no-op if it already is, or if the project has no data). */
export const activateProject = (id: string) => {
  if (id === activeProjectId || !SNAPSHOTS[id]) return;
  restore(SNAPSHOTS[id]);
  listeners.forEach((fn) => fn());
};
activateProject("residential");

/** Reads another project's data for a moment, then puts the active project back. */
export function withProject<T>(id: string, fn: () => T): T {
  const previous = activeProjectId;
  activateProject(id);
  try {
    return fn();
  } finally {
    activateProject(previous);
  }
}

/** The project holding an issue, a document or a finding (for URLs that name one). */
export const projectOfIssue = (issueId: string) =>
  Object.keys(SNAPSHOTS).find((id) => SNAPSHOTS[id].issueById[issueId]);
export const projectOfDocument = (slug: string) =>
  Object.keys(SNAPSHOTS).find((id) => SNAPSHOTS[id].documentBySlug[slug]);

/** The project a URL belongs to: an issue or document page names it, other pages follow the selected project. */
export const projectIdFor = (pathname: string, selected: string): string => {
  const issue = pathname.match(/^\/issues\/([^/?#]+)/);
  if (issue) return projectOfIssue(decodeURIComponent(issue[1])) ?? selected;
  const doc = pathname.match(/^\/documents\/([^/?#]+)/);
  if (doc) return projectOfDocument(decodeURIComponent(doc[1])) ?? selected;
  return selected;
};

/* ---------- Issues ---------- */

/** The documents an issue's proofs are on. */
export const documentsOfIssue = (issue: Pick<Issue, "docs">): string[] => [
  ...new Set(issue.docs.map((obs) => documentByPageKey[obs.k]?.name ?? pages[obs.k]?.name ?? obs.k)),
];

/** Rule reference of an evaluation: the expert's, else its rule's article. */
export const evaluationRef = (finding: Finding): string => finding.ref ?? ruleInfo(ruleById[finding.ruleId]).article;

/** Scale of an evaluation: the expert's, else « N documents ». */
export const evaluationScale = (finding: Finding): string => {
  if (finding.scale) return finding.scale;
  const count = new Set(finding.docs.map((obs) => pages[obs.k]?.name ?? obs.k)).size;
  return `${count} ${count === 1 ? "document" : "documents"}`;
};

/** Why an issue matters: the lead of the issue page, also shown on the overview's priority list. */
export const issueWhyItMatters = (issue: Pick<Issue, "consequence" | "o">): string =>
  issue.consequence ?? outcomeById[issue.o].whyItMatters;

/* ---------- {{obs:<id>}} tokens: observations quoted in a text ---------- */

export const OBS_TOKEN = /\{\{obs:([^}\s]+)\}\}/g;

/** Short label of an observation: « PC40 · p.13 ». */
export const observationLabel = (obs: { k: string }) => {
  const page = pages[obs.k];
  const name = (page?.name ?? obs.k).split(" · ")[0];
  const pageNumber = page?.page?.match(/\d+/)?.[0];
  return pageNumber ? `${name} · p.${pageNumber}` : name;
};

/** Plain-text reference of an observation: « PC40 · Safety notice, page 13 ». */
export const observationPlain = (obs: { k: string }) => {
  const page = pages[obs.k];
  return [page?.name ?? obs.k, page?.page?.toLowerCase()].filter(Boolean).join(", ");
};

/** Replaces each {{obs:<id>}} token with its plain reference in parentheses. */
export const replaceObservationTokens = (text: string, issue: { docs: Observation[] }) =>
  text.replace(OBS_TOKEN, (_token, id: string) => {
    const obs = issue.docs.find((doc) => doc.id === id);
    return obs ? `(${observationPlain(obs)})` : "(preuve supprimée)";
  });

/* ---------- Rule info ---------- */

/**
 * « Why it matters » when none is written: one paragraph from the trigger (appliesBecause), the consequence
 * (the written consequence of an issue on this rule, else the outcome's « why it matters ») and the outcome it serves.
 */
const generatedWhyItMatters = (rule: Rule, appliesBecause: string): string => {
  const outcome = outcomeById[rule.o];
  const consequence =
    findingsOfRule(rule).find((finding) => finding.consequence)?.consequence ??
    outcome.whyItMatters;
  return `Freeda vérifie cette règle sur ce projet en raison de ses caractéristiques : ${lowerFirst(appliesBecause)}. Si elle n'est pas respectée : ${lowerFirst(consequence)} La respecter fait partie de « ${outcome.protects} ».`;
};

/** Lower-cases the first letter of a sentence fragment, but keeps acronyms (ERP, PLUi-HD) as they are. */
const lowerFirst = (text: string) => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

export const ruleInfo = (rule: Rule): RuleInfo => {
  const appliesBecause = rule.appliesBecause ?? appliesBecauseByOutcome[rule.o];
  return {
    ruleId: rule.ruleId ?? `R-${rule.o.toUpperCase()}-${rule.id.split("-")[1].padStart(3, "0")}`,
    article: rule.article ?? rule.s,
    versionInForce: rule.versionInForce ?? "Version en vigueur au dépôt du permis",
    sourceType: rule.sourceType ?? "Réglementation",
    appliesBecause,
    whyItMatters: rule.whyItMatters ?? generatedWhyItMatters(rule, appliesBecause),
    written: !!rule.ruleId,
    whyWritten: !!rule.whyItMatters,
  };
};

/** The issues an evaluation belongs to (one evaluation can be in two issues; its status is shared). */
export const issuesOfFinding = (findingId: string): Issue[] =>
  issues.filter((issue) => issue.findings.some((finding) => finding.id === findingId));
/** The findings against a rule, whatever their issue. */
export const findingsOfRule = (rule: Pick<Rule, "id">): Finding[] =>
  findings.filter((finding) => finding.ruleId === rule.id);
/** The issues that hold at least one finding against this rule. */
export const issuesOfRule = (rule: Pick<Rule, "id">): Issue[] =>
  issues.filter((issue) => issue.rules.some((issueRule) => issueRule.rule.id === rule.id));
/** The rule an observation supports, and its finding (with the issue's letters). */
export const ruleOfObservation = (issue: Issue, obs: Pick<Observation, "rule">): IssueRule | undefined =>
  issue.rules.find((issueRule) => issueRule.rule.id === obs.rule);
export const findingOfObservation = (issue: Issue, obs: Pick<Observation, "finding">): Finding | undefined =>
  issue.findings.find((finding) => finding.id === obs.finding);

/* ---------- Client, projects, user ---------- */

export const CLIENT_NAME = "Constructec";

export const PROJECT_STATE_LABELS: Record<ProjectState, string> = {
  new: "Documents attendus",
  analysis: "Analyse en cours",
  published: "Analyse publiée",
  prep: "Prochaine analyse en préparation",
};

export const projects = projectsJson as Project[];

/** Clients (`data/clients.json`); a client without branding gets Freeda's cover on the PDF report. */
export const clients = clientsJson as Record<string, Client>;
export const clientOf = (project: Pick<Project, "client">): Client => clients[project.client] ?? { name: CLIENT_NAME };
export const projectById: Record<string, Project> = Object.fromEntries(projects.map((project) => [project.id, project]));

/** The project whose data is active (its name for the report intro). */
export const publishedProject = {
  get name() {
    return projectById[activeProjectId]?.name ?? "";
  },
};

export const DATES: ProjectDates = {
  documentsDue: "date à confirmer",
  publication: "date à confirmer",
  documentsReceived: 0,
};

export const user: User = {
  first: "Peter",
  initials: "PS",
  email: "peter.starr@constructec.fr",
};

export const ALL_DOCUMENTS_NAME = "Tous les documents";
export const DOCUMENTS_WITHOUT_ANALYSIS = 0;

/* ---------- Hooks ---------- */

/** The projects the user can see: only the new one during the first session. */
export function useVisibleProjects(): Project[] {
  const { state } = useStore();
  return state.firstSession ? projects.filter((project) => project.state === "new") : projects;
}

/** The current project. Issue and document pages always belong to a project with a report. */
export function useProject(): Project {
  const { state } = useStore();
  const { pathname, search } = useLocation();
  // The PDF report of an Archives row names its project (`/export/report?project=`).
  const exported = pathname === "/export/report" ? (search as { project?: unknown }).project : undefined;
  const project =
    (typeof exported === "string" ? projectById[exported] : undefined) ??
    projectById[projectIdFor(pathname, state.projectId)] ??
    projects[0];
  const beforeReport = project.state === "new" || project.state === "analysis";
  const onReportPage = pathname.startsWith("/issues/") || pathname.startsWith("/documents/");
  // The demo always has a published project.
  return beforeReport && onReportPage ? (projects.find((p) => p.state === "published") ?? project) : project;
}
