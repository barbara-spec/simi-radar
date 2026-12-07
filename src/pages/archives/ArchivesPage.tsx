import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download, FileText } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import {
  FIRST_ANALYSIS_COUNTS,
  projects,
  reportById,
  withProject,
} from "@/shared/data";
import { formatDay } from "@/shared/format";
import { EmptyState, PageTitle } from "@/shared/ui";
import { ReportExportDialog } from "@/pages/export/ReportExportDialog";
import { useStore } from "@/shared/store";

type ArchivedAnalysis = {
  projectId: string;
  name: string;
  project: string;
  detail: string;
  iso: string;
  date: string;
  size: string;
};

/** The first analysis of every published project, newest first. */
const archived = (): ArchivedAnalysis[] =>
  projects
    .filter((project) => project.state === "published")
    .map((project) =>
      withProject(project.id, () => ({
        projectId: project.id,
        name: reportById.first.name,
        project: project.name,
        detail: FIRST_ANALYSIS_COUNTS,
        iso: reportById.first.date,
        date: formatDay(reportById.first.date),
        size: project.id === "erp" ? "2,8 Mo" : "4,2 Mo",
      })),
    )
    .sort((a, b) => b.iso.localeCompare(a.iso));

/** App-level page (account menu): published analyses of all projects, with their PDF. */
export const ArchivesPage = () => {
  const { state } = useStore();
  // The project whose report « Exporter le rapport en PDF » is open for.
  const [pdfProject, setPdfProject] = useState<string>();
  return state.firstSession ? (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-12">
      <PageTitle>Archives</PageTitle>
      <EmptyState icon={<FileText />} title="Aucune analyse pour l'instant" />
    </main>
  ) : (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-12">
      <PageTitle>Archives</PageTitle>
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-card">
        <table className="w-full text-sm font-medium">
          <thead>
            <tr className="border-b border-border-subtle text-left text-xs font-medium text-foreground">
              <th className="px-4 py-2.5 font-medium">Analyse</th>
              <th className="px-4 py-2.5 font-medium">Projet</th>
              <th className="px-4 py-2.5 font-medium">Contenu</th>
              <th className="px-4 py-2.5 font-medium">Publiée</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="cascade">
            {archived().map((analysis) => (
              <tr
                key={analysis.name}
                className="border-t border-border-subtle first:border-t-0"
              >
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2 font-medium text-foreground-strong">
                    <FileText
                      aria-hidden="true"
                      className="size-4 text-muted-foreground"
                    />
                    {analysis.name}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link
                    to="/project"
                    className="text-foreground-strong hover:underline"
                  >
                    {analysis.project}
                  </Link>
                </td>
                <td className="px-4 py-3 text-foreground">{analysis.detail}</td>
                <td className="px-4 py-3 text-foreground">{analysis.date}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPdfProject(analysis.projectId)}
                  >
                    <Download aria-hidden="true" />
                    PDF · {analysis.size}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ReportExportDialog
        open={pdfProject !== undefined}
        onOpenChange={(open) => !open && setPdfProject(undefined)}
        projectId={pdfProject}
      />
    </main>
  );
};
