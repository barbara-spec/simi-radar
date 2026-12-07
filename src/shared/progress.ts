import { expert, findingsOfRule, issuesOfRule, reportById, rules, type Issue } from "@/shared/data";
import type { Comment, IssueEvent, IssueStatus, IssueStatusKey, ReportId, StoreState } from "@/shared/store";
import { countBySeverity } from "@/shared/severity";
import { formatDay, plural } from "@/shared/format";
import { dayRank } from "@/shared/dayRank";

/** The day the first analysis was published (« 12 Nov »). */
const reportDay = () => formatDay(reportById.first.date);

type IssueLike = { id: string; g: number };
export type RuleOf = (typeof rules)[number];
export type IssueOf = ReturnType<typeof issuesOfRule>[number];

/** Issue status: one per issue, whatever its number of evaluations. Only the client resolves. */
export type Progress = IssueStatusKey;

export const PROGRESS_ORDER: Progress[] = ["open", "shared", "fixed", "resolved"];

export const PROGRESS_LABELS: Record<Progress, string> = {
  open: "Ouvert",
  shared: "Partagé",
  fixed: "Corrigé",
  resolved: "Résolu",
};

/** The client, as seeded comments and statuses sign them. */
const CLIENT = "Peter S. (Constructec)";
const ARCHITECT = "Claire D. (Architecte, Atelier Ponant)";
const STRUCTURE = "Marc L. (BET structure, Sigma Ingénierie)";
const GEOTECH = "Sophie R. (Géotechnicienne)";
const COOK = "Julien T. (Cuisiniste)";
const EXPERT = "Rachid Hentour (expert Freeda)";

/**
 * Issue statuses set before the demo starts (the others are Open): per published project one Partagé, one Corrigé
 * (from the shared link) and one Résolu.
 */
export const SEED_ISSUE_STATUS: Record<string, IssueStatus> = {
  // Résidence Les Platanes
  "allees-pietonnes": { status: "shared", who: CLIENT, d: "2 déc." },
  "garde-corps": { status: "fixed", who: "Shared link", d: "4 déc." },
  "murs-pieces-humides": { status: "resolved", who: CLIENT, d: "5 déc." },
  // Restaurant Les Tilleuls
  enseigne: { status: "shared", who: CLIENT, d: "30 nov." },
  "declencheurs-manuels": { status: "fixed", who: "Shared link", d: "3 déc." },
  "pieces-surfaces": { status: "resolved", who: CLIENT, d: "2 déc." },
};

/** An issue's status: set by someone, else seeded, else Open. */
export const issueStatusOf = (issue: Pick<IssueLike, "id">, state: StoreState): IssueStatus =>
  state.issueStatus[issue.id] ?? SEED_ISSUE_STATUS[issue.id] ?? { status: "open", who: "", d: "" };

/** A share link exists for the issue (generated here, or the seeded issues already shared). */
export const hasShareLink = (issue: Pick<IssueLike, "id">, state: StoreState): boolean =>
  Object.keys(state.shareLinks).some((key) => key.split(",").includes(issue.id)) ||
  ["shared", "fixed"].includes(SEED_ISSUE_STATUS[issue.id]?.status ?? "");

/** Marked as resolved by the client. Only the client resolves an issue. */
export const isResolvedByClient = (issue: IssueLike, state: StoreState): boolean =>
  issueStatusOf(issue, state).status === "resolved";

/**
 * Still counts as open. The published report is the first analysis; the report argument is kept so a later
 * report can change this, but today every report reads the same issues.
 */
export const isOpen = (issue: IssueLike, _report: ReportId, state?: StoreState): boolean =>
  !(state && isResolvedByClient(issue, state));

export function issueProgress(issue: IssueLike, state: StoreState, _report: ReportId = state.report): Progress {
  return issueStatusOf(issue, state).status;
}

export const resolvedNote = (issue: IssueLike, _report: ReportId, state?: StoreState): string | undefined =>
  state && isResolvedByClient(issue, state) ? "Résolu" : undefined;

/** Open and not shared yet (can be shared). */
export const isUnshared = (issue: IssueLike, state: StoreState, report: ReportId = state.report): boolean =>
  issueProgress(issue, state, report) === "open";

/** Open (actions available). */
export const isActionable = (issue: IssueLike, state: StoreState, report: ReportId = state.report): boolean =>
  isOpen(issue, report, state);

export const countIssuesBySeverity = (issues: IssueLike[]) => countBySeverity(issues.map((issue) => issue.g));

/** Comments already in the demo before any user action. Each starts a thread (its id), replies in `SEED_REPLIES`. */
export const SEED_COMMENTS: Record<string, Comment[]> = {
  "niveau-sous-sol": [
    {
      id: "ss-cote",
      who: CLIENT,
      t: "Quelle cote fait foi aujourd'hui pour le terrassier ? Il doit chiffrer la semaine prochaine.",
      d: "2 déc.",
    },
    {
      id: "ss-rampe",
      who: STRUCTURE,
      t: "Si la cote remonte à +123,51, la pente de la rampe du parking passe-t-elle encore ?",
      d: "4 déc.",
    },
    {
      id: "ss-plans",
      who: ARCHITECT,
      t: "Les coupes AA et BB sont en cours de mise à jour avec la cote commune.",
      d: "5 déc.",
    },
  ],
  "cuisine-ouverte-fermee": [
    {
      id: "cu-choix",
      who: CLIENT,
      t: "L'exploitant tient à la cuisine ouverte côté poké bar. Que faut-il prévoir pour la garder ?",
      d: "1 déc.",
    },
  ],
};

/** Replies already in the demo, per thread, oldest first. */
export const SEED_REPLIES: Record<string, Comment[]> = {
  "ss-cote": [
    {
      who: EXPERT,
      t: "Aucune pour l'instant : les deux cotes sont au dossier. Il faut que l'architecte et le BET structure en arrêtent une.",
      d: "2 déc.",
    },
    {
      who: ARCHITECT,
      t: "Notre cote vient du relevé du géomètre de 2025. Marc, d'où vient la vôtre ?",
      d: "3 déc.",
    },
    {
      who: STRUCTURE,
      t: "Du rapport géotechnique G2 AVP. Il est peut-être basé sur l'ancien nivellement.",
      d: "3 déc.",
    },
    {
      who: GEOTECH,
      t: "Confirmé : le G2 AVP utilise l'ancien repère. Écart de 1,06 m, ce qui explique tout.",
      d: "4 déc.",
    },
    {
      who: CLIENT,
      t: "Donc on garde +123,51 NGF ? Claire, pouvez-vous mettre les plans à jour cette semaine ?",
      d: "5 déc.",
    },
    {
      who: EXPERT,
      t: "Oui, avec le G2 recalé. Je le vérifierai à l'analyse des marchés.",
      d: "6 déc.",
      unread: true,
    },
  ],
  "ss-rampe": [
    {
      who: ARCHITECT,
      t: "Oui, à 14 %. Je l'ajoute sur la coupe de la rampe.",
      d: "5 déc.",
      unread: true,
    },
  ],
  "cu-choix": [
    {
      who: EXPERT,
      t: "Un écran de cantonnement et une extraction dimensionnée pour une cuisine ouverte. Le bureau de contrôle devra valider.",
      d: "1 déc.",
    },
    {
      who: COOK,
      t: "L'extraction prévue suffit, je l'indique dans la notice.",
      d: "3 déc.",
    },
  ],
};

/** A thread's replies: seeded, then added. */
export const threadReplies = (threadId: string | undefined, state: StoreState): Comment[] =>
  threadId ? [...(SEED_REPLIES[threadId] ?? []), ...(state.replies[threadId] ?? [])] : [];

/** Unread replies of a thread (seeded), until the thread is opened. */
export const unreadReplies = (threadId: string | undefined, state: StoreState): number =>
  threadId && !state.threadsSeen[threadId] ? (SEED_REPLIES[threadId] ?? []).filter((reply) => reply.unread).length : 0;

/** Events already in the demo, besides « raised » (every issue has it). */
export const SEED_EVENTS: Record<string, IssueEvent[]> = {
  "allees-pietonnes": [{ who: CLIENT, what: "a marqué le risque comme partagé", d: "2 déc." }],
  "garde-corps": [
    { who: CLIENT, what: "a marqué le risque comme partagé", d: "2 déc." },
    { who: "Shared link", what: "a marqué le risque comme corrigé", d: "4 déc." },
  ],
  "murs-pieces-humides": [{ who: CLIENT, what: "a marqué le risque comme résolu", d: "5 déc." }],
  enseigne: [{ who: CLIENT, what: "a marqué le risque comme partagé", d: "30 nov." }],
  "declencheurs-manuels": [
    { who: CLIENT, what: "a marqué le risque comme partagé", d: "28 nov." },
    { who: "Shared link", what: "a marqué le risque comme corrigé", d: "3 déc." },
  ],
  "pieces-surfaces": [{ who: CLIENT, what: "a marqué le risque comme résolu", d: "2 déc." }],
};

export const issueComments = (issueId: string, state: StoreState): Comment[] => [
  ...(SEED_COMMENTS[issueId] ?? []),
  ...(state.comments[issueId] ?? []),
];

/**
 * Unread comments and replies of an issue (seeded): comments until « N nouveaux » is clicked, replies until their
 * thread is opened.
 */
export const unreadComments = (issueId: string, state: StoreState): number =>
  (state.commentsSeen[issueId] ? 0 : (SEED_COMMENTS[issueId] ?? []).filter((comment) => comment.unread).length) +
  issueComments(issueId, state).reduce((sum, comment) => sum + unreadReplies(comment.id, state), 0);

export type TimelineItem =
  | { kind: "event"; e: IssueEvent; d: string; at?: number; i: number }
  | { kind: "comment"; c: Comment; d: string; at?: number; i: number };

/**
 * The issue's history, newest first: raised, comment threads (once, at their first comment), status changes,
 * uploads, share link. Seeded items have no time: on one day they keep their written order.
 */
export function issueTimeline(issue: Pick<Issue, "id" | "findings">, state: StoreState): TimelineItem[] {
  const raised: IssueEvent = {
    who: `${expert.fullName} (expert Freeda)`,
    what: `a relevé ce risque, avec ${plural(issue.findings.length, "évaluation")}`,
    d: reportDay(),
  };
  const events = [raised, ...(SEED_EVENTS[issue.id] ?? []), ...(state.events[issue.id] ?? [])];
  const items: TimelineItem[] = [
    ...events.map((e): TimelineItem => ({ kind: "event", e, d: e.d, at: e.at, i: 0 })),
    ...issueComments(issue.id, state).map((c): TimelineItem => ({ kind: "comment", c, d: c.d, at: c.at, i: 0 })),
  ];
  // Seeded order: by day, then events and comments as listed (comments after the events of their day).
  const seq = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => dayRank(a.item.d) - dayRank(b.item.d) || (a.item.at ?? 0) - (b.item.at ?? 0) || a.index - b.index);
  seq.forEach(({ item }, index) => (item.i = index));
  return items.sort((a, b) => b.i - a.i);
}

export const issueCountOfRule = (rule: RuleOf): number => issuesOfRule(rule).length;

export type RuleStatusKey = "risk" | "verified";

export const RULE_STATUS_LABELS: Record<RuleStatusKey, string> = {
  risk: "À risque",
  verified: "Vérifiée",
};

export type RuleRow = {
  rule: RuleOf;
  issues: IssueOf[];
  open: IssueOf[];
  fixed: IssueOf[];
  status: RuleStatusKey;
  /** Highest data risk of its open issues (0 when none). */
  g: number;
  docCount: number;
  evidenceCount: number;
};

/** Every rule with its issues split into open (highest risk first) and fixed. */
export function ruleRows(state: StoreState, report: ReportId = state.report): RuleRow[] {
  return rules.map((rule) => {
    const issues = issuesOfRule(rule);
    const open = issues.filter((issue) => isOpen(issue, report, state)).sort((a, b) => b.g - a.g);
    const fixed = issues.filter((issue) => !isOpen(issue, report, state));
    return {
      rule,
      issues,
      open,
      fixed,
      status: open.length ? "risk" : "verified",
      g: open[0]?.g ?? 0,
      docCount: new Set(findingsOfRule(rule).flatMap((finding) => finding.docs.map((doc) => doc.k))).size,
      evidenceCount: findingsOfRule(rule).reduce((sum, finding) => sum + finding.docs.length, 0),
    };
  });
}
