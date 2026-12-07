import { CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@repo/ui/components/button";
import { CLIENT_NAME, user, type Issue } from "@/shared/data";
import { useStore } from "@/shared/store";
import { issueStatusOf, PageTitle, RiskBadge, SubTitle } from "@/shared/ui";
import { ProofViewerProvider } from "@/pages/issue/parts/ProofViewer";
import { EvaluationCard } from "@/pages/issue/parts/EvaluationCard";
import { ExpertReading } from "@/pages/issue/parts/ExpertReading";
import { Discussion } from "@/pages/issue/parts/Discussion";
import { Part } from "@/pages/issue/parts/Part";

/** Who a contributor's actions are signed by on the shared link. */
const LINK_AUTHOR = "Shared link";

/** « Marquer comme corrigé » on the issue (the client keeps the status menu; a contributor can only say it is fixed). */
const MarkAsFixed = ({ issue }: { issue: Issue }) => {
  const { state, setIssueStatus } = useStore();
  const status = issueStatusOf(issue, state).status;
  if (status === "fixed" || status === "resolved")
    return (
      <span className="inline-flex h-7 items-center gap-1.5 text-sm font-bold text-foreground-strong">
        <CircleCheck aria-hidden="true" className="size-4 text-fixed" />
        Corrigé
      </span>
    );
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        setIssueStatus([issue.id], "fixed", LINK_AUTHOR);
        toast.success("Marqué comme corrigé", { description: `${user.first || CLIENT_NAME} le vérifiera.` });
      }}
    >
      <CircleCheck aria-hidden="true" />
      Marquer comme corrigé
    </Button>
  );
};

/** One shared issue for a contributor: « Marquer comme corrigé », the expert's reading, the evaluations, the roles, the discussion. */
export const SharedPoint = ({ issue }: { issue: Issue }) => (
  <article className="flex flex-col gap-8">
    <header className="flex flex-col gap-3">
      <RiskBadge g={issue.g} />
      <PageTitle>{issue.title}</PageTitle>
      <span className="self-start">
        <MarkAsFixed issue={issue} />
      </span>
    </header>
    <ProofViewerProvider issue={issue} docLinks={false}>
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
    </ProofViewerProvider>
    <section className="flex flex-col gap-2">
      <SubTitle>Qui réunir autour de la table</SubTitle>
      <p className="text-sm font-medium text-foreground-strong">{issue.people.join(" · ")}</p>
    </section>
    <Discussion issue={issue} newTags={false} who={LINK_AUTHOR} />
  </article>
);
