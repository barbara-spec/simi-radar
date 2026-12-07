import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileText, Folder, Search } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { InputGroup, InputGroupAddon, InputGroupControl } from "@repo/ui/components/input-group";
import { useStore } from "@/shared/store";
import { ALL_DOCUMENTS_NAME } from "@/shared/data";
import { EmptyState, plural, RiskDot, SeverityIcon, StatusIcon, severityLabel } from "@/shared/ui";
import { documentRows } from "@/pages/project/documents/documentRows";

type QuickFilter = "critical" | "risk";

/** Left rail of the viewer: documents by folder, with search and quick filters. */
export const DocumentTree = ({ current }: { current: string }) => {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [quick, setQuick] = useState<QuickFilter | null>(null);
  const rows = documentRows(state)
    .filter((doc) => doc.keys.length)
    .filter(
      (doc) =>
        (!query || doc.name.toLowerCase().includes(query.toLowerCase())) &&
        (!quick || (quick === "critical" ? (doc.byRisk.critical ?? 0) > 0 : doc.open.length > 0)),
    );
  const byFolder = new Map<string, typeof rows>();
  rows.forEach((doc) => byFolder.set(doc.folder, [...(byFolder.get(doc.folder) ?? []), doc]));

  return (
    <aside className="flex w-panel-tree shrink-0 flex-col overflow-y-auto border-r border-border-subtle bg-card scrollbar-thin">
      <div className="flex flex-col gap-2 p-3">
        <InputGroup>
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
        <span className="flex gap-1.5">
          <Button
            variant="outline"
            size="xs"
            aria-pressed={quick === "critical"}
            onClick={() => setQuick((q) => (q === "critical" ? null : "critical"))}
            data-active={quick === "critical" || undefined}
          >
            <SeverityIcon tone="critical" className="size-3" />
            Critique
          </Button>
          <Button
            variant="outline"
            size="xs"
            aria-pressed={quick === "risk"}
            onClick={() => setQuick((q) => (q === "risk" ? null : "risk"))}
            data-active={quick === "risk" || undefined}
          >
            <StatusIcon kind="risk" className="size-3" />
            À risque
          </Button>
        </span>
      </div>
      <div className="flex flex-col px-1.5 pb-3 text-sm font-medium">
        <span className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium text-foreground-strong">
          <Folder aria-hidden="true" className="size-3.5 text-muted-foreground" />
          {ALL_DOCUMENTS_NAME}
        </span>
        {[...byFolder.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([folder, docs]) => (
            <div key={folder} className="flex flex-col">
              <span className="flex items-center gap-1.5 py-1.5 pr-2 pl-5 text-xs font-medium text-foreground-strong">
                <Folder aria-hidden="true" className="size-3.5 text-muted-foreground" />
                {folder}
              </span>
              {docs.map((doc) => (
                <Link
                  key={doc.slug}
                  to="/documents/$slug"
                  params={{ slug: doc.slug }}
                  aria-current={doc.slug === current ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-sm py-1.5 pr-2 pl-9 text-xs font-medium text-foreground hover:bg-inset",
                    doc.slug === current && "bg-accent font-medium text-foreground-strong",
                  )}
                >
                  <FileText aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">{doc.name}</span>
                  {doc.open.length ? (
                    <span
                      className="flex items-center gap-1 text-foreground tabular-nums"
                      title={`${plural(doc.open.length, "risque ouvert", "risques ouverts")}, gravité la plus haute : ${severityLabel(doc.open[0].g)}`}
                    >
                      <RiskDot g={doc.open[0].g} />
                      {doc.open.length} {doc.open.length > 1 ? "ouverts" : "ouvert"}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
          ))}
        {rows.length ? null : <EmptyState compact title="Aucun document ne correspond" />}
      </div>
    </aside>
  );
};
