import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Tabs, TabsList, TabsTrigger } from "@repo/ui/components/tabs";
import { CLIENT_NAME, useProject } from "@/shared/data";
import { useStore } from "@/shared/store";
import { PageTitle } from "@/shared/ui";
import { ExportMenu } from "@/shared/components/ExportMenu";
import { ReviewTrack } from "@/pages/project/ReviewTrackStepper";
import { REPORT_LABELS, isPublishedReport, lowerFirst } from "@/pages/project/reviewTrack";

const TABS = [
  { key: "overview", label: "Vue d'ensemble", to: "/project" },
  { key: "issues", label: "Risques relevés", to: "/project/issues" },
  { key: "rules", label: "Règles vérifiées", to: "/project/rules" },
  { key: "documents", label: "Documents analysés", to: "/project/documents" },
] as const;

/** Project page: header, review track, tabs (+ export of the selected report) and the tab's page. */
export const ProjectLayout = () => {
  const { state } = useStore();
  const project = useProject();
  const { pathname, hash } = useLocation();
  const beforeReport = project.state === "new" || project.state === "analysis";
  const activeTab = pathname.split("/")[2] ?? "overview";
  const canExport = !beforeReport && isPublishedReport(state.report);
  const reportLabel = lowerFirst(REPORT_LABELS[state.report]);

  // Selecting another report (review track, « Prepare analysis ») keeps the URL, so the router does not reset the
  // scroll: open the new report at the top, unless a hash link lands on a precise place (`useHashTarget`).
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!hash) window.scrollTo({ top: 0 });
  }, [state.report, project.id]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col px-4 pt-8 pb-16 sm:px-12">
      <div style={{ viewTransitionName: "project-head" }}>
        <header className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-foreground">
            {project.place} · {CLIENT_NAME}
          </span>
          <PageTitle>{project.name}</PageTitle>
        </header>
        <div className="mt-6">
          <ReviewTrack />
        </div>
      </div>
      {/* The tabs stay pinned under the top bar while scrolling (one line: export sits on the same row). */}
      <div
        className="sticky top-(--topbar-h) z-20 mt-8 flex h-(--tabs-h) items-end justify-between gap-3 border-b border-border bg-background"
        style={{ viewTransitionName: "project-tabs" }}
      >
        <Tabs value={activeTab}>
          <TabsList aria-label="Projet" className="border-b-0">
            {TABS.map((tab) => (
              <TabsTrigger
                key={tab.key}
                value={tab.key}
                asChild
                className="text-sm font-medium text-foreground data-[state=active]:font-bold data-[state=active]:after:bg-transparent"
              >
                <Link to={tab.to}>
                  {tab.label}
                  {tab.key === activeTab ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
                      style={{ viewTransitionName: "tab-indicator" }}
                    />
                  ) : null}
                </Link>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {canExport ? (
          <div className="pb-1.5">
            <ExportMenu what={`l'${reportLabel}`} label={`Exporter l'${reportLabel}`} trigger="small" />
          </div>
        ) : null}
      </div>
      <div className="mt-6">
        <Outlet />
      </div>
    </main>
  );
};
