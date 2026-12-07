import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@repo/ui/components/collapsible";
import {
  evaluationRef,
  ruleById,
  ruleInfo,
  type Finding,
  type Issue,
} from "@/shared/data";
import { plural, SubTitle, TYPE } from "@/shared/ui";
import { ReasoningText } from "@/pages/issue/parts/ReasoningText";
import { proofDocument, proofPage, useProofViewer } from "@/pages/issue/parts/ProofViewer";
import { ObservationCrop, observationText } from "@/pages/issue/parts/ObservationCrop";

/** Anchor of an evaluation's card (reading links, rail list, inbox `#eval-<id>`). */
export const evalAnchor = (id: string) => `eval-${id}`;

/** Number of the evaluation (evaluations have no status: the issue has). */
export const EvalNumber = ({ n, className }: { n: number; className?: string }) => (
  <span
    className={cn(
      "flex size-6 shrink-0 items-center justify-center rounded-full bg-inset text-xs font-bold text-foreground-strong tabular-nums",
      className,
    )}
  >
    {n}
  </span>
);

/** First proofs shown on a card; the rest behind « +N proofs ». */
const PROOFS_SHOWN = 3;

/**
 * One evaluation, read-only: number, title, rule reference and number of documents, why it matters,
 * « Voir le raisonnement » (what the rule requires, what the documents show), then its proofs.
 */
export const EvaluationCard = ({
  issue,
  finding,
  n,
}: {
  issue: Issue;
  finding: Finding;
  n: number;
}) => {
  const openProof = useProofViewer();
  const [open, setOpen] = useState(false);
  const rule = ruleById[finding.ruleId];
  const why = finding.consequence ?? (rule ? ruleInfo(rule).whyItMatters : "");
  const required = finding.required ?? rule?.d ?? "";
  const found = [finding.inDocuments ?? finding.found, finding.gap].filter(Boolean).join("\n\n");
  const extra = finding.docs.length - PROOFS_SHOWN;

  return (
    <li
      id={evalAnchor(finding.id)}
      data-hash={evalAnchor(finding.id)}
      className="flex scroll-mt-(--sticky-top) flex-col gap-4 rounded-lg bg-card p-4 ring-1 ring-border-subtle sm:p-5"
    >
      <header className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <EvalNumber n={n} />
        <span className="flex min-w-0 flex-1 basis-60 flex-col gap-0.5">
          <h3 className={TYPE.item}>{finding.title}</h3>
          <span className={TYPE.small}>
            {evaluationRef(finding)} · {plural(new Set(finding.docs.map(proofDocument)).size, "document")}
          </span>
        </span>
      </header>

      {why ? <p className={cn(TYPE.body, "sm:ml-9")}>{why}</p> : null}

      <Collapsible open={open} onOpenChange={setOpen} className="flex flex-col gap-3 sm:ml-9">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="-ml-2 self-start">
            <ChevronRight aria-hidden="true" className={cn("transition-transform", open && "rotate-90")} />
            {open ? "Masquer le raisonnement" : "Voir le raisonnement"}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-3 md:grid-cols-2">
          <section className="flex flex-col gap-1.5 rounded-md bg-inset p-4">
            <SubTitle>Ce que la règle exige</SubTitle>
            <p className={cn(TYPE.body, "whitespace-pre-line")}>
              <ReasoningText text={required} issue={issue} />
            </p>
          </section>
          <section className="flex flex-col gap-1.5 rounded-md bg-inset p-4">
            <SubTitle>Ce que montrent les documents</SubTitle>
            <p className={cn(TYPE.body, "whitespace-pre-line")}>
              <ReasoningText text={found} issue={issue} />
            </p>
          </section>
        </CollapsibleContent>
      </Collapsible>

      {finding.docs.length ? (
        <ul className="grid grid-cols-2 gap-2 sm:ml-9 sm:grid-cols-4">
          {finding.docs.slice(0, PROOFS_SHOWN).map((obs) => (
            <li key={obs.id}>
              <button
                type="button"
                onClick={() => openProof?.(issue.docs.indexOf(obs))}
                aria-label={`Ouvrir la preuve ${obs.letter} : ${proofDocument(obs)}`}
                className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-md bg-card text-left ring-1 ring-border-subtle transition-shadow hover:ring-border-strong"
              >
                <span className="relative block h-24 overflow-hidden border-b border-border-subtle">
                  <ObservationCrop e={obs} issue={issue} />
                </span>
                <span className="flex flex-col gap-1 px-2 py-1.5">
                  <span className="truncate text-xs font-bold text-foreground-strong">
                    {proofDocument(obs).split(" · ")[0]} · {proofPage(obs)}
                  </span>
                  <span className="line-clamp-4 text-xs leading-snug font-medium text-foreground">{observationText(obs)}</span>
                </span>
              </button>
            </li>
          ))}
          {extra > 0 ? (
            <li>
              <button
                type="button"
                onClick={() => openProof?.(issue.docs.indexOf(finding.docs[PROOFS_SHOWN]!))}
                className="flex h-full min-h-24 w-full cursor-pointer items-center justify-center rounded-md bg-inset text-sm font-bold text-foreground-strong hover:bg-accent"
              >
                +{extra} {extra === 1 ? "preuve" : "preuves"}
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </li>
  );
};
