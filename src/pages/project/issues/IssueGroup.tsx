import { useState } from "react";
import { OPEN_ISSUE_SLOT } from "@/shared/components/OpenIssueButton";
import { ChevronDown, ChevronRight, Share2 } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";
import { outcomeById, type Issue } from "@/shared/data";
import { HealthBadge, IconButton, isUnshared, ItemTitle, outcomeHealth, plural, PROGRESS_LABELS, SEVERITY_LEVELS, type Progress } from "@/shared/ui";
import { useStore } from "@/shared/store";
import { Reveal } from "@/shared/components/Reveal";
import { IssueRow, type IssueRowActions } from "@/pages/project/issues/IssueRow";

export type IssueGroupBy = "outcome" | "progress" | "risk" | "none";

/** A framed block of issues: name, health, open-issue count, share of its unshared issues. */
export const IssueGroup = ({
  groupBy,
  groupKey,
  open,
  fixed,
  highlight,
  ...actions
}: IssueRowActions & {
  groupBy: IssueGroupBy;
  groupKey: string;
  open: Issue[];
  fixed: Issue[];
  highlight: boolean;
  /** Resolved issues shown, not collapsed (« See what changed » from the inbox). */
}) => {
  const { state } = useStore();
  const [showFixed, setShowFixed] = useState(false);
  const unshared = open.filter((issue) => isUnshared(issue, state)).map((issue) => issue.id);
  const health = groupBy === "outcome" ? outcomeHealth(state).find((o) => o.id === groupKey) : undefined;
  const title =
    groupBy === "outcome"
      ? outcomeById[groupKey].protects
      : groupBy === "progress"
        ? PROGRESS_LABELS[groupKey as Progress]
        : groupBy === "risk"
          ? (SEVERITY_LEVELS.find((level) => level.key === groupKey)?.label ?? groupKey)
          : "Tous les risques";

  return (
    <section
      id={`group-${groupKey}`}
      className={cn(
        "scroll-mt-4 overflow-hidden rounded-lg border bg-card",
        highlight ? "border-primary-border shadow-glow-accent" : "border-border-subtle",
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border-subtle bg-accent px-4 py-2.5">
        <ItemTitle>{title}</ItemTitle>
        {health ? <HealthBadge tone={health.tone} /> : null}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="rounded-sm bg-muted px-1.5 text-sm font-bold text-foreground-strong tabular-nums">
              {open.length}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            {plural(open.length, "risque ouvert", "risques ouverts")}
            {health ? ` · ${health.rulesAtRisk} sur ${plural(health.ruleCount, "règle")} à risque` : ""}
          </TooltipContent>
        </Tooltip>
        {actions.canAct && unshared.length ? (
          // Same right slot as the rows' « Open issue », so this share icon lines up with theirs.
          <span className="ml-auto flex items-center gap-1.5">
            <IconButton
              label={unshared.length === 1 ? "Partager le risque ouvert de ce groupe pas encore partagé" : `Partager les ${unshared.length} risques ouverts de ce groupe pas encore partagés`}
              icon={<Share2 />}
              text={unshared.length}
              onClick={() => actions.onShare(unshared)}
            />
            <span aria-hidden="true" className={OPEN_ISSUE_SLOT} />
          </span>
        ) : null}
      </header>
      <ul className="cascade">
        {open.map((issue) => (
          <IssueRow key={issue.id} issue={issue} {...actions} />
        ))}
        {open.length ? null : (
          <li className="px-4 py-2.5 text-xs font-medium text-foreground">Aucun risque ouvert.</li>
        )}
        {fixed.length ? (
          <li className="border-t border-border-subtle">
            <button
              type="button"
              onClick={() => setShowFixed((shown) => !shown)}
              aria-expanded={showFixed}
              className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-foreground hover:bg-accent hover:text-foreground-strong"
            >
              {showFixed ? (
                <ChevronDown aria-hidden="true" className="size-4" />
              ) : (
                <ChevronRight aria-hidden="true" className="size-4" />
              )}
              {showFixed ? "Masquer" : "Voir"} {plural(fixed.length, "risque résolu", "risques résolus")}
            </button>
          </li>
        ) : null}
        {fixed.length ? (
          <li>
            <Reveal open={showFixed}>
              <ul>
                {fixed.map((issue) => (
                  <IssueRow key={issue.id} issue={issue} {...actions} />
                ))}
              </ul>
            </Reveal>
          </li>
        ) : null}
      </ul>
    </section>
  );
};
