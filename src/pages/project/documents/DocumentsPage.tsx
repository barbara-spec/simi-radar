import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { FileText, Folder, Search } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { InputGroup, InputGroupAddon, InputGroupControl } from "@repo/ui/components/input-group";
import { DOCUMENT_CATEGORIES, DOCUMENTS_WITHOUT_ANALYSIS, type DocumentCategory, type DocumentState } from "@/shared/data";
import { DocumentState as DocumentStateLabel, EmptyState, FilterMenu, GroupByMenu, RiskBreakdown } from "@/shared/ui";
import { useStore } from "@/shared/store";
import { ReportPending, useReportPending } from "@/pages/project/ReportPending";
import { documentRows, STATE_NAMES, STATE_ORDER, type DocumentRow } from "@/pages/project/documents/documentRows";
import { OPEN_DOCUMENT_SLOT, OpenDocumentButton } from "@/shared/components/OpenIssueButton";

type GroupBy = "category" | "none" | "folders" | "status";
type IssuesFilter = "open" | "none";
/** The facet ignored when counting its own options. */
type Facet = "st" | "iss";

const GROUP_LABELS: Record<GroupBy, string> = {
  category: "Catégorie",
  none: "Sans regroupement",
  folders: "Dossiers",
  status: "État",
};

const ISSUE_OPTIONS: [IssuesFilter, string][] = [
  ["open", "Avec des risques ouverts"],
  ["none", "Sans risque ouvert"],
];

export const DocumentsPage = () => {
  const pending = useReportPending();
  const { state } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [states, setStates] = useState<DocumentState[]>([]);
  const [issueFilter, setIssueFilter] = useState<IssuesFilter[]>([]);
  const [groupBy, setGroupBy] = useState<GroupBy>("category");

  if (pending) return <ReportPending what="documents" />;

  const rows = documentRows(state);
  const issuesOf = (row: DocumentRow): IssuesFilter => (row.open.length ? "open" : "none");
  const matches = (row: DocumentRow, ignore?: Facet) =>
    (ignore === "st" || !states.length || states.includes(row.shownState)) &&
    (ignore === "iss" || !issueFilter.length || issueFilter.includes(issuesOf(row))) &&
    (!query || row.name.toLowerCase().includes(query.toLowerCase()));
  const shown = rows.filter((row) => matches(row));
  const presentStates = STATE_ORDER.filter((s) => rows.some((row) => row.shownState === s));

  const keyOf: Record<GroupBy, (row: DocumentRow) => string> = {
    category: (row) => row.category,
    none: () => "",
    folders: (row) => row.folder,
    status: (row) => row.shownState,
  };
  const grouped = new Map<string, DocumentRow[]>();
  shown.forEach((row) => grouped.set(keyOf[groupBy](row), [...(grouped.get(keyOf[groupBy](row)) ?? []), row]));
  // Rows keep the list order of `documentRows` (state, then open issues) inside every group.
  const groups = [...grouped.entries()].sort(([a], [b]) =>
    groupBy === "status"
      ? STATE_ORDER.indexOf(a as DocumentState) - STATE_ORDER.indexOf(b as DocumentState)
      : groupBy === "category"
        ? DOCUMENT_CATEGORIES.indexOf(a as DocumentCategory) - DOCUMENT_CATEGORIES.indexOf(b as DocumentCategory)
        : a.localeCompare(b, "fr"),
  );

  const open = (row: DocumentRow) =>
    row.keys.length && void navigate({ to: "/documents/$slug", params: { slug: row.slug } });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex flex-wrap items-center gap-2">
          <InputGroup className="w-64">
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupControl
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un document"
              aria-label="Rechercher un document"
            />
          </InputGroup>
          <FilterMenu
            label="État"
            selected={states}
            options={presentStates.map((s) => [
              s,
              STATE_NAMES[s],
              rows.filter((row) => matches(row, "st") && row.shownState === s).length,
            ])}
            onChange={(next) => setStates(next)}
          />
          <FilterMenu
            label="Risques"
            selected={issueFilter}
            options={ISSUE_OPTIONS.map(([value, label]) => [
              value,
              label,
              rows.filter((row) => matches(row, "iss") && issuesOf(row) === value).length,
            ])}
            onChange={setIssueFilter}
          />
        </span>
        <span className="flex items-center gap-3">
          <span className="text-xs font-medium text-foreground">
            {shown.length} sur {rows.length} documents
          </span>
          <GroupByMenu value={groupBy} labels={GROUP_LABELS} onChange={setGroupBy} />
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-card">
        <table className="w-full text-sm font-medium">
          <thead>
            <tr className="border-b border-border-subtle text-left text-xs font-medium text-foreground">
              <th className="px-4 py-2.5 font-medium">Document</th>
              <th className="w-64 px-4 py-2.5 font-medium">État</th>
              <th className="w-[22rem] px-4 py-2.5 font-medium">Risques ouverts</th>
              {/* « Open document » (on hover): its column is always kept so nothing shifts. */}
              <th className={cn("box-content py-2.5 pr-4", OPEN_DOCUMENT_SLOT)}>
                <span className="sr-only">Ouvrir</span>
              </th>
            </tr>
          </thead>
          {groups.map(([group, groupRows]) => (
            <tbody key={group || "all"} className="cascade">
              {groupBy !== "none" ? (
                <tr className="bg-accent">
                  <td colSpan={4} className="px-4 py-2">
                    <span className="flex items-center gap-2 font-medium text-foreground-strong">
                      {groupBy === "folders" ? (
                        <Folder aria-hidden="true" className="size-4 text-muted-foreground" />
                      ) : null}
                      {groupBy === "status" ? STATE_NAMES[group as DocumentState] : group}
                      <span className="text-xs font-medium text-foreground">{groupRows.length}</span>
                    </span>
                  </td>
                </tr>
              ) : null}
              {groupRows.map((row) => (
                <tr
                  key={row.slug}
                  onClick={() => open(row)}
                  className={cn(
                    "border-t border-border-subtle",
                    row.keys.length ? "group cursor-pointer hover:bg-accent" : "text-foreground",
                  )}
                >
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                      {row.keys.length ? (
                        <Link
                          to="/documents/$slug"
                          params={{ slug: row.slug }}
                          onClick={(event) => event.stopPropagation()}
                          className="font-medium text-foreground-strong hover:underline"
                        >
                          {row.name}
                        </Link>
                      ) : (
                        <span className="font-medium">{row.name}</span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <DocumentStateLabel label={STATE_NAMES[row.shownState]} className="text-foreground-strong" />
                      {row.detail ? <span className="text-xs font-medium text-foreground">· {row.detail}</span> : null}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {row.open.length ? (
                      <span className="flex items-center gap-3 whitespace-nowrap">
                        <span className="w-24 shrink-0 text-foreground">
                          <b className="font-bold text-foreground-strong tabular-nums">{row.open.length}</b>{" "}
                          {row.open.length === 1 ? "risque ouvert" : "risques ouverts"}
                        </span>
                        <RiskBreakdown counts={row.byRisk} className="flex-nowrap" />
                      </span>
                    ) : (
                      <span className="text-foreground">Aucun risque ouvert</span>
                    )}
                  </td>
                  <td className="py-2 pr-4 text-right">
                    {row.keys.length ? <OpenDocumentButton slug={row.slug} /> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
        {shown.length ? null : (
          <EmptyState compact title="Aucun document ne correspond" />
        )}
      </div>
      <p className="text-xs font-medium text-foreground">
        {DOCUMENTS_WITHOUT_ANALYSIS} documents consultés sans analyse.
      </p>
    </div>
  );
};
