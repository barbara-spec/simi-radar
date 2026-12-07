import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@repo/ui/components/button";
import { issues, useProject, type Issue } from "@/shared/data";
import { isSent, uploadsOf, useStore, type IssueEvent, type StoreState } from "@/shared/store";
import { dayRank } from "@/shared/dayRank";
import { FilterMenu, issueComments, plural, SEED_EVENTS, SectionTitle, threadReplies } from "@/shared/ui";
import { REPORT_LABELS, lowerFirst } from "@/pages/project/reviewTrack";
import { TimelineEvent } from "@/pages/issue/parts/Timeline";

type ActivityKind = "reports" | "issues" | "documents";

const KIND_LABELS: Record<ActivityKind, string> = {
  reports: "Analyses",
  issues: "Risques",
  documents: "Documents",
};

type Activity = {
  d: string;
  at?: number;
  who: string;
  kind: ActivityKind;
  /** What happened, after the author. */
  what: ReactNode;
  /** A comment's text, under the line. */
  quote?: string;
};

/** Items shown before « Afficher toute l'activité ». */
const SHOWN = 8;

const EXPERT = "Rachid Hentour (expert Freeda)";

/** A detail after the line, in the same weight. */
const Detail = ({ children }: { children: ReactNode }) => <span className="text-foreground">· {children}</span>;

/** Each project's history that is not tied to an issue, before any user action (illustrative, newest first). */
const HISTORY: Record<string, Activity[]> = {
  residential: [
    { d: "3 déc.", who: "You", kind: "reports", what: "a exporté l'analyse DCE en PDF" },
    { d: "1 déc.", who: EXPERT, kind: "reports", what: <>a publié l'analyse DCE <Detail>9 risques relevés, dont 3 critiques</Detail></> },
    { d: "1 déc.", who: EXPERT, kind: "reports", what: "a vérifié 28 règles sur 15 documents" },
    { d: "24 nov.", who: EXPERT, kind: "reports", what: "a commencé l'analyse DCE" },
    {
      d: "21 nov.",
      who: "You",
      kind: "documents",
      what: <>a déposé 12 documents du DCE <Detail>CCTP, plans, notes des BET, notice descriptive</Detail></>,
    },
    { d: "19 nov.", who: "You", kind: "documents", what: "a déposé 3 documents du permis de construire et du PLU" },
    { d: "18 nov.", who: EXPERT, kind: "documents", what: "a demandé les documents du DCE pour l'analyse DCE" },
  ],
  erp: [
    { d: "2 déc.", who: "You", kind: "reports", what: "a exporté l'analyse du dossier AT en PDF" },
    {
      d: "27 nov.",
      who: EXPERT,
      kind: "reports",
      what: <>a publié l'analyse du dossier AT <Detail>9 risques relevés, dont 3 critiques</Detail></>,
    },
    { d: "27 nov.", who: EXPERT, kind: "reports", what: "a vérifié 24 règles sur 13 documents" },
    { d: "20 nov.", who: EXPERT, kind: "reports", what: "a commencé l'analyse du dossier AT" },
    { d: "18 nov.", who: "You", kind: "documents", what: "a déposé la nouvelle notice de sécurité" },
    {
      d: "16 nov.",
      who: "You",
      kind: "documents",
      what: (
        <>
          a déposé le dossier d'aménagement et les pièces du centre{" "}
          <Detail>plans, images, notice d'accessibilité, charte vitrine, échanges avec le bailleur</Detail>
        </>
      ),
    },
    { d: "13 nov.", who: EXPERT, kind: "documents", what: "a demandé le dossier d'autorisation de travaux" },
  ],
};

/** The issue's title as a link to its page. */
const IssueLink = ({ issue }: { issue: Issue }) => (
  <Link
    to="/issues/$issueId"
    params={{ issueId: issue.id }}
    className="font-bold text-foreground-strong underline-offset-2 hover:underline"
  >
    « {issue.title} »
  </Link>
);

/** A status change or an upload logged on an issue, worded for the whole project. */
const fromEvent = (issue: Issue, e: IssueEvent): Activity | null => {
  const status = e.what.match(/^a marqué le risque comme (\S+)$/);
  const base = { d: e.d, at: e.at, who: e.who };
  if (status)
    return {
      ...base,
      kind: "issues",
      what:
        status[1] === "partagé" ? (
          <>
            a partagé <IssueLink issue={issue} />
          </>
        ) : (
          <>
            a marqué <IssueLink issue={issue} /> comme {status[1]}
          </>
        ),
    };
  if (e.what === "a rouvert le risque")
    return {
      ...base,
      kind: "issues",
      what: (
        <>
          a rouvert <IssueLink issue={issue} />
        </>
      ),
    };
  if (e.what.startsWith("a déposé")) return { ...base, kind: "documents", what: e.what };
  return null;
};

/** Every activity of the open project, newest first. */
const projectActivity = (state: StoreState, projectId: string): Activity[] => {
  const fromIssues = issues.flatMap((issue) => {
    const events = [...(SEED_EVENTS[issue.id] ?? []), ...(state.events[issue.id] ?? [])]
      .map((e) => fromEvent(issue, e))
      .filter((a): a is Activity => !!a);
    const talk = issueComments(issue.id, state).flatMap((thread): Activity[] => [
      {
        d: thread.d,
        at: thread.at,
        who: thread.who,
        kind: "issues",
        what: (
          <>
            a commenté <IssueLink issue={issue} />
          </>
        ),
        quote: thread.t,
      },
      ...threadReplies(thread.id, state).map(
        (reply): Activity => ({
          d: reply.d,
          at: reply.at,
          who: reply.who,
          kind: "issues",
          what: (
            <>
              a répondu sur <IssueLink issue={issue} />
            </>
          ),
          quote: reply.t,
        }),
      ),
    ]);
    return [...events, ...talk];
  });
  const sent: Activity[] = isSent(state, projectId)
    ? [
        {
          d: "Today",
          who: "You",
          kind: "documents",
          what: `a envoyé ${plural(uploadsOf(state, projectId).length, "document")} pour l'${lowerFirst(REPORT_LABELS.second)}`,
        },
      ]
    : [];
  return [...sent, ...fromIssues, ...(HISTORY[projectId] ?? [])]
    .map((a, index) => ({ a, index }))
    .sort((x, y) => dayRank(y.a.d) - dayRank(x.a.d) || (y.a.at ?? 0) - (x.a.at ?? 0) || x.index - y.index)
    .map(({ a }) => a);
};

/**
 * « Activité du projet » (bottom of Overview; was the « Activité » tab): uploads, documents asked, analyses
 * published, risks shared, status changes, comments and replies, newest first, on the issue page's timeline.
 * The latest 8, then « Afficher toute l'activité ».
 */
export const ProjectActivity = () => {
  const { state } = useStore();
  const project = useProject();
  const [kinds, setKinds] = useState<ActivityKind[]>([]);
  const [all, setAll] = useState(false);
  const activity = projectActivity(state, project.id);
  const filtered = activity.filter((a) => !kinds.length || kinds.includes(a.kind));
  const shown = all ? filtered : filtered.slice(0, SHOWN);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <SectionTitle>Activité du projet</SectionTitle>
        <FilterMenu
          label="Type"
          selected={kinds}
          options={(Object.keys(KIND_LABELS) as ActivityKind[]).map((kind) => [
            kind,
            KIND_LABELS[kind],
            activity.filter((a) => a.kind === kind).length,
          ])}
          onChange={setKinds}
        />
      </div>
      <ol className="flex flex-col gap-4">
        {shown.map((a, index) => (
          <TimelineEvent
            key={index}
            who={a.who}
            d={a.d}
            detail={
              a.quote ? (
                <span className="line-clamp-2 rounded-md bg-card px-3 py-2 text-sm font-medium text-foreground-strong ring-1 ring-border-subtle">
                  {a.quote}
                </span>
              ) : undefined
            }
          >
            {a.what}
          </TimelineEvent>
        ))}
      </ol>
      {!all && filtered.length > SHOWN ? (
        <Button variant="outline" size="sm" className="self-start" onClick={() => setAll(true)}>
          Afficher toute l'activité
        </Button>
      ) : null}
    </section>
  );
};
