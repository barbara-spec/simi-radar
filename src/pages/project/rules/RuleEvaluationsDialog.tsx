import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, FileText } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@repo/ui/components/collapsible";
import { Dialog, DialogContent, DialogTitle } from "@repo/ui/components/dialog";
import { documentByPageKey, outcomeById, pages, ruleInfo, type Observation } from "@/shared/data";
import { Chip, RiskBadge, StatusIcon, SubTitle, TYPE, plural, type StatusIconKind } from "@/shared/ui";
import { RULE_CHECK_LABELS, type RuleCheck, type RuleCheckStatus } from "@/shared/ruleChecks";
import {
  EVALUATION_RESULT_LABELS,
  evaluationsOfRule,
  type EvaluationResult,
  type RuleEvaluation,
} from "@/shared/ruleEvaluations";
import { ObservationCrop } from "@/pages/issue/parts/ObservationCrop";

const RULE_STATUS_ICONS: Record<RuleCheckStatus, StatusIconKind> = {
  compliant: "verified",
  issue: "risk",
  unchecked: "unchecked",
  na: "na",
};

const RESULT_ICONS: Record<EvaluationResult, StatusIconKind> = {
  noncompliant: "risk",
  compliant: "verified",
  unchecked: "unchecked",
  na: "na",
};

/** A rule's status as a chip: the status icon, then the label (the same as the table's). */
export const RuleCheckChip = ({ status }: { status: RuleCheckStatus }) => (
  <Chip icon={<StatusIcon kind={RULE_STATUS_ICONS[status]} />}>{RULE_CHECK_LABELS[status]}</Chip>
);

/** What Freeda concluded for one evaluation (never a fix status). */
const ResultChip = ({ result }: { result: EvaluationResult }) => (
  <Chip icon={<StatusIcon kind={RESULT_ICONS[result]} />}>{EVALUATION_RESULT_LABELS[result]}</Chip>
);

/** Small uppercase label (« DESCRIPTION », « SOURCE », « N ÉVALUATIONS DANS CE RAPPORT »). */
const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("text-xs font-bold tracking-wide text-foreground uppercase", className)}>{children}</span>
);

const documentName = (obs: Pick<Observation, "k">) => documentByPageKey[obs.k]?.name ?? pages[obs.k]?.name ?? obs.k;
const documentCount = (proofs: Observation[]) => new Set(proofs.map(documentName)).size;

/**
 * Rule detail pop-up of « Règles vérifiées »: status and severity, the rule's category, its title and counts,
 * « Rule information » (collapsed), then the evaluations on the left and the selected one on the right
 * (its result, its text, the issues holding it, its proofs grouped by document).
 */
export const RuleEvaluationsDialog = ({
  check,
  onOpenChange,
}: {
  check: RuleCheck | undefined;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={!!check} onOpenChange={onOpenChange}>
    <DialogContent
      aria-describedby={undefined}
      className="h-[85vh] w-[min(72rem,calc(100vw-4rem))] max-w-none gap-0 overflow-hidden p-0 sm:max-w-none"
    >
      {check ? <RuleEvaluations key={check.rule.id} check={check} /> : null}
    </DialogContent>
  </Dialog>
);

const RuleEvaluations = ({ check }: { check: RuleCheck }) => {
  const { rule } = check;
  const evaluations = evaluationsOfRule(check);
  const [selectedId, setSelectedId] = useState(evaluations[0]?.id);
  const selected = evaluations.find((evaluation) => evaluation.id === selectedId) ?? evaluations[0];
  const proofs = evaluations.flatMap((evaluation) => evaluation.proofs);
  const worst = Math.max(0, ...evaluations.filter((e) => e.result === "noncompliant").map((e) => e.g));

  return (
    <>
      <header className="flex shrink-0 flex-col gap-2 border-b border-border-subtle px-6 pt-5 pb-4 pr-14">
        <span className="flex items-center gap-2">
          <RuleCheckChip status={check.status} />
          {worst ? <RiskBadge g={worst} /> : null}
        </span>
        <nav aria-label="Catégorie" className="mt-1">
          <Eyebrow className="font-medium">
            {outcomeById[rule.o].protects} <span aria-hidden="true">›</span> {check.theme}
          </Eyebrow>
        </nav>
        <DialogTitle className={TYPE.section}>{rule.t}</DialogTitle>
        <p className={TYPE.small}>
          {plural(evaluations.length, "évaluation")}
          {proofs.length
            ? ` · ${plural(proofs.length, "observation")} sur ${plural(documentCount(proofs), "document")}`
            : null}
        </p>
        <RuleInformation check={check} />
      </header>
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Évaluations"
          className="flex w-[30%] shrink-0 flex-col gap-3 overflow-y-auto border-r border-border-subtle px-4 py-4 scrollbar-thin"
        >
          <Eyebrow>{plural(evaluations.length, "évaluation")} dans ce rapport</Eyebrow>
          <ul className="flex flex-col gap-2">
            {evaluations.map((evaluation) => (
              <li key={evaluation.id}>
                <EvaluationCard
                  evaluation={evaluation}
                  selected={evaluation.id === selected?.id}
                  onSelect={() => setSelectedId(evaluation.id)}
                />
              </li>
            ))}
          </ul>
        </nav>
        <section className="min-w-0 flex-1 overflow-y-auto px-6 py-5 scrollbar-thin" aria-label="Évaluation sélectionnée">
          {selected ? <EvaluationDetail evaluation={selected} /> : null}
        </section>
      </div>
    </>
  );
};

/** « Rule information », collapsed by default: the rule text and its source. */
const RuleInformation = ({ check }: { check: RuleCheck }) => {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mt-1">
      <CollapsibleTrigger className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-sm font-bold text-foreground-strong outline-none focus-visible:shadow-focus">
        Informations sur la règle
        <ChevronDown aria-hidden="true" className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="mt-3 flex max-w-3xl flex-col gap-3">
          <div className="flex flex-col gap-1">
            <dt>
              <Eyebrow>Description</Eyebrow>
            </dt>
            <dd className="text-sm font-medium text-foreground-strong">{check.rule.d}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt>
              <Eyebrow>Source</Eyebrow>
            </dt>
            <dd className="text-sm font-medium text-foreground-strong">{ruleInfo(check.rule).article}</dd>
          </div>
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
};

/** One evaluation in the left list: its result, its text clamped, how many documents its proofs are on. */
const EvaluationCard = ({
  evaluation,
  selected,
  onSelect,
}: {
  evaluation: RuleEvaluation;
  selected: boolean;
  onSelect: () => void;
}) => {
  const documents = documentCount(evaluation.proofs);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "flex w-full cursor-pointer flex-col items-start gap-2 rounded-lg p-3 text-left ring-1 ring-border-subtle transition-colors outline-none hover:bg-accent focus-visible:shadow-focus",
        selected && "bg-primary-tint ring-primary-border hover:bg-primary-tint",
      )}
    >
      <ResultChip result={evaluation.result} />
      <span className="line-clamp-3 text-sm font-medium text-foreground-strong">{evaluation.title ?? evaluation.text}</span>
      {documents ? (
        <span className="text-xs font-medium text-foreground">
          {plural(documents, "document concerné", "documents concernés")} <span aria-hidden="true">›</span>
        </span>
      ) : null}
    </button>
  );
};

/** The selected evaluation: result, full text, the issues holding it, its proofs grouped by document. */
const EvaluationDetail = ({ evaluation }: { evaluation: RuleEvaluation }) => {
  const byDocument = new Map<string, Observation[]>();
  evaluation.proofs.forEach((proof) => {
    const name = documentName(proof);
    byDocument.set(name, [...(byDocument.get(name) ?? []), proof]);
  });
  const issueId = evaluation.issues[0]?.id;
  let n = 0;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <ResultChip result={evaluation.result} />
        {evaluation.title ? <h3 className={TYPE.item}>{evaluation.title}</h3> : null}
        <p className="text-base font-medium leading-relaxed text-foreground-strong">{evaluation.text}</p>
      </div>
      {evaluation.issues.length ? (
        <div className="flex flex-col gap-1.5">
          <SubTitle>Fait partie de</SubTitle>
          <ul className="flex flex-col gap-1">
            {evaluation.issues.map((issue) => (
              <li key={issue.id}>
                <Link
                  to="/issues/$issueId"
                  params={{ issueId: issue.id }}
                  className="text-sm font-medium text-foreground-strong underline-offset-2 hover:underline"
                >
                  {issue.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {[...byDocument].map(([name, proofs]) => (
        <section key={name} className="flex flex-col gap-3">
          <h4 className={cn(TYPE.sub, "flex items-center gap-2")}>
            <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            {name}
          </h4>
          <ul className="flex flex-col gap-4">
            {proofs.map((proof) => (
              <ProofRow key={proof.id} n={++n} proof={proof} g={evaluation.g} issueId={issueId} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

/** « 1 · Observation page N → » (the arrow opens the full document at that page), then the page area. */
const ProofRow = ({ n, proof, g, issueId }: { n: number; proof: Observation; g: number; issueId?: string }) => {
  const slug = documentByPageKey[proof.k]?.slug;
  const where = (pages[proof.k]?.page ?? "").toLowerCase();
  // Only the observation's own words: the evaluation's text is already above.
  const text = proof.note ?? (proof.quote ? `« ${proof.quote} »` : undefined);
  const label = `Ouvrir ${documentName(proof)} à la ${where}`;
  // No letter pin: the rows are numbered here, the issue's letters belong to the issue page.
  const crop = (
    <span className="relative block h-56 overflow-hidden rounded-md bg-card ring-1 ring-border-subtle">
      <ObservationCrop e={{ ...proof, letter: "" }} issue={{ g }} />
    </span>
  );
  return (
    <li className="flex flex-col gap-2">
      <span className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-foreground-strong">
          {n} · Observation {where}
        </span>
        {slug ? (
          <Link
            to="/documents/$slug"
            params={{ slug }}
            search={{ page: proof.k, issue: issueId }}
            aria-label={label}
            title={label}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground-strong focus-visible:shadow-focus"
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </span>
      {text ? <span className="text-sm font-medium text-foreground">{text}</span> : null}
      {slug ? (
        <Link to="/documents/$slug" params={{ slug }} search={{ page: proof.k, issue: issueId }} tabIndex={-1} aria-hidden="true">
          {crop}
        </Link>
      ) : (
        crop
      )}
    </li>
  );
};
