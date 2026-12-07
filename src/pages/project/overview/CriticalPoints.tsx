import { Link } from "@tanstack/react-router";
import { issues, issueWhyItMatters, type Issue } from "@/shared/data";
import { useStore } from "@/shared/store";
import { OpenIssueHint } from "@/shared/components/OpenIssueButton";
import { isCritical, IssueProgress, issueProgress, SectionTitle, SeverityIcon, TYPE, type Progress } from "@/shared/ui";

/** Order of the list by issue status: Ouvert, Partagé, Corrigé, then Résolu. */
const STATUS_ORDER: Record<Progress, number> = {
  open: 0,
  shared: 1,
  fixed: 2,
  resolved: 3,
};

/**
 * « Issues to address in priority »: every critical issue of the report, with its status (Open, Shared,
 * Resolved…). Each row is the top of the issue page and nothing more: the critical « ! », the title, why it
 * matters (the issue page's lead), then the status. The details stay on the issue page, which the row opens.
 * Sorted by status (Ouvert, Partagé, Corrigé, Résolu), then alphabetically.
 */
export const CriticalPoints = () => {
  const { state } = useStore();
  const rows = issues
    .filter((issue) => isCritical(issue.g))
    .map((issue) => ({ issue, progress: issueProgress(issue, state) }))
    .sort(
      (a, b) =>
        STATUS_ORDER[a.progress] - STATUS_ORDER[b.progress] || a.issue.title.localeCompare(b.issue.title, "fr"),
    );

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>
        Risques à traiter en priorité <span className="tabular-nums">· {rows.length}</span>
      </SectionTitle>
      <ul className="overflow-hidden rounded-lg border border-border-subtle bg-card">
        {rows.map(({ issue, progress }) => (
          <PriorityIssue key={issue.id} issue={issue} progress={progress} />
        ))}
      </ul>
      <Link to="/project/issues" className="self-start px-1 text-sm font-medium text-foreground-strong hover:underline">
        Voir tous les risques relevés
      </Link>
    </section>
  );
};

/** Icon · title and why it matters · status · « Open issue » (shown on hover or focus), on a grid so every column lines up. */
const PriorityIssue = ({ issue, progress }: { issue: Issue; progress: Progress }) => (
  <li className="border-b border-border-subtle last:border-b-0">
    <Link
      to="/issues/$issueId"
      params={{ issueId: issue.id }}
      className="group grid grid-cols-[1rem_minmax(0,1fr)_9rem_auto] items-start gap-x-3 px-4 py-3.5 transition-colors hover:bg-accent"
    >
      <SeverityIcon tone="critical" aria-label="Critique" role="img" aria-hidden={undefined} className="mt-0.5 size-4" />
      <span className="flex flex-col gap-0.5">
        <span className={TYPE.rowTitle}>{issue.title}</span>
        <span className="max-w-3xl text-sm font-medium text-foreground">{issueWhyItMatters(issue)}</span>
      </span>
      <IssueProgress progress={progress} className="mt-0.5 justify-self-start pl-8" />
      {/* The whole row is the link: this is its visible label on hover, not a second link. */}
      <OpenIssueHint />
    </Link>
  </li>
);
