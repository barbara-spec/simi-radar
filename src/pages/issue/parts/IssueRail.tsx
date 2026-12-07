import type { ReactNode } from "react";
import { Layers, Scale, Share2, Target, UserRound } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { outcomeById, type Issue } from "@/shared/data";
import { SubTitle } from "@/shared/ui";
import { useShare } from "@/shared/share/ShareProvider";
import { EvalNumber } from "@/pages/issue/parts/EvaluationCard";
import { goToEvaluation } from "@/pages/issue/parts/ExpertReading";
import { IssueStatusMenu } from "@/pages/issue/parts/IssueStatusMenu";

const box = "flex flex-col gap-3 rounded-lg bg-card p-4 ring-1 ring-border-subtle";

/** One property of the issue: a small icon and label, the value under it, aligned with the label. */
const InfoRow = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <dt className="flex items-center gap-2 text-xs font-medium text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
      {icon}
      {label}
    </dt>
    <dd className="pl-5.5 text-sm font-medium text-foreground-strong">{children}</dd>
  </div>
);

/** Right rail: the issue status and its menu, the evaluations, who to bring to the table and Share. */
export const IssueRail = ({ issue }: { issue: Issue }) => {
  const share = useShare();
  const collections = [...new Set(issue.rules.map(({ rule }) => rule.collection).filter(Boolean))];

  return (
    <aside
      aria-label="Statut du risque"
      className="flex flex-col gap-4 max-lg:order-first lg:sticky lg:top-(--sticky-top) lg:-m-1 lg:max-h-[calc(100dvh-var(--sticky-top)-1rem)] lg:self-start lg:overflow-y-auto lg:p-1 scrollbar-thin"
    >
      <section className={box}>
        <SubTitle>Statut</SubTitle>
        <IssueStatusMenu issue={issue} />
      </section>

      <section className={box}>
        <SubTitle>Informations sur le risque</SubTitle>
        <dl className="flex flex-col gap-4">
          <InfoRow icon={<Scale />} label={`Règles concernées · ${issue.rules.length}`}>
            <ul className="flex flex-col gap-1.5">
              {issue.rules.map(({ rule }) => (
                <li key={rule.id}>{rule.t}</li>
              ))}
            </ul>
          </InfoRow>
          <InfoRow icon={<Target />} label="Enjeu concerné">
            {outcomeById[issue.o]?.protects}
          </InfoRow>
          <InfoRow icon={<Layers />} label="Collection">
            {collections.length ? collections.join(", ") : "–"}
          </InfoRow>
        </dl>
      </section>

      <section className={box}>
        <SubTitle>Qui réunir autour de la table</SubTitle>
        <ul className="flex flex-col gap-1.5">
          {issue.people.map((role) => (
            <li key={role} className="flex items-center gap-2 text-sm font-medium text-foreground-strong">
              <UserRound aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              {role}
            </li>
          ))}
        </ul>
        <Button onClick={() => share([issue.id])}>
          <Share2 aria-hidden="true" />
          Partager
        </Button>
      </section>

      <section className={box}>
        <SubTitle>Ce qu'il faut traiter</SubTitle>
        <ol className="-mx-2 flex flex-col">
          {issue.findings.map((finding, index) => (
            <li key={finding.id}>
              <button
                type="button"
                onClick={() => goToEvaluation(finding.id)}
                className="flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-accent"
              >
                <EvalNumber n={index + 1} className="size-5 text-2xs" />
                <span className="min-w-0 flex-1 text-sm font-medium text-foreground-strong">{finding.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

    </aside>
  );
};
