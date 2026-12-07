import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { useStore } from "@/shared/store";
import { documentByPageKey, outcomeById, type Issue, type Observation, type ProjectDocument, type Rule } from "@/shared/data";
import { backLinkClass, ExpertByline, IssueProgress, issueProgress, resolvedNote, RiskBadge, RuleDetailDialog, SectionTitle, SubTitle } from "@/shared/ui";
import { ObservationCrop, observationText } from "@/pages/issue/parts/ObservationCrop";
import { ReasoningText } from "@/pages/issue/parts/ReasoningText";

/** An issue with evidence on the open document, and its frames on that document. */
export type DocumentPoint = { issue: Issue; marks: Observation[] };

/** Right rail of the viewer once a point is selected. */
export const PointDetail = ({
  point,
  doc,
  focusId,
  onBack,
}: {
  point: DocumentPoint;
  doc: ProjectDocument;
  /** The observation clicked on the page: its evaluation and its thumbnail are highlighted. */
  focusId?: string;
  onBack: () => void;
}) => {
  const focus = focusId ? point.issue.docs.find((obs) => obs.id === focusId) : undefined;
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus) return;
    rootRef.current
      ?.querySelector(`[data-finding~="${focus.finding}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [focus]);
  const { state } = useStore();
  const issue = point.issue;
  const fixed = resolvedNote(issue, state.report, state);
  const progress = issueProgress(issue, state);
  const [ruleOpen, setRuleOpen] = useState<Rule | null>(null);
  // The findings with evidence on this document, under their rule.
  const here = issue.rules
    .map((issueRule) => ({
      rule: issueRule.rule,
      findings: issueRule.findings.filter((finding) => finding.docs.some((obs) => doc.keys.includes(obs.k))),
    }))
    .filter((entry) => entry.findings.length);
  // Every document of the issue, in the issue's own order.
  const issueDocs = [
    ...new Map(
      issue.docs
        .map((obs) => documentByPageKey[obs.k])
        .filter(Boolean)
        .map((d) => [d.slug, d] as const),
    ).values(),
  ];

  return (
    <div ref={rootRef} className="flex flex-col gap-4 p-4">
      <button type="button" onClick={onBack} className={cn(backLinkClass, "cursor-pointer self-start")}>
        <ChevronLeft aria-hidden="true" />
        Tous les risques
      </button>
      <span className="text-xs font-medium text-foreground">{outcomeById[issue.o].protects}</span>
      <SectionTitle>{issue.title}</SectionTitle>
      <span className="flex flex-wrap items-center gap-2">
        <RiskBadge g={issue.g} struck={!!fixed} />
        <IssueProgress progress={progress} fixed={fixed} />
      </span>
      <SubTitle>Évaluation sur ce document</SubTitle>
      <div className="flex flex-col gap-4 rounded-lg border border-border-subtle p-3">
        <ExpertByline size="sm" />
        {here.map(({ rule, findings }) => (
          <div
            key={rule.id}
            data-finding={findings.map((finding) => finding.id).join(" ")}
            className={cn(
              "-m-2 flex flex-col gap-1.5 rounded-md p-2 transition-colors",
              findings.some((finding) => finding.id === focus?.finding) && "bg-primary-tint ring-1 ring-primary-border",
            )}
          >
            <button
              type="button"
              onClick={() => setRuleOpen(rule)}
              className="cursor-pointer self-start text-left text-xs font-bold text-foreground-strong hover:underline"
            >
              {rule.t}
            </button>
            {findings.map((finding) => (
              <p key={finding.id} className="text-sm font-medium leading-relaxed text-foreground-strong">
                <ReasoningText text={finding.inDocuments ?? finding.found} issue={issue} fixed={!!fixed} />
              </p>
            ))}
          </div>
        ))}
      </div>
      {ruleOpen ? (
        <RuleDetailDialog rule={ruleOpen} open onOpenChange={(open) => !open && setRuleOpen(null)} />
      ) : null}
      <SubTitle>Preuves · {issue.docs.length}</SubTitle>
      <div className="flex flex-col gap-3">
        {issueDocs.map((d) => {
          const observations = issue.docs.filter((obs) => documentByPageKey[obs.k]?.slug === d.slug);
          const isOpen = d.slug === doc.slug;
          const shown = observations.slice(0, 4);
          const header = (
            <span className="flex items-center justify-between gap-2 text-sm font-bold text-foreground-strong">
              <span className="truncate">{d.name}</span>
              {isOpen ? <span className="shrink-0 text-xs font-medium text-foreground-strong">Ouvert</span> : null}
            </span>
          );
          const thumbnails = (
            <span className="flex flex-col gap-1.5">
              {shown.map((obs) => (
                <span key={obs.letter} className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "relative block h-16 w-24 shrink-0 overflow-hidden rounded-sm bg-card ring-1 ring-border-subtle",
                      obs.id === focusId && "ring-2 ring-primary",
                    )}
                  >
                    <ObservationCrop e={obs} issue={issue} />
                  </span>
                  <span className="line-clamp-4 text-xs leading-snug font-medium text-foreground-strong">{observationText(obs)}</span>
                </span>
              ))}
              {observations.length > shown.length ? (
                <span className="flex h-16 items-center justify-center rounded-sm text-xs font-medium text-foreground ring-1 ring-border-subtle">
                  +{observations.length - shown.length} {observations.length - shown.length > 1 ? "autres" : "autre"}
                </span>
              ) : null}
            </span>
          );
          return isOpen ? (
            <div key={d.slug} className="flex flex-col gap-2 rounded-md border border-primary-border bg-primary-tint p-2.5">
              {header}
              {thumbnails}
            </div>
          ) : (
            <Link
              key={d.slug}
              to="/documents/$slug"
              params={{ slug: d.slug }}
              search={{ issue: issue.id }}
              className="flex flex-col gap-2 rounded-md border border-border-subtle p-2.5 hover:border-border-strong hover:bg-accent"
            >
              {header}
              {thumbnails}
            </Link>
          );
        })}
      </div>
      <Button asChild variant="outline" size="sm" className="self-start">
        <Link to="/issues/$issueId" params={{ issueId: issue.id }}>
          Ouvrir la page du risque
        </Link>
      </Button>
    </div>
  );
};
