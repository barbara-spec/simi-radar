import { useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { Share2, X } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { COLLECTIONS, issues, outcomes, rules, type Issue } from "@/shared/data";
import {
  EmptyState,
  FilterGroup,
  FilterOption,
  FilterRail,
  GroupByMenu,
  IconButton,
  IssueProgress,
  RiskBadge,
  SEVERITY_LEVELS,
  SeverityIcon,
  isCritical,
  isOpen,
  issueProgress,
  plural,
  ruleRows,
  severityOf,
  type Progress,
} from "@/shared/ui";
import { useStore } from "@/shared/store";
import { ExportMenu } from "@/shared/components/ExportMenu";
import { useShare } from "@/shared/share/ShareProvider";
import { IssueGroup, type IssueGroupBy } from "@/pages/project/issues/IssueGroup";

const GROUP_LABELS: Record<IssueGroupBy, string> = {
  outcome: "Enjeu protégé",
  progress: "Statut",
  risk: "Gravité",
  none: "Aucun",
};

/** Issue statuses offered as filters, also the order of the status groups. */
const PROGRESS_ORDER: Progress[] = ["open", "shared", "fixed", "resolved"];

type Facet = "pr" | "risk" | "out" | "col";
type Filters = Record<Facet, string[]>;

const NO_FILTERS: Filters = { pr: [], risk: [], out: [], col: [] };

type Group = { open: Issue[]; fixed: Issue[] };

export const IssuesFlagged = () => {
  const { state } = useStore();
  const search = useSearch({ from: "/project/issues" });
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({
    ...NO_FILTERS,
    out: search.outcome ? [search.outcome] : [],
    pr: [],
  });
  const [groupBy, setGroupBy] = useState<IssueGroupBy>("outcome");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  /** `?rule=<id>` (« N issues » in Rules verified): only the issues holding that rule, until « Show all issues ». */
  const ruleFilter = search.rule ? rules.find((rule) => rule.id === search.rule) : undefined;

  const report = state.report;
  const canAct = true;
  const rows = ruleRows(state);
  const needle = query.trim().toLowerCase();

  /** An issue's values for each facet; a collection per rule, so an issue can belong to several. */
  const facetValues: Record<Facet, (issue: Issue) => string[]> = {
    pr: (issue) => [issueProgress(issue, state)],
    risk: (issue) => [severityOf(issue.g).key],
    out: (issue) => [issue.o],
    col: (issue) => issue.rules.map((issueRule) => issueRule.rule.collection ?? ""),
  };
  /** Matches every facet (but `ignore`) and the keyword search (issue title or one of its rules). */
  const matches = (issue: Issue, ignore?: Facet) =>
    (!ruleFilter || issue.rules.some((issueRule) => issueRule.rule.id === ruleFilter.id)) &&
    (Object.keys(facetValues) as Facet[]).every(
      (facet) =>
        facet === ignore ||
        !filters[facet].length ||
        facetValues[facet](issue).some((value) => filters[facet].includes(value)),
    ) &&
    (!needle ||
      issue.title.toLowerCase().includes(needle) ||
      issue.rules.some((issueRule) => issueRule.rule.t.toLowerCase().includes(needle)));

  const openIssues = issues.filter((issue) => isOpen(issue, report, state));
  const fixedIssues = issues.filter((issue) => !isOpen(issue, report, state) && !filters.pr.length && matches(issue, "pr"));
  // Resolved issues fold under each group, unless the Statut filter asks for them.
  const shownOpen = (filters.pr.length ? issues : openIssues).filter((issue) => matches(issue)).sort((a, b) => b.g - a.g);
  /** Counts of open issues; the Statut facet counts every issue (Résolu included). */
  const countOf = (facet: Facet, value: string) =>
    (facet === "pr" ? issues : openIssues).filter((issue) => matches(issue, facet) && facetValues[facet](issue).includes(value))
      .length;
  const toggle = (facet: Facet, value: string) =>
    setFilters((current) => ({
      ...current,
      [facet]: current[facet].includes(value)
        ? current[facet].filter((v) => v !== value)
        : [...current[facet], value],
    }));

  const filtered = !!needle || Object.values(filters).some((values) => values.length);
  const rulesAtRisk = rows.filter((row) => row.status === "risk").length;
  const criticalCount = openIssues.filter((issue) => isCritical(issue.g)).length;
  const criticalOnly = filters.risk.length === 1 && filters.risk[0] === "critical";

  const groupKeyOf: Record<IssueGroupBy, (issue: Issue) => string> = {
    none: () => "",
    outcome: (issue) => issue.o,
    progress: (issue) => issueProgress(issue, state),
    risk: (issue) => severityOf(issue.g).key,
  };
  const grouped = new Map<string, Group>();
  const addTo = (issue: Issue, part: keyof Group) => {
    if (part === "fixed" && groupBy === "progress") return;
    const key = groupKeyOf[groupBy](issue);
    const group = grouped.get(key) ?? { open: [], fixed: [] };
    group[part].push(issue);
    grouped.set(key, group);
  };
  shownOpen.forEach((issue) => addTo(issue, "open"));
  fixedIssues.forEach((issue) => addTo(issue, "fixed"));

  const topRisk = (group: Group) => group.open[0]?.g ?? 0;
  const groups = [...grouped.entries()].sort(([keyA, a], [keyB, b]) =>
    groupBy === "outcome"
      ? outcomes.findIndex((o) => o.id === keyA) - outcomes.findIndex((o) => o.id === keyB)
      : groupBy === "progress"
        ? PROGRESS_ORDER.indexOf(keyA as Progress) - PROGRESS_ORDER.indexOf(keyB as Progress)
        : groupBy === "risk"
          ? SEVERITY_LEVELS.findIndex((l) => l.key === keyA) - SEVERITY_LEVELS.findIndex((l) => l.key === keyB)
          : topRisk(b) - topRisk(a) || keyA.localeCompare(keyB),
  );

  const selectedIds = [...selected];
  const select = (ids: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });
  const share = useShare();
  const shareIssues = (ids: string[]) => {
    share(ids);
    select(ids, false);
  };
  const shareSelection = () => {
    share(selectedIds);
    setSelected(new Set());
  };

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      <FilterRail
        query={query}
        onQuery={setQuery}
        placeholder="Rechercher un risque ou une règle"
        canReset={filtered}
        onReset={() => {
          setQuery("");
          setFilters(NO_FILTERS);
        }}
      >
        <FilterGroup legend="Gravité" unit="risques ouverts">
          {SEVERITY_LEVELS.map((level) => (
            <FilterOption
              key={level.key}
              checked={filters.risk.includes(level.key)}
              onCheckedChange={() => toggle("risk", level.key)}
              count={countOf("risk", level.key)}
            >
              <RiskBadge level={level} />
            </FilterOption>
          ))}
        </FilterGroup>
        <FilterGroup legend="Statut" unit="risques">
          {PROGRESS_ORDER.map((progress) => (
            <FilterOption
              key={progress}
              checked={filters.pr.includes(progress)}
              onCheckedChange={() => toggle("pr", progress)}
              count={countOf("pr", progress)}
            >
              <IssueProgress progress={progress} className="text-sm font-medium text-foreground" />
            </FilterOption>
          ))}
        </FilterGroup>
        <FilterGroup legend="Enjeu protégé" unit="risques ouverts">
          {outcomes.map((outcome) => (
            <FilterOption
              key={outcome.id}
              checked={filters.out.includes(outcome.id)}
              onCheckedChange={() => toggle("out", outcome.id)}
              count={countOf("out", outcome.id)}
            >
              <span className="truncate text-sm font-medium" title={outcome.protects}>
                {outcome.protects}
              </span>
            </FilterOption>
          ))}
        </FilterGroup>
        <FilterGroup legend="Collection" unit="risques ouverts">
          {COLLECTIONS.map((collection) => (
            <FilterOption
              key={collection}
              checked={filters.col.includes(collection)}
              onCheckedChange={() => toggle("col", collection)}
              count={countOf("col", collection)}
            >
              <span className="truncate text-sm font-medium">{collection}</span>
            </FilterOption>
          ))}
        </FilterGroup>
      </FilterRail>
      <div className="cascade flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3 text-sm font-medium">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-foreground">
            <span>
              <b className="text-foreground-strong tabular-nums">{openIssues.length}</b>{" "}
              {openIssues.length === 1 ? "risque ouvert" : "risques ouverts"}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <b className="text-foreground-strong tabular-nums">{rulesAtRisk}</b> sur {rows.length} règles à risque
            </span>
            <Button
              variant="outline"
              size="sm"
              aria-pressed={criticalOnly}
              data-active={criticalOnly || undefined}
              onClick={() => setFilters((current) => ({ ...current, risk: criticalOnly ? [] : ["critical"] }))}
            >
              <SeverityIcon tone="critical" />
              {plural(criticalCount, "risque critique", "risques critiques")}
            </Button>
          </span>
          <GroupByMenu value={groupBy} labels={GROUP_LABELS} onChange={setGroupBy} />
        </div>
        {ruleFilter ? (
          <p className="-mt-2 flex flex-wrap items-center gap-x-2 text-xs font-medium text-foreground">
            <span>
              {plural(shownOpen.length, "risque ouvert", "risques ouverts")} sur la règle « {ruleFilter.t} »
            </span>
            <span aria-hidden="true">·</span>
            <Link to="/project/issues" className="font-bold text-foreground-strong hover:underline">
              Voir tous les risques
            </Link>
          </p>
        ) : filtered ? (
          <p className="-mt-2 text-xs font-medium text-foreground">{plural(shownOpen.length, "risque ouvert affiché", "risques ouverts affichés")}</p>
        ) : null}
        {groups.length ? (
          groups.map(([key, group]) => (
            <IssueGroup
              key={key || "all"}
              groupBy={groupBy}
              groupKey={key}
              open={group.open}
              fixed={group.fixed}
              canAct={canAct}
              highlight={false}
              selected={selected}
              onSelect={select}
              onShare={shareIssues}
            />
          ))
        ) : (
          <EmptyState title="Aucun risque ne correspond à ces filtres" />
        )}
      </div>
      {selectedIds.length ? (
        <div className="fixed inset-x-0 bottom-6 z-overlay flex justify-center px-4">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-popover py-2 pr-2 pl-4 shadow-lg">
            <span className="text-sm font-medium text-foreground-strong">{plural(selectedIds.length, "risque sélectionné", "risques sélectionnés")}</span>
            <Button size="sm" onClick={shareSelection}>
              <Share2 aria-hidden="true" />
              Partager
            </Button>
            <ExportMenu
              what={selectedIds.length === 1 ? "le risque sélectionné" : `les ${selectedIds.length} risques sélectionnés`}
              label="Exporter"
              trigger="small"
              issueIds={selectedIds}
            />
            <IconButton label="Effacer la sélection" icon={<X />} onClick={() => setSelected(new Set())} />
          </div>
        </div>
      ) : null}
    </div>
  );
};
