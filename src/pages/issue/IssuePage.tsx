import { useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { ChevronLeft, MessageSquare } from "lucide-react";
import { documentsOfIssue, issueById, reportById, type Issue } from "@/shared/data";
import { useStore } from "@/shared/store";
import { backLinkClass, formatDay, PageTitle, plural, RiskBadge, TYPE, unreadComments } from "@/shared/ui";
import { ProofViewerProvider } from "@/pages/issue/parts/ProofViewer";
import { EvaluationCard } from "@/pages/issue/parts/EvaluationCard";
import { ExpertReading } from "@/pages/issue/parts/ExpertReading";
import { IssueRail } from "@/pages/issue/parts/IssueRail";
import { DISCUSSION_ID, Discussion } from "@/pages/issue/parts/Discussion";
import { Part } from "@/pages/issue/parts/Part";

/** `/issues/$issueId`: the expert's reading, what needs to be addressed, the discussion; status and roles on the right. */
export const IssuePage = () => {
  const { issueId } = useParams({ from: "/issues/$issueId" });
  const issue = issueById[issueId];
  if (!issue)
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-12">
        <p className="text-foreground">Ce risque n'existe pas.</p>
      </main>
    );
  return <IssueView key={issue.id} issue={issue} />;
};

/** « 4 évaluations · 4 règles · 5 documents concernés ». */
const issueMeta = (issue: Issue) =>
  [
    `${reportById.first.name} · ${formatDay(reportById.first.date)}`,
    plural(issue.findings.length, "évaluation"),
    plural(issue.rules.length, "règle"),
    plural(documentsOfIssue(issue).length, "document concerné", "documents concernés"),
  ].join(" · ");

const IssueView = ({ issue }: { issue: Issue }) => {
  const { state, markCommentsSeen } = useStore();
  const unread = unreadComments(issue.id, state);
  // « New » stays on the unread comments while the page is open, even once the badge is cleared.
  const [newTags] = useState(unread > 0);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 sm:px-12">
      <Link to="/project/issues" className={backLinkClass}>
        <ChevronLeft aria-hidden="true" />
        Tous les risques
      </Link>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-1 basis-80 flex-col gap-1.5">
          <PageTitle style={{ viewTransitionName: `issue-${issue.id}` }}>{issue.title}</PageTitle>
          <span className={TYPE.small}>{issueMeta(issue)}</span>
        </div>
        <div className="flex items-center gap-2">
          {unread ? (
            <button
              type="button"
              onClick={() => {
                document.getElementById(DISCUSSION_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
                markCommentsSeen(issue.id);
              }}
              className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full bg-primary-tint px-2 text-xs font-bold text-primary outline-none hover:bg-primary-tint/70 focus-visible:shadow-focus"
            >
              <MessageSquare aria-hidden="true" className="size-3.5" />
              {unread} {unread === 1 ? "nouveau" : "nouveaux"}
            </button>
          ) : null}
          <RiskBadge g={issue.g} />
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <ProofViewerProvider issue={issue}>
          <div className="flex min-w-0 flex-col gap-9">
            <Part title="Lecture de l'expert">
              <ExpertReading issue={issue} />
            </Part>
            <Part title="Ce qu'il faut traiter">
              <ol className="flex flex-col gap-4">
                {issue.findings.map((finding, index) => (
                  <EvaluationCard key={finding.id} issue={issue} finding={finding} n={index + 1} />
                ))}
              </ol>
            </Part>
            <Discussion issue={issue} newTags={newTags} />
          </div>
        </ProofViewerProvider>
        <IssueRail issue={issue} />
      </div>
    </main>
  );
};
