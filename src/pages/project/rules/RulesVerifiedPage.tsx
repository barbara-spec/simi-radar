import { useState, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { FileSearch } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { outcomeById, outcomes } from "@/shared/data";
import { EmptyState, FilterGroup, FilterOption, FilterRail, GroupByMenu, StatusLabel, plural } from "@/shared/ui";
import {
  RULE_CHECK_LABELS,
  RULE_CHECK_ORDER,
  ruleChecks,
  type RuleCheck,
  type RuleCheckStatus,
} from "@/shared/ruleChecks";
import { useReportPending } from "@/pages/project/ReportPending";
import { RuleCheckChip, RuleEvaluationsDialog } from "@/pages/project/rules/RuleEvaluationsDialog";

type GroupBy = "theme" | "outcome" | "status" | "none";
/** Facets of the filter rail; each is ignored when counting its own options. The theme is the rule's collection. */
type Facet = "st" | "out" | "theme";
type Filters = Record<Facet, string[]>;

const NO_FILTERS: Filters = { st: [], out: [], theme: [] };

const GROUP_LABELS: Record<GroupBy, string> = {
  theme: "Thème",
  outcome: "Enjeu",
  status: "Statut",
  none: "Sans regroupement",
};

const STATUS_ICONS: Record<RuleCheckStatus, "verified" | "risk" | "unchecked" | "na"> = {
  compliant: "verified",
  issue: "risk",
  unchecked: "unchecked",
  na: "na",
};

/** A rule's values for each facet. */
const facetValues: Record<Facet, (check: RuleCheck) => string[]> = {
  st: (check) => [check.status],
  out: (check) => [check.rule.o],
  theme: (check) => [check.theme],
};

/**
 * Tab « Règles vérifiées »: every rule Freeda evaluated in the selected analysis, issues or not (Conforme, Risque
 * relevé, Non vérifiée, Non applicable). Left filter rail (search, Statut, Enjeu protégé, Thème), Group by (Thème by
 * default). A row opens the rule's evaluations in a pop-up (`?rule=<id>`).
 */
export const RulesVerifiedPage = () => {
  const pending = useReportPending();
  const { rule: openRuleId } = useSearch({ from: "/project/rules" });
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [groupBy, setGroupBy] = useState<GroupBy>("theme");

  if (pending) return <EmptyState icon={<FileSearch />} title="Les règles vérifiées apparaîtront ici une fois l'analyse publiée." />;

  /** Themes in the order they first appear (outcome order); per project, so computed here. */
  const THEME_ORDER = [...new Set(ruleChecks.map((check) => check.theme))];
  const openRule = (ruleId: string | undefined) =>
    navigate({ to: "/project/rules", search: { rule: ruleId }, replace: true, resetScroll: false });
  const openCheck = openRuleId ? ruleChecks.find((check) => check.rule.id === openRuleId) : undefined;

  const needle = query.trim().toLowerCase();
  const matches = (check: RuleCheck, ignore?: Facet) =>
    (Object.keys(facetValues) as Facet[]).every(
      (facet) =>
        facet === ignore || !filters[facet].length || facetValues[facet](check).some((value) => filters[facet].includes(value)),
    ) &&
    (!needle || `${check.rule.t} ${check.rule.s} ${check.theme}`.toLowerCase().includes(needle));
  const shown = ruleChecks.filter((check) => matches(check));
  const countOf = (status: RuleCheckStatus) => ruleChecks.filter((check) => check.status === status).length;
  const facetCount = (facet: Facet, value: string) =>
    ruleChecks.filter((check) => matches(check, facet) && facetValues[facet](check).includes(value)).length;
  const toggle = (facet: Facet, value: string) =>
    setFilters((current) => ({
      ...current,
      [facet]: current[facet].includes(value) ? current[facet].filter((v) => v !== value) : [...current[facet], value],
    }));
  const filtered = !!needle || Object.values(filters).some((values) => values.length);
  const clear = () => {
    setQuery("");
    setFilters(NO_FILTERS);
  };

  const keyOf: Record<GroupBy, (check: RuleCheck) => string> = {
    theme: (check) => check.theme,
    outcome: (check) => check.rule.o,
    status: (check) => check.status,
    none: () => "",
  };
  const orderOf: Record<GroupBy, (key: string) => number> = {
    theme: (key) => THEME_ORDER.indexOf(key),
    outcome: (key) => outcomes.findIndex((outcome) => outcome.id === key),
    status: (key) => RULE_CHECK_ORDER.indexOf(key as RuleCheckStatus),
    none: () => 0,
  };
  const groupName: Record<GroupBy, (key: string) => string> = {
    theme: (key) => key,
    outcome: (key) => outcomeById[key].protects,
    status: (key) => RULE_CHECK_LABELS[key as RuleCheckStatus],
    none: () => "",
  };
  const grouped = new Map<string, RuleCheck[]>();
  shown.forEach((check) => {
    const key = keyOf[groupBy](check);
    grouped.set(key, [...(grouped.get(key) ?? []), check]);
  });
  const groups = [...grouped.entries()].sort(([a], [b]) => orderOf[groupBy](a) - orderOf[groupBy](b));

  const onRowKey = (event: KeyboardEvent, ruleId: string) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openRule(ruleId);
    }
  };
  /** « 3 non vérifiées »: a status count, hidden at 0. */
  const part = (status: RuleCheckStatus, one: string, many: string) => {
    const count = countOf(status);
    return count ? (
      <>
        <span aria-hidden="true">·</span>
        <span>
          <b className="text-foreground-strong tabular-nums">{count}</b> {count > 1 ? many : one}
        </span>
      </>
    ) : null;
  };

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      <FilterRail
        query={query}
        onQuery={setQuery}
        placeholder="Rechercher une règle"
        canReset={filtered}
        onReset={clear}
        className="scrollbar-thin md:max-h-[calc(100dvh-var(--project-sticky-top)-1rem)] md:overflow-y-auto md:pr-2 md:pb-4"
      >
        <FilterGroup legend="Statut" unit="règles">
          {RULE_CHECK_ORDER.filter((status) => countOf(status)).map((status) => (
            <FilterOption
              key={status}
              checked={filters.st.includes(status)}
              onCheckedChange={() => toggle("st", status)}
              count={facetCount("st", status)}
            >
              <StatusLabel kind={STATUS_ICONS[status]} label={RULE_CHECK_LABELS[status]} className="text-sm font-medium text-foreground" />
            </FilterOption>
          ))}
        </FilterGroup>
        <FilterGroup legend="Enjeu protégé" unit="règles">
          {outcomes.map((outcome) => (
            <FilterOption
              key={outcome.id}
              checked={filters.out.includes(outcome.id)}
              onCheckedChange={() => toggle("out", outcome.id)}
              count={facetCount("out", outcome.id)}
            >
              <span className="truncate text-sm font-medium" title={outcome.protects}>
                {outcome.protects}
              </span>
            </FilterOption>
          ))}
        </FilterGroup>
        <FilterGroup legend="Thème" unit="règles">
          {THEME_ORDER.map((theme) => (
            <FilterOption
              key={theme}
              checked={filters.theme.includes(theme)}
              onCheckedChange={() => toggle("theme", theme)}
              count={facetCount("theme", theme)}
            >
              <span className="truncate text-sm font-medium" title={theme}>
                {theme}
              </span>
            </FilterOption>
          ))}
        </FilterGroup>
      </FilterRail>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3 text-sm font-medium">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-foreground">
            <span>
              <b className="text-foreground-strong tabular-nums">{ruleChecks.length}</b> règles vérifiées
            </span>
            {part("compliant", "conforme", "conformes")}
            {part("issue", "avec un risque relevé", "avec des risques relevés")}
            {part("unchecked", "non vérifiée", "non vérifiées")}
            {part("na", "non applicable", "non applicables")}
          </p>
          <GroupByMenu value={groupBy} labels={GROUP_LABELS} onChange={setGroupBy} />
        </div>
        {filtered ? (
          <p className="-mt-2 text-xs font-medium text-foreground">
            {shown.length} sur {plural(ruleChecks.length, "règle")}
          </p>
        ) : null}
        <div className="overflow-hidden rounded-lg border border-border-subtle bg-card">
          <table className="w-full text-sm font-medium">
            <thead>
              <tr className="border-b border-border-subtle text-left text-xs font-medium text-foreground">
                <th className="px-4 py-2.5 font-medium">Règle</th>
                <th className="w-44 px-4 py-2.5 font-medium">Statut</th>
                <th className="w-72 px-4 py-2.5 font-medium">Risques</th>
              </tr>
            </thead>
            {groups.map(([group, checks]) => (
              <tbody key={group || "all"} className="cascade">
                {groupBy !== "none" ? (
                  <tr className="bg-accent">
                    <td colSpan={3} className="px-4 py-2">
                      <span className="flex items-center gap-2 font-medium text-foreground-strong">
                        {groupName[groupBy](group)}
                        <span className="text-xs font-medium text-foreground" title={plural(checks.length, "règle")}>
                          {checks.length}
                        </span>
                      </span>
                    </td>
                  </tr>
                ) : null}
                {checks.map((check) => {
                  // A source that names its theme, or a theme group, already says it: never twice.
                  const showTheme = groupBy !== "theme" && !check.rule.s.toLowerCase().includes(check.theme.toLowerCase());
                  return (
                    <tr
                      key={check.rule.id}
                      tabIndex={0}
                      aria-haspopup="dialog"
                      aria-label={check.rule.t}
                      onClick={() => openRule(check.rule.id)}
                      onKeyDown={(event) => onRowKey(event, check.rule.id)}
                      className="cursor-pointer border-t border-border-subtle align-top outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
                    >
                      <td className="px-4 py-3">
                        <span className="flex flex-col gap-0.5">
                          <span className="text-foreground-strong">{check.rule.t}</span>
                          <span className="text-xs text-foreground">
                            {showTheme ? `${check.rule.s} · ${check.theme}` : check.rule.s}
                          </span>
                          {check.missing ? (
                            <span className="text-xs text-foreground">Document manquant : {check.missing}</span>
                          ) : null}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <RuleCheckChip status={check.status} />
                      </td>
                      <td className="px-4 py-3">
                        {check.issues.length ? (
                          <span className="flex flex-col gap-1">
                            {check.issues.map((issue) => (
                              <Link
                                key={issue.id}
                                to="/issues/$issueId"
                                params={{ issueId: issue.id }}
                                onClick={(event) => event.stopPropagation()}
                                className="w-fit font-medium text-foreground-strong hover:underline"
                              >
                                {issue.title}
                              </Link>
                            ))}
                          </span>
                        ) : (
                          <span className="text-foreground" aria-label="Aucun risque">
                            –
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
          {shown.length ? null : (
            <div className="flex flex-col items-center gap-3 px-4 py-8">
              <p className="text-sm font-medium text-foreground-strong">Aucune règle ne correspond.</p>
              <Button variant="outline" size="sm" onClick={clear}>
                Effacer les filtres
              </Button>
            </div>
          )}
        </div>
      </div>
      <RuleEvaluationsDialog check={openCheck} onOpenChange={(open) => !open && openRule(undefined)} />
    </div>
  );
};
